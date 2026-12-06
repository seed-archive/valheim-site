// Each page's client part gets only the messages its route uses (#108): the
// root layout gives the global namespaces (`GLOBAL_MESSAGES`), and a page adds
// its own with `MessagesProvider` and `messagesOf([...])`. Every namespace a
// client file the page reaches names must be among them, or the page shows a
// message's id instead of its text.

import { describe, expect, it } from "vitest";

import { GLOBAL_MESSAGES } from "@/lib/i18n";

import { FILES, isClient, reached, text } from "./imports";

const PAGES = FILES.filter((f) => /(^|\/)page\.tsx$/.test(f));

// The messages a client file names, as far as their id is written out:
// `archive.…`, or `pages.<page>.…` (an id built from a template keeps the part
// before its first hole).
const named = (file: string) =>
  [...text(file).matchAll(/["'`]((?:archive|pages\.[a-zA-Z]+)\.[\w.]*)/g)].map(
    (m) => m[1].replace(/\.$/, ""),
  );

// The namespaces a server file gives its client part.
const given = (file: string) =>
  [...text(file).matchAll(/messagesOf\(\[([^\]]*)\]\)/g)].flatMap((m) =>
    [...m[1].matchAll(/["']([^"']+)["']/g)].map((s) => s[1]),
  );

// Whether a given path covers a message: the same, or a part above it.
const covers = (path: string, id: string) =>
  id === path || id.startsWith(`${path}.`);

describe("the messages of each route", () => {
  it.each(PAGES)("%s gives every namespace its client part names", (page) => {
    const files = [...reached(page)];
    const give = [
      ...GLOBAL_MESSAGES,
      ...files.filter((f) => !isClient(f)).flatMap(given),
    ];
    const missing = [...new Set(files.filter(isClient).flatMap(named))].filter(
      (ns) => !give.some((path) => covers(path, ns)),
    );
    expect(missing).toEqual([]);
  });

  // The shared index reads its entries' sentences, ids it does not name in
  // the site's code: an index page gives them by `indexLines`.
  it.each(PAGES.filter((p) => text(p).includes("<MenuIndex")))(
    "%s gives its index's sentences",
    (page) => {
      const gives = /messagesOf\(indexLines\(/.test(text(page));
      expect(gives).toEqual(true);
    },
  );
});
