"use client";

import { useMemo } from "react";
import { useParams } from "next/navigation";
import { useIntl } from "react-intl";

import { siteMenu } from "@/lib/guides";

// The section's menu in the page's language, for the header and the index
// pages.
export function useSiteMenu() {
  const intl = useIntl();
  const { lang } = useParams<{ lang?: string }>();
  return useMemo(
    () => siteMenu((id) => intl.formatMessage({ id }), lang),
    [intl, lang],
  );
}
