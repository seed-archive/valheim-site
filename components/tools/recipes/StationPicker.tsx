"use client";

import Autocomplete from "@mui/material/Autocomplete";
import Button from "@mui/material/Button";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useIntl } from "react-intl";

export interface IStationPickerProps {
  // Each station's slug, its name in the page's language and the items it
  // makes (each its row id and name), in the page's order.
  stations: {
    slug: string;
    label: string;
    items: { id: string; name: string }[];
  }[];
}

type PickerForm = { station: string; want: string | null };

// A text for a CSS string: its backslashes and quotes escaped.
const cssString = (s: string) => s.replace(/["\\]/g, "\\$&");

// The station and item pickers of Tools → Recipes, the same shape as the No
// Man's Sky section's (the owner, 2026-12-04, valheim-site#72): the station,
// then "What you want to make" among its items, and Clear. The tables of every
// station are rendered on the server, each a `section[data-station]`; the
// pickers show the chosen station, or the chosen item's row alone, with one
// style rule. The address holds both (`?station=…&want=…`, the portal's
// docs/crafting.md), so a Database row links straight to its recipe.
export function StationPicker({ stations }: IStationPickerProps) {
  const intl = useIntl();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const asked = stations.find((s) => s.slug === params.get("station"));
  const station = asked ?? stations[0];
  const want = station.items.some((i) => i.id === params.get("want"))
    ? params.get("want")
    : null;
  const { control } = useForm<PickerForm>({
    values: { station: station.slug, want },
  });
  const chosen = useWatch({ control, name: "station" });
  const items = stations.find((s) => s.slug === chosen)?.items ?? [];
  useEffect(() => {
    if (want) {
      document
        .querySelector(
          `section[data-station] tr[data-item="${cssString(want)}"]`,
        )
        ?.scrollIntoView({ block: "center" });
    }
  }, [want]);
  const go = (slug: string, item: string | null) =>
    router.replace(
      `${pathname}?${new URLSearchParams(item ? { station: slug, want: item } : { station: slug })}`,
      { scroll: false },
    );
  const shown = `section[data-station="${cssString(chosen)}"]`;
  return (
    <>
      <style>{`
        section[data-station]:not(${shown}) { display: none; }
        ${want ? `${shown} tr[data-item]:not([data-item="${cssString(want)}"]) { display: none; }` : ""}
      `}</style>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        sx={{ mb: 3, alignItems: { sm: "center" } }}
      >
        <Controller
          name="station"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              select
              size="small"
              label={intl.formatMessage({ id: "pages.recipes.station" })}
              onChange={(e) => {
                field.onChange(e.target.value);
                go(e.target.value, null);
              }}
              sx={{ minWidth: 240 }}
            >
              {stations.map((s) => (
                <MenuItem key={s.slug} value={s.slug}>
                  {s.label}
                </MenuItem>
              ))}
            </TextField>
          )}
        />
        <Controller
          name="want"
          control={control}
          render={({ field }) => (
            <Autocomplete
              size="small"
              options={items}
              getOptionLabel={(o) => o.name}
              isOptionEqualToValue={(o, v) => o.id === v.id}
              value={items.find((i) => i.id === field.value) ?? null}
              onChange={(_, item) => {
                field.onChange(item?.id ?? null);
                go(chosen, item?.id ?? null);
              }}
              renderInput={(input) => (
                <TextField
                  {...input}
                  label={intl.formatMessage({ id: "pages.recipes.want" })}
                />
              )}
              sx={{ minWidth: 280, flexGrow: 1, maxWidth: 420 }}
            />
          )}
        />
        <Button
          variant="outlined"
          disabled={!want}
          onClick={() => go(chosen, null)}
        >
          {intl.formatMessage({ id: "pages.recipes.clear" })}
        </Button>
      </Stack>
    </>
  );
}
