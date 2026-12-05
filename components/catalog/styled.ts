"use client";

import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import { styled } from "@mui/material/styles";

import { Effect } from "@/components/catalog/effect";

// The parts the database and the recipe pages repeat in every row. As styled
// components their styles live in one class, so a page's payload carries no
// `sx` object for each of thousands of rows (#94, #95, #96).

// An item's slot and its name in one row.
export const ItemRow = styled("span")(({ theme }) => ({
  display: "inline-flex",
  alignItems: "center",
  gap: theme.spacing(1),
  marginRight: theme.spacing(1.5),
}));

// A line of its own inside a cell: a recipe's note, an upgrade step.
export const Block = styled("span")({ display: "block" });

// A table row whose cells start at the top.
export const TopRow = styled(TableRow)({ "& > td": { verticalAlign: "top" } });

// A cell never broken across lines.
export const NoWrapCell = styled(TableCell)({ whiteSpace: "nowrap" });

// One entry of a database page (a creature): its paragraphs and tables with
// room under each.
export const Entry = styled("article")(({ theme }) => ({
  "& > p, & > .MuiTableContainer-root": { marginBottom: theme.spacing(1) },
}));

// How a damage type lands: strong bold and green, weak red, normal as it is.
export const EffectCell = styled(TableCell, {
  shouldForwardProp: (prop) => prop !== "effect",
})<{ effect: Effect }>(({ theme, effect }) => ({
  ...(effect === Effect.STRONG && {
    fontWeight: 700,
    color: theme.palette.success.main,
  }),
  ...(effect === Effect.WEAK && { color: theme.palette.error.main }),
}));
