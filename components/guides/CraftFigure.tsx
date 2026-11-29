"use client";

import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useMemo } from "react";
import { RecipeTree, TreeDrawing } from "@seed-archive/ui/crafting";

import {
  choose,
  type CraftData,
  FULL_DEPTH,
  sheetsOf,
  toBook,
} from "@/lib/crafting";
import { BASE_PATH } from "@/lib/site";

// A guide's figure drawn by the archive's shared crafting components: its book
// holds only what the figure shows, so an item links to its catalogue row
// instead of opening a window.

function useBook(data: CraftData) {
  const book = useMemo(() => toBook(data), [data]);
  const sheets = useMemo(() => sheetsOf(data).page, [data]);
  return { book, sheets };
}

// One item's recipe as a tree, down to what you gather, and its raw total.
export function ItemTreeFigure(props: { data: CraftData; item: string }) {
  const { book, sheets } = useBook(props.data);
  return (
    <Box sx={{ mb: 2 }}>
      <RecipeTree
        book={book}
        sheets={sheets}
        basePath={BASE_PATH}
        item={props.item}
        choose={choose}
        depth={FULL_DEPTH}
        initial="full"
      />
    </Box>
  );
}

// Items alone in their slots, each with a heading over it, in a row that
// wraps: what each altar takes, without the recipes under it.
export function SlotsFigure(props: {
  data: CraftData;
  slots: { item: string; n: number; title?: string }[];
}) {
  const { book, sheets } = useBook(props.data);
  return (
    <Box
      sx={{
        display: "flex",
        flexWrap: "wrap",
        gap: 3,
        justifyContent: "center",
        alignItems: "flex-start",
        mb: 2,
      }}
    >
      {props.slots.map((s) => (
        <Stack key={s.item} sx={{ alignItems: "center" }}>
          {s.title ? (
            <Typography variant="subtitle2">{s.title}</Typography>
          ) : null}
          <TreeDrawing
            book={book}
            sheets={sheets}
            basePath={BASE_PATH}
            node={{
              item: s.item,
              amount: { n: s.n },
              parts: [],
              byproducts: [],
            }}
          />
        </Stack>
      ))}
    </Box>
  );
}
