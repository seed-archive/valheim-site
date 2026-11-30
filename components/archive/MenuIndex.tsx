"use client";

import Container from "@mui/material/Container";
import { useParams } from "next/navigation";
import { useIntl } from "react-intl";

import { SectionIndex } from "@seed-archive/ui/menu";
import { ArchiveBar } from "@/components/archive/ArchiveBar";
import { ArchiveFooter } from "@/components/archive/ArchiveFooter";
import { useSiteMenu } from "@/components/archive/useSiteMenu";
import { localePath } from "@/lib/i18n/locales";

// The index page of a menu item or a group (`href`, the section's own path):
// the shared package's index between the section's header and footer.
export function MenuIndex({ href }: { href: string }) {
  const intl = useIntl();
  const { lang } = useParams<{ lang?: string }>();
  const menu = useSiteMenu();
  return (
    <>
      <ArchiveBar />
      <Container component="main" sx={{ py: 6, minHeight: "70vh" }}>
        <SectionIndex
          menu={menu}
          href={localePath(lang, href)}
          home={{
            name: intl.formatMessage({ id: "archive.home" }),
            href: localePath(lang, "/"),
          }}
        />
      </Container>
      <ArchiveFooter />
    </>
  );
}
