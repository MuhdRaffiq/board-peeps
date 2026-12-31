// One guided turn at sea. Pure state, no drawing: the 3D table and the picture
// version both read from here, so they can never disagree.
//
// The numbers and order of play follow the published Deep Regrets rulebook:
// starting dice, difficulty ranges, the madness table, sinkers, paying and Dinks.
// The fish, the regrets, the Dinks and all wording are our own. Keep it that way
// until the publisher agrees: no card text or art from the game belongs here.
//
// Left out on purpose: Can of Worms, Lifeboat, Life Preserver, rods and reels,
// eating fish, other players, and Port.

export type Size = "small" | "medium" | "large";
export type Depth = 0 | 1 | 2;
export type Kind = "fair" | "foul";

export interface Fish {
  name: string;
  size: Size;
  kind: Kind;
  difficulty: number;
  worth: number;
  /** Regret cards drawn when the card is turned over, and when the fish is caught. */
  onReveal: number;
  onCatch: number;
  color: string;
  shape: "slim" | "round" | "long";
}

export interface Regret {
  text: string;
  weight: number;
}

export interface Dink {
  name: string;
  text: string;
}

export const DEPTH_NAMES = ["Depth 1", "Depth 2", "Depth 3"] as const;
const DEPTHS: Depth[] = [0, 1, 2];

/** What the shadow on a card's back tells you, per depth. The deepest large fish have no upper limit. */
export const SHADOW_RANGE: Record<Depth, Record<Size, string>> = {
  0: { small: "0–2", medium: "1–3", large: "2–4" },
  1: { small: "1–3", medium: "2–4", large: "3–5" },
  2: { small: "2–4", medium: "3–5", large: "4+" },
};

const fish = (
  size: Size,
  kind: Kind,
  name: string,
  difficulty: number,
  worth: number,
  color: string,
  shape: Fish["shape"],
  onCatch = 0,
  onReveal = 0
): Fish => ({ size, kind, name, difficulty, worth, color, shape, onCatch, onReveal });

export const FISH: Record<Depth, Fish[]> = {
  0: [
    fish("small", "fair", "Pocket Sprat", 1, 1, "#f2c14e", "slim"),
    fish("small", "foul", "Toothy Sock", 1, 2, "#9bbf4d", "long", 1),
    fish("medium", "fair", "Grumbling Mackerel", 2, 3, "#5fb0c9", "slim"),
    fish("medium", "foul", "Gossiping Snapper", 3, 4, "#c4668a", "round", 1),
    fish("large", "fair", "Smug Pufferfish", 3, 4, "#f08a4b", "round"),
    fish("large", "foul", "Weeping Cod", 4, 5, "#7bb661", "slim", 1),
  ],
  1: [
    fish("small", "fair", "Lantern Minnow", 2, 3, "#ffd166", "slim"),
    fish("small", "foul", "Borrowed Glove", 3, 5, "#a5b84a", "round", 2),
    fish("medium", "fair", "Tax-Free Tuna", 4, 5, "#6f9fd8", "slim"),
    fish("medium", "foul", "Three-Eyed Grouper", 3, 5, "#b8574f", "round", 1),
    fish("large", "fair", "Retired Swordfish", 5, 6, "#7fa7b5", "long"),
    fish("large", "foul", "The Landlord", 5, 7, "#6d8f3a", "long", 2),
  ],
  2: [
    fish("small", "fair", "Blind Candlefish", 3, 5, "#ffe3a3", "slim"),
    fish("small", "foul", "Pale Anglerling", 2, 6, "#d9d3c7", "round", 2),
    fish("medium", "fair", "Glass Sturgeon", 4, 7, "#9ad1e0", "slim"),
    fish("medium", "foul", "Hollow Choir", 3, 7, "#8fae5b", "round", 1, 1),
    fish("large", "fair", "Old Moonback", 5, 8, "#8d9fc9", "round"),
    fish("large", "foul", "The Neighbour", 5, 9, "#8f6bb3", "long", 2, 1),
  ],
};

