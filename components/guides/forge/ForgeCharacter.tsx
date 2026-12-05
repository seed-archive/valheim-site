"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { Check, Close } from "@mui/icons-material";
import { Controller, useForm, useWatch } from "react-hook-form";
import { FormattedMessage, useIntl } from "react-intl";
import { ItemSelect } from "@seed-archive/ui/item-select";

// icons.json ships whole for the calculator's own items until #117.
import { ItemIcon } from "@/components/catalog/ItemIcon";
import { StepCell } from "@/components/guides/forge/styled";
import { useMapClient } from "@/components/valheim/useMapClient";
// Every forge item, but with two fields the calculator does not read (#118).
import FORGE_ITEMS from "@/lib/valheim/forge-items.json";
import { TOP_LEVEL } from "@/lib/valheim/forge";
import { useGameName } from "@/lib/i18n/useGameName";

type Item = (typeof FORGE_ITEMS)[number];
type ForgeForm = { created: string; idol: string; item: string };
// One step of the ladder: its target level and the tries there, in order.
type Step = { level: number; tries: boolean[] };
// No steps: the visitor gave no creation time, so only the way is shown.
// `created` is the time it was computed for, empty without one.
type Asked = { item: Item; created: string };
type Ladder = Asked & { steps: Step[] | null };

// The date and time to the second, as a browser's date-time field gives it
// with a step of one second; `stats` shows the same time ("Created:
// yyyy-MM-dd HH:mm:ss", `Terminal`), the date the game gives a character
// saved before it kept one included.
const CREATED = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})$/;

// The idols in the game's tier order (`Upgrader0Weapon` … `Upgrader7Armor`):
// the tier is the number, Battle before Protection.
const tier = (idol: string) => Number(idol.match(/\d+/)?.[0] ?? 0);
const IDOLS = [...new Set(FORGE_ITEMS.map((i) => i.idol.key))].sort(
  (a, b) => tier(a) - tier(b) || b.localeCompare(a),
);
const idolName = (idol: string) =>
  FORGE_ITEMS.find((i) => i.idol.key === idol)!.idol.name;
const ofIdol = (idol: string) =>
  FORGE_ITEMS.filter((i) => i.idol.key === idol).sort((a, b) =>
    a.name.localeCompare(b.name),
  );
const byKey = (key: string) => FORGE_ITEMS.find((i) => i.key === key)!;

// The ladder the generator writes: step by step upward, the count of tries,
// then each try, 1 raises the copy and 0 breaks it.
function decode(flat: Uint32Array, from: number): Step[] {
  const steps: Step[] = [];
  for (let i = 0; i < flat.length; i += flat[i] + 1) {
    steps.push({
      level: from + steps.length + 1,
      tries: [...flat.subarray(i + 1, i + 1 + flat[i])].map((t) => t === 1),
    });
  }
  return steps;
}

