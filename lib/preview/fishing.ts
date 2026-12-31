// One simplified fishing turn. Pure state, no drawing: the 3D table and the
// picture version both read from here, so they can never disagree.
//
// The creatures, wording and numbers are our own. Keep it that way: no text,
// art or names from the published game belong in this file.

export type ShadowSize = "small" | "medium" | "large";
export type Depth = 0 | 1 | 2;

export interface Creature {
  name: string;
  difficulty: number;
  worth: number;
  color: string;
  shape: "slim" | "round" | "long";
}

export interface Shoal {
  shadow: ShadowSize;
  creature: Creature;
}

export const DEPTH_NAMES = ["The shallows", "The drop-off", "The deep"] as const;

/** What a shadow tells you before you flip, per depth. */
export const SHADOW_RANGE: Record<Depth, Record<ShadowSize, [number, number]>> = {
  0: { small: [2, 3], medium: [4, 5], large: [6, 7] },
  1: { small: [5, 6], medium: [7, 8], large: [9, 10] },
  2: { small: [8, 9], medium: [10, 12], large: [13, 15] },
};

const c = (
  name: string,
  difficulty: number,
  worth: number,
  color: string,
  shape: Creature["shape"]
): Creature => ({ name, difficulty, worth, color, shape });

export const SEA: Record<Depth, [Shoal, Shoal, Shoal]> = {
  0: [
    { shadow: "medium", creature: c("Grumbling Mackerel", 4, 2, "#5fb0c9", "slim") },
    { shadow: "small", creature: c("Pocket Sprat", 2, 1, "#f2c14e", "slim") },
    { shadow: "large", creature: c("Smug Pufferfish", 6, 3, "#f08a4b", "round") },
  ],
  1: [
    { shadow: "large", creature: c("Three-Eyed Grouper", 9, 5, "#b8574f", "round") },
    { shadow: "medium", creature: c("Whispering Eel", 7, 4, "#7bb661", "long") },
    { shadow: "small", creature: c("Lantern Minnow", 5, 3, "#ffd166", "slim") },
  ],
  2: [
    { shadow: "small", creature: c("Pale Anglerling", 8, 5, "#d9d3c7", "round") },
    { shadow: "large", creature: c("The Neighbour", 14, 9, "#8f6bb3", "long") },
    { shadow: "medium", creature: c("Hollow Sturgeon", 11, 7, "#6f8fa6", "slim") },
  ],
};

export interface Die {
  id: number;
  value: number;
  state: "ready" | "chosen" | "gone";
}

export type Phase = "intro" | "roll" | "choose" | "catch" | "done";

export interface Turn {
  phase: Phase;
  dice: Die[];
  depth: Depth;
  shoal: number | null;
  result: "caught" | "escaped" | null;
}

export type Action =
  | { type: "begin" }
  | { type: "roll"; values: number[] }
  | { type: "deeper" }
  | { type: "flip"; shoal: number }
  | { type: "toggleDie"; id: number }
  | { type: "reel" }
  | { type: "letGo" }
  | { type: "restart" };

export const DICE_COUNT = 4;

export const newTurn = (): Turn => ({
  phase: "intro",
  dice: Array.from({ length: DICE_COUNT }, (_, id) => ({ id, value: 1, state: "ready" as const })),
  depth: 0,
  shoal: null,
  result: null,
});

/** Four dice, never so low that the shallows are hopeless. */
export function rollDice(random: () => number = Math.random): number[] {
  const roll = () => Array.from({ length: DICE_COUNT }, () => 1 + Math.floor(random() * 6));
  let values = roll();
  for (let tries = 0; tries < 20 && sum(values) < 8; tries++) values = roll();
  return values;
}

export const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
export const readyDice = (t: Turn) => t.dice.filter((d) => d.state !== "gone");
export const chosenTotal = (t: Turn) => sum(t.dice.filter((d) => d.state === "chosen").map((d) => d.value));
export const target = (t: Turn): Shoal | null => (t.shoal === null ? null : SEA[t.depth][t.shoal]);
export const canCatch = (t: Turn) => {
  const shoal = target(t);
  return shoal !== null && sum(readyDice(t).map((d) => d.value)) >= shoal.creature.difficulty;
};
export const canGoDeeper = (t: Turn) => t.phase === "choose" && t.depth < 2 && readyDice(t).length > 1;

/** The lowest die is always the one worth giving up. */
function dropLowest(dice: Die[]): Die[] {
  const ready = dice.filter((d) => d.state !== "gone");
  if (ready.length === 0) return dice;
  const lowest = ready.reduce((a, b) => (b.value < a.value ? b : a));
  return dice.map((d) => (d.id === lowest.id ? { ...d, state: "gone" } : d));
}

/** Moves that don't fit the current step are ignored, so stray taps are harmless. */
export function reduce(turn: Turn, action: Action): Turn {
  switch (action.type) {
    case "restart":
      return { ...newTurn(), phase: "roll" };
    case "begin":
      return turn.phase === "intro" ? { ...turn, phase: "roll" } : turn;
    case "roll":
      if (turn.phase !== "roll") return turn;
      return { ...turn, phase: "choose", dice: turn.dice.map((d, i) => ({ ...d, value: action.values[i] })) };
    case "deeper":
      if (!canGoDeeper(turn)) return turn;
      return { ...turn, depth: (turn.depth + 1) as Depth, dice: dropLowest(turn.dice) };
    case "flip":
      if (turn.phase !== "choose" || !SEA[turn.depth][action.shoal]) return turn;
      return { ...turn, phase: "catch", shoal: action.shoal };
    case "toggleDie":
      if (turn.phase !== "catch") return turn;
      return {
        ...turn,
        dice: turn.dice.map((d) =>
          d.id !== action.id || d.state === "gone" ? d : { ...d, state: d.state === "chosen" ? "ready" : "chosen" }
        ),
      };
    case "reel": {
      const shoal = target(turn);
      if (turn.phase !== "catch" || !shoal || chosenTotal(turn) < shoal.creature.difficulty) return turn;
      return {
        ...turn,
        phase: "done",
        result: "caught",
        dice: turn.dice.map((d) => (d.state === "chosen" ? { ...d, state: "gone" } : d)),
      };
    }
    case "letGo":
      if (turn.phase !== "catch") return turn;
      return {
        ...turn,
        phase: "done",
        result: "escaped",
        dice: dropLowest(turn.dice.map((d) => (d.state === "chosen" ? { ...d, state: "ready" } : d))),
      };
  }
}
