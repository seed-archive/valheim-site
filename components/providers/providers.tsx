"use client";

import GlobalStyles from "@mui/material/GlobalStyles";
import { BAR_HEIGHT } from "@seed-archive/ui/menu";
import { Providers as SharedProviders } from "@seed-archive/ui/providers";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { PropsWithChildren } from "react";

import { getBrowserSupabase } from "@/lib/db/supabase.browser";
import type { NestedMessages } from "@/lib/i18n";

// A jump to an anchor stops below the sticky header, with a little air (the
// owner, 2026-11-23: a heading or a row the address names hid under it). One
// rule for every anchor of the section: the header is the only line that
// sticks.
const AIR = 8;
const anchors = (
  <GlobalStyles
    styles={(theme) => ({
      html: {
        scrollPaddingTop: BAR_HEIGHT.xs + AIR,
        [theme.breakpoints.up("sm")]: { scrollPaddingTop: BAR_HEIGHT.sm + AIR },
      },
    })}
  />
);

// The one client of server data for the whole app: every browser read of it is
// a query, every write a mutation (the `react` rule → Server data). It stands
// above the shared providers, whose sign-in queries it too.
const queryClient = new QueryClient();

// The archive's shared providers (theme, localization, notices, sign-in) with
// this section's messages in the page's language, and its database. The
// shared provider formats in the language it is keyed by, so the messages go
// under the language's Intl tag (en-GB for English). The server layout passes
// only the page's language's messages, so no other language reaches the
// browser.
export function Providers({
  children,
  tag,
  messages,
}: PropsWithChildren<{ tag: string; messages: NestedMessages }>) {
  return (
    <QueryClientProvider client={queryClient}>
      <SharedProviders
        i18n={{ [tag]: messages }}
        defaultLanguage={tag}
        getSupabase={getBrowserSupabase}
        googleClientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}
      >
        {anchors}
        {children}
      </SharedProviders>
    </QueryClientProvider>
  );
}
