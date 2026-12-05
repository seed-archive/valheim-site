// The site's own source files and the imports between them, read as text: for
// the tests of what reaches the browser (client-boundary, route-messages).

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

export const ROOT = new URL("..", import.meta.url).pathname;
const FOLDERS = ["app", "components", "lib"];

function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const path = join(dir, e.name);
    if (e.isDirectory()) {
      return sources(path);
    }
    return /\.tsx?$/.test(e.name) ? [path] : [];
  });
}

// Every source file, by its path from the repository's root.
export const FILES = FOLDERS.flatMap((f) => sources(join(ROOT, f))).map((f) =>
  relative(ROOT, f),
);
export const text = (file: string) => readFileSync(join(ROOT, file), "utf8");
export const isCode = (file: string) => /\.tsx?$/.test(file);
export const isClient = (file: string) =>
  /^\s*["']use client["']/.test(text(file));

// An import that reaches the browser: its line, and the file it names inside
// the repository. `import type` and imports of only types are erased.
export type Import = { line: number; target: string };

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

export function imports(file: string): Import[] {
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

// Every source file a file reaches through its imports, itself included.
export function reached(file: string, seen = new Set<string>()): Set<string> {
  if (seen.has(file) || !isCode(file)) {
    return seen;
  }
  seen.add(file);
  imports(file).forEach((i) => reached(i.target, seen));
  return seen;
}
