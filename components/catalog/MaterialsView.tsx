import Container from "@mui/material/Container";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";

import Link from "@/components/LocaleLink";

import { ArchiveBar } from "@/components/archive/ArchiveBar";
import { ArchiveFooter } from "@/components/archive/ArchiveFooter";
import { SectionLinks } from "@/components/catalog/SectionLinks";
import { slug } from "@/lib/slug";
import { PageTrail } from "@/components/PageTrail";
import { OpenItem, Product, Recipes } from "@/components/catalog/Crafting";
import { CraftingBook } from "@/components/catalog/CraftingBook";
import { sources, type Material } from "@/components/catalog/MaterialFacts";
import { isMade } from "@/lib/valheim/craft-book";
import { MATERIAL_KINDS } from "@/lib/valheim/recipes";
import { RUN_ORDER } from "@/lib/valheim/run-order";
import { USED_IN } from "@/lib/valheim/used-in";
import { SellNote } from "@/components/catalog/SellNote";
import { gameNames } from "@/lib/i18n/names";
import { serverIntl, type ServerIntl, type Values } from "@/lib/i18n/server";
import bosses from "@/lib/valheim/bosses.json";
import materials from "@/lib/valheim/materials.json";

// The page's words, `pages.materials.<id>`.
const words = (intl: ServerIntl) => (id: string, values?: Values) =>
  intl.format(`pages.materials.${id}`, values);

// The biomes in the run's order; a material no source gives comes last.
const BIOMES = RUN_ORDER;
const ELSEWHERE = "elsewhere";

const anchor = (biome: string) =>
  biome.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

// Everything each material goes into (`lib/valheim/used-in.ts`).
const usedIn = USED_IN;

// An idol, by the game's prefab names (`Upgrader<tier>Weapon`, `…Armor`): what
// it raises at the Forge of Potential, a Battle idol weapons and tools, a
// Protection idol armour, shields and capes (the recipes that ask for each).
const idolOf = (key: string) =>
  /^Upgrader\d+Weapon$/.test(key)
    ? "battle"
    : /^Upgrader\d+Armor$/.test(key)
      ? "protection"
      : null;

// The bosses, by prefab: a trophy one of them drops gives its power on the
// start altar.
const BOSS_KEYS = new Set(bosses.map((b) => b.key));
const bossSlug = slug;
// Only a trophy gives the power; a boss's other drops (Dragon Tear, Hard
// Antler…) do not.
const bossOf = (m: Material) =>
  m.key.startsWith("Trophy")
    ? m.droppedBy.find((c) => BOSS_KEYS.has(c.key))
    : undefined;

// The section of the bosses' trophies, and a section's heading.
const BOSSES_SECTION = "bosses";
const heading = (biome: string, intl: ServerIntl) =>
  biome === BOSSES_SECTION
    ? words(intl)("bossTrophies")
    : intl.format(`pages.crafting.biome.${biome}`);

// The game's item types a page keeps to, shared with the links (`recipes.ts`).
const KINDS = MATERIAL_KINDS;

