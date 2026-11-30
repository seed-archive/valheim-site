// The section's menu, as the shared header and index pages take it
// (`@seed-archive/ui`, Menu): every entry, a menu item's, a group's or a
// page's, leads to a page of the section, and its name and sentence are
// messages that exist. The translations test holds each language to the
// English keys.

import { existsSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import type { MenuItem } from "@seed-archive/ui/menu";
import { flattenMessages } from "@seed-archive/ui/localization";

import { siteMenu } from "@/lib/guides";
import { MESSAGES } from "@/lib/i18n";

const ROOT = new URL("..", import.meta.url).pathname;
const EN = flattenMessages(MESSAGES.en);
const LANG = "ru";

// Labels stay message ids, so each can be looked up.
const MENU = siteMenu((id) => id, LANG);
const all = (items: MenuItem[]): MenuItem[] =>
  items.flatMap((item) => [item, ...all(item.children ?? [])]);
const ENTRIES = all(MENU);

it("puts the database, the guides and the tools in the bar", () => {
  const bar = MENU.map((item) => item.href);
  expect(bar).toEqual([
    `/${LANG}/database`,
    `/${LANG}/guides`,
    `/${LANG}/tools`,
  ]);
});

it.each(ENTRIES.map((e) => [e.href, e]))("%s is a page", (href) => {
  const path = href.slice(`/${LANG}`.length);
  const page = join(ROOT, "app/[lang]", path, "page.tsx");
  expect(existsSync(page)).toEqual(true);
});

it.each(ENTRIES.map((e) => [e.href, e]))(
  "%s has its name and sentence",
  (_href, entry) => {
    const missing = [entry.label, entry.line]
      .filter((id): id is string => id !== undefined)
      .filter((id) => !(id in EN));
    expect(missing).toEqual([]);
  },
);

it("gives every page under a group a sentence", () => {
  const pages = ENTRIES.filter((e) => !e.children);
  const silent = pages.filter((e) => !e.line).map((e) => e.href);
  expect(silent).toEqual([]);
});
