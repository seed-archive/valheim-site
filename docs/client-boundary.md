# The client boundary

In the App Router, a `"use client"` file and everything it imports ship to the browser, data files whole. The
shared `react` rule → Server and client components says where the boundary goes. `test/client-boundary.test.ts`
holds the site to it:

- No `page.tsx` or `layout.tsx` starts with `"use client"`.
- No client file reaches `lib/valheim/craft-tree.json` through any chain of imports. The craft tree's page cuts the
  file on the server (`docs/craft-tree.md`).
- Only the map (`MapScreen`, `useValheimMap`, `LootPanel`) and the seed tool (`SeedRating`) reach
  `lib/valheim/generator.json`. They decode every number the generator returns with it, and colour the map with its
  kinds and the trees' palette. Each such import has a comment on the line above it that says why.
- The test reads the imports of `app`, `components` and `lib`. It skips `import type` and imports of types alone,
  which the compiler erases. It follows every other import into the repository's own files. An import of another
  client file is checked in that file.

`moduleUrl`, the URL of the generator's WebAssembly glue, lives in `lib/site.ts`, and `useMapClient` starts the
workers with it (`docs/server-data.md`). A tool that only starts the generator, such as the Forge of Potential,
takes its workers from that hook and never loads the data file.

A client file that must compute with a whole data file is added to `MAY_IMPORT_GENERATOR` in the test, with the
comment at its import. A file that only shows a part of the data gets that part as a prop from its server page.
