import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import { Suspense } from "react";

import { ArchiveBar } from "@/components/archive/ArchiveBar";
import { ArchiveFooter } from "@/components/archive/ArchiveFooter";
import {
  BIOMES,
  biomeOf,
  material,
  seasonNote,
} from "@/components/catalog/BiomeSections";
import { OneOf } from "@seed-archive/ui/one-of";

import { count, ItemIcon, slotOf } from "@/components/catalog/ItemIcon";
import { RowLink } from "@/components/catalog/RowLink";
import { PageTrail } from "@/components/PageTrail";
import {
  CardButton,
  RecipeCards,
} from "@/components/tools/recipes/RecipeCards";
import { StationPicker } from "@/components/tools/recipes/StationPicker";
import type { GameName } from "@/lib/i18n/game-names";
import { gameNames } from "@/lib/i18n/names";
import { serverIntl, type ServerIntl } from "@/lib/i18n/server";
import { craftData } from "@/lib/valheim/craft-book";
import {
  CONVERSIONS,
  GEAR,
  PIECES,
  RecipeKind,
  stationSlug,
  stationsOf,
  type Gear,
} from "@/lib/valheim/stations";

// One upgrade step as the Valheim generator writes it: the quality it reaches,
// the station level it needs, and what it costs.
type Step = {
  quality: number;
  level: number;
  resources: { key: string; name: string; amount: number }[];
};

type Ingredient = { key: string; name: string; amount: number };

// One row of a station's table: the item it makes, its ingredients, its
// station and what stands under the item. A converter's row turns one item
// into another (the smelter's ore into a bar), so an item may have several
// rows on one station.
type Recipe = {
  id: string;
  item: string;
  name: string;
  station: string | null;
  biome: string | null;
  amount: number;
  ingredients: Ingredient[];
  level: number;
  season: string | null;
  steps: Step[];
  // Any one of the ingredients makes it (the fish at the food preparation
  // table): they stand in the shared "one of" block.
  oneOf?: boolean;
};

const fromGear = (g: Gear): Recipe => ({
  id: g.key,
  item: g.key,
  name: g.name,
  station: g.station,
  biome: g.biome,
  amount: g.amount,
  ingredients: g.resources,
  level: g.station ? g.level : 0,
  season: g.season,
  steps: g.upgrades as Step[],
  oneOf: g.oneOf,
});

const RECIPES: Recipe[] = [
  ...GEAR.map(fromGear),
  ...PIECES.map((b) => ({
    id: b.key,
    item: b.key,
    name: b.name,
    station: b.station,
    biome: b.biome,
    amount: 1,
    ingredients: b.resources,
    level: 0,
    season: b.season,
    steps: [],
  })),
  ...CONVERSIONS.map((c) => ({
    id: `${c.station}-${c.from}-${c.to}`,
    item: c.to,
    name: c.toName,
    station: c.stationName,
    biome: null,
    amount: 1,
    ingredients: [{ key: c.from, name: c.fromName, amount: 1 }],
    level: 0,
    season: null,
    steps: [],
  })),
];

// A recipe's notes under its item: the station level it needs, the season it
// can be made in, and each upgrade step's level and cost.
function notes(r: Recipe, name: GameName, intl: ServerIntl) {
  const t = (id: string, values?: Record<string, string | number>) =>
    intl.format(`pages.recipes.${id}`, values);
  const head = [
    r.level > 1 ? t("level", { level: r.level }) : null,
    r.season ? seasonNote(r.season, intl) : null,
  ].filter(Boolean);
  return (
    <Typography
      component="span"
      variant="caption"
      color="text.secondary"
      sx={{ display: "block" }}
    >
      {head.join(". ")}
      {r.steps.map((s) => (
        <Box key={s.quality} component="span" sx={{ display: "block" }}>
          {t("step", {
            quality: s.quality,
            level: s.level,
            cost: intl.list(
              s.resources.map((x) =>
                x.amount > 1 ? `${name(x.name)} × ${x.amount}` : name(x.name),
              ),
              "unit",
            ),
          })}
        </Box>
      ))}
    </Typography>
  );
}

