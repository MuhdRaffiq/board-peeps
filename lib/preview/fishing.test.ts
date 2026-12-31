import test from "node:test";
import assert from "node:assert/strict";
import { SEA, SHADOW_RANGE, canCatch, canGoDeeper, newTurn, readyDice, reduce, rollDice, type Depth, type Turn } from "./fishing";

const at = (values: number[]): Turn => reduce(reduce(newTurn(), { type: "begin" }), { type: "roll", values });

test("every creature matches what its shadow promises", () => {
  for (const depth of [0, 1, 2] as Depth[])
    for (const { shadow, creature } of SEA[depth]) {
      const [lo, hi] = SHADOW_RANGE[depth][shadow];
      assert.ok(creature.difficulty >= lo && creature.difficulty <= hi, creature.name);
    }
});

test("a catch spends only the chosen dice", () => {
  let t = reduce(at([4, 2, 5, 1]), { type: "flip", shoal: 0 }); // difficulty 4
  assert.equal(reduce(t, { type: "reel" }), t, "can't reel with nothing chosen");
  t = reduce(t, { type: "toggleDie", id: 0 });
  t = reduce(t, { type: "reel" });
  assert.equal(t.result, "caught");
  assert.deepEqual(readyDice(t).map((d) => d.value), [2, 5, 1]);
});

test("letting go costs one die, the lowest, even if dice were chosen", () => {
  let t = reduce(at([4, 2, 5, 1]), { type: "flip", shoal: 2 });
  t = reduce(t, { type: "toggleDie", id: 2 });
  t = reduce(t, { type: "letGo" });
  assert.equal(t.result, "escaped");
  assert.deepEqual(readyDice(t).map((d) => d.value), [4, 2, 5]);
});

test("going deeper costs a die each time and stops at the bottom", () => {
  let t = at([4, 2, 5, 1]);
  t = reduce(reduce(t, { type: "deeper" }), { type: "deeper" });
  assert.equal(t.depth, 2);
  assert.deepEqual(readyDice(t).map((d) => d.value), [4, 5]);
  assert.equal(canGoDeeper(t), false);
  assert.equal(reduce(t, { type: "deeper" }), t);
});

test("moves out of order are ignored", () => {
  const t = newTurn();
  assert.equal(reduce(t, { type: "flip", shoal: 0 }), t);
  assert.equal(reduce(t, { type: "letGo" }), t);
  const rolled = at([1, 2, 3, 4]);
  assert.equal(reduce(rolled, { type: "roll", values: [6, 6, 6, 6] }), rolled);
});

test("the worst roll still lets you catch anything in the shallows", () => {
  const values = rollDice(() => 0.2); // all twos
  assert.equal(values.reduce((a, b) => a + b), 8);
  for (const shoal of [0, 1, 2]) assert.ok(canCatch(reduce(at(values), { type: "flip", shoal })));
});
