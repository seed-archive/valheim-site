// How a damage type lands on a creature: more than full damage, less, or full.
// A plain module, so a server page can read the values (a "use client" module
// gives it only references).
export enum Effect {
  STRONG = "STRONG",
  WEAK = "WEAK",
  NORMAL = "NORMAL",
}
