"use client";

import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useIntl } from "react-intl";

export interface IStationPickerProps {
  // Each station's slug and its name in the page's language, in the page's order.
  stations: { slug: string; label: string }[];
}

type PickerForm = { station: string };

// A text for a CSS string: its backslashes and quotes escaped.
const cssString = (s: string) => s.replace(/["\\]/g, "\\$&");

// The station picker of Tools → Recipes. The tables of every station are
// rendered on the server, each a `section[data-station]`; the picker shows the
// chosen one with one style rule, as the table search hides rows. The address
// holds the station and the wanted item (`?station=…&want=…`, the portal's
// docs/crafting.md): a Database row links straight to its recipe, whose row is
// marked and scrolled to.
export function StationPicker({ stations }: IStationPickerProps) {
  const intl = useIntl();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const asked = params.get("station");
  const want = params.get("want");
  const { control } = useForm<PickerForm>({
    values: {
      station: stations.some((s) => s.slug === asked)
        ? (asked as string)
        : stations[0].slug,
    },
  });
  const station = useWatch({ control, name: "station" });
  useEffect(() => {
    if (want) {
      document.getElementById(want)?.scrollIntoView({ block: "center" });
    }
  }, [want, station]);
  const pick = (slug: string) =>
    router.replace(`${pathname}?${new URLSearchParams({ station: slug })}`, {
      scroll: false,
    });
  return (
    <>
      <style>{`
        section[data-station]:not([data-station="${cssString(station)}"]) { display: none; }
        ${want ? `tr[id="${cssString(want)}"] { outline: 2px solid; outline-offset: -2px; }` : ""}
      `}</style>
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
              pick(e.target.value);
            }}
            sx={{ minWidth: 260, mb: 2 }}
          >
            {stations.map((s) => (
              <MenuItem key={s.slug} value={s.slug}>
                {s.label}
              </MenuItem>
            ))}
          </TextField>
        )}
      />
    </>
  );
}
