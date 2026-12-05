import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";

import { ArchiveBar } from "@/components/archive/ArchiveBar";
import { ArchiveFooter } from "@/components/archive/ArchiveFooter";
import { PageTrail } from "@/components/PageTrail";
import {
  BiomeSections,
  searchText,
  seasonNote,
} from "@/components/catalog/BiomeSections";
import { ItemIcon } from "@/components/catalog/ItemIcon";
import { RecipeLink } from "@/components/catalog/RecipeLink";
import { TableSearch } from "@/components/catalog/TableSearch";
import type { GameName } from "@/lib/i18n/game-names";
import { gameNames } from "@/lib/i18n/names";
import {
  messagesOf,
  serverIntl,
  type ServerIntl,
  type Values,
} from "@/lib/i18n/server";
import { MessagesProvider } from "@seed-archive/ui/localization";
import { PIECES, type Piece } from "@/lib/valheim/stations";

// The page's words, `pages.buildPieces.<id>`.
const words = (intl: ServerIntl) => (id: string, values?: Values) =>
  intl.format(`pages.buildPieces.${id}`, values);

// One use of a piece as the Valheim generator writes it: its key and the
// numbers its words fill in.
type Use = {
  use: string;
  value?: number;
  slots?: number;
  station?: string;
  items?: string;
  conversions?: { fromName: string; toName: string }[];
  fuel?: string | null;
  material?: string;
  // A ship's speeds, m/s: under full sail with the wind astern, at the oars.
  sail?: number;
  oars?: number;
  // A cart's speeds at a run, m/s: empty, full of ore, so loaded up a slope.
  empty?: number;
  full?: number;
  uphill?: number;
};

// What a use names: a converter's conversions, each "a into b", as a list in
// the page's language; any other use the item it makes (one name).
const itemsOf = (u: Use, name: GameName, intl: ServerIntl) =>
  u.conversions
    ? intl.list(
        u.conversions.map((c) =>
          words(intl)("use.into", {
            from: name(c.fromName),
            to: name(c.toName),
          }),
        ),
        "unit",
      )
    : u.items
      ? name(u.items)
      : "";

// What a piece is for, one use a line, with its numbers and names: the cell
// shows these lines and the row's search reads the same.
const useLines = (b: Piece, name: GameName, intl: ServerIntl) => {
  const t = words(intl);
  return (b.uses as Use[]).map((u) =>
    t(`use.${u.use}`, {
      value: u.value ?? "",
      slots: u.slots ?? "",
      station: u.station ? name(u.station) : "",
      items: itemsOf(u, name, intl),
      fuel: u.fuel ? name(u.fuel) : "",
      material: u.material ? t(`material.${u.material}`) : "",
      sail: u.sail ?? "",
      oars: u.oars ?? "",
      empty: u.empty ?? "",
      full: u.full ?? "",
      uphill: u.uphill ?? "",
    }),
  );
};

function pieceTable(list: Piece[], name: GameName, intl: ServerIntl) {
  const t = words(intl);
  const note = (key: string) => `pages.buildPieces.note.${key}`;
  // By the English name.
  const rows = [...list].sort((a, b) => a.name.localeCompare(b.name));
  return (
    <TableContainer>
      <Table size="small" sx={{ tableLayout: { md: "fixed" } }}>
        <TableHead>
          <TableRow>
            <TableCell sx={{ width: { md: "35%" } }}>
              {t("head.piece")}
            </TableCell>
            <TableCell>{t("head.uses")}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((b) => {
            const lines = useLines(b, name, intl);
            return (
              <TableRow
                key={b.key}
                id={b.key.toLowerCase()}
                data-search={searchText(name(b.name), ...lines)}
              >
                <TableCell>
                  <ItemIcon item={b.key}>
                    {name(b.name)}
                    {b.season || intl.has(note(b.key)) ? (
                      <Typography
                        component="span"
                        variant="caption"
                        color="text.secondary"
                        sx={{ display: "block" }}
                      >
                        {/* The note that tells twins apart, then the season. */}
                        {[
                          intl.has(note(b.key))
                            ? intl.format(note(b.key))
                            : null,
                          b.season ? seasonNote(b.season, intl) : null,
                        ]
                          .filter(Boolean)
                          .join(". ")}
                      </Typography>
                    ) : null}
                    <RecipeLink item={b.key} station={b.station} />
                  </ItemIcon>
                </TableCell>
                <TableCell>
                  {lines.length
                    ? lines.map((line, i) => (
                        <Box key={i} component="span" sx={{ display: "block" }}>
                          {line}
                        </Box>
                      ))
                    : "—"}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

// One catalogue page of the hammer's pieces: those the Valheim generator puts
// on `page` (one of the hammer's tabs, or the ships and carts), by biome; its
// words are `pages.<words>`: title, question, lead.
export async function PiecePage(props: {
  page: string;
  words: string;
  crumb: string;
}) {
  const name = await gameNames();
  const intl = await serverIntl();
  const own = (id: string) => intl.format(`pages.${props.words}.${id}`);
  const list = PIECES.filter((b) => b.page === props.page);
  return (
    <>
      <ArchiveBar />
      <Container
        component="main"
        maxWidth="lg"
        sx={{ py: 6, minHeight: "70vh" }}
      >
        <PageTrail crumb={props.crumb} />
        <Typography variant="h3" component="h1" gutterBottom>
          {own("title")}
        </Typography>
        <Typography sx={{ mb: 2 }}>
          <b>{own("question")}</b> {own("lead")}
        </Typography>
        <MessagesProvider messages={await messagesOf(["pages.crafting"])}>
          <TableSearch>
            <BiomeSections
              list={list}
              table={(rows) => pieceTable(rows, name, intl)}
            />
          </TableSearch>
        </MessagesProvider>
      </Container>
      <ArchiveFooter />
    </>
  );
}