// One station's recipes: Item | Ingredients, one ingredient a line, every cell
// top-aligned, by the biome the item belongs to in the run's order, then by its
// English name. A row carries its item (`data-item`), which the pickers show
// alone.
function recipeTable(list: Recipe[], name: GameName, intl: ServerIntl) {
  const t = (id: string) => intl.format(`pages.recipes.${id}`);
  const rows = [...list].sort(
    (a, b) =>
      BIOMES.indexOf(biomeOf(a)) - BIOMES.indexOf(biomeOf(b)) ||
      a.name.localeCompare(b.name),
  );
  return (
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
          {rows.map((r) => (
            <TableRow
              key={r.id}
              data-item={r.item.toLowerCase()}
              sx={{ "& > td": { verticalAlign: "top" } }}
            >
              <TableCell>
                <ItemIcon item={r.item} amount={count(r.amount)}>
                  <CardButton item={r.item}>{name(r.name)}</CardButton>
                  {notes(r, name, intl)}
                </ItemIcon>
              </TableCell>
              <TableCell>
                {r.oneOf ? (
                  <OneOf
                    choices={r.ingredients.map((x) => ({
                      ...slotOf(x.key, count(x.amount)),
                      name: <RowLink item={x.key}>{name(x.name)}</RowLink>,
                    }))}
                  />
                ) : (
                  r.ingredients.map((x) => material(x, name))
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

export interface IRecipesPageProps {
  kind: RecipeKind;
}

// Tools → Recipes → Crafting or Cooking (the owner's standard of 2026-12-04,
// the portal's docs/crafting.md → The recipe tool): what is made where, a
// station at a time.
export async function RecipesPage({ kind }: IRecipesPageProps) {
  const name = await gameNames();
  const intl = await serverIntl();
  const t = (id: string) => intl.format(`pages.recipes.${kind}.${id}`);
  const stations = stationsOf(kind);
  const recipes = RECIPES.filter((r) => stations.includes(r.station));
  const label = (s: string | null) =>
    s ? name(s) : intl.format("pages.recipes.noStation");
  const itemsOf = (s: string | null) =>
    [
      ...new Map(
        recipes
          .filter((r) => r.station === s)
          .map((r) => [r.item.toLowerCase(), name(r.name)]),
      ),
    ]
      .map(([id, itemName]) => ({ id, name: itemName }))
      .sort((a, b) => a.name.localeCompare(b.name, intl.locale));
  const id =
    kind === RecipeKind.CRAFTING ? "recipesCrafting" : "recipesCooking";
  return (
    <>
      <ArchiveBar />
      <Container
        component="main"
        maxWidth="lg"
        sx={{ py: 6, minHeight: "70vh" }}
      >
        <PageTrail
          steps={[
            { name: intl.format("archive.home"), href: "/" },
            { name: intl.format("archive.tools"), href: "/tools" },
            { name: intl.format("archive.recipes"), href: "/tools/recipes" },
            { name: intl.format(`archive.${id}`) },
          ]}
        />
        <Typography variant="h3" component="h1" gutterBottom>
          {t("title")}
        </Typography>
        <Typography sx={{ mb: 3 }}>
          <b>{t("question")}</b> {t("answer")}
        </Typography>
        <Suspense>
          <StationPicker
            stations={stations.map((s) => ({
              slug: stationSlug(s),
              label: label(s),
              items: itemsOf(s),
            }))}
          />
        </Suspense>
        <RecipeCards
          data={await craftData({
            rows: [...new Set(recipes.map((r) => r.item))],
          })}
        >
          {stations.map((s) => (
            <Box
              component="section"
              key={stationSlug(s)}
              data-station={stationSlug(s)}
            >
              {recipeTable(
                recipes.filter((r) => r.station === s),
                name,
                intl,
              )}
            </Box>
          ))}
        </RecipeCards>
      </Container>
      <ArchiveFooter />
    </>
  );
}
