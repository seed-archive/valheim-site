import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import { lang } from "next/root-params";
import { MessagesProvider } from "@seed-archive/ui/localization";

import { ArchiveBar } from "@/components/archive/ArchiveBar";
import { ArchiveFooter } from "@/components/archive/ArchiveFooter";
import { PageTrail } from "@/components/PageTrail";
import { RecipeTool } from "@/components/tools/recipes/RecipeTool";
import { gameNames } from "@/lib/i18n/names";
import { messagesOf, serverIntl } from "@/lib/i18n/server";
import { recipeSlice } from "@/lib/valheim/craft-book";
import { RecipeKind, stationSlug, stationsOf } from "@/lib/valheim/stations";

export interface IRecipesPageProps {
  kind: RecipeKind;
}

// Tools → Recipes → Crafting or Cooking (the owner's standard of 2026-12-04,
// the portal's docs/crafting.md → The recipe tool): what is made where, a
// station at a time. The page renders its first station; the rest come from
// the recipe endpoints as the visitor picks them (The data).
export async function RecipesPage({ kind }: IRecipesPageProps) {
  const name = await gameNames();
  const intl = await serverIntl();
  const locale = await lang();
  const t = (id: string) => intl.format(`pages.recipes.${kind}.${id}`);
  const stations = stationsOf(kind).map((s) => ({
    slug: stationSlug(s),
    label: s ? name(s) : intl.format("pages.recipes.noStation"),
  }));
  const id =
    kind === RecipeKind.CRAFTING ? "recipesCrafting" : "recipesCooking";
  return (
    <MessagesProvider
      messages={await messagesOf(["pages.recipes", "pages.traders.sellsFor"])}
    >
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
            { name: intl.format(`archive.${id}`) },
          ]}
        />
        <Typography variant="h3" component="h1" gutterBottom>
          {t("title")}
        </Typography>
        <Typography sx={{ mb: 3 }}>
          <b>{t("question")}</b> {t("answer")}
        </Typography>
        <RecipeTool
          kind={kind}
          lang={locale}
          stations={stations}
          first={recipeSlice(kind, stations[0].slug, locale)!}
        />
      </Container>
      <ArchiveFooter />
    </MessagesProvider>
  );
}
