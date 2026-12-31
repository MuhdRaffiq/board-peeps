"use client";

import { Component, useEffect, useReducer, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  DEPTH_NAMES,
  SEA,
  SHADOW_RANGE,
  canCatch,
  canGoDeeper,
  chosenTotal,
  newTurn,
  readyDice,
  reduce,
  rollDice,
  target,
} from "@/lib/preview/fishing";
import { track } from "@/lib/track";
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
    dispatch({ type: "begin" });
  }

  if (phase === "intro") {
    return (
      <div className="bg-[#07314a] text-white">
        <div className="mx-auto flex min-h-[calc(100dvh-76px)] max-w-[760px] flex-col justify-center px-4 py-12">
          <h1 className="font-display text-[42px] leading-[1.03] font-extrabold text-balance sm:text-[60px]">
            Play one turn of {game.title}
          </h1>
          <p className="mt-4 max-w-[52ch] text-[18px] leading-relaxed font-semibold">
            You&apos;re out at sea with four dice. Pick a shadow in the water, see what it really is, and decide whether
            to spend your dice to reel it in.
          </p>
          <p className="mt-3 max-w-[52ch] text-[16px] font-semibold text-[#bfe0f2]">
            This is our own simplified version, with our own fish. The full game has much more going on.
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

  const shoal = target(turn);
  const total = chosenTotal(turn);
  const dice = readyDice(turn);
  const step = { roll: 1, choose: 2, catch: 3, done: 3 }[phase];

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
            <h2 ref={heading} tabIndex={-1} className="font-display text-[26px] leading-tight font-bold outline-none">
              Roll your dice
            </h2>
            <p className="mt-1.5 text-[16px] font-semibold">
              Dice are your strength for the day. High numbers land bigger fish.
            </p>
            <button
              onClick={() => dispatch({ type: "roll", values: rollDice() })}
              className={`mt-4 self-start ${primary}`}
              style={shadow}
            >
              Roll four dice
            </button>
          </>
        )}

        {phase === "choose" && (
          <>
            <h2 ref={heading} tabIndex={-1} className="font-display text-[26px] leading-tight font-bold outline-none">
              Pick a shadow
            </h2>
            <p className="mt-1.5 text-[16px] font-semibold" aria-live="polite">
              {DEPTH_NAMES[turn.depth]}. Your dice: {dice.map((d) => d.value).join(", ")}. Bigger shadows need more dice
              but are worth more.
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {SEA[turn.depth].map((s, i) => {
                const [lo, hi] = SHADOW_RANGE[turn.depth][s.shadow];
                return (
                  <button
                    key={i}
                    onClick={() => dispatch({ type: "flip", shoal: i })}
                    className="rounded-2xl bg-white px-1.5 py-2.5 text-[15px] leading-tight font-extrabold text-[#07314a] hover:bg-[#ffe2ae]"
                  >
                    {POSITIONS[i]}
                    <span className="mt-0.5 block text-[14px] font-bold">
                      {s.shadow}, {lo}–{hi}
                    </span>
                  </button>
                );
              })}
            </div>
            {canGoDeeper(turn) && (
              <button onClick={() => dispatch({ type: "deeper" })} className={`mt-3 self-start ${secondary}`}>
                Give up a {Math.min(...dice.map((d) => d.value))} to go deeper
              </button>
            )}
          </>
        )}

        {phase === "catch" && shoal && (
          <>
            <h2 ref={heading} tabIndex={-1} className="font-display text-[26px] leading-tight font-bold outline-none">
              {shoal.creature.name}
            </h2>
            <p className="mt-1.5 text-[16px] font-semibold">
              {canCatch(turn)
                ? `Choose dice that add up to ${shoal.creature.difficulty} or more. You lose the dice you spend.`
                : `It needs ${shoal.creature.difficulty}, and your dice can't reach that. You'll have to let it go.`}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {dice.map((d) => (
                <button
                  key={d.id}
                  aria-pressed={d.state === "chosen"}
                  aria-label={`Die showing ${d.value}`}
                  onClick={() => dispatch({ type: "toggleDie", id: d.id })}
                  className={`h-12 w-12 rounded-xl text-[20px] font-black text-[#1f2d3a] ${
                    d.state === "chosen" ? "bg-orange" : "bg-[#fffaf0]"
                  }`}
                >
                  {d.value}
                </button>
              ))}
              <span className="ml-1 text-[17px] font-extrabold" aria-live="polite">
                {total} of {shoal.creature.difficulty}
              </span>
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                onClick={() => dispatch({ type: "reel" })}
                disabled={total < shoal.creature.difficulty}
                className={primary}
                style={shadow}
              >
                Reel it in
              </button>
              <button onClick={() => dispatch({ type: "letGo" })} className={secondary}>
                Let it go
              </button>
            </div>
          </>
        )}

        {phase === "done" && shoal && (
          <>
            <h2 ref={heading} tabIndex={-1} className="font-display text-[26px] leading-tight font-bold outline-none">
              {turn.result === "caught" ? `You caught the ${shoal.creature.name.replace(/^The /, "")}!` : "It got away"}
            </h2>
            <p className="mt-1.5 text-[16px] font-semibold">
              {turn.result === "caught"
                ? `It's worth ${shoal.creature.worth}, and you have ${dice.length} ${dice.length === 1 ? "die" : "dice"} left for the rest of the day.`
                : `You lost a die, and the ${shoal.creature.name.replace(/^The /, "")} is still down there. That's fishing.`}{" "}
              In the full game you&apos;d keep going, or head to port to sell your catch.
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
                  dispatch({ type: "restart" });
                }}
                className="px-2 py-2 font-extrabold underline underline-offset-4"
              >
                Play again
              </button>
            </div>
          </>
        )}

        {phase !== "done" && (
          <Link
            href={`/shop/${game.slug}`}
            className="mt-4 inline-block self-start text-[15px] font-bold text-[#bfe0f2] underline underline-offset-4 bp:mt-8"
          >
            Skip to the game
          </Link>
        )}
      </div>
    </div>
  );
}
