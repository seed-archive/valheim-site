// The boundary between server and client code (the shared `react` rule →
// Server and client components): a page or layout is never a client file, and
// a client file never pulls in the generator's large data files, which would
// ship them whole to every visitor of its page. The map and the seed tool
// decode every number the generator returns with generator.json, so they may
// import it, each with a comment at the import that says why.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = new URL("..", import.meta.url).pathname;
const FOLDERS = ["app", "components", "lib"];

// The data files no client file may reach, and the one the map and the seed
// tool may.
const CRAFT_TREE = "lib/valheim/craft-tree.json";
const GENERATOR = "lib/valheim/generator.json";

// The client files that compute with the whole of generator.json: the map's
// tiles, places and loot, and the seed tool's measures.
const MAY_IMPORT_GENERATOR = new Set([
  "components/valheim/MapScreen.tsx",
  "components/valheim/useValheimMap.ts",
  "components/valheim/LootPanel.tsx",
  "components/tools/seed/SeedRating.tsx",
]);

function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const path = join(dir, e.name);
    if (e.isDirectory()) {
      return sources(path);
    }
    return /\.tsx?$/.test(e.name) ? [path] : [];
  });
}

const FILES = FOLDERS.flatMap((f) => sources(join(ROOT, f))).map((f) =>
  relative(ROOT, f),
);
const text = (file: string) => readFileSync(join(ROOT, file), "utf8");
const isClient = (file: string) => /^\s*["']use client["']/.test(text(file));

// An import that reaches the browser: its line, and the file it names inside
// the repository. `import type` and imports of only types are erased.
type Import = { line: number; target: string };

const EXTENSIONS = ["", ".ts", ".tsx", "/index.ts", "/index.tsx"];

function resolve(from: string, spec: string): string | null {
  const base = spec.startsWith("@/")
    ? spec.slice(2)
    : spec.startsWith(".")
      ? join(from, "..", spec)
      : null;
  if (base === null) {
    return null;
  }
  const found = EXTENSIONS.map((e) => base + e).find(
    (p) => existsSync(join(ROOT, p)) && !p.endsWith("/"),
  );
  return found ?? null;
}

function imports(file: string): Import[] {
  const src = text(file);
  const out: Import[] = [];
  for (const m of src.matchAll(
    /^import\s+(type\s+)?([\s\S]*?)\s*from\s+["']([^"']+)["']/gm,
  )) {
    const [, typeOnly, names, spec] = m;
    const allTypes =
      names.startsWith("{") &&
      names
        .slice(1, -1)
        .split(",")
        .map((n) => n.trim())
        .filter(Boolean)
        .every((n) => n.startsWith("type "));
    const target = resolve(file, spec);
    if (typeOnly || allTypes || target === null) {
      continue;
    }
    out.push({ line: src.slice(0, m.index).split("\n").length, target });
  }
  return out;
}

// Whether a file is the data file or imports it, through any chain of
// imports.
function reaches(
  file: string,
  data: string,
  seen = new Set<string>(),
): boolean {
  if (file === data) {
    return true;
  }
  if (seen.has(file) || !/\.tsx?$/.test(file)) {
    return false;
  }
  seen.add(file);
  return imports(file).some((i) => reaches(i.target, data, seen));
}

// Each client file's imports of server code that reach a data file; an
// import of another client file is checked in that file.
function dataImports(data: string) {
  return FILES.filter(isClient).flatMap((file) =>
    imports(file)
      .filter((i) => !(/\.tsx?$/.test(i.target) && isClient(i.target)))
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

  it("keeps craft-tree.json out of every client file", () => {
    const actual = dataImports(CRAFT_TREE).map((i) => i.file);
    expect(actual).toEqual([]);
  });

  it("lets only the map and the seed tool reach generator.json", () => {
    const actual = dataImports(GENERATOR)
      .map((i) => i.file)
      .filter((f) => !MAY_IMPORT_GENERATOR.has(f));
    expect(actual).toEqual([]);
  });

  it("says why at every import of generator.json the map and the seed tool make", () => {
    const actual = dataImports(GENERATOR)
      .filter((i) => !commented(i.file, i.line))
      .map((i) => `${i.file}:${i.line}`);
    expect(actual).toEqual([]);
  });
});