// The Forge of Potential guide's calculator (its figure `ladder`): a
// character's creation time and an item, and the ladder that character
// climbs from the item's last level at a workbench to
// TOP_LEVEL: at each step every copy tries once, the broken are gone, the
// raised go on, so it shows how many copies to make and idols to bring.
// Computed in the browser by the Valheim generator's WebAssembly.
export function ForgeCharacter() {
  const intl = useIntl();
  const name = useGameName();
  const first = ofIdol(IDOLS[0])[0];
  const { control, handleSubmit, setValue } = useForm<ForgeForm>({
    defaultValues: { created: "", idol: IDOLS[0], item: first.key },
  });
  const idol = useWatch({ control, name: "idol" });
  const [item, created] = useWatch({ control, name: ["item", "created"] });
  // The item and the time of the last Show: the ladder is asked for them.
  const [asked, setAsked] = useState<Asked | null>(null);
  // One worker: a ladder is one quick call.
  const gen = useMapClient(1);
  // A character's ladder never changes, so each is computed once a visit.
  // The time is optional: without it the way is the same, only its count is
  // unknown, and nothing is asked of the generator.
  const steps = useQuery({
    queryKey: ["forgeLadder", asked?.item.key, asked?.created],
    enabled: gen !== null && asked !== null && asked.created !== "",
    staleTime: Infinity,
    queryFn: async (): Promise<Step[]> => {
      const { item, created } = asked!;
      const time = CREATED.exec(created)!.slice(1).map(Number);
      const flat = await gen!.call<Uint32Array>("forgeLadder", [
        ...time,
        item.key,
        item.maxQuality,
        TOP_LEVEL,
      ]);
      return decode(flat, item.maxQuality);
    },
  });
  // A result stands only for the item and the time it was computed for: a
  // change of either hides it until the next Show.
  const ladder: Ladder | null =
    asked && asked.item.key === item && asked.created === created
      ? asked.created === ""
        ? { ...asked, steps: null }
        : steps.data
          ? { ...asked, steps: steps.data }
          : null
      : null;
  const busy = steps.isFetching;

  const show = ({ created, item: key }: ForgeForm) =>
    setAsked({ item: byKey(key), created });

  const label = (id: string) =>
    intl.formatMessage({ id: `pages.forgeName.${id}` });
  const idols = ladder?.steps
    ? ladder.steps.reduce((sum, s) => sum + s.tries.length, 0)
    : 0;
  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
      <Box
        component="form"
        onSubmit={(e) => void handleSubmit(show)(e)}
        noValidate
      >
        <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
          <Controller
            name="idol"
            control={control}
            render={({ field }) => (
              <ItemSelect
                {...field}
                label={label("idol")}
                sx={{ minWidth: 240 }}
                onChange={(e) => {
                  field.onChange(e);
                  setValue("item", ofIdol(e.target.value)[0].key);
                }}
              >
                {IDOLS.map((i) => (
                  <MenuItem key={i} value={i}>
                    <ItemIcon item={i}>{name(idolName(i))}</ItemIcon>
                  </MenuItem>
                ))}
              </ItemSelect>
            )}
          />
          <Controller
            name="item"
            control={control}
            render={({ field }) => (
              <ItemSelect
                {...field}
                label={label("item")}
                sx={{ minWidth: 240 }}
              >
                {ofIdol(idol).map((i) => (
                  <MenuItem key={i.key} value={i.key}>
                    <ItemIcon item={i.key}>{name(i.name)}</ItemIcon>
                  </MenuItem>
                ))}
              </ItemSelect>
            )}
          />
          <Controller
            name="created"
            control={control}
            rules={{
              // Optional: an empty time shows the way without its count.
              validate: (v) => v === "" || CREATED.test(v),
            }}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                type="datetime-local"
                label={label("created")}
                error={Boolean(fieldState.error)}
                helperText={label(
                  fieldState.error ? "createdError" : "createdOptional",
                )}
                slotProps={{
                  inputLabel: { shrink: true },
                  // To the second: the game keeps the time to the second.
                  htmlInput: { step: 1 },
                }}
                sx={{ minWidth: 240 }}
              />
            )}
          />
        </Stack>
        <Box sx={{ mt: 1 }}>
          <Button type="submit" variant="contained" disabled={busy}>
            {label(busy ? "showing" : "show")}
          </Button>
        </Box>
      </Box>
      {ladder && !ladder.steps ? (
        <Typography sx={{ mt: 3 }}>
          <FormattedMessage
            id="pages.forgeName.noTime"
            values={{
              item: name(ladder.item.name),
              top: TOP_LEVEL,
              from: ladder.item.maxQuality,
            }}
          />
        </Typography>
      ) : null}
      {ladder?.steps ? (
        <Box sx={{ mt: 3 }}>
          <Typography sx={{ mb: 1 }}>
            <FormattedMessage
              id="pages.forgeName.need"
              values={{
                item: name(ladder.item.name),
                top: TOP_LEVEL,
                copies: ladder.steps[0].tries.length,
                from: ladder.item.maxQuality,
                idols,
                b: (chunks) => <b>{chunks}</b>,
              }}
            />
          </Typography>
          <Table size="small">
            <TableHead>
              <TableRow>
                <StepCell>{label("step")}</StepCell>
                <StepCell>{label("copies")}</StepCell>
                <TableCell>{label("tries")}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {ladder.steps.map((s) => (
                <TableRow key={s.level}>
                  <StepCell>
                    <FormattedMessage
                      id="pages.forgeName.stepLevel"
                      values={{ from: s.level - 1, to: s.level }}
                    />
                  </StepCell>
                  <StepCell>{s.tries.length}</StepCell>
                  <TableCell>
                    {s.tries.map((up, i) =>
                      up ? (
                        <Check
                          key={i}
                          fontSize="small"
                          color="success"
                          aria-label={label("up")}
                        />
                      ) : (
                        <Close
                          key={i}
                          fontSize="small"
                          color="error"
                          aria-label={label("broken")}
                        />
                      ),
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      ) : null}
    </Paper>
  );
}
