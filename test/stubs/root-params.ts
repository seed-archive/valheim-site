// `next/root-params` outside Next.js: its module is a placeholder the
// compiler replaces, and importing it in Node throws. Code under test that
// asks for the page's language fails here explicitly; a route handler, which
// takes its language from its address, never asks.
export async function lang(): Promise<string> {
  throw new Error("root params are not available in tests");
}
