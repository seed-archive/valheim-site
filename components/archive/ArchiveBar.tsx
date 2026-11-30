"use client";

import { useParams, usePathname } from "next/navigation";
import { useIntl } from "react-intl";

import { LanguageSwitcher } from "@seed-archive/ui/language-switcher";
import { SiteHeader } from "@seed-archive/ui/menu";
import { useSiteMenu } from "@/components/archive/useSiteMenu";
import { DEFAULT_LOCALE, localePath, PUBLISHED } from "@/lib/i18n/locales";
import { BASE_PATH } from "@/lib/site";

// The archive's one header (D15), the shared package's: "Seed Archive", a
// plain link to the portal's home in the page's language (another zone),
// then the game's name, a link to this section's home, then the section's
// menu, the language switcher and the archive's account (D13).
export function ArchiveBar() {
  const intl = useIntl();
  const { lang } = useParams<{ lang?: string }>();
  const menu = useSiteMenu();
  // This page in each language the section is translated into: its path with
  // the language swapped (the switcher's links are plain, another document).
  const rest = usePathname().replace(/^\/[^/]+/, "");
  const translations = PUBLISHED.map((l) => ({
    lang: l,
    href: `${BASE_PATH}/${l}${rest}`,
  }));
  return (
    <SiteHeader
      name={intl.formatMessage({ id: "archive.game" })}
      home={localePath(lang, "/")}
      portal={localePath(lang, "/")}
      menu={menu}
      actions={
        <LanguageSwitcher
          current={lang ?? DEFAULT_LOCALE}
          translations={translations}
        />
      }
    />
  );
}
