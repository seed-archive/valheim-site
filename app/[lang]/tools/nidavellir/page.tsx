import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";

import { ArchiveBar } from "@/components/archive/ArchiveBar";
import { ArchiveFooter } from "@/components/archive/ArchiveFooter";
import Link from "@/components/LocaleLink";
import { PageTrail } from "@/components/PageTrail";
import { ForgeCharacter } from "@/components/tools/forge/ForgeCharacter";
import { serverIntl } from "@/lib/i18n/server";
import { pageMetadata } from "@/lib/metadata";

// Named after Nidavellir, where the dwarves Sindri and Brokkr forged Mjölnir
// (the owner, 2026-11-23); the title keeps the Forge of Potential, what a
// player searches for, and differs from the guide's.
// The climb, one short step a line (`pages.forgeName.how.<id>`).
const HOW = ["make", "chest", "climb", "next", "cheapest"];

export function generateMetadata() {
  return pageMetadata("pages.forgeName.meta", "/tools/nidavellir");
}

export default async function ForgePage() {
  const intl = await serverIntl();
  const t = (id: string) => intl.format(`pages.forgeName.${id}`);
  const b = (chunks: ReactNode) => <b>{chunks}</b>;
  return (
    <>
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
            { name: intl.format("archive.forgeName") },
          ]}
        />
        <Typography variant="h3" component="h1" gutterBottom>
          {t("title")}
        </Typography>
        <Typography
          sx={{ mb: 2, color: "text.secondary", fontStyle: "italic" }}
        >
          {t("subtitle")}
        </Typography>
        <Typography sx={{ mb: 2 }}>
          <b>{t("question")}</b> {t("answer")}
        </Typography>
        <Typography sx={{ mb: 3 }}>
          {intl.rich("pages.forgeName.guide", {
            link: (chunks) => (
              <Link href="/guides/basics/forge-of-potential">{chunks}</Link>
            ),
          })}
        </Typography>
        <Typography sx={{ mb: 2 }}>
          {intl.rich("pages.forgeName.where", { b })}
        </Typography>
        <ForgeCharacter />
        <Typography variant="h5" component="h2" sx={{ mt: 4, mb: 1 }}>
          {t("how.title")}
        </Typography>
        <Box component="ol" sx={{ pl: 3, my: 1 }}>
          {HOW.map((id) => (
            <Typography key={id} component="li" sx={{ mb: 0.5 }}>
              {t(`how.${id}`)}
            </Typography>
          ))}
        </Box>
        <Typography sx={{ mb: 1, color: "text.secondary" }}>
          {t("how.why")}
        </Typography>
        <Typography sx={{ mb: 1 }}>
          {intl.rich("pages.forgeName.how.steps", {
            steps: (chunks) => (
              <Link href="/guides/basics/forge-of-potential#how-do-i-raise-an-item-without-breaking-it">
                {chunks}
              </Link>
            ),
            catalog: (chunks) => <Link href="/database">{chunks}</Link>,
          })}
        </Typography>
      </Container>
      <ArchiveFooter />
    </>
  );
}
