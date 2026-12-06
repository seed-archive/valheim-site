"use client";

import { useCallback, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useIntl } from "react-intl";

import type { Card } from "@seed-archive/map/card";
import type { Ground, Marker } from "@seed-archive/map/viewer";
import { useMapClient } from "@/components/valheim/useMapClient";
import { BASE_PATH } from "@/lib/site";
// The whole of places-ground.json: the map draws the ground picture of any
// place kind the visitor zooms to.
import PLACES_GROUND from "@/lib/valheim/places-ground.json";
// The whole of rooms-ground.json: the same for any camp's rooms.
import ROOMS_GROUND from "@/lib/valheim/rooms-ground.json";
// The whole of generator.json: the browser decodes every number the generator
// returns for the map with it (place kinds, camp rooms, measures).
import {
  type CampRoom,
  decodeCamp,
  decodeMeasures,
  decodePlaces,
  type Place,
} from "@/lib/valheim/generator";
import { placeIcon } from "@/lib/valheim/icons";
// The whole of generator.json, through the palette: the browser colours every
// tile with the kinds and the trees' palette.
import {
  CAMP_LAYER,
  mapPalette,
  overlays,
  PLACE_LAYER,
} from "@/lib/valheim/palette";
import { BIOME_KEYS, type PlaceGroup } from "@/lib/valheim/places";

// The Forge of Potential's place key (the Valheim generator's kinds,
// `AncientUpgradeStation`).
const FORGE_KEY = "ancientForge";

// A darker shade of each group's marker colour for the tooltip's label, so it
// reads on white (our own choice).
const KICKER_COLOUR: Record<PlaceGroup, string | undefined> = {
  start: "#424242",
  bosses: "#c62828",
  traders: "#a67c00",
  dungeons: "#7b1fa2",
  resources: "#2e7d32",
  other: undefined,
};

// The kinds of place whose card offers its loot: the dungeons and the
// resource places (the camps, the tar pits, the drake nests).
const LOOT_GROUPS = ["dungeons", "resources"];

// The camps the Valheim generator lays out room by room: the Fuling villages,
// the Draugr villages and the farms (whose rooms may hold beehives), the Deep
// North villages.
const CAMP_KEYS = Object.keys(CAMP_LAYER);

// A picture's size in metres and where the place's origin sits in it, from its
// left and bottom edges (the Valheim generator's renders).
type Extent = { cx: number; cz: number; width: number; height: number };
const PLACES_EXTENTS = PLACES_GROUND as Record<string, Extent>;
const ROOMS_EXTENTS = ROOMS_GROUND as Record<string, Extent>;

// A picture's span about the place's origin, in metres.
function span(e: Extent) {
  return { x0: -e.cx, y0: -e.cz, x1: e.width - e.cx, y1: e.height - e.cz };
}

