import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { FISH_PATH } from "@/components/play/fishPath";
import { MADNESS, type Depth, type Fish, type Size } from "@/lib/preview/fishing";

// Every printed surface on the table is drawn here, in our own style.
//
// When the publisher sends their files, put them in /public and name them below:
// a picture listed here replaces our drawing, and nothing else has to change.
// Keys: "sea-board", "player-board", "madness-board", "dink-back", "regret-back",
// "back-1-small" (depth and size), and "fish-<name in lower case>".
const PUBLISHER_ART: Record<string, string> = {};

type Ctx = CanvasRenderingContext2D;
type Draw = (ctx: Ctx, w: number, h: number) => void;

const DISPLAY = '"Baloo 2", sans-serif';
const TEXT = '"Nunito", sans-serif';
const INK = "#14212c";

/** A printed surface: the publisher's picture if we have one, otherwise our drawing. */
export function useArt(key: string, w: number, h: number, draw: Draw) {
  const texture = useMemo(() => {
    let t: THREE.Texture;
    if (PUBLISHER_ART[key]) {
      t = new THREE.TextureLoader().load(PUBLISHER_ART[key]);
    } else {
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      draw(canvas.getContext("2d")!, w, h);
      t = new THREE.CanvasTexture(canvas);
    }
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` stands for everything `draw` depends on
  }, [key, w, h]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

/** Same speckle every time, so nothing shimmers between renders. */
function speckle(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function text(ctx: Ctx, value: string, x: number, y: number, size: number, color: string, font = DISPLAY, weight = 800) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(value, x, y);
}

/** The fine woven finish printed cards have. */
function linen(ctx: Ctx, w: number, h: number) {
  ctx.lineWidth = 1;
  for (const [color, step, across] of [["rgba(255,255,255,.07)", 4, true], ["rgba(0,0,0,.08)", 4, false]] as const) {
    ctx.strokeStyle = color;
    ctx.beginPath();
    for (let i = 0; i < (across ? h : w); i += step) {
      ctx.moveTo(across ? 0 : i, across ? i : 0);
      ctx.lineTo(across ? w : i, across ? i : h);
    }
    ctx.stroke();
  }
}

function waves(ctx: Ctx, x0: number, x1: number, y0: number, y1: number, gap: number, color: string) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  for (let y = y0, row = 0; y < y1; y += gap, row++) {
    ctx.beginPath();
    for (let x = x0; x <= x1; x += 8) ctx.lineTo(x, y + Math.sin(x / 38 + row * 1.7) * 7 + Math.sin(x / 90 + row) * 5);
    ctx.stroke();
  }
}

function vertical(ctx: Ctx, h: number, stops: [number, string][]) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  stops.forEach(([at, color]) => g.addColorStop(at, color));
  return g;
}

function dashed(ctx: Ctx, x: number, y: number, w: number, h: number, r: number, color: string, width = 4) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash([14, 9]);
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.stroke();
  ctx.restore();
}

/** The table: dark planks. */
export const drawTable: Draw = (ctx, w, h) => {
  const rand = speckle(7);
  const planks = 7;
  for (let i = 0; i < planks; i++) {
    const y = (i * h) / planks;
    ctx.fillStyle = ["#4a3426", "#523a2a", "#453023", "#4e3728"][i % 4];
    ctx.fillRect(0, y, w, h / planks);
    for (let k = 0; k < 38; k++) {
      ctx.strokeStyle = `rgba(${rand() > 0.5 ? "20,10,4" : "140,105,78"},${0.06 + rand() * 0.12})`;
      ctx.lineWidth = 1 + rand() * 2;
      const gy = y + rand() * (h / planks);
      ctx.beginPath();
      ctx.moveTo(rand() * w, gy);
      ctx.bezierCurveTo(rand() * w, gy + 6, rand() * w, gy - 6, rand() * w, gy + 3);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(0,0,0,.5)";
    ctx.fillRect(0, y, w, 4);
  }
};

/** Where things sit on the sea board, in table units. The drawing and the 3D pieces share this. */
export const SEA_BOARD = { w: 6, d: 7.3, cols: [-1.2, 0.35, 1.9], rows: [-1.5, 0.45, 2.4], card: { w: 1.2, h: 1.66 } };

export const drawSeaBoard: Draw = (ctx, w, h) => {
  const u = w / SEA_BOARD.w;
  const X = (x: number) => (x + SEA_BOARD.w / 2) * u;
  const Y = (z: number) => (z + SEA_BOARD.d / 2) * u;
  const surface = Y(-2.52);
  // Sky at dawn.
  const sky = ctx.createLinearGradient(0, 0, 0, surface);
  sky.addColorStop(0, "#f6a55b");
  sky.addColorStop(1, "#ffe1a8");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, surface + 30);
  ctx.fillStyle = "rgba(255,255,255,.55)";
  for (const [cx, cy, s] of [[0.14, 0.4, 1], [0.44, 0.28, 1.3], [0.62, 0.62, 0.8]]) {
    ctx.beginPath();
    for (const [dx, dy, r] of [[-46, 6, 22], [-12, -8, 32], [28, 2, 26], [58, 10, 15]])
      ctx.ellipse(w * cx + dx * s, surface * cy + dy * s, r * s, r * s * 0.7, 0, 0, 7);
    ctx.fill();
  }
  // Water, darker with each depth.
  const water = ctx.createLinearGradient(0, surface, 0, h);
  [[0, "#59c1dc"], [0.27, "#3a9fc6"], [0.36, "#2377a6"], [0.6, "#175784"], [0.7, "#0e3d62"], [1, "#06223b"]].forEach(([at, c]) =>
    water.addColorStop(at as number, c as string)
  );
  ctx.fillStyle = water;
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let x = 0; x <= w; x += 8) ctx.lineTo(x, surface + Math.sin(x / 34) * 9);
  ctx.lineTo(w, h);
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 7;
  ctx.beginPath();
  for (let x = 0; x <= w; x += 8) ctx.lineTo(x, surface + Math.sin(x / 34) * 9);
  ctx.stroke();
  waves(ctx, 0, w, surface + 34, h, 46, "rgba(255,255,255,.13)");
  // Weed, bubbles and passing shoals.
  const rand = speckle(23);
  for (let i = 0; i < 46; i++) {
    ctx.strokeStyle = `rgba(255,255,255,${0.12 + rand() * 0.22})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(rand() * w, surface + 40 + rand() * (h - surface - 60), 3 + rand() * 9, 0, 7);
    ctx.stroke();
  }
  for (let i = 0; i < 9; i++) {
    const x = rand() * w;
    ctx.strokeStyle = "rgba(3,24,40,.55)";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, h);
    ctx.bezierCurveTo(x - 40, h - 70, x + 40, h - 120, x + rand() * 40 - 20, h - 150 - rand() * 90);
    ctx.stroke();
  }
  const fish = new Path2D(FISH_PATH);
  for (let i = 0; i < 26; i++) {
    ctx.save();
    ctx.translate(rand() * w, surface + 70 + rand() * (h - surface - 120));
    const s = 0.22 + rand() * 0.3;
    ctx.scale(rand() > 0.5 ? s : -s, s);
    ctx.fillStyle = "rgba(3,24,40,.3)";
    ctx.fill(fish);
    ctx.restore();
  }
  // Slots.
  const cw = (SEA_BOARD.card.w + 0.16) * u;
  const ch = (SEA_BOARD.card.h + 0.16) * u;
  SEA_BOARD.rows.forEach((z, depth) => {
    SEA_BOARD.cols.forEach((x) => {
      dashed(ctx, X(x) - cw / 2, Y(z) - ch / 2, cw, ch, 18, "rgba(255,255,255,.75)");
      text(ctx, `Depth ${depth + 1}`, X(x), Y(z), 30, "rgba(255,255,255,.85)");
    });
    ctx.fillStyle = "rgba(255,255,255,.9)";
    ctx.beginPath();
    ctx.arc(X(-2.42), Y(z) + 74, 25, 0, 7);
    ctx.fill();
    text(ctx, String(depth + 1), X(-2.42), Y(z) + 77, 34, "#0b4a72");
  });
  ctx.strokeStyle = "rgba(255,255,255,.55)";
  ctx.lineWidth = 4;
  ctx.setLineDash([4, 12]);
  ctx.beginPath();
  ctx.moveTo(X(-2.42), Y(-1.5) + 104);
  ctx.lineTo(X(-2.42), Y(2.4) + 44);
  ctx.stroke();
  ctx.setLineDash([]);
  dashed(ctx, X(1.9) - 0.64 * u, Y(-3.08) - 0.44 * u, 1.28 * u, 0.88 * u, 14, "rgba(70,35,10,.6)");
  linen(ctx, w, h);
};

