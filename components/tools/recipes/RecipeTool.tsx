"use client";

import Autocomplete from "@mui/material/Autocomplete";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import LinearProgress from "@mui/material/LinearProgress";
import Link from "@mui/material/Link";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useQuery } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { type FC, type ReactNode, Suspense, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useIntl } from "react-intl";
import type { Book, CardSlice, Recipe } from "@seed-archive/ui/crafting/book";
import { CraftingProvider, ItemCard } from "@seed-archive/ui/crafting";
import { OneOf } from "@seed-archive/ui/one-of";
import { SlotTile, type SlotTileProps } from "@seed-archive/ui/slot-tile";

import { count } from "@/components/catalog/count";
import { Block, ItemRow, TopRow } from "@/components/catalog/styled";
import { BASE_PATH } from "@/lib/site";
import type { RecipeKind } from "@/lib/valheim/station-order";

export interface IRecipeToolProps {
  kind: RecipeKind;
  lang: string;
  // Each station's slug and its name in the page's language, in the page's
  // order; the first is the page's default.
  stations: { slug: string; label: string }[];
  // The default station's table, rendered on the server.
  first: Book;
}

type PickerForm = { station: string; want: string | null };

// A station's table and an item's card, each a static file of the site's
// recipe endpoints (`app/api/recipes`), kept for the visit.
async function load<T>(path: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(`${BASE_PATH}/api/recipes/${path}`, { signal });
  if (!response.ok) {
    throw new Error(`recipes ${path}: ${response.status}`);
  }
  return response.json();
}

// A slot with no picture draws no sheet.
const NO_SHEET = { src: "", columns: 1 };

// An item's slot from the book: its tile on its sheet, its count on the badge.
function slotOf(book: Book, item: string, n: number | null): SlotTileProps {
  const icon = book.items[item].icon;
  return {
    basePath: BASE_PATH,
    tile: icon?.tile,
    sprite: icon ? book.sheets![icon.sheet] : NO_SHEET,
    amount: count(n),
  };
}

// Tools → Recipes → Crafting or Cooking (the portal's docs/crafting.md → The
// recipe tool and The data): the station and the item wanted, both in the
// address (`?station=…&want=…`), so a Database row links straight to its
// recipe. The server renders the default station; a link to another one
// shows the default first, then its own.
export const RecipeTool: FC<IRecipeToolProps> = (props) => (
  <Suspense
    fallback={<Tool {...props} station={props.stations[0].slug} want={null} />}
  >
    <ToolAtAddress {...props} />
  </Suspense>
);

const ToolAtAddress: FC<IRecipeToolProps> = (props) => {
  const params = useSearchParams();
  const asked = props.stations.find((s) => s.slug === params.get("station"));
  return (
    <Tool
      {...props}
      station={(asked ?? props.stations[0]).slug}
      want={params.get("want")}
    />
  );
};

const Tool: FC<IRecipeToolProps & { station: string; want: string | null }> = (
  props,
) => {
  const { kind, lang, stations, first, station } = props;
  const intl = useIntl();
  const router = useRouter();
  const pathname = usePathname();
  const t = (id: string, values?: Record<string, string | number>) =>
    intl.formatMessage({ id: `pages.recipes.${id}` }, values);
  const table = useQuery({
    queryKey: ["recipes", kind, station, lang],
    queryFn: ({ signal }) => load<Book>(`${kind}/${station}/${lang}`, signal),
    staleTime: Infinity,
    initialData: station === stations[0].slug ? first : undefined,
  });
  const book = table.data;
  // The items the station makes, each its row id (its key in lower case) and
  // name, by name in the page's language.
  const items = useMemo(
    () =>
      book
        ? [
            ...new Map(
              book.recipes.map((r) => {
                const key = r.out[0].item;
                return [key.toLowerCase(), book.items[key].name];
              }),
            ),
          ]
            .map(([id, name]) => ({ id, name }))
            .sort((a, b) => a.name.localeCompare(b.name, lang))
        : [],
    [book, lang],
  );
  const want = items.some((i) => i.id === props.want) ? props.want : null;
  const { control } = useForm<PickerForm>({ values: { station, want } });
  const go = (slug: string, item: string | null) =>
    router.replace(
      `${pathname}?${new URLSearchParams(item ? { station: slug, want: item } : { station: slug })}`,
      { scroll: false },
    );

  // The open card: its item, named and pictured at once from the book it was
  // opened from, and its slice, loaded.
  const [open, setOpen] = useState<{ id: string; from: Book } | null>(null);
  const card = useQuery({
    queryKey: ["recipes", "item", open?.id, lang],
    queryFn: ({ signal }) =>
      load<CardSlice>(`item/${encodeURIComponent(open!.id)}/${lang}`, signal),
    enabled: open !== null,
    staleTime: Infinity,
  });
  const openIn = (from: Book) => (id: string) => setOpen({ id, from });

  const rows = book
    ? book.recipes.filter((r) => !want || r.out[0].item.toLowerCase() === want)
    : [];
  return (
    <>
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
              label={t("station")}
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
                go(station, item?.id ?? null);
              }}
              renderInput={(input) => (
                <TextField {...input} label={t("want")} />
              )}
              sx={{ minWidth: 280, flexGrow: 1, maxWidth: 420 }}
            />
          )}
        />
        <Button
          variant="outlined"
          disabled={!want}
          onClick={() => go(station, null)}
        >
          {t("clear")}
        </Button>
      </Stack>
      {book ? (
        <CraftingProvider
          book={book}
          basePath={BASE_PATH}
          onOpen={openIn(book)}
        >
          <TableContainer>
            <Table size="small" sx={{ tableLayout: { md: "fixed" } }}>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ width: { md: "50%" } }}>
                    {t("head.result")}
                  </TableCell>
                  <TableCell>{t("head.ingredients")}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((r, i) => (
                  <Row
                    key={`${r.out[0].item}-${i}`}
                    book={book}
                    recipe={r}
                    lang={lang}
                    onOpen={openIn(book)}
                  />
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          {open ? (
            <ItemCard
              item={open.from.items[open.id]}
              slice={card.data}
              error={card.isError}
              onOpen={openIn(card.data ?? open.from)}
              onClose={() => setOpen(null)}
            />
          ) : null}
        </CraftingProvider>
      ) : table.isError ? (
        <Typography color="error">
          {intl.formatMessage({ id: "archive.crafting.failed" })}
        </Typography>
      ) : (
        <LinearProgress
          aria-label={intl.formatMessage({ id: "archive.crafting.loading" })}
        />
      )}
    </>
  );
};

