// Server data in the browser lives only in TanStack Query (the `react` rule →
// Server data): every read is a query, so no code fetches outside a
// `queryFn`, and a query fails on a bad answer instead of passing it on.

import { afterEach, describe, expect, it, vi } from "vitest";

import { RANKS_QUERY } from "@/lib/scan";

import { FILES, text } from "./imports";

describe("server data", () => {
  it.each(FILES.filter((f) => text(f).includes("fetch(")))(
    "%s fetches only inside a queryFn",
    (file) => {
      const src = text(file);
      const fetches = src.split("fetch(").length - 1;
      const queries = src.split("queryFn").length - 1;
      expect(fetches).toBeLessThanOrEqual(queries);
    },
  );

  // The generator's answers are the same kind of data: a seed's answer never
  // changes, so each is a query, cached for the visit.
  it("starts the generator's workers only in useMapClient", () => {
    const starters = FILES.filter((f) => text(f).includes("new MapClient("));
    expect(starters).toEqual(["components/valheim/useMapClient.ts"]);
  });

  // A call of the generator: `.call<…>(`, `.places(`, `.worlds(`.
  const ASK = /\.(call<|places\(|worlds\()/g;
  it.each(
    FILES.filter(
      (f) =>
        f !== "components/valheim/useMapClient.ts" &&
        text(f).includes("MapClient") &&
        text(f).match(ASK) !== null,
    ),
  )("%s asks the generator only inside a queryFn", (file) => {
    const src = text(file);
    const asks = src.match(ASK)!.length;
    const queries = src.split("queryFn").length - 1;
    expect(asks).toBeLessThanOrEqual(queries);
  });

  describe("the seed ranks' query", () => {
    afterEach(() => {
      vi.unstubAllGlobals();
    });

    const run = () =>
      RANKS_QUERY.queryFn({ signal: new AbortController().signal });

    it("answers the ranks file", async () => {
      const ranks = { measures: { "strip.width": 2000 } };
      vi.stubGlobal(
        "fetch",
        vi.fn(async () => new Response(JSON.stringify(ranks))),
      );
      const answer = await run();
      expect(answer).toEqual(ranks);
    });

    it("fails on an answer that is not the file", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn(async () => new Response("gone", { status: 404 })),
      );
      const answer = run();
      await expect(answer).rejects.toThrow("seed ranks: 404");
    });
  });
});