export const PLAYER_BOARD = { w: 4.6, d: 1.95, fresh: -0.37, spent: 1.42 };

export const drawPlayerBoard: Draw = (ctx, w, h) => {
  const u = w / PLAYER_BOARD.w;
  const X = (x: number) => (x + PLAYER_BOARD.w / 2) * u;
  ctx.fillStyle = vertical(ctx, h, [[0, "#1b9cc9"], [1, "#0b6f9f"]]);
  ctx.fillRect(0, 0, w, h);
  waves(ctx, 0, w, 20, h, 34, "rgba(255,255,255,.08)");
  // Three places for prize fish, along the top edge.
  ["×2", "×3", "×2"].forEach((label, i) => {
    const x = X(-1.05) + i * 1.13 * u;
    ctx.fillStyle = "#fff8e6";
    ctx.beginPath();
    ctx.roundRect(x, -14, 1.03 * u, 0.36 * u + 14, 12);
    ctx.fill();
    text(ctx, `Prize fish ${label}`, x + 0.515 * u, 0.19 * u, 25, "#0b4a72");
  });
  for (const [label, x] of [["Fresh", PLAYER_BOARD.fresh], ["Spent", PLAYER_BOARD.spent]] as const) {
    ctx.fillStyle = label === "Fresh" ? "rgba(255,255,255,.2)" : "rgba(2,30,48,.28)";
    ctx.beginPath();
    ctx.roundRect(X(x) - 0.86 * u, 0.47 * u, 1.72 * u, 1.37 * u, 16);
    ctx.fill();
    dashed(ctx, X(x) - 0.86 * u, 0.47 * u, 1.72 * u, 1.37 * u, 16, "rgba(255,255,255,.8)");
    text(ctx, label, X(x), 0.6 * u, 29, "#ffffff");
  }
  // Our own angler: a sou'wester, a beard and not much else.
  ctx.save();
  ctx.translate(X(-1.77), h * 0.6);
  ctx.lineJoin = "round";
  ctx.lineWidth = 6;
  ctx.strokeStyle = INK;
  const part = (color: string, d: string) => {
    const p = new Path2D(d);
    ctx.fillStyle = color;
    ctx.fill(p);
    ctx.stroke(p);
  };
  part("#e9a400", "M-88 190Q-92 92-34 78L34 78Q92 92 88 190Z");
  part("#e8b48c", "M-46-22L46-22L42 44L-42 44Z");
  part("#f4efe2", "M-52 6Q-60 96 0 112Q60 96 52 6Q28 34 0 24Q-28 34-52 6Z");
  part("#f7b500", "M-84-14Q-66-34-50-38Q-46-110 0-112Q46-110 50-38Q66-34 84-14Q0-44-84-14Z");
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(-18, -4, 5, 0, 7);
  ctx.arc(18, -4, 5, 0, 7);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-14, 52);
  ctx.quadraticCurveTo(0, 44, 14, 52);
  ctx.stroke();
  ctx.restore();
  linen(ctx, w, h);
};