// Everything the shared viewer needs for a Valheim seed: the generator's
// workers, the world's extent, the palettes, the markers with their cards, and
// what a click reads — in the player's words.
export function useValheimMap(
  seed: string | null,
  hidden: ReadonlySet<string>,
  // A click on a dungeon opens its loot in the panel on the right.
  onLoot?: (place: { x: number; y: number; key: string }) => void,
) {
  const intl = useIntl();
  const t = useCallback(
    (id: string, values?: Record<string, string | number>) =>
      intl.formatMessage({ id }, values),
    [intl],
  );
  // The generator's worker lives with the page; what it answers lives in the
  // queries below, once a visit each, since a seed's answers never change.
  const worker = useMapClient();
  // Valheim is one world, number 0, the same disc for every seed; the viewer
  // starts once the generator answers it.
  const worlds = useQuery({
    queryKey: ["map", "worlds"],
    enabled: worker !== null,
    staleTime: Infinity,
    queryFn: () => worker!.worlds(""),
  });
  const world = useMemo(
    () => (worlds.data ? { index: 0, bounds: worlds.data[0] } : null),
    [worlds.data],
  );
  const client = world ? worker : null;
  // A seed's places, then the camps' rooms and its measures for the nearest
  // ones.
  const places = useQuery({
    queryKey: ["map", "places", seed],
    enabled: client !== null && Boolean(seed),
    staleTime: Infinity,
    queryFn: async (): Promise<Place[]> =>
      decodePlaces(await client!.places(seed!, 0)),
  });
  // Every camp's rooms as the Valheim generator lays them out, each with its
  // camp's kind.
  const camps = useQuery({
    queryKey: ["map", "camps", seed],
    enabled: places.isSuccess,
    staleTime: Infinity,
    queryFn: async (): Promise<(CampRoom & { camp: string })[]> => {
      const campPlaces = places.data!.filter((p) => CAMP_KEYS.includes(p.key));
      const all = await Promise.all(
        campPlaces.map((p) =>
          client!.call<Float32Array>("camp", [seed, 0, p.x, p.y]),
        ),
      );
      return all.flatMap((raw, i) =>
        decodeCamp(raw).map((r) => ({ ...r, camp: campPlaces[i].key })),
      );
    },
  });
  // The nearest altar of each boss and place of each trader: sea on the way.
  const nearest = useQuery({
    queryKey: ["map", "nearest", seed],
    enabled: places.isSuccess,
    staleTime: Infinity,
    queryFn: async (): Promise<Map<string, number>> => {
      const measures = decodeMeasures(
        await client!.call<Float32Array>("measure", [seed]),
      );
      const out = new Map<string, number>();
      for (const p of measures
        ? [
            ...Object.values(measures.bosses),
            ...Object.values(measures.traders),
          ]
        : []) {
        out.set(`${p.x},${p.z}`, p.sea);
      }
      return out;
    },
  });
  const palette = useMemo(() => mapPalette(), []);
  const layers = useMemo(() => overlays(), []);

  const current = useMemo(
    () =>
      places.data
        ? {
            places: places.data,
            nearest: nearest.data ?? new Map<string, number>(),
          }
        : null,
    [places.data, nearest.data],
  );

  const markers = useMemo<Marker[]>(() => {
    if (!current) {
      return [];
    }
    // The start's group also holds the Forge of Potential, so each is found by its key.
    const start = current.places.find((p) => p.key === "start");
    // Of the forge's possible places, the one nearest the start (the owner, 2026-11-23: the forge stands where the
    // player first comes near one, so the nearest is the one to head for).
    const from = (p: Place) =>
      start ? Math.hypot(p.x - start.x, p.y - start.y) : 0;
    const forge = current.places
      .filter((p) => p.key === FORGE_KEY)
      .sort((a, b) => from(a) - from(b))[0];
    // Ruins, camps, houses: not drawn (the owner, 2026-11-16).
    return current.places
      .filter((p) => p.group !== "other" && !hidden.has(p.key))
      .map((p) => {
        const lines: string[] = [];
        if (p.key === FORGE_KEY) {
          lines.push(t("pages.map.possibleForge"));
        } else if (p.unique) {
          lines.push(t("pages.map.possiblePlace"));
        }
        if (p === start) {
          lines.push(t("pages.map.startTrophies"));
        }
        if (LOOT_GROUPS.includes(p.group)) {
          lines.push(t("pages.map.loot.open"));
        }
        const sea = current.nearest.get(`${p.x},${p.y}`);
        const nearestNote: Card["note"] =
          sea !== undefined
            ? {
                tone: sea > 0 ? "info" : "good",
                lines: [
                  t("pages.map.nearestTitle"),
                  sea > 0
                    ? t("pages.map.seaOnWay", { sea: (sea / 1000).toFixed(1) })
                    : t("pages.map.noSea"),
                ],
              }
            : p === forge
              ? { tone: "good", lines: [t("pages.map.nearestTitle")] }
              : undefined;
        const card: Card = {
          kicker: t(
            `pages.map.kinds.${p.key === FORGE_KEY ? "forge" : p.group}`,
          ),
          kickerColour: KICKER_COLOUR[p.group],
          title: t(`pages.map.places.${p.key}`),
          meta: `${t(`pages.map.biomes.${BIOME_KEYS[p.biome]}`)} · x ${p.x}, y ${p.y}`,
          lines,
          note: nearestNote,
        };
        return {
          layer: p.group,
          x: p.x,
          y: p.y,
          card,
          icon: placeIcon(p.group, p.key),
        };
      });
  }, [current, t, hidden]);

  // A click on a dungeon or a resource place opens its loot in the panel.
  const onMarkerClick = useCallback(
    (m: Marker) => {
      const p = current?.places.find(
        (q) => q.x === m.x && q.y === m.y && q.group === m.layer,
      );
      if (onLoot && p && LOOT_GROUPS.includes(p.group)) {
        onLoot({ x: p.x, y: p.y, key: p.key });
      }
    },
    [current, onLoot],
  );

  // The altars, the traders' camps, the start and the Forge of Potential as the
  // game builds them, rendered from above by the Valheim generator, laid under
  // their pins at true size; unturned, since a seed does not fix a place's turn.
  // The Fuling, Draugr and Deep North villages and the farms, whose rooms the
  // seed does lay out, are drawn room by room: the first three on the
  // buildings layer, the Deep North villages on a layer of their own; the
  // Charred Fortresses whole, on a layer of their own too.
  const ground = useMemo<Ground[]>(() => {
    if (!current) {
      return [];
    }
    const places = current.places
      .filter(
        (p) =>
          PLACES_EXTENTS[p.key] && (PLACE_LAYER[p.key] || !hidden.has(p.key)),
      )
      .map((p) => {
        const e = PLACES_EXTENTS[p.key];
        return {
          url: `${BASE_PATH}/places/${p.key}.png`,
          x: p.x,
          y: p.y,
          ...span(e),
          // The start and the Forge are always drawn; a fortress is on its
          // own layer; the rest follow their layer.
          layer:
            PLACE_LAYER[p.key] ?? (p.group === "start" ? undefined : p.group),
        };
      });
    // Each camp room by room, turned as the camp lays it out.
    const rooms = (camps.data ?? [])
      .filter((r) => {
        const kind = CAMP_LAYER[r.camp].kind;
        return ROOMS_EXTENTS[r.prefab] && !(kind && hidden.has(kind));
      })
      .map((r) => ({
        url: `${BASE_PATH}/places/rooms/${r.prefab}.png`,
        x: r.x,
        y: r.y,
        ...span(ROOMS_EXTENTS[r.prefab]),
        angle: r.yaw,
        layer: CAMP_LAYER[r.camp].layer,
      }));
    return [...places, ...rooms];
  }, [current, camps.data, hidden]);

  const labels = useMemo(
    () => ({
      pin: t("pages.map.pin"),
      removePin: t("pages.map.removePin"),
      length: (m: number) => t("pages.map.length", { m }),
    }),
    [t],
  );

  return {
    client,
    world,
    palette,
    overlays: layers,
    markers,
    ground,
    onMarkerClick,
    labels,
    placing: Boolean(seed) && !current,
  };
}
