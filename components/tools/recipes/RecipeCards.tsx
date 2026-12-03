"use client";

import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Button from "@mui/material/Button";
import Link from "@mui/material/Link";
import {
  createContext,
  useContext,
  useMemo,
  useState,
  type FC,
  type ReactNode,
} from "react";
import { FormattedMessage } from "react-intl";
import { CraftingProvider, RecipeTree } from "@seed-archive/ui/crafting";

import { type CraftData, sheetsOf, toBook } from "@/lib/crafting";
import { BASE_PATH } from "@/lib/site";

type Open = { item: string; name: ReactNode } | null;
const OpenCard = createContext<(open: Open) => void>(() => undefined);

export interface IRecipeCardsProps {
  // The book of every recipe the page shows and what lies under them.
  data: CraftData;
  children: ReactNode;
}

// The item card of Tools → Recipes (the portal's docs/crafting.md): a click on
// a result opens a window with its name and the shared recipe tree, down to
// what you gather. The card is the site's own; only the tree is shared.
export const RecipeCards: FC<IRecipeCardsProps> = ({ data, children }) => {
  const book = useMemo(() => toBook(data), [data]);
  const sheets = useMemo(() => sheetsOf(data), [data]);
  const [open, setOpen] = useState<Open>(null);
  return (
    <CraftingProvider book={book} sheets={sheets} basePath={BASE_PATH}>
      <OpenCard.Provider value={setOpen}>{children}</OpenCard.Provider>
      <Dialog
        open={open !== null}
        onClose={() => setOpen(null)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>{open?.name}</DialogTitle>
        <DialogContent>
          {open ? <RecipeTree item={open.item} /> : null}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(null)}>
            <FormattedMessage id="pages.recipes.close" />
          </Button>
        </DialogActions>
      </Dialog>
    </CraftingProvider>
  );
};

export interface ICardButtonProps {
  item: string;
  children: ReactNode;
}

// A result's name, which opens its card.
export const CardButton: FC<ICardButtonProps> = ({ item, children }) => {
  const openCard = useContext(OpenCard);
  return (
    <Link
      component="button"
      type="button"
      onClick={() => openCard({ item, name: children })}
      sx={{ textAlign: "left", verticalAlign: "baseline" }}
    >
      {children}
    </Link>
  );
};
