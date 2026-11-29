"use client";

import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  type Book,
  ItemCard,
  ItemSlot,
  madeBy,
  RecipeLine,
  type Sheet,
} from "@seed-archive/ui/crafting";

import {
  choose,
  type CraftData,
  FULL_DEPTH,
  sheetsOf,
  toBook,
} from "@/lib/crafting";
import { BASE_PATH } from "@/lib/site";

// A catalogue page's crafting, drawn by the archive's shared components
// (`@seed-archive/ui/crafting`): the page's book built once in the browser, a
// row's recipe in one cell, and the window a click on any item opens.

type Scope = {
  book: Book;
  sheets: Record<string, Sheet>;
  open: (item: string) => void;
};

const CraftingContext = createContext<Scope | null>(null);

function useScope(): Scope {
  const scope = useContext(CraftingContext);
  if (!scope) {
    throw new Error("A crafting cell outside its CraftingScope");
  }
  return scope;
}

// An item's window: its tree, what makes it, the page's facts about it (where a
// raw material is found), what it goes into, and the link to its row, which
// closes the window when the row is on this page.
function Window(props: {
  book: Book;
  sheets: Record<string, Sheet>;
  item: string;
  facts?: ReactNode;
  onOpen: (item: string) => void;
  onClose: () => void;
}) {
  const { onClose } = props;
  useEffect(() => {
    window.addEventListener("hashchange", onClose);
    return () => window.removeEventListener("hashchange", onClose);
  }, [onClose]);
  return (
    <ItemCard
      book={props.book}
      sheets={props.sheets}
      basePath={BASE_PATH}
      item={props.item}
      choose={choose}
      depth={FULL_DEPTH}
      onOpen={props.onOpen}
      onClose={onClose}
    >
      {props.facts}
    </ItemCard>
  );
}

// The page's book, from what the server sent, and the window a click on any
// item inside opens; `facts` are the page's own words about an item, by key.
export function CraftingScope(props: {
  data: CraftData;
  facts?: Record<string, ReactNode>;
  children: ReactNode;
}) {
  const { data } = props;
  const book = useMemo(() => toBook(data), [data]);
  const sheets = useMemo(() => sheetsOf(data), [data]);
  const [open, setOpen] = useState<string | null>(null);
  const scope = useMemo(
    () => ({ book, sheets: sheets.page, open: setOpen }),
    [book, sheets],
  );
  const close = useCallback(() => setOpen(null), []);
  return (
    <CraftingContext.Provider value={scope}>
      {props.children}
      {open ? (
        <Window
          book={book}
          sheets={sheets.card}
          item={open}
          facts={props.facts?.[open]}
          onOpen={setOpen}
          onClose={close}
        />
      ) : null}
    </CraftingContext.Provider>
  );
}

// A row's own item in its slot, its window a click away.
export function Product(props: { item: string; count?: number }) {
  const { book, sheets, open } = useScope();
  return (
    <ItemSlot
      book={book}
      sheets={sheets}
      basePath={BASE_PATH}
      item={props.item}
      amount={props.count ? { n: props.count } : undefined}
      onOpen={open}
    />
  );
}

// Every recipe that makes an item, one line each (the archive's shared recipe
// line), or the page's dash when none does.
export function Recipes(props: { item: string }) {
  const { book, sheets, open } = useScope();
  const recipes = useMemo(
    () => madeBy(book, props.item),
    [book, props.item],
  );
  if (recipes.length === 0) {
    return <>—</>;
  }
  return (
    <Stack spacing={1}>
      {recipes.map((recipe, i) => (
        <RecipeLine
          key={i}
          book={book}
          sheets={sheets}
          basePath={BASE_PATH}
          recipe={recipe}
          onOpen={open}
        />
      ))}
    </Stack>
  );
}

// An item's name alone, opening its window: what a material goes into, named
// without pictures, so the page loads no sheet of the step up.
export function OpenItem(props: { item: string; children: ReactNode }) {
  const { open } = useScope();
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
