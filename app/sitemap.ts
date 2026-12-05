import type { MetadataRoute } from "next";

import { pageUrl } from "@/lib/alternates";
import { PAGES } from "@/lib/guides";
import { DEFAULT_LOCALE, PUBLISHED } from "@/lib/i18n/locales";

// Every page in every language it is translated into, each with its
// alternates (D20).
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/bugs", "/database", "/guides", "/tools", ...PAGES];
  return paths.flatMap((path) => {
    const languages = {
      ...Object.fromEntries(PUBLISHED.map((l) => [l, pageUrl(l, path)])),
      "x-default": pageUrl(DEFAULT_LOCALE, path),
    };
    return PUBLISHED.map((lang) => ({
      url: pageUrl(lang, path),
      alternates: { languages },
    }));
  });
}
