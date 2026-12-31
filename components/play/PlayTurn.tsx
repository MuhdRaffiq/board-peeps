"use client";

import { Component, useEffect, useReducer, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  DEPTH_NAMES,
  DICE_COUNT,
  MADNESS,
  SHADOW_RANGE,
  canCatch,
  canGoDeeper,
  chosenDice,
  chosenTotal,
  deal,
  madnessTier,
  newTurn,
  reachable,
  readyDice,
  reduce,
  rollDice,
  target,
  worthTo,
  type Die,
  type Regret,
} from "@/lib/preview/fishing";
import { track } from "@/lib/track";
import { DieFace } from "@/components/play/DieFace";
import { PictureTable } from "@/components/play/PictureTable";

// The 3D code is downloaded only after someone presses Play.
const Scene = dynamic(() => import("@/components/play/Scene"), {
  ssr: false,
  loading: () => <p className="flex h-full items-center justify-center text-[17px] font-bold">Setting the table…</p>,
});

class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function canDo3D() {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return gl !== null;
  } catch {
    return false;
  }
}

const primary = "btn-hard rounded-full bg-orange px-6 py-3 text-[17px] font-black text-[#2b1a00] disabled:opacity-45";
const secondary = "rounded-full border-2 border-white/70 px-5 py-2.5 text-[16px] font-extrabold hover:bg-white hover:text-[#07314a]";
const shadow = { "--btn-shadow-color": "#8f5a00" } as React.CSSProperties;
const POSITIONS = ["Left", "Middle", "Right"];
const heading2 = "font-display text-[26px] leading-tight font-bold outline-none";
const body = "mt-1.5 text-[16px] font-semibold";

const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : "no change");
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

function DiceButtons({ dice, label, onPick, toggle = false }: { dice: Die[]; label: (d: Die) => string; onPick: (d: Die) => void; toggle?: boolean }) {
  return (
    <>
      {dice.map((d) => (
        <button
          key={d.id}
          onClick={() => onPick(d)}
          aria-label={label(d)}
          aria-pressed={toggle ? d.state === "chosen" : undefined}
          className="rounded-lg p-0.5 transition-transform hover:-translate-y-0.5"
        >
          <DieFace value={d.value} chosen={d.state === "chosen"} />
        </button>
      ))}
    </>
  );
}

function RegretsDrawn({ regrets }: { regrets: Regret[] }) {
  if (regrets.length === 0) return null;
  return (
    <div className="mt-3 rounded-2xl bg-[#6f1d10] px-4 py-3 text-[15px] font-semibold">
      <p className="font-black">You drew {plural(regrets.length, "regret")}</p>
      <ul>
        {regrets.map((r) => (
          <li key={r.text}>
            {r.text} <span className="whitespace-nowrap">Weight {r.weight}.</span>
          </li>
        ))}
      </ul>
      <p className="mt-1">At the end of the game, the player with the heaviest regrets loses a mounted fish.</p>
    </div>
  );
}

function Madness({ regrets }: { regrets: number }) {
  const tier = madnessTier(regrets);
  const m = MADNESS[tier];
  return (
    <div className="mt-4 border-t border-white/25 pt-3 text-[14px] font-bold">
      <div className="flex items-center justify-between gap-3">
        <p>
          Madness: {plural(regrets, "regret")}
        </p>
        <div className="flex gap-1" aria-hidden="true">
          {MADNESS.map((x, i) => (
            <span key={x.label} className={`h-3 w-5 rounded-[3px] ${i === tier ? "bg-orange" : "bg-white/25"}`} />
          ))}
        </div>
      </div>
      <p className="mt-1 text-[#bfe0f2]">
        Fair fish {signed(m.fair)}, foul fish {signed(m.foul)}, hold up to {m.maxDice} dice
      </p>
    </div>
  );
}

