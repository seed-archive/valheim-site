# The section's footer

`components/archive/ArchiveFooter.tsx` is the footer of every page except the full-screen tools. It holds the
section's own links (the map, known bugs) and the archive's pages in the portal (privacy, terms, release notes,
support), in the page's language.

- It is a client component: it reads the page's language with `useParams`. Server pages render it, and so do
  three client components (`SeedRating`, `MenuIndex`, `BugsPage`).
- Under the links it shows the game version the section's data is read from. The Valheim generator writes that
  version into `lib/valheim/generator.json`. `next.config.ts` reads `gameVersion` from that file at build time and
  inlines it as `process.env.GAME_VERSION`. So the footer carries one string, never the generator's whole data
  file. After the generator writes a new version, the site must be built again to show it.
