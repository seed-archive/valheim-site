// The boundary between server and client code (the shared `react` rule →
// Server and client components): a page or layout is never a client file, and
// a client file never pulls in a data file it does not compute with whole,
// which would ship the file to every visitor of its page. A client file that
// computes with the whole of one (the map decodes every number the generator
// returns with generator.json) is named here, with a comment at its import
// that says why. The message catalogues are the intl provider's (#108).

import { readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import {
  FILES,
  imports,
  isClient,
  isCode,
  reached,
  ROOT,
  text,
} from "./imports";

// Every data file of the site, but the message catalogues.
const DATA = (dir: string): string[] =>
  readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((e) =>
    e.isDirectory()
      ? DATA(join(dir, e.name))
      : e.name.endsWith(".json")
        ? [join(dir, e.name)]
        : [],
  );
const DATA_FILES = DATA("lib").filter((f) => !f.startsWith("lib/i18n/"));

// The client files that compute with the whole of a data file, and which.
const WHOLE: Record<string, string[]> = {
  "components/valheim/MapScreen.tsx": ["lib/valheim/generator.json"],
  "components/valheim/useValheimMap.ts": [
    "lib/valheim/generator.json",
    "lib/valheim/places-ground.json",
    "lib/valheim/rooms-ground.json",
  ],
  "components/valheim/LootPanel.tsx": ["lib/valheim/generator.json"],
  "components/tools/seed/SeedRating.tsx": [
    "lib/valheim/generator.json",
    "lib/valheim/report.json",
  ],
  "components/tools/seed/StripReport.tsx": ["lib/valheim/report.json"],
  "components/tools/wind/WindTool.tsx": ["lib/valheim/wind.json"],
};

// Client files that still ship part of a data file whole, each waiting on its
// issue; an entry leaves when its issue is fixed.
const PENDING: Record<string, Record<string, number>> = {
  "components/tools/seed/SeedRating.tsx": {
    "lib/valheim/seed-stats.json": 116,
    "lib/valheim/guide-values.json": 116,
  },
  "components/tools/seed/StripReport.tsx": {
    "lib/valheim/seed-stats.json": 116,
    "lib/valheim/guide-values.json": 116,
  },
  "components/tools/craft/CraftTree.tsx": { "lib/valheim/icons.json": 117 },
  "components/guides/forge/ForgeCharacter.tsx": {
    "lib/valheim/icons.json": 117,
    "lib/valheim/forge-items.json": 118,
  },
};
const allowed = (file: string, data: string) =>
  (WHOLE[file] ?? []).includes(data) || data in (PENDING[file] ?? {});

// Whether a file is the data file or imports it, through any chain of
// imports.
const reaches = (file: string, data: string) =>
  file === data || reached(file).has(data);

// Each client file's imports of server code that reach a data file; an
// import of another client file is checked in that file.
function dataImports(data: string) {
  return FILES.filter(isClient).flatMap((file) =>
    imports(file)
      .filter((i) => !(isCode(i.target) && isClient(i.target)))
      .filter((i) => reaches(i.target, data))
      .map((i) => ({ file, ...i })),
  );
}

// The line just above an import is a comment.
const commented = (file: string, line: number) =>
  /^\s*\/\//.test(text(file).split("\n")[line - 2] ?? "");

describe("the client boundary", () => {
  it("never makes a page or a layout a client file", () => {
    const routes = FILES.filter((f) => /(^|\/)(page|layout)\.tsx$/.test(f));
    const actual = routes.filter(isClient);
    expect(actual).toEqual([]);
  });

  it.each(DATA_FILES)(
    "lets only the client files that compute with all of %s reach it",
    (data) => {
      const actual = dataImports(data)
        .map((i) => i.file)
        .filter((f) => !allowed(f, data));
      expect(actual).toEqual([]);
    },
  );

  it.each(DATA_FILES)("says why at every client import of %s", (data) => {
    const actual = dataImports(data)
      .filter((i) => !commented(i.file, i.line))
      .map((i) => `${i.file}:${i.line}`);
    expect(actual).toEqual([]);
  });
});
