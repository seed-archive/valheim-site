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
import { ItemIcon } from "@/components/catalog/ItemIcon";
import { PageTrail } from "@/components/PageTrail";
import {
  CardButton,
  RecipeCards,
} from "@/components/tools/recipes/RecipeCards";
import { StationPicker } from "@/components/tools/recipes/StationPicker";
import type { GameName } from "@/lib/i18n/game-names";
import { gameNames } from "@/lib/i18n/names";
import { serverIntl, type ServerIntl } from "@/lib/i18n/server";
import { pageMetadata } from "@/lib/metadata";
import { craftData } from "@/lib/valheim/craft-book";
import {
  GEAR,
  PIECES,
  STATIONS,
  stationSlug,
  type Gear,
  type Piece,
} from "@/lib/valheim/stations";

export function generateMetadata() {
  return pageMetadata("pages.recipes.meta", "/tools/recipes");
}

// One upgrade step as the Valheim generator writes it: the quality it reaches,
// the station level it needs, and what it costs.
type Step = {
  quality: number;
  level: number;
  resources: { key: string; name: string; amount: number }[];
};

type Recipe = { key: string; row: Gear | Piece; gear: boolean };

// A recipe's notes under its result: the station level it needs, the season
// it can be made in, and each upgrade step's level and cost.
function notes(r: Recipe, name: GameName, intl: ServerIntl) {
  const t = (id: string, values?: Record<string, string | number>) =>
    intl.format(`pages.recipes.${id}`, values);
  const g = r.gear ? (r.row as Gear) : null;
  const steps = (g?.upgrades ?? []) as Step[];
  const head = [
    g?.station && g.level > 1 ? t("level", { level: g.level }) : null,
    r.row.season ? seasonNote(r.row.season, intl) : null,
  ].filter(Boolean);
  return (
    <Typography
      component="span"
      variant="caption"
      color="text.secondary"
      sx={{ display: "block" }}
    >
      {head.join(". ")}
      {steps.map((s) => (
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

// One station's recipes: Result | Ingredients, one ingredient a line, by the
// biome the result belongs to in the run's order, then by its English name.
function recipeTable(list: Recipe[], name: GameName, intl: ServerIntl) {
  const t = (id: string) => intl.format(`pages.recipes.${id}`);
  const rows = [...list].sort(
    (a, b) =>
      BIOMES.indexOf(biomeOf(a.row)) - BIOMES.indexOf(biomeOf(b.row)) ||
      a.row.name.localeCompare(b.row.name),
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
              key={r.key}
              id={r.key.toLowerCase()}
              sx={{ "& > td": { verticalAlign: "top" } }}
            >
              <TableCell>
                <ItemIcon item={r.key}>
                  <CardButton item={r.key}>{name(r.row.name)}</CardButton>
                  {r.gear && (r.row as Gear).amount > 1
                    ? ` × ${(r.row as Gear).amount}`
                    : ""}
                  {notes(r, name, intl)}
                </ItemIcon>
              </TableCell>
              <TableCell>
                {r.row.resources.map((x) => material(x, name))}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

// Tools → Recipes (the owner's standard of 2026-12-04, the portal's
// docs/crafting.md): what is made where, a station at a time.
export default async function RecipesPage() {
  const name = await gameNames();
  const intl = await serverIntl();
  const t = (id: string) => intl.format(`pages.recipes.${id}`);
  const recipes: Recipe[] = [
    ...GEAR.map((g) => ({ key: g.key, row: g, gear: true })),
    ...PIECES.map((b) => ({ key: b.key, row: b, gear: false })),
  ];
  const label = (s: string | null) => (s ? name(s) : t("noStation"));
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
            { name: intl.format("archive.recipes") },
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
            stations={STATIONS.map((s) => ({
              slug: stationSlug(s),
              label: label(s),
              items: recipes
                .filter((r) => r.row.station === s)
                .map((r) => ({
                  id: r.key.toLowerCase(),
                  name: name(r.row.name),
                }))
                .sort((a, b) => a.name.localeCompare(b.name, intl.locale)),
            }))}
          />
        </Suspense>
        <RecipeCards
          data={await craftData({ rows: recipes.map((r) => r.key) })}
        >
          {STATIONS.map((s) => (
            <Box
              component="section"
              key={stationSlug(s)}
              data-station={stationSlug(s)}
            >
              {recipeTable(
                recipes.filter((r) => r.row.station === s),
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