export const MADNESS_BOARD = { size: 1.95, top: 0.5, row: 0.232, cubeX: -0.72 };

export const drawMadnessBoard: Draw = (ctx, w, h) => {
  const u = w / MADNESS_BOARD.size;
  ctx.fillStyle = vertical(ctx, h, [[0, "#4a1210"], [1, "#1d0808"]]);
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "rgba(255,120,90,.16)";
  ctx.lineWidth = 9;
  for (let r = 40; r < w * 1.2; r += 34) {
    ctx.beginPath();
    ctx.arc(w * 0.16, h * 0.1, r, 0, 7);
    ctx.stroke();
  }
  text(ctx, "Madness", w * 0.27, 0.17 * u, 58, "#ffe9d6");
  const cols: [string, number][] = [["Regrets", 0.8], ["Fair", 1.14], ["Foul", 1.44], ["Dice", 1.75]];
  cols.forEach(([label, x]) => text(ctx, label, x * u, 0.38 * u, 25, "#ffd9c4", TEXT, 900));
  const sign = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : "0");
  MADNESS.forEach((m, i) => {
    const y = (MADNESS_BOARD.top + i * MADNESS_BOARD.row) * u;
    const box = (x: number, width: number, bg: string, label: string, color: string) => {
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.roundRect((x - width / 2) * u, y, width * u, 0.205 * u, 7);
      ctx.fill();
      text(ctx, label, x * u, y + 0.112 * u, 34, color, TEXT, 900);
    };
    ctx.fillStyle = "#120404";
    ctx.beginPath();
    ctx.roundRect(0.1 * u, y, 0.42 * u, 0.205 * u, 7);
    ctx.fill();
    box(0.8, 0.42, "#a52a1d", m.label, "#ffffff");
    box(1.14, 0.26, "#1d6fae", sign(m.fair), "#ffffff");
    box(1.44, 0.26, "#3f6b1c", sign(m.foul), "#ffffff");
    box(1.75, 0.26, "#d9ceb4", String(m.maxDice), INK);
  });
  linen(ctx, w, h);
};

