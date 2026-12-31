"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { FISH_PATH } from "@/components/play/fishPath";
import { DIE_FACES, MADNESS, madnessTier, type Action, type Depth, type Fish, type Size, type Turn } from "@/lib/preview/fishing";

// A low-detail tabletop built from plain shapes and our own drawings. No model or
// texture files, and nothing copied from the published game's art.

const TIERS: { y: number; z: number; color: string }[] = [
  { y: 0, z: 0, color: "#3fb4d8" },
  { y: -0.9, z: 3.1, color: "#1b7fb0" },
  { y: -1.8, z: 6.2, color: "#0d4d78" },
];
const PILE_X = [-2.1, 0, 2.1];
const DICE_X = -1.35;
const TRACK_X = 1.35;

function useReducedMotion() {
  const [reduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  return reduced;
}

const ease = (delta: number, speed: number, reduced: boolean) => (reduced ? 1 : 1 - Math.exp(-speed * delta));

type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;

/** A small picture drawn in code. */
function useDrawing(w: number, h: number, draw: Draw, key: string) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    draw(canvas.getContext("2d")!, w, h);
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` stands for everything `draw` depends on
  }, [w, h, key]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

const DIE = { half: 0.27, body: 0.78, tip: 0.24, band: 0.24 };

function DieNumber({ value, face }: { value: number; face: number }) {
  const map = useDrawing(
    96,
    128,
    (ctx, w, h) => {
      ctx.fillStyle = "#1f2d3a";
      ctx.font = '800 118px "Baloo 2", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(value), w / 2, h / 2 + 8);
    },
    String(value)
  );
  return (
    <group rotation={[0, (face * Math.PI) / 2, 0]}>
      <mesh position={[0, 0.06, DIE.half + 0.003]}>
        <planeGeometry args={[0.42, 0.56]} />
        <meshBasicMaterial map={map} transparent />
      </mesh>
    </group>
  );
}

/** A four-sided wooden post with pointed ends, lying on its side like the real dice. */
function DieMesh({
  value,
  state,
  index,
  home,
  rolled,
  pickable,
  onPick,
}: {
  value: number;
  state: "ready" | "chosen" | "gone";
  index: number;
  home: THREE.Vector3;
  rolled: boolean;
  pickable: boolean;
  onPick: () => void;
}) {
  const ref = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const clock = useRef(0);
  const reduced = useReducedMotion();
  useEffect(() => {
    clock.current = 0;
  }, [rolled]);

  const x = home.x + (index - 1) * 0.72;
  useFrame((_, delta) => {
    const die = ref.current;
    if (!die || !spin.current) return;
    clock.current += delta;
    const k = ease(delta, 9, reduced);
    const tumbling = rolled && !reduced ? Math.max(0, 1 - clock.current / (0.8 + index * 0.15)) : 0;
    const y = home.y + (state === "chosen" ? 0.5 : 0) + Math.abs(Math.sin(tumbling * 9)) * tumbling * 1.4;
    die.position.x += (x - die.position.x) * k;
    die.position.y += (y - die.position.y) * (tumbling ? 1 : k);
    die.position.z += (home.z - die.position.z) * k;
    die.rotation.y = tumbling * 2.5;
    // Turn the post on its long side until the rolled number is on top.
    spin.current.rotation.y = -DIE_FACES.indexOf(value as (typeof DIE_FACES)[number]) * (Math.PI / 2) + tumbling * 16;
    const size = state === "gone" ? 0.001 : 1;
    die.scale.setScalar(die.scale.x + (size - die.scale.x) * k);
  });

  const top = state === "chosen" ? "#ffc65c" : "#fffaf0";
  const bodyTop = DIE.body - DIE.band;
  const radius = DIE.half * Math.SQRT2;
  return (
    <group
      ref={ref}
      position={[x, home.y, home.z]}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        if (pickable && state !== "gone") onPick();
      }}
    >
      <group rotation={[-Math.PI / 2, 0, 0]}>
        <group ref={spin}>
          <mesh castShadow position={[0, DIE.band / 2, 0]}>
            <boxGeometry args={[DIE.half * 2, bodyTop, DIE.half * 2]} />
            <meshStandardMaterial color={top} roughness={0.6} />
          </mesh>
          <mesh castShadow position={[0, DIE.body / 2 + DIE.tip / 2, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[radius, DIE.tip, 4]} />
            <meshStandardMaterial color={top} roughness={0.6} flatShading />
          </mesh>
          <mesh castShadow position={[0, -bodyTop / 2, 0]}>
            <boxGeometry args={[DIE.half * 2, DIE.band, DIE.half * 2]} />
            <meshStandardMaterial color="#0a97dc" roughness={0.6} />
          </mesh>
          <mesh castShadow position={[0, -DIE.body / 2 - DIE.tip / 2, 0]} rotation={[Math.PI, Math.PI / 4, 0]}>
            <coneGeometry args={[radius, DIE.tip, 4]} />
            <meshStandardMaterial color="#0a97dc" roughness={0.6} flatShading />
          </mesh>
          {DIE_FACES.map((v, face) => (
            <DieNumber key={face} value={v} face={face} />
          ))}
        </group>
      </group>
    </group>
  );
}

function Creature({ fish }: { fish: Fish }) {
  const ref = useRef<THREE.Group>(null);
  const age = useRef(0);
  const reduced = useReducedMotion();
  const { color, shape, kind } = fish;
  const body: [number, number, number] =
    shape === "round" ? [0.62, 0.52, 0.5] : shape === "long" ? [1.05, 0.24, 0.24] : [0.78, 0.32, 0.26];

  useFrame((state, delta) => {
    if (!ref.current) return;
    age.current += delta;
    const grow = reduced ? 1 : Math.min(1, age.current / 0.45);
    ref.current.scale.setScalar(grow * 0.52);
    ref.current.position.y = 0.35 + grow * 0.35 + (reduced ? 0 : Math.sin(state.clock.elapsedTime * 2) * 0.07);
    ref.current.rotation.y = reduced ? 0.35 : 0.35 + Math.sin(state.clock.elapsedTime * 0.9) * 0.35;
  });

  const eyes: [number, number, number][] = [
    [body[0] * 0.62, body[1] * 0.35, body[2] * 0.72],
    [body[0] * 0.62, body[1] * 0.35, -body[2] * 0.72],
  ];
  // Foul fish have an eye more than they should.
  if (kind === "foul") eyes.push([body[0] * 0.3, body[1] * 0.62, body[2] * 0.62]);
  return (
    <group ref={ref} position={[0, 0.35, 0.22]} scale={0.001}>
      <mesh scale={body} castShadow>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial color={color} flatShading roughness={0.6} />
      </mesh>
      <mesh position={[-body[0] - 0.18, 0, 0]} rotation={[0, 0, -Math.PI / 2]} scale={[1, 1, 0.3]} castShadow>
        <coneGeometry args={[0.34, 0.5, 4]} />
        <meshStandardMaterial color={color} flatShading roughness={0.6} />
      </mesh>
      <mesh position={[0, body[1] * 0.95, 0]} scale={[1, 1, 0.25]}>
        <coneGeometry args={[0.24, 0.42, 4]} />
        <meshStandardMaterial color={color} flatShading roughness={0.6} />
      </mesh>
      {eyes.map((p, i) => (
        <group key={i} position={p}>
          <mesh>
            <sphereGeometry args={[0.1, 12, 12]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          <mesh position={[0.05, 0, i === 1 ? -0.06 : 0.06]}>
            <sphereGeometry args={[0.055, 10, 10]} />
            <meshStandardMaterial color="#0d151c" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

const CARD = { w: 1.22, h: 1.62 };
const SEA_INK = [
  ["#5cc4e0", "#2a93bd"],
  ["#2b83b3", "#14557f"],
  ["#164a72", "#07243c"],
];
/** Small shadows hide behind the numeral, medium ones nearly fill the card, large ones run off it. */
const SHADOW_WIDTH: Record<Size, number> = { small: 0.42, medium: 0.86, large: 1.45 };

function drawBack(ctx: CanvasRenderingContext2D, w: number, h: number, depth: Depth, size: Size) {
  const [light, dark] = SEA_INK[depth];
  const sea = ctx.createLinearGradient(0, 0, 0, h);
  sea.addColorStop(0, light);
  sea.addColorStop(1, dark);
  ctx.fillStyle = sea;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "rgba(255,255,255,.22)";
  ctx.lineWidth = 4;
  for (let y = 34; y < h; y += 44) {
    ctx.beginPath();
    for (let x = -20; x <= w + 20; x += 8) ctx.lineTo(x, y + Math.sin(x / 26 + y) * 6);
    ctx.stroke();
  }
  const s = (w * SHADOW_WIDTH[size]) / 124;
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.scale(s, s);
  ctx.fillStyle = "rgba(2,22,36,.82)";
  ctx.fill(new Path2D(FISH_PATH));
  ctx.restore();
  ctx.fillStyle = "#ffffff";
  ctx.font = '800 120px "Baloo 2", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(depth + 1), w / 2, h / 2 + 10);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 6;
  ctx.strokeRect(12, 12, w - 24, h - 24);
}

function drawFront(ctx: CanvasRenderingContext2D, w: number, h: number, fish: Fish) {
  const ink = fish.kind === "foul" ? "#3f6b1c" : "#0668a0";
  ctx.fillStyle = "#fff8e6";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 16;
  ctx.strokeRect(8, 8, w - 16, h - 16);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const badge = (x: number, value: number, bg: string, color: string) => {
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(x, 52, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.font = '800 48px "Baloo 2", sans-serif';
    ctx.fillText(String(value), x, 56);
  };
  badge(52, fish.worth, "#f79c04", "#2b1a00");
  badge(w - 52, fish.difficulty, ink, "#ffffff");
  ctx.fillStyle = "#1f2d3a";
  ctx.font = '800 30px "Baloo 2", sans-serif';
  fish.name.split(" ").forEach((word, i, all) => ctx.fillText(word, w / 2, h - 58 - (all.length - 1 - i) * 30));
  ctx.fillStyle = ink;
  ctx.font = '700 22px "Nunito", sans-serif';
  ctx.fillText(fish.kind === "foul" ? "Foul" : "Fair", w / 2, h - 30);
}

function Pile({
  fish,
  depth,
  x,
  active,
  flipped,
  onFlip,
}: {
  fish: Fish;
  depth: Depth;
  x: number;
  active: boolean;
  flipped: boolean;
  onFlip: () => void;
}) {
  const card = useRef<THREE.Group>(null);
  const [hover, setHover] = useState(false);
  const reduced = useReducedMotion();
  const back = useDrawing(256, 340, (c, w, h) => drawBack(c, w, h, depth, fish.size), `${depth}${fish.size}`);
  const front = useDrawing(256, 340, (c, w, h) => drawFront(c, w, h, fish), fish.name);

  useEffect(() => {
    document.body.style.cursor = hover && active ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hover, active]);

  useFrame((_, delta) => {
    if (!card.current) return;
    const goal = flipped ? Math.PI : 0;
    card.current.rotation.x += (goal - card.current.rotation.x) * ease(delta, 7, reduced);
    const lift = Math.sin(card.current.rotation.x) * 0.95 + (hover && active ? 0.14 : 0);
    card.current.position.y += (0.36 + lift - card.current.position.y) * ease(delta, 14, reduced);
  });

  return (
    <group
      position={[x, 0, 0]}
      onClick={(e) => {
        e.stopPropagation();
        if (active) onFlip();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHover(true);
      }}
      onPointerOut={() => setHover(false)}
    >
      <mesh position={[0.02, 0.16, 0]} castShadow receiveShadow>
        <boxGeometry args={[CARD.w, 0.3, CARD.h]} />
        <meshStandardMaterial color="#e9dcc0" />
      </mesh>
      <group ref={card} position={[0, 0.36, 0]}>
        <mesh castShadow>
          <boxGeometry args={[CARD.w, 0.03, CARD.h]} />
          <meshStandardMaterial color="#fff8e6" />
        </mesh>
        <mesh position={[0, 0.017, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[CARD.w, CARD.h]} />
          <meshStandardMaterial map={back} roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.017, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[CARD.w, CARD.h]} />
          <meshStandardMaterial map={front} roughness={0.7} />
        </mesh>
      </group>
      {active && (
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[CARD.w + 0.24, CARD.h + 0.24]} />
          <meshBasicMaterial color="#f79c04" />
        </mesh>
      )}
      {flipped && <Creature fish={fish} />}
    </group>
  );
}

/** Six slots, one per madness level, with a cube that slides as regrets come in. */
function MadnessTrack({ home, regrets }: { home: THREE.Vector3; regrets: number }) {
  const cube = useRef<THREE.Mesh>(null);
  const reduced = useReducedMotion();
  const slot = (i: number) => (i - (MADNESS.length - 1) / 2) * 0.34;
  const goal = slot(madnessTier(regrets));
  useFrame((_, delta) => {
    if (cube.current) cube.current.position.x += (goal - cube.current.position.x) * ease(delta, 3, reduced);
  });
  return (
    <group position={[TRACK_X, home.y - DIE.half, home.z]}>
      {MADNESS.map((m, i) => (
        <mesh key={m.label} position={[slot(i), 0.03, 0]} receiveShadow>
          <boxGeometry args={[0.3, 0.06, 0.62]} />
          <meshStandardMaterial color={["#e9b0a4", "#e08f80", "#d56d5b", "#c4452d", "#9c2f1c", "#6f1d10"][i]} />
        </mesh>
      ))}
      <mesh ref={cube} position={[slot(0), 0.18, 0]} castShadow>
        <boxGeometry args={[0.24, 0.24, 0.24]} />
        <meshStandardMaterial color="#0a97dc" roughness={0.6} />
      </mesh>
    </group>
  );
}

/** A flat wooden boat piece that stands on the board and slides down with your line. */
function Boat({ depth }: { depth: Depth }) {
  const ref = useRef<THREE.Group>(null);
  const reduced = useReducedMotion();
  const hull = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.62, 0.34);
    s.lineTo(-0.5, 0);
    s.lineTo(0.42, 0);
    s.lineTo(0.78, 0.44);
    s.lineTo(0.05, 0.34);
    s.lineTo(0.05, 0.86);
    s.lineTo(-0.5, 0.86);
    s.lineTo(-0.5, 0.34);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 });
  }, []);
  useEffect(() => () => hull.dispose(), [hull]);
  useFrame((_, delta) => {
    if (!ref.current) return;
    const k = ease(delta, 4, reduced);
    ref.current.position.y += (TIERS[depth].y + 0.03 - ref.current.position.y) * k;
    ref.current.position.z += (TIERS[depth].z - 1.32 - ref.current.position.z) * k;
  });
  return (
    <group ref={ref} position={[-1.05, 0.03, -1.32]}>
      <mesh geometry={hull} castShadow>
        <meshStandardMaterial color="#0a97dc" roughness={0.6} />
      </mesh>
      <mesh position={[-0.22, 0.6, 0.235]}>
        <ringGeometry args={[0.07, 0.13, 20]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0.02, 0.2, 0.235]}>
        <planeGeometry args={[0.86, 0.05]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
    </group>
  );
}

/** Keeps the current tier and the dice in frame on any screen shape. */
function CameraRig({ depth }: { depth: Depth }) {
  const { camera, size } = useThree();
  const reduced = useReducedMotion();
  const look = useRef(new THREE.Vector3(0, 0, 0.9));
  const ready = useRef(false);
  useFrame((_, delta) => {
    const cam = camera as THREE.PerspectiveCamera;
    const tier = TIERS[depth];
    const aspect = size.width / size.height;
    // Fit about 7.2 units across, and never closer than the tier needs vertically.
    const fov = THREE.MathUtils.degToRad(cam.fov);
    const distance = Math.max(7.2 / (2 * Math.tan(fov / 2) * aspect), 8.2);
    const goal = new THREE.Vector3(0, tier.y + distance * 0.74, tier.z + 0.7 + distance * 0.67);
    const aim = new THREE.Vector3(0, tier.y + 0.1, tier.z + 0.7);
    const k = ready.current ? ease(delta, 3.2, reduced) : 1;
    ready.current = true;
    cam.position.lerp(goal, k);
    look.current.lerp(aim, k);
    cam.lookAt(look.current);
  });
  return null;
}

function Table({ turn, dispatch }: { turn: Turn; dispatch: (a: Action) => void }) {
  const tier = TIERS[turn.depth];
  const home = useMemo(() => new THREE.Vector3(DICE_X, tier.y + 0.42, tier.z + 2.2), [tier]);
  const rolled = turn.phase !== "intro" && turn.phase !== "roll";

  return (
    <>
      <color attach="background" args={["#07314a"]} />
      <hemisphereLight args={["#e8f8ff", "#0b3a55", 1.7]} />
      <directionalLight
        position={[-5, 11, 6]}
        intensity={2.4}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-12}
      />
      <CameraRig depth={turn.depth} />
      <Boat depth={turn.depth} />
      {TIERS.map((t, depth) => (
        <group key={depth} position={[0, t.y, t.z]}>
          <mesh position={[0, -0.45, depth === 0 ? -0.6 : 0]} receiveShadow castShadow>
            <boxGeometry args={[7, 0.9, depth === 0 ? 4.3 : 3.1]} />
            <meshStandardMaterial color={t.color} roughness={0.35} flatShading />
          </mesh>
          {turn.sea[depth as Depth].map((fish, i) => (
            <Pile
              key={i}
              fish={fish}
              depth={depth as Depth}
              x={PILE_X[i]}
              active={turn.phase === "choose" && depth <= turn.depth}
              flipped={turn.hook?.depth === depth && turn.hook.shoal === i}
              onFlip={() => dispatch({ type: "flip", depth: depth as Depth, shoal: i })}
            />
          ))}
        </group>
      ))}
      <mesh position={[0, home.y - DIE.half - 0.07, home.z]} receiveShadow castShadow>
        <boxGeometry args={[5.1, 0.14, 1.45]} />
        <meshStandardMaterial color="#8a5a33" />
      </mesh>
      <MadnessTrack home={home} regrets={turn.regrets.length} />
      {turn.dice.map((d, i) => (
        <DieMesh
          key={d.id}
          index={i}
          value={d.value}
          state={d.state}
          home={home}
          rolled={rolled}
          pickable={turn.phase === "catch"}
          onPick={() => dispatch({ type: "toggleDie", id: d.id })}
        />
      ))}
    </>
  );
}

export default function Scene({ turn, dispatch }: { turn: Turn; dispatch: (a: Action) => void }) {
  return (
    <Canvas shadows dpr={[1, 1.75]} camera={{ fov: 38, position: [0, 7, 8] }} aria-hidden="true">
      <Table turn={turn} dispatch={dispatch} />
    </Canvas>
  );
}
