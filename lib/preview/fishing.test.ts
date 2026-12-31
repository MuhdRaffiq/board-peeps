import test from "node:test";
import assert from "node:assert/strict";
import {
  FISH, MADNESS, SHADOW_RANGE, DIE_FACES, canGoDeeper, deal, madnessTier, newTurn, readyDice, reduce, rollDice, worthTo,
  type Action, type Deal, type Depth, type Fish, type Turn,
} from "./fishing";

const at = (depth: Depth, name: string): Fish => FISH[depth].find((f) => f.name === name)!;
const table = (over: Partial<Deal["sea"]> = {}): Deal => {
  const d = deal(() => 0.5);
  return { ...d, sea: { ...d.sea, ...over } };
};
const play = (t: Turn, ...actions: Action[]) => actions.reduce(reduce, t);
const rolled = (values: number[], d = table()) => play(newTurn(), { type: "begin", deal: d }, { type: "roll", values });

test("every fish sits inside the difficulty range its shadow promises", () => {
  for (const depth of [0, 1, 2] as Depth[])
    for (const f of FISH[depth]) {
      const [lo, hi] = SHADOW_RANGE[depth][f.size].replace("+", "–99").split("–").map(Number);
      assert.ok(f.difficulty >= lo && f.difficulty <= hi, f.name);
    }
});

test("each deal has all three sizes and a foul fish at every depth", () => {
  for (let i = 0; i < 200; i++)
    for (const pile of Object.values(deal().sea)) {
      assert.deepEqual(pile.map((f) => f.size).sort(), ["large", "medium", "small"]);
      assert.ok(pile.some((f) => f.kind === "foul"));
    }
});

test("you roll three dice, each showing a printed face", () => {
  for (let i = 0; i < 100; i++) {
    const values = rollDice();
    assert.equal(values.length, 3);
    assert.ok(values.reduce((a, b) => a + b, 0) >= 5);
    assert.ok(values.every((v) => (DIE_FACES as readonly number[]).includes(v)));
  }
});

test("a sinker costs the die you choose, and the last die can't be one", () => {
  let t = play(rolled([3, 1, 2]), { type: "deeper", die: 0 });
  assert.equal(t.depth, 1);
  assert.deepEqual(readyDice(t).map((d) => d.value), [1, 2]);
  assert.equal(play(t, { type: "deeper", die: 0 }), t, "a spent die can't be spent again");
  t = play(t, { type: "deeper", die: 1 });
  assert.equal(t.depth, 2);
  assert.equal(canGoDeeper(t), false);
  assert.equal(canGoDeeper(play(rolled([1, 1, 1]), { type: "deeper", die: 0 }, { type: "deeper", die: 1 })), false);
});

test("you can fish at your depth or shallower, never deeper", () => {
  const t = rolled([1, 2, 3]);
  assert.equal(play(t, { type: "flip", depth: 1, shoal: 0 }), t);
  const down = play(t, { type: "deeper", die: 0 });
  assert.equal(play(down, { type: "flip", depth: 0, shoal: 2 }).phase, "catch");
});

test("catching a foul fish costs dice and adds its regrets", () => {
  const cod = at(0, "Weeping Cod");
  const t = play(rolled([1, 2, 3], table({ 0: [cod, cod, cod] })), { type: "flip", depth: 0, shoal: 0 }, { type: "toggleDie", id: 2 });
  assert.equal(play(t, { type: "reel" }), t, "3 can't pay for 4");
  const done = play(t, { type: "toggleDie", id: 0 }, { type: "reel" });
  assert.equal(done.result, "caught");
  assert.deepEqual(readyDice(done).map((d) => d.value), [2]);
  assert.equal(done.regrets.length, 1);
  assert.equal(worthTo(cod, done.regrets.length), 4);
});

test("some fish give a regret just for being seen, even if you let them go", () => {
  const choir = at(2, "Hollow Choir");
  const t = play(
    rolled([1, 1, 3], table({ 2: [choir, choir, choir] })),
    { type: "deeper", die: 0 }, { type: "deeper", die: 1 }, { type: "flip", depth: 2, shoal: 0 }
  );
  assert.equal(t.regrets.length, 1);
  const gone = play(t, { type: "toggleDie", id: 2 }, { type: "letGo", die: 2 });
  assert.equal(gone.result, "escaped");
  assert.equal(gone.regrets.length, 1);
  assert.equal(readyDice(gone).length, 0);
});

test("madness follows the published table and never makes a fish worth less than zero", () => {
  assert.deepEqual([0, 1, 3, 4, 6, 7, 9, 10, 12, 13, 40].map(madnessTier), [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5]);
  assert.deepEqual(MADNESS.map((m) => m.maxDice), [4, 5, 5, 6, 7, 8]);
  assert.equal(worthTo(at(0, "Pocket Sprat"), 13), 0);
  assert.equal(worthTo(at(0, "Toothy Sock"), 0), 0);
  assert.equal(worthTo(at(2, "The Neighbour"), 13), 11);
});

test("moves out of order are ignored", () => {
  const t = newTurn();
  assert.equal(play(t, { type: "roll", values: [1, 1, 1] }, { type: "reel" }, { type: "letGo", die: 0 }), t);
});