const SEA_INK = [
  ["#6fd0e6", "#2a93bd"],
  ["#2f8bbb", "#14557f"],
  ["#1a5380", "#07243c"],
];
/** Small shadows hide behind the numeral, medium ones nearly fill the card, large ones run off it. */
const SHADOW_WIDTH: Record<Size, number> = { small: 0.44, medium: 0.88, large: 1.5 };

export function drawBack(ctx: Ctx, w: number, h: number, depth: Depth, size: Size) {
  const [light, dark] = SEA_INK[depth];
  ctx.fillStyle = vertical(ctx, h, [[0, light], [1, dark]]);
  ctx.fillRect(0, 0, w, h);
  waves(ctx, 0, w, 30, h, 34, "rgba(255,255,255,.2)");
  ctx.save();
  ctx.translate(w / 2, h / 2);
  const s = (w * SHADOW_WIDTH[size]) / 124;
  ctx.scale(s, s);
  ctx.fillStyle = "rgba(2,22,36,.85)";
  ctx.fill(new Path2D(FISH_PATH));
  ctx.restore();
  ctx.lineJoin = "round";
  ctx.lineWidth = 14;
  ctx.strokeStyle = "rgba(2,22,36,.55)";
  ctx.font = `800 190px ${DISPLAY}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.strokeText(String(depth + 1), w / 2, h / 2 + 14);
  text(ctx, String(depth + 1), w / 2, h / 2 + 14, 190, "#ffffff");
  text(ctx, "Depth", w / 2, 62, 40, "#ffffff");
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(20, 20, w - 40, h - 40, 14);
  ctx.stroke();
  linen(ctx, w, h);
}

const BODY: Record<Fish["shape"], { path: string; belly: number; eye: [number, number, number]; mouth: string; fins: string[]; tail: string }> = {
  slim: {
    path: "M96 2Q58-44-10-36Q-60-28-92-4Q-60 26-10 36Q58 42 96 2Z",
    belly: 14,
    eye: [58, -8, 11],
    mouth: "M94 6Q78 16 66 12",
    fins: ["M22-38Q-8-78-44-62Q-34-46-30-32Z", "M6 34Q-6 66-38 60Q-32 44-30 30Z", "M20 8Q-10 6-18 30Q8 34 24 16Z"],
    tail: "M-84-4L-132-48Q-118-4-132 42Z",
  },
  round: {
    path: "M84 4Q76-72 0-74Q-74-70-82 2Q-74 72 2 74Q76 70 84 4Z",
    belly: 26,
    eye: [44, -20, 15],
    mouth: "M80 20Q58 34 38 24",
    fins: ["M24-72Q0-112-40-98Q-34-82-36-64Z", "M-6 72Q-24 102-50 88Q-44 74-42 60Z", "M4 14Q-34 8-42 40Q-8 48 10 28Z"],
    tail: "M-76 0L-126-44Q-108 0-126 46Z",
  },
  long: {
    path: "M118-14Q80-44 24-26Q-28-8-70-22Q-104-32-124-12Q-98 2-68 8Q-22 22 28 14Q86 18 118-14Z",
    belly: 4,
    eye: [84, -18, 9],
    mouth: "M116-10Q96 4 78-2",
    fins: ["M20-28Q-6-66-50-48Q-40-30-34-18Z", "M-10 14Q-26 44-56 32Q-48 20-46 10Z", "M44 0Q18 0 10 24Q36 28 50 10Z"],
    tail: "M-116-14L-152-50Q-140-14-150 20Z",
  },
};

/** Draws one of our fish. Foul ones have more eyes and teeth than they should. */
function drawFish(ctx: Ctx, f: Fish, x: number, y: number, scale: number) {
  const b = BODY[f.shape];
  const body = new Path2D(b.path);
  const foul = f.kind === "foul";
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  if (foul) {
    for (const [dx, bend] of [[-40, -16], [-8, 12], [26, -10]]) {
      ctx.strokeStyle = INK;
      for (const [width, color] of [[13, INK], [6, f.color]] as const) {
        ctx.lineWidth = width;
        ctx.strokeStyle = color;
        ctx.beginPath();
        ctx.moveTo(dx, b.belly);
        ctx.bezierCurveTo(dx + bend, b.belly + 44, dx - bend, b.belly + 66, dx + bend * 1.6, b.belly + 92);
        ctx.stroke();
      }
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
  }
  const paint = (p: Path2D, shade: number) => {
    ctx.fillStyle = f.color;
    ctx.fill(p);
    ctx.fillStyle = `rgba(10,25,40,${shade})`;
    ctx.fill(p);
    ctx.stroke(p);
  };
  paint(new Path2D(b.tail), 0.28);
  paint(new Path2D(b.fins[0]), 0.28);
  paint(new Path2D(b.fins[1]), 0.28);
  ctx.fillStyle = f.color;
  ctx.fill(body);
  ctx.save();
  ctx.clip(body);
  const shade = ctx.createLinearGradient(0, -76, 0, 76);
  shade.addColorStop(0, "rgba(10,25,40,.5)");
  shade.addColorStop(0.45, "rgba(10,25,40,0)");
  shade.addColorStop(0.62, "rgba(255,255,255,.1)");
  shade.addColorStop(1, "rgba(255,255,255,.62)");
  ctx.fillStyle = shade;
  ctx.fillRect(-160, -80, 320, 160);
  ctx.strokeStyle = "rgba(10,25,40,.28)";
  ctx.lineWidth = 2.5;
  for (let sx = -120; sx < 34; sx += 15)
    for (let sy = -70, row = 0; sy < 72; sy += 12, row++) {
      ctx.beginPath();
      ctx.arc(sx + (row % 2) * 7.5, sy, 8, -1.2, 1.2);
      ctx.stroke();
    }
  const rand = speckle(f.name.length * 97 + f.worth);
  ctx.fillStyle = foul ? "rgba(60,20,60,.4)" : "rgba(255,255,255,.35)";
  for (let i = 0; i < 12; i++) {
    ctx.beginPath();
    ctx.ellipse(-100 + rand() * 130, -50 + rand() * 60, 3 + rand() * 8, 3 + rand() * 5, rand() * 3, 0, 7);
    ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5.5;
  ctx.stroke(body);
  paint(new Path2D(b.fins[2]), 0.18);
  ctx.lineWidth = 4;
  const [ex, ey, er] = b.eye;
  ctx.beginPath();
  ctx.arc(ex - er * 2.6, ey + 8, er * 2.1, -0.9, 1.1);
  ctx.stroke();
  const mouth = new Path2D(b.mouth);
  ctx.stroke(mouth);
  if (foul) {
    const [mx, my, qx, qy, tx, ty] = b.mouth.match(/-?\d+/g)!.map(Number);
    ctx.fillStyle = "#fffbe8";
    ctx.lineWidth = 2;
    for (const t of [0.15, 0.4, 0.65, 0.88]) {
      const px = (1 - t) ** 2 * mx + 2 * (1 - t) * t * qx + t * t * tx;
      const py = (1 - t) ** 2 * my + 2 * (1 - t) * t * qy + t * t * ty;
      ctx.beginPath();
      ctx.moveTo(px - 4, py);
      ctx.lineTo(px + 4, py);
      ctx.lineTo(px, py - 11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }
  const eyes: [number, number, number][] = [[ex, ey, er]];
  if (foul) eyes.push([ex - er * 1.9, ey - er * 0.9, er * 0.72], [ex - er * 0.5, ey - er * 1.75, er * 0.55]);
  for (const [cx, cy, r] of eyes) {
    ctx.lineWidth = 3.5;
    ctx.fillStyle = foul ? "#f3f07a" : "#ffffff";
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.ellipse(cx + r * 0.2, cy, foul ? r * 0.24 : r * 0.5, r * 0.62, 0, 0, 7);
    ctx.fill();
  }
  ctx.restore();
}

export function drawFront(ctx: Ctx, w: number, h: number, f: Fish, depth: Depth) {
  const foul = f.kind === "foul";
  const [light, dark] = SEA_INK[depth];
  const trim = foul ? "#b9d64a" : "#8fdcf5";
  ctx.fillStyle = vertical(ctx, h, [[0, dark], [0.45, light], [1, dark]]);
  ctx.fillRect(0, 0, w, h);
  const glow = ctx.createRadialGradient(w / 2, h * 0.47, 10, w / 2, h * 0.47, w * 0.6);
  glow.addColorStop(0, foul ? "rgba(215,240,110,.6)" : "rgba(255,255,255,.6)");
  glow.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
  waves(ctx, 0, w, 110, h - 130, 42, "rgba(255,255,255,.14)");
  drawFish(ctx, f, w / 2 + 6, h * 0.46, f.shape === "long" ? 1.12 : f.shape === "round" ? 1.22 : 1.2);
  ctx.strokeStyle = trim;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.roundRect(16, 16, w - 32, h - 32, 14);
  ctx.stroke();
  // Name band.
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.roundRect(28, h - 156, w - 56, 126, 12);
  ctx.fill();
  let size = 44;
  ctx.font = `800 ${size}px ${DISPLAY}`;
  while (ctx.measureText(f.name).width > w - 84) ctx.font = `800 ${--size}px ${DISPLAY}`;
  text(ctx, f.name, w / 2, h - 122, size, trim);
  const kind = `${f.size[0].toUpperCase()}${f.size.slice(1)} and ${f.kind}`;
  text(ctx, kind, w / 2, h - 86, 25, "#ffffff", TEXT, 700);
  const rule = [f.onReveal && `Seen: ${f.onReveal} regret`, f.onCatch && `Caught: ${f.onCatch} regret${f.onCatch > 1 ? "s" : ""}`]
    .filter(Boolean)
    .join("  ");
  text(ctx, rule || "No regrets", w / 2, h - 54, 25, rule ? "#ffb39c" : "#bfe0f2", TEXT, 900);
  // What it's worth, and what it costs.
  const badge = (x: number, value: number, bg: string, color: string) => {
    ctx.fillStyle = bg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(x, 62, 37, 0, 7);
    ctx.fill();
    ctx.stroke();
    text(ctx, String(value), x, 66, 56, color);
  };
  badge(62, f.worth, "#f7b500", INK);
  badge(w - 62, f.difficulty, "#ffffff", "#0b4a72");
  text(ctx, "worth", 62, 114, 22, "#ffffff", TEXT, 900);
  text(ctx, "cost", w - 62, 114, 22, "#ffffff", TEXT, 900);
  linen(ctx, w, h);
}

export const drawRegretBack: Draw = (ctx, w, h) => {
  ctx.fillStyle = vertical(ctx, h, [[0, "#8d241a"], [1, "#4a0f0c"]]);
  ctx.fillRect(0, 0, w, h);
  waves(ctx, 0, w, 30, h, 26, "rgba(255,190,160,.18)");
  ctx.strokeStyle = "#ffd9c4";
  ctx.lineWidth = 6;
  ctx.strokeRect(16, 16, w - 32, h - 32);
  text(ctx, "Regret", w / 2, h / 2 + 4, 58, "#ffe9d6");
  linen(ctx, w, h);
};

export const drawDinkBack: Draw = (ctx, w, h) => {
  ctx.fillStyle = "#f2e3bd";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#e06a3b";
  for (let i = -h; i < w; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, h);
    ctx.lineTo(i + 32, h);
    ctx.lineTo(i + 32 + h, 0);
    ctx.lineTo(i + h, 0);
    ctx.fill();
  }
  ctx.fillStyle = "#fff8e6";
  ctx.beginPath();
  ctx.roundRect(w * 0.17, h * 0.3, w * 0.66, h * 0.4, 14);
  ctx.fill();
  text(ctx, "Dinks", w / 2, h / 2 + 5, 62, INK);
  linen(ctx, w, h);
};

/** Painted wood with a little grain showing through. */
export function drawPaintedWood(ctx: Ctx, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, w, h);
  const rand = speckle(color.length * 31 + color.charCodeAt(1));
  for (let i = 0; i < 60; i++) {
    ctx.strokeStyle = `rgba(${rand() > 0.5 ? "60,35,15" : "255,255,255"},${0.04 + rand() * 0.1})`;
    ctx.lineWidth = 0.6 + rand() * 1.6;
    const x = rand() * w;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + 4, h / 3, x - 4, (2 * h) / 3, x + 2, h);
    ctx.stroke();
  }
}

/** A number stamped on wood through a stencil. */
export function drawStencil(ctx: Ctx, w: number, h: number, value: number) {
  text(ctx, String(value), w / 2, h / 2 + 6, 150, INK, TEXT, 900);
  ctx.globalCompositeOperation = "destination-out";
  if (value === 1) ctx.fillRect(0, h * 0.66, w, 7);
  else ctx.fillRect(w / 2 - 4, 0, 8, h);
  const rand = speckle(value * 991);
  for (let i = 0; i < 70; i++) {
    ctx.beginPath();
    ctx.arc(rand() * w, rand() * h, rand() * 2.2, 0, 7);
    ctx.fill();
  }
}

/** The white print on the boat piece. Same outline units as the 3D hull, times 200. */
export const drawBoatPrint: Draw = (ctx, w, h) => {
  ctx.translate(w * 0.45, h - 12);
  ctx.scale(200, -200);
  ctx.strokeStyle = "#ffffff";
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.lineWidth = 0.035;
  ctx.stroke(new Path2D("M-0.53 0.29L-0.45 0.05L0.38 0.05L0.64 0.36L0.06 0.29Z"));
  ctx.stroke(new Path2D("M-0.44 0.36L-0.44 0.8L-0.01 0.8L-0.01 0.36"));
  ctx.lineWidth = 0.02;
  ctx.stroke(new Path2D("M-0.48 0.2L0.5 0.2M-0.46 0.13L0.44 0.13M-0.2 0.2L-0.2 0.13M0.12 0.29L0.12 0.2M-0.05 0.13L-0.05 0.05M-0.36 0.29L-0.36 0.2"));
  ctx.lineWidth = 0.04;
  ctx.beginPath();
  ctx.arc(-0.225, 0.6, 0.1, 0, 7);
  ctx.stroke();
};