export function PlayTurn({ game }: { game: { title: string; slug: string; buying: boolean } }) {
  const [turn, dispatch] = useReducer(reduce, undefined, newTurn);
  const [mode, setMode] = useState<"3d" | "picture">("3d");
  const heading = useRef<HTMLHeadingElement>(null);
  const { phase } = turn;

  // Move focus with each step so keyboard and screen reader users follow along.
  useEffect(() => {
    if (phase !== "intro") heading.current?.focus({ preventScroll: true });
    if (phase === "done") track("preview_finish");
  }, [phase]);

  function begin() {
    if (!canDo3D()) setMode("picture");
    track("preview_start");
    dispatch({ type: "begin", deal: deal() });
  }

  if (phase === "intro") {
    return (
      <div className="bg-[#07314a] text-white">
        <div className="mx-auto flex min-h-[calc(100dvh-76px)] max-w-[760px] flex-col justify-center px-4 py-12">
          <h1 className="font-display text-[42px] leading-[1.03] font-extrabold text-balance sm:text-[60px]">
            Play one turn of {game.title}
          </h1>
          <p className="mt-4 max-w-[52ch] text-[18px] leading-relaxed font-semibold">
            You&apos;re out at sea with three dice. Pick a shadow in the water, find out what it really is, and decide
            whether it&apos;s worth your dice. Some fish leave you with regrets.
          </p>
          <p className="mt-3 max-w-[52ch] text-[16px] font-semibold text-[#bfe0f2]">
            This is one turn using the game&apos;s own rules for dice, depth and madness. The fish, art and words are
            ours. In the full game you also have rivals, a port and a week of fishing.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button onClick={begin} className={primary} style={shadow}>
              Start fishing
            </button>
            <Link href={`/shop/${game.slug}`} className="px-2 py-2 font-extrabold underline underline-offset-4">
              Skip to the game
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const fish = target(turn);
  const total = chosenTotal(turn);
  const dice = readyDice(turn);
  const step = { roll: 1, choose: 2, catch: 3, done: 3 }[phase];
  // Regrets drawn by turning the card over come first in the list.
  const seen = turn.regrets.slice(0, fish?.onReveal ?? 0);
  const caught = turn.regrets.slice(fish?.onReveal ?? 0);
  const wasted = fish ? total - fish.difficulty : 0;
  const spare = fish ? chosenDice(turn).some((d) => total - d.value >= fish.difficulty) : false;
  const modifier = fish ? MADNESS[madnessTier(turn.regrets.length)][fish.kind] : 0;

  return (
    <div className="flex h-[calc(100dvh-76px)] min-h-[560px] flex-col bg-[#07314a] text-white bp:flex-row">
      <div className="relative min-h-0 flex-1 touch-none">
        {mode === "3d" ? (
          <SceneBoundary fallback={<PictureTable turn={turn} />}>
            <Scene turn={turn} dispatch={dispatch} />
          </SceneBoundary>
        ) : (
          <PictureTable turn={turn} />
        )}
      </div>

      <div className="flex shrink-0 flex-col overflow-y-auto bg-[#0a4364] px-4 pt-4 pb-5 max-bp:max-h-[56%] bp:w-[400px] bp:justify-center bp:px-8">
        <p className="text-[14px] font-bold text-[#bfe0f2]">{phase === "done" ? "Your turn is over" : `Step ${step} of 3`}</p>

        {phase === "roll" && (
          <>
            <h2 ref={heading} tabIndex={-1} className={heading2}>
              Roll your dice
            </h2>
            <p className={body}>
              You start with {DICE_COUNT} four-sided dice, each showing 1 to 3. They&apos;re your strength for the whole
              day, and a die you spend is gone until tomorrow.
            </p>
            <button
              onClick={() => dispatch({ type: "roll", values: rollDice() })}
              className={`mt-4 self-start ${primary}`}
              style={shadow}
            >
              Roll the dice
            </button>
          </>
        )}

        {phase === "choose" && (
          <>
            <h2 ref={heading} tabIndex={-1} className={heading2}>
              Pick a shadow
            </h2>
            <p className={body} aria-live="polite">
              Your dice: {dice.map((d) => d.value).join(", ")}. The numbers below are what a fish that size can cost.
              You can fish at your depth or shallower.
            </p>
            {[...reachable(turn)].reverse().map((depth) => (
              <div key={depth} className="mt-3">
                <p className="text-[14px] font-bold text-[#bfe0f2]">{DEPTH_NAMES[depth]}</p>
                <div className="mt-1 grid grid-cols-3 gap-2">
                  {turn.sea[depth].map((f, i) => (
                    <button
                      key={i}
                      onClick={() => dispatch({ type: "flip", depth, shoal: i })}
                      className="rounded-2xl bg-white px-1.5 py-2 text-[15px] leading-tight font-extrabold text-[#07314a] hover:bg-[#ffe2ae]"
                    >
                      {POSITIONS[i]}
                      <span className="mt-0.5 block text-[14px] font-bold">
                        {f.size}, {SHADOW_RANGE[depth][f.size]}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
            {canGoDeeper(turn) && (
              <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1">
                <p className="mr-1 max-w-[17ch] text-[15px] leading-snug font-bold">
                  Or spend a die to go deeper, where fish are worth more
                </p>
                <DiceButtons
                  dice={dice}
                  label={(d) => `Spend the ${d.value} to go deeper`}
                  onPick={(d) => dispatch({ type: "deeper", die: d.id })}
                />
              </div>
            )}
          </>
        )}

        {phase === "catch" && fish && (
          <>
            <h2 ref={heading} tabIndex={-1} className={heading2}>
              {fish.name}
            </h2>
            <p className="text-[15px] font-bold text-[#bfe0f2]">
              {fish.kind === "foul" ? "Foul fish" : "Fair fish"}, costs {fish.difficulty}, worth {fish.worth}
              {fish.onCatch > 0 && `, gives ${plural(fish.onCatch, "regret")} if caught`}
            </p>
            <RegretsDrawn regrets={seen} />
            {canCatch(turn) ? (
              <>
                <p className={body}>Tap dice that add up to {fish.difficulty} or more. You don&apos;t get change.</p>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <DiceButtons
                    toggle
                    dice={dice}
                    label={(d) => `Die showing ${d.value}`}
                    onPick={(d) => dispatch({ type: "toggleDie", id: d.id })}
                  />
                  <span className="ml-2 text-[17px] font-extrabold" aria-live="polite">
                    {total} of {fish.difficulty}
                    {wasted > 0 && (
                      <span className="block text-[14px] text-[#ffd08a]">
                        {spare ? "You could spend fewer dice" : `${wasted} will be wasted`}
                      </span>
                    )}
                  </span>
                </div>
                <button
                  onClick={() => dispatch({ type: "reel" })}
                  disabled={total < fish.difficulty}
                  className={`mt-3 self-start ${primary}`}
                  style={shadow}
                >
                  Reel it in
                </button>
              </>
            ) : (
              <p className={body}>Your dice can&apos;t reach {fish.difficulty}, so this one gets away.</p>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1">
              <p className="mr-1 max-w-[17ch] text-[15px] leading-snug font-bold">
                {canCatch(turn) ? "Or let it go: lose one die, draw a Dink" : "Choose a die to lose. You draw a Dink"}
              </p>
              <DiceButtons
                dice={dice.map((d) => ({ ...d, state: "ready" }))}
                label={(d) => `Let it go and lose the ${d.value}`}
                onPick={(d) => dispatch({ type: "letGo", die: d.id })}
              />
            </div>
          </>
        )}

        {phase === "done" && fish && (
          <>
            <h2 ref={heading} tabIndex={-1} className={heading2}>
              {turn.result === "caught" ? `You caught the ${fish.name.replace(/^The /, "")}!` : "It got away"}
            </h2>
            {turn.result === "caught" ? (
              <>
                <RegretsDrawn regrets={caught} />
                <p className={body}>
                  The card says {fish.worth}. With {plural(turn.regrets.length, "regret")}, {fish.kind} fish get{" "}
                  {signed(modifier)}, so it&apos;s worth <strong className="font-black">{worthTo(fish, turn.regrets.length)}</strong>{" "}
                  to you now.
                </p>
              </>
            ) : (
              <p className={body}>
                The {fish.name.replace(/^The /, "")} stays face up for anyone to try. You drew a Dink:{" "}
                <strong className="font-black">{turn.dink.name}</strong>. {turn.dink.text}
              </p>
            )}
            <p className={body}>
              {dice.length > 0
                ? `You have ${plural(dice.length, "die", "dice")} left to cast again.`
                : "You're out of dice for the day."}{" "}
              Next would be port, to sell fish and buy better dice.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Link
                href={`/shop/${game.slug}#request`}
                onClick={() => track("preview_to_game")}
                className={primary}
                style={shadow}
              >
                {game.buying ? "Request to buy" : "Tell me when it's in stock"}
              </Link>
              <Link href={`/shop/${game.slug}`} onClick={() => track("preview_to_game")} className={secondary}>
                Read our take
              </Link>
              <button
                onClick={() => {
                  track("preview_start");
                  dispatch({ type: "restart", deal: deal() });
                }}
                className="px-2 py-2 font-extrabold underline underline-offset-4"
              >
                Play again
              </button>
            </div>
          </>
        )}

        <Madness regrets={turn.regrets.length} />

        {phase !== "done" && (
          <Link
            href={`/shop/${game.slug}`}
            className="mt-3 inline-block self-start text-[15px] font-bold text-[#bfe0f2] underline underline-offset-4 bp:mt-6"
          >
            Skip to the game
          </Link>
        )}
      </div>
    </div>
  );
}