const REGRETS: Regret[] = [
  { text: "You never wrote home.", weight: 2 },
  { text: "You left the stove on.", weight: 1 },
  { text: "You told the cat it was adopted.", weight: 0 },
  { text: "You know what you did at the harbour.", weight: 3 },
  { text: "You laughed at the wrong funeral.", weight: 2 },
  { text: "You read the instructions last.", weight: 1 },
];

const DINKS: Dink[] = [
  { name: "Soggy bait", text: "It makes a later fish a little easier to catch." },
  { name: "Bent coupon", text: "It gets you a small discount back at port." },
];

/** The real madness table: more regrets mean more dice, and a taste for foul fish. */
export const MADNESS = [
  { from: 0, label: "0", fair: 2, foul: -2, maxDice: 4 },
  { from: 1, label: "1–3", fair: 1, foul: -1, maxDice: 5 },
  { from: 4, label: "4–6", fair: 1, foul: 0, maxDice: 5 },
  { from: 7, label: "7–9", fair: 0, foul: 1, maxDice: 6 },
  { from: 10, label: "10–12", fair: -1, foul: 1, maxDice: 7 },
  { from: 13, label: "13+", fair: -2, foul: 2, maxDice: 8 },
] as const;

export const madnessTier = (regrets: number) => MADNESS.findLastIndex((m) => regrets >= m.from);

/** What a fish is worth to someone carrying this many regrets. Never below zero. */
export const worthTo = (f: Fish, regrets: number) => Math.max(0, f.worth + MADNESS[madnessTier(regrets)][f.kind]);

// Starting dice are four-sided posts printed 1 to 3. Photos show the 1, 2 and 3;
// the repeated 1 is our assumption until someone checks a real die.
export const DIE_FACES = [1, 1, 2, 3] as const;
export const DICE_COUNT = 3;

export interface Die {
  id: number;
  value: number;
  state: "ready" | "chosen" | "gone";
}

export type Phase = "intro" | "roll" | "choose" | "catch" | "done";

export interface Deal {
  sea: Record<Depth, Fish[]>;
  regretDeck: Regret[];
  dink: Dink;
}

export interface Turn extends Deal {
  phase: Phase;
  dice: Die[];
  /** How deep the boat's line is. You can fish here or anywhere shallower. */
  depth: Depth;
  hook: { depth: Depth; shoal: number } | null;
  regrets: Regret[];
  result: "caught" | "escaped" | null;
}

export type Action =
  | { type: "begin" | "restart"; deal: Deal }
  | { type: "roll"; values: number[] }
  | { type: "deeper"; die: number }
  | { type: "flip"; depth: Depth; shoal: number }
  | { type: "toggleDie"; id: number }
  | { type: "reel" }
  | { type: "letGo"; die: number };

type Random = () => number;