// An item's name linked to its row in the catalogue, when a page draws one.
function rowLink(book: Book, item: string) {
  const { name, href } = book.items[item];
  return href ? <Link href={href}>{name}</Link> : name;
}

// One recipe: its item with its notes (the station level it needs, the season
// it can be made in, each upgrade's level and cost), then its ingredients one
// a line, or the "one of" block when any one of them makes it. A trader's
// price follows what a trader buys.
function Row(props: {
  book: Book;
  recipe: Recipe;
  lang: string;
  onOpen: (id: string) => void;
}) {
  const { book, recipe, lang, onOpen } = props;
  const intl = useIntl();
  const t = (id: string, values?: Record<string, string | number>) =>
    intl.formatMessage({ id: `pages.recipes.${id}` }, values);
  const out = recipe.out[0];
  const name = (item: string) => book.items[item].name;
  const sells = (item: string): ReactNode => {
    const value = book.items[item].facts?.sells;
    return value === undefined ? null : (
      <>
        {" "}
        <Link
          href={`${BASE_PATH}/${lang}/guides/traders#sell-${item.toLowerCase()}`}
        >
          {intl.formatMessage(
            { id: "pages.traders.sellsFor" },
            { value: Number(value) },
          )}
        </Link>
      </>
    );
  };
  const head = [
    recipe.level && recipe.level > 1
      ? t("level", { level: recipe.level })
      : null,
    recipe.facts?.season ? String(recipe.facts.season) : null,
  ].filter(Boolean);
  const oneOf = recipe.in.length === 1 && recipe.in[0].any.length > 1;
  return (
    <TopRow>
      <TableCell>
        <ItemRow>
          <SlotTile {...slotOf(book, out.item, out.n)} />
          <span>
            <Link
              component="button"
              type="button"
              onClick={() => onOpen(out.item)}
              sx={{ textAlign: "left", verticalAlign: "baseline" }}
            >
              {name(out.item)}
            </Link>
            <Typography
              component={Block}
              variant="caption"
              color="text.secondary"
            >
              {head.join(". ")}
              {recipe.upgrades?.map((s) => (
                <Block key={s.quality}>
                  {t("step", {
                    quality: s.quality,
                    level: s.level ?? 0,
                    cost: intl.formatList(
                      s.in.map(({ any: [x] }) =>
                        x.n !== null && x.n > 1
                          ? `${name(x.item)} × ${x.n}`
                          : name(x.item),
                      ),
                      { type: "unit" },
                    ),
                  })}
                </Block>
              ))}
            </Typography>
          </span>
        </ItemRow>
      </TableCell>
      <TableCell>
        {oneOf ? (
          <OneOf
            choices={recipe.in[0].any.map((x) => ({
              ...slotOf(book, x.item, x.n),
              name: rowLink(book, x.item),
            }))}
          />
        ) : (
          recipe.in.map(({ any: [x] }) => (
            <Box key={x.item}>
              <ItemRow>
                <SlotTile {...slotOf(book, x.item, x.n)} />
                <span>
                  {rowLink(book, x.item)}
                  {sells(x.item)}
                </span>
              </ItemRow>
            </Box>
          ))
        )}
      </TableCell>
    </TopRow>
  );
}
