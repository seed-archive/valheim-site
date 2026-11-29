"use client";

import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { type ReactNode, useMemo } from "react";
import {
  CraftingProvider,
  RecipeTree,
  TreeDrawing,
} from "@seed-archive/ui/crafting";

import { type CraftData, sheetsOf, toBook } from "@/lib/crafting";
import { BASE_PATH } from "@/lib/site";

// A guide's figure drawn by the archive's shared crafting components: its book
// holds only what the figure shows.

function Scope(props: { data: CraftData; children: ReactNode }) {
  const { data } = props;
  const book = useMemo(() => toBook(data), [data]);
  const sheets = useMemo(() => sheetsOf(data), [data]);
  return (
    <CraftingProvider book={book} sheets={sheets} basePath={BASE_PATH}>
      {props.children}
    </CraftingProvider>
  );
}

// One item's recipe as a tree, down to what you gather, and its raw total.
export function ItemTreeFigure(props: { data: CraftData; item: string }) {
  return (
    <Scope data={props.data}>
      <Box sx={{ mb: 2 }}>
        <RecipeTree item={props.item} />
      </Box>
    </Scope>
  );
}

// Items alone in their slots, each with a heading over it, in a row that
// wraps: what each altar takes, without the recipes under it.
export function SlotsFigure(props: {
  data: CraftData;
  slots: { item: string; n: number; title?: string }[];
}) {
  return (
    <Scope data={props.data}>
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
    </Scope>
  );
}