function shuffle<T>(items: readonly T[], random: Random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** One small, one medium and one large fish per depth, with at least one foul one. */
function dealDepth(depth: Depth, random: Random): Fish[] {
  const foulSize = Math.floor(random() * 3);
  const picks = (["small", "medium", "large"] as const).map((size, i) => {
    const kind: Kind = i === foulSize || random() < 0.4 ? "foul" : "fair";
    return FISH[depth].find((f) => f.size === size && f.kind === kind)!;
  });
  return shuffle(picks, random);
}

export const deal = (random: Random = Math.random): Deal => ({
  sea: { 0: dealDepth(0, random), 1: dealDepth(1, random), 2: dealDepth(2, random) },
  regretDeck: shuffle(REGRETS, random),
  dink: DINKS[Math.floor(random() * DINKS.length)],
});

const start = (phase: Phase, dealt: Deal): Turn => ({
  ...dealt,
  phase,
  dice: Array.from({ length: DICE_COUNT }, (_, id) => ({ id, value: 1, state: "ready" as const })),
  depth: 0,
  hook: null,
  regrets: [],
  result: null,
});

// The intro is rendered on the server too, so it can't be random.
export const newTurn = (): Turn => start("intro", deal(() => 0.5));

/** Real rolls, except that a very poor first roll is thrown again so nobody's only turn is hopeless. */
export function rollDice(random: Random = Math.random): number[] {
  const roll = () => Array.from({ length: DICE_COUNT }, () => DIE_FACES[Math.floor(random() * DIE_FACES.length)]);
  let values = roll();
  for (let tries = 0; tries < 20 && values.reduce((a, b) => a + b, 0) < 5; tries++) values = roll();
  return values;
}

const sum = (dice: Die[]) => dice.reduce((total, d) => total + d.value, 0);
export const readyDice = (t: Turn) => t.dice.filter((d) => d.state !== "gone");
export const chosenDice = (t: Turn) => t.dice.filter((d) => d.state === "chosen");
export const chosenTotal = (t: Turn) => sum(chosenDice(t));
export const target = (t: Turn): Fish | null => (t.hook ? t.sea[t.hook.depth][t.hook.shoal] : null);
export const reachable = (t: Turn): Depth[] => DEPTHS.filter((d) => d <= t.depth);
export const canCatch = (t: Turn) => {
  const f = target(t);
  return f !== null && sum(readyDice(t)) >= f.difficulty;
};
/** You need a die left to fish with, so the last one can't be a sinker. */
export const canGoDeeper = (t: Turn) => t.phase === "choose" && t.depth < 2 && readyDice(t).length > 1;

const isReady = (t: Turn, id: number) => readyDice(t).some((d) => d.id === id);
const spend = (dice: Die[], ids: number[]): Die[] =>
  dice.map((d) => (ids.includes(d.id) ? { ...d, state: "gone" } : d.state === "chosen" ? { ...d, state: "ready" } : d));
const drawRegrets = (t: Turn, count: number): Turn => ({
  ...t,
  regrets: [...t.regrets, ...t.regretDeck.slice(0, count)],
  regretDeck: t.regretDeck.slice(count),
});

/** Moves that don't fit the current step are ignored, so stray taps are harmless. */
export function reduce(turn: Turn, action: Action): Turn {
  switch (action.type) {
    case "restart":
      return start("roll", action.deal);
    case "begin":
      return turn.phase === "intro" ? start("roll", action.deal) : turn;
    case "roll":
      if (turn.phase !== "roll") return turn;
      return { ...turn, phase: "choose", dice: turn.dice.map((d, i) => ({ ...d, value: action.values[i] })) };
    case "deeper":
      if (!canGoDeeper(turn) || !isReady(turn, action.die)) return turn;
      return { ...turn, depth: (turn.depth + 1) as Depth, dice: spend(turn.dice, [action.die]) };
    case "flip": {
      const f = turn.sea[action.depth]?.[action.shoal];
      if (turn.phase !== "choose" || action.depth > turn.depth || !f) return turn;
      return drawRegrets({ ...turn, phase: "catch", hook: { depth: action.depth, shoal: action.shoal } }, f.onReveal);
    }
    case "toggleDie":
      if (turn.phase !== "catch") return turn;
      return {
        ...turn,
        dice: turn.dice.map((d) =>
          d.id !== action.id || d.state === "gone" ? d : { ...d, state: d.state === "chosen" ? "ready" : "chosen" }
        ),
      };
    case "reel": {
      const f = target(turn);
      if (turn.phase !== "catch" || !f || chosenTotal(turn) < f.difficulty) return turn;
      const paid = { ...turn, dice: spend(turn.dice, chosenDice(turn).map((d) => d.id)) };
      return drawRegrets({ ...paid, phase: "done", result: "caught" }, f.onCatch);
    }
    case "letGo":
      if (turn.phase !== "catch" || !isReady(turn, action.die)) return turn;
      return { ...turn, phase: "done", result: "escaped", dice: spend(turn.dice, [action.die]) };
  }
}
