import Typography from "@mui/material/Typography";

import Link from "@/components/LocaleLink";
import { Block } from "@/components/catalog/styled";
import { serverIntl } from "@/lib/i18n/server";
import { recipeAddress } from "@/lib/valheim/stations";

export interface IRecipeLinkProps {
  item: string;
  station: string | null;
}

// A Database row's link to its recipe on Tools → Recipes, its station open
// and its row marked (the portal's docs/crafting.md).
export async function RecipeLink({ item, station }: IRecipeLinkProps) {
  const intl = await serverIntl();
  return (
    <Typography component={Block} variant="body2">
      <Link href={recipeAddress(item, station)}>
        {intl.format("pages.recipes.open")}
      </Link>
    </Typography>
  );
}
