"use client";

import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import { type ReactNode, useMemo } from "react";
import {
  CraftingProvider,
  ItemSlot,
  madeBy,
  RecipeLine,
  useCrafting,
} from "@seed-archive/ui/crafting";

import { type CraftData, sheetsOf, toBook } from "@/lib/crafting";
import { BASE_PATH } from "@/lib/site";

// A catalogue page's crafting, drawn by the archive's shared components
// (`@seed-archive/ui/crafting`): the page's book built once in the browser, a
// row's recipe in one cell, and the card a click on any item opens.

// The page's book, from what the server sent, under the shared provider, which
// opens an item's card; `facts` are the page's own words about an item, by key
// (where a raw material is found).
export function CraftingScope(props: {
  data: CraftData;
  facts?: Record<string, ReactNode>;
  children: ReactNode;
}) {
  const { data, facts } = props;
  const book = useMemo(() => toBook(data), [data]);
  const sheets = useMemo(() => sheetsOf(data), [data]);
  return (
    <CraftingProvider
      book={book}
      sheets={sheets}
      basePath={BASE_PATH}
      facts={(item) => facts?.[item]}
    >
      {props.children}
    </CraftingProvider>
  );
}

// A row's own item in its slot, its card a click away.
export function Product(props: { item: string; count?: number }) {
  return (
    <ItemSlot
      item={props.item}
      amount={props.count ? { n: props.count } : undefined}
    />
  );
}

// Every recipe that makes an item, one line each (the archive's shared recipe
// line), or the page's dash when none does. A catalogue row names its item in
// its first cell, so the line leaves out the arrow and the item; `product`
// keeps them where the cell's item is not the row's (a mead's base).
export function Recipes(props: { item: string; product?: boolean }) {
  const { book } = useCrafting();
  const recipes = useMemo(() => madeBy(book, props.item), [book, props.item]);
  if (recipes.length === 0) {
    return <>—</>;
  }
  return (
    <Stack spacing={1}>
      {recipes.map((recipe, i) => (
        <RecipeLine key={i} recipe={recipe} product={props.product ?? false} />
      ))}
    </Stack>
  );
}

// An item's name alone, opening its card: what a material goes into, named
// without pictures, so the page draws no sheet of the step up.
export function OpenItem(props: { item: string; children: ReactNode }) {
  const { open } = useCrafting();
  return (
    <Link
      component="button"
      variant="body2"
      onClick={() => open(props.item)}
      sx={{ verticalAlign: "baseline" }}
    >
      {props.children}
    </Link>
  );
}
