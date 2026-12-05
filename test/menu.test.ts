// The section's menu, as the shared header and index pages take it
// (`@seed-archive/ui`, Menu): every entry, a menu item's or a page's, leads to
// a page of the section, and its name and sentence are messages that exist. A
// group is a divider only: a heading with no address, its pages right under
// the menu item, so a page's slug is unique within its menu item (the
// portal's docs/seo.md → A group is a divider only). The translations test
// holds each language to the English keys.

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
// A menu item's pages: those straight under it and those of its groups.
const pagesOf = (item: MenuItem): MenuItem[] => [
  ...(item.children ?? []),
  ...(item.groups ?? []).flatMap((group) => group.children),
];
const ENTRIES = MENU.flatMap((item) => [item, ...pagesOf(item)]);
const GROUPS = MENU.flatMap((item) => item.groups ?? []);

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

it("gives every page under a menu item a sentence", () => {
  const pages = MENU.flatMap(pagesOf);
  const silent = pages.filter((e) => !e.line).map((e) => e.href);
  expect(silent).toEqual([]);
});

it.each(GROUPS.map((g) => [g.label, g]))(
  "%s is a heading with a name and pages, no page of its own",
  (_label, group) => {
    const named = group.label in EN;
    expect(named).toEqual(true);
    expect(Object.keys(group)).not.toContain("href");
    expect(group.children.length).toBeGreaterThan(0);
  },
);

// Groups, all or none, at least two (the portal's docs/seo.md): a menu item of
// more than three pages puts every page in a group, two groups or more, each
// of two pages or more.
const PLAIN_MAX = 3;
it.each(MENU.map((item) => [item.href, item]))(
  "groups %s all or not at all",
  (_href, item) => {
    const groups = item.groups ?? [];
    const plain = item.children ?? [];
    const grouped = pagesOf(item).length > PLAIN_MAX;
    const lonely = groups.filter((g) => g.children.length < 2).length;
    expect(grouped ? plain.length : groups.length).toEqual(0);
    expect(grouped ? groups.length >= 2 : true).toEqual(true);
    expect(lonely).toEqual(0);
  },
);

it.each(MENU.map((item) => [item.href, item]))(
  "puts every page of %s right under it, one slug a page",
  (href, item) => {
    const paths = pagesOf(item).map((page) => page.href);
    const deeper = paths.filter(
      (path) => path.split("/").length !== href.split("/").length + 1,
    );
    const slugs = paths.map((path) => path.split("/").pop());
    const clashes = slugs.filter((slug, i) => slugs.indexOf(slug) !== i);
    expect(deeper).toEqual([]);
    expect(clashes).toEqual([]);
  },
);