// A catalogue page of materials: those of `kind`, in biome sections, with
// where each comes from, the recipe of what is made (a bar at the smelter),
// and what it goes into, named without pictures; a click on any item opens
// its window. Its words are `pages.<words>`.
export async function MaterialsView(props: {
  kind: keyof typeof KINDS;
  words: string;
  crumb: string;
}) {
  const name = await gameNames();
  const intl = await serverIntl();
  const t = words(intl);
  const own = (id: string) => intl.format(`pages.${props.words}.${id}`);
  const all = materials.filter(KINDS[props.kind]);
  // On the trophies page the bosses' trophies come first, in a section of
  // their own (the owner, 2026-11-17), and leave their biomes.
  const first = props.kind === "trophies" ? all.filter((m) => bossOf(m)) : [];
  const list = all.filter((m) => !first.includes(m));
  const groups = [
    { biome: BOSSES_SECTION, list: first },
    ...[...BIOMES, ELSEWHERE].map((b) => ({
      biome: b,
      list: list.filter((m) => (m.biome ?? ELSEWHERE) === b),
    })),
  ];
  // The recipe column, on a page where a recipe makes something.
  const recipes = all.some((m) => isMade(m.key));
  return (
    <>
      <ArchiveBar />
      <Container
        component="main"
        maxWidth="lg"
        sx={{ py: 6, minHeight: "70vh" }}
      >
        <SectionLinks>
          <PageTrail crumb={props.crumb} />
          <Typography variant="h3" component="h1" gutterBottom>
            {own("title")}
          </Typography>
          <Typography sx={{ mb: 2 }}>
            <b>{own("question")}</b> {own("answer")}
          </Typography>
          <Typography sx={{ mb: 2 }}>
            {groups
              .filter((g) => g.list.length > 0)
              .map((g, i) => (
                <span key={g.biome}>
                  {i > 0 ? " · " : ""}
                  <Link href={`#${anchor(g.biome)}`}>
                    {heading(g.biome, intl)}
                  </Link>
                </span>
              ))}
          </Typography>

          <CraftingBook rows={all.map((m) => m.key)}>
            {groups.map(({ biome, list }) =>
              list.length === 0 ? null : (
                <section key={biome}>
                  <Typography
                    variant="h4"
                    component="h2"
                    id={anchor(biome)}
                    sx={{ mt: 6, mb: 1 }}
                  >
                    {heading(biome, intl)}
                  </Typography>
                  <TableContainer>
                    <Table
                      size="small"
                      sx={{ "& td": { verticalAlign: "top" } }}
                    >
                      <TableHead>
                        <TableRow>
                          <TableCell>
                            {t(
                              props.kind === "trophies"
                                ? "head.trophy"
                                : "head.material",
                            )}
                          </TableCell>
                          <TableCell>{t("head.from")}</TableCell>
                          {recipes ? (
                            <TableCell sx={{ minWidth: 240 }}>
                              {intl.format("pages.crafting.head.recipe")}
                            </TableCell>
                          ) : null}
                          <TableCell>{t("head.into")}</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {list.map((m) => {
                          const uses = usedIn.get(m.key) ?? [];
                          return (
                            <TableRow key={m.key} id={m.key.toLowerCase()}>
                              <TableCell sx={{ whiteSpace: "nowrap" }}>
                                <Product item={m.key} />
                                <SellNote item={m.key} />
                              </TableCell>
                              <TableCell>
                                {sources(m, name, intl) ?? "—"}
                              </TableCell>
                              {recipes ? (
                                <TableCell>
                                  <Recipes item={m.key} />
                                </TableCell>
                              ) : null}
                              <TableCell>
                                {intl.list(
                                  [
                                    ...(bossOf(m)
                                      ? [
                                          <Link
                                            key="power"
                                            href={`/guides/basics/bosses#${bossSlug(bossOf(m)!.name)}`}
                                          >
                                            {t("power")}
                                          </Link>,
                                        ]
                                      : []),
                                    ...uses.map((u) => (
                                      <OpenItem key={u.key} item={u.key}>
                                        {name(u.name)}
                                      </OpenItem>
                                    )),
                                  ],
                                  "unit",
                                )}
                                {idolOf(m.key) ? (
                                  <Link href="/guides/basics/forge-of-potential">
                                    {t(`idol.${idolOf(m.key)}`)}
                                  </Link>
                                ) : null}
                                {/* Nothing it goes into: a dash, as "Where from". */}
                                {!bossOf(m) &&
                                uses.length === 0 &&
                                !idolOf(m.key)
                                  ? "—"
                                  : null}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </section>
              ),
            )}
          </CraftingBook>
        </SectionLinks>
      </Container>
      <ArchiveFooter />
    </>
  );
}
