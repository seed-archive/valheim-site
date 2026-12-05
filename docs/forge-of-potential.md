# The Forge of Potential guide and its calculator

One page answers everything about the Forge of Potential: where it stands, what goes to it, what a try takes, the
odds, what a break gives back, what decides a try, and how to raise an item without losing it. The calculator that
counts the spare copies and idols of one character is a figure of this page, not a page of its own.

## The page

- Address: `/guides/forge-of-potential` (`app/[lang]/guides/forge-of-potential/page.tsx`), in the Basics group
  of the guides menu (`GUIDE_GROUPS` in `lib/guides.ts`, label `archive.guideForge`).
- Text: `content/<locale>/guides/forge-of-potential.md`, drawn by `MarkdownGuide`. The first line is the `h1`, the
  second the bold question with its answer; the answer is the page's description (`readGuide`'s `fact`).
- Title: the message `pages.guides.meta.forge.title`.
- Numbers: `readGuide("forge-of-potential", { ...SEED_STATS, ...FORGE })`. `FORGE` (`lib/valheim/forge.ts`) gives
  `success`, `shatter`, `returned` and `top`; the distance to the forge comes from `seed-stats.json`, the idols one
  item takes (`forgeIdolsMean`, `forgeIdolsLeast`, `forgeIdolsMost`) from `guide-values.json`. Both files are
  written by the Valheim generator.
- Figures, each a line `Figure: <name>` of the Markdown, the same in every language:
  - `breakReturn`: `BreakReturnTable`, a server component; the Iron Sword's cost a level and what a break returns
    (`amountAt`, `multiplier`, `breakSum`, `breakReturn`, `putIn` in `lib/valheim/forge.ts`, tested by
    `test/forge.test.ts`).
  - `ladder`: the calculator, below.

## The calculator

`ForgeCharacter` (`components/guides/forge/ForgeCharacter.tsx`), a client component, under the heading "How many
copies and idols will my character need?".

- **Form** (React Hook Form): the idol (`IDOLS`, in the game's tier order, Battle before Protection), an item of
  that idol (`forge-items.json`, written by the Valheim generator: the item's key and name, its idol, its last
  level at a workbench `maxQuality`), and the character's creation time, optional, to the second (`CREATED`).
  Changing the idol sets the item to the idol's first one.
- **Without a time** it shows one sentence, `pages.forgeName.noTime`: the way, with no count.
- **With a time** Show asks the Valheim generator's WebAssembly (one worker of `useMapClient`,
  `docs/server-data.md`) for `forgeLadder` with the six parts of the time, the item's key, its `maxQuality` and
  `TOP_LEVEL`, in the query `["forgeLadder", item, time]`, kept for the visit: the same item and time asked again
  answer at once. The button reads "showing" while the query computes. The answer is a flat list, step by step upward: the count of tries of the
  step, then each try, 1 raises the copy and 0 breaks it (`decode`).
- **Result**: the sentence `pages.forgeName.need` (the copies to make, which is the first step's count of tries,
  and the idols to bring, the sum of all tries), then a table, a row a step: the step, its copies, and each try as
  a tick or a cross.
- A result stands for the item and the time it was computed for: changing either hides it until the next Show.
- `TOP_LEVEL` (`lib/valheim/forge.ts`) is the level the ladder climbs to; the guide's text reads it as `{{top}}`.
- Its labels are the messages `pages.forgeName.*` in each language.
- It imports no data file of the generator but `forge-items.json`, which the browser needs whole to fill the two
  lists (`docs/client-boundary.md`).

## The old address

`/tools/nidavellir`, where the calculator stood as a tool of its own, answers 308 to the guide, in the address's
language or in English (`MOVED` in `next.config.ts`, `test/redirects.test.ts`). The Tools menu, the Tools index and
the sitemap no longer list it.

## Links

The guide is linked from the Mountain chapter, How much metal a run takes, the idols' rows of the materials page and
the Bugs page. The text names the calculator "the calculator below" and "the calculator above" and never links to
its own page (`docs/seo.md` → The links).
