import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";

import Link from "@/components/LocaleLink";
import { RowLink } from "@/components/catalog/RowLink";
import { SellNote } from "@/components/catalog/SellNote";
import type { GameName } from "@/lib/i18n/game-names";
import { serverIntl, type ServerIntl, type Values } from "@/lib/i18n/server";
import { isMade } from "@/lib/valheim/craft-book";
import materials from "@/lib/valheim/materials.json";
import traders from "@/lib/valheim/traders.json";

// Where a material comes from, as the materials page tells it and an item's
// window repeats it for a material no recipe makes.

// The page's words, `pages.materials.<id>`.
const words = (intl: ServerIntl) => (id: string, values?: Values) =>
  intl.format(`pages.materials.${id}`, values);

// How many places a material names before "and more": a common one (wood,
// stone) lies in dozens (our own choice).
const PLACES_SHOWN = 6;

const traderName = new Map(
  traders.traders.map((x) => [x.key, x.name ?? x.key]),
);

export type Material = (typeof materials)[number];

// Where a material comes from, as a list of short parts. What a recipe makes
// says so in the row's recipe, not here.
export function sources(m: Material, name: GameName, intl: ServerIntl) {
  const t = words(intl);
  const parts: ReactNode[] = [];
  if (m.grown) {
    parts.push(t("grown"));
  }
  if (m.made && !isMade(m.key)) {
    parts.push(
      <RowLink key="made" item={m.key}>
        {t("made")}
      </RowLink>,
    );
  }
  if (m.gathered) {
    parts.push(t("gathered"));
  }
  if (m.fished) {
    parts.push(
      <Link key="fished" href="/database/world/creatures#fishing">
        {t("fished")}
      </Link>,
    );
  }
  // A fish's extra catch: shown, never counted for the biome (the owner: few
  // players fish).
  m.caughtWith.forEach((f) =>
    parts.push(
      <RowLink key={`with-${f.key}`} item={f.key} creature>
        {t("caughtWith", { fish: name(f.name) })}
      </RowLink>,
    ),
  );
  m.droppedBy.forEach((c) =>
    parts.push(
      <RowLink key={c.key} item={c.key} creature>
        {name(c.name)}
      </RowLink>,
    ),
  );
  m.soldBy.forEach((s) =>
    parts.push(
      <Link key={s} href={`/guides/basics/traders#${s.toLowerCase()}`}>
        {name(traderName.get(s) ?? s)}
      </Link>,
    ),
  );
  const places = m.places.filter((p) => intl.has(`pages.map.places.${p}`));
  places
    .slice(0, PLACES_SHOWN)
    .forEach((p) => parts.push(intl.format(`pages.map.places.${p}`)));
  if (places.length > PLACES_SHOWN) {
    parts.push(t("more", { count: places.length - PLACES_SHOWN }));
  }
  return parts.length > 0 ? intl.list(parts, "unit") : null;
}

const MATERIAL = new Map(materials.map((m) => [m.key, m]));

// For an item's window: where each of these materials is found, its biome,
// and what a trader pays for it, for those no recipe makes.
export async function materialFacts(
  keys: Iterable<string>,
  name: GameName,
): Promise<Record<string, ReactNode>> {
  const intl = await serverIntl();
  const t = words(intl);
  const out: Record<string, ReactNode> = {};
  for (const key of keys) {
    const m = MATERIAL.get(key);
    if (!m || isMade(key)) {
      continue;
    }
    const from = sources(m, name, intl);
    out[key] = (
      <Box>
        <Typography variant="subtitle2" gutterBottom>
          {t("head.from")}
        </Typography>
        <Typography variant="body2">
          {m.biome ? intl.format(`pages.crafting.biome.${m.biome}`) : null}
          {m.biome && from ? ": " : null}
          {from}
          <SellNote item={key} />
        </Typography>
      </Box>
    );
  }
  return out;
}
