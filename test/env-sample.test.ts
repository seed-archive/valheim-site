// `.env.sample` names every environment variable the site's code reads (the
// kit's site-code → Local environment), so a copy of it to `.env.local` runs
// the site locally. Two kinds stay out: the names Next.js and Vercel set
// themselves, and Sentry's, which live only in Vercel's Production
// environment (architecture rule → Sentry: production only).

import { readdirSync } from "node:fs";
import { expect, it } from "vitest";

import { FILES, ROOT, text } from "./imports";

// Set by the platform, never by a file: the runtime Next.js runs the code in,
// and the Vercel environment of a deploy.
const PLATFORM = ["NEXT_RUNTIME", "NEXT_PUBLIC_VERCEL_ENV"];

// The root's own source files (the Next.js config, the instrumentation and
// Sentry's files) beside the folders of `FILES`.
const ROOT_FILES = readdirSync(ROOT).filter((f) => /\.tsx?$/.test(f));

const read = [...FILES, ...ROOT_FILES].flatMap((f) =>
  [...text(f).matchAll(/process\.env\.([A-Z0-9_]+)/g)].map((m) => m[1]),
);

const named = new Set(
  [...text(".env.sample").matchAll(/^([A-Z0-9_]+)=/gm)].map((m) => m[1]),
);

it("names every variable the code reads", () => {
  const missing = [...new Set(read)].filter(
    (n) => !PLATFORM.includes(n) && !n.includes("SENTRY") && !named.has(n),
  );
  expect(missing).toEqual([]);
});

it("names no Sentry variable", () => {
  const sentry = [...named].filter((n) => n.includes("SENTRY"));
  expect(sentry).toEqual([]);
});
