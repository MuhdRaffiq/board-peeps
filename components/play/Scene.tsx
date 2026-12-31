"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import {
  MADNESS_BOARD,
  PLAYER_BOARD,
  SEA_BOARD,
  drawBack,
  drawBoatPrint,
  drawDinkBack,
  drawFront,
  drawMadnessBoard,
  drawPaintedWood,
  drawPlayerBoard,
  drawRegretBack,
  drawSeaBoard,
  drawStencil,
  drawTable,
  useArt,
} from "@/components/play/art";
import { DIE_FACES, madnessTier, type Action, type Depth, type Die, type Fish, type Turn } from "@/lib/preview/fishing";

// The table as it looks in the real game: one flat sea board, your own board with
// fresh and spent dice, and the madness board. Shapes and materials follow the real
// pieces. Everything printed on them comes from art.ts.

const BOARD_TOP = 0.09;
const PLAYER_AT = { x: -1.1, z: 4.95 };
const MADNESS_AT = { x: 2.36, z: 4.95 };
const SHEET = 0.02;
const STACK = 12;
const PILE_TOP = BOARD_TOP + SHEET * STACK;
const PLAYER_COLOR = "#0a8fc4";
/** Where a hooked card is held up for you to read. */
const HELD = { x: -0.6, y: 1.35, z: 3.1, tilt: 0.6, scale: 1.32 };

function useReducedMotion() {
  const [reduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  return reduced;
}

const ease = (delta: number, speed: number, reduced: boolean) => (reduced ? 1 : 1 - Math.exp(-speed * delta));
const toward = (from: number, to: number, k: number) => from + (to - from) * k;

/** A rounded sheet lying flat, centred on its middle, with a printable top. */
function useSheet(w: number, h: number, thickness: number, radius: number) {
  const parts = useMemo(() => {
    const s = new THREE.Shape();
    const [x, y, r] = [-w / 2, -h / 2, radius];
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y).quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r).quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h).quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r).quadraticCurveTo(x, y, x + r, y);
    const core = new THREE.ExtrudeGeometry(s, { depth: thickness, bevelEnabled: false, curveSegments: 5 });
    core.translate(0, 0, -thickness / 2);
    core.rotateX(-Math.PI / 2);
    const face = new THREE.ShapeGeometry(s, 5);
    const pos = face.attributes.position;
    const uv = face.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5);
    face.rotateX(-Math.PI / 2);
    face.translate(0, thickness / 2 + 0.002, 0);
    return { core, face };
  }, [w, h, thickness, radius]);
  useEffect(
    () => () => {
      parts.core.dispose();
      parts.face.dispose();
    },
    [parts]
  );
  return parts;
}

function Board({
  w,
  d,
  at,
  map,
  edge,
}: {
  w: number;
  d: number;
  at: { x: number; z: number };
  map: THREE.Texture;
  edge: string;
}) {
  const sheet = useSheet(w, d, BOARD_TOP, 0.07);
  return (
    <group position={[at.x, BOARD_TOP / 2, at.z]}>
      <mesh geometry={sheet.core} castShadow receiveShadow>
        <meshStandardMaterial color={edge} roughness={0.9} />
      </mesh>
      <mesh geometry={sheet.face} receiveShadow>
        <meshStandardMaterial map={map} roughness={0.72} />
      </mesh>
    </group>
  );
}

/** A deck: separate sheets, very slightly out of line, as a real pile sits. */
function Deck({ w, h, x, z, map, count = STACK }: { w: number; h: number; x: number; z: number; map?: THREE.Texture; count?: number }) {
  const sheet = useSheet(w, h, SHEET * 0.82, 0.07);
  const ref = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    for (let i = 0; i < count; i++) {
      const jog = (n: number) => Math.sin(i * 12.9 + n + x * 7 + z * 3) * 0.012;
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), jog(1));
      m.compose(new THREE.Vector3(jog(2), SHEET * (i + 0.5), jog(3)), q, new THREE.Vector3(1, 1, 1));
      ref.current?.setMatrixAt(i, m);
    }
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
  }, [count, x, z]);
  return (
    <group position={[x, BOARD_TOP, z]}>
      <instancedMesh ref={ref} args={[sheet.core, undefined, count]} castShadow receiveShadow>
        <meshStandardMaterial color="#efe6d2" roughness={0.9} />
      </instancedMesh>
      {map && (
        <mesh geometry={sheet.face} position={[0, SHEET * (count - 0.5) + 0.002, 0]} receiveShadow>
          <meshStandardMaterial map={map} roughness={0.6} />
        </mesh>
      )}
    </group>
  );
}

function CardFront({ fish, depth, face }: { fish: Fish; depth: Depth; face: THREE.BufferGeometry }) {
  const map = useArt(`fish-${fish.name.toLowerCase()}`, 420, 581, (c, w, h) => drawFront(c, w, h, fish, depth));
  return (
    <mesh geometry={face}>
      <meshStandardMaterial map={map} roughness={0.6} />
    </mesh>
  );
}

/** One shoal: a pile of cards and the top card, which can be hooked, held up and put back. */
function Shoal({
  fish,
  depth,
  x,
  z,
  active,
  hooked,
  held,
  onFlip,
}: {
  fish: Fish;
  depth: Depth;
  x: number;
  z: number;
  active: boolean;
  hooked: boolean;
  held: boolean;
  onFlip: () => void;
}) {
  const { w, h } = SEA_BOARD.card;
  const back = useArt(`back-${depth + 1}-${fish.size}`, 420, 581, (c, cw, ch) => drawBack(c, cw, ch, depth, fish.size));
  const sheet = useSheet(w, h, SHEET * 0.9, 0.08);
  const halo = useSheet(w + 0.17, h + 0.17, 0.004, 0.12);
  const card = useRef<THREE.Group>(null);
  const turner = useRef<THREE.Group>(null);
  const [hover, setHover] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    document.body.style.cursor = hover && active ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hover, active]);

  useFrame((_, delta) => {
    const c = card.current;
    const t = turner.current;
    if (!c || !t) return;
    const k = ease(delta, 4.2, reduced);
    t.rotation.z = toward(t.rotation.z, hooked ? Math.PI : 0, k);
    const arc = Math.sin(Math.min(Math.PI, t.rotation.z)) * 0.8;
    c.position.x = toward(c.position.x, held ? HELD.x : x, k);
    c.position.z = toward(c.position.z, held ? HELD.z : z, k);
    c.position.y = toward(c.position.y, held ? HELD.y : PILE_TOP + SHEET + arc + (hover && active ? 0.16 : 0), ease(delta, 7, reduced));
    c.rotation.x = toward(c.rotation.x, held ? HELD.tilt : 0, k);
    c.scale.setScalar(toward(c.scale.x, held ? HELD.scale : 1, k));
  });

  return (
    <group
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
      <Deck w={w} h={h} x={x} z={z} map={back} />
      {active && (
        <mesh geometry={halo.core} position={[x, BOARD_TOP + 0.006, z]}>
          <meshBasicMaterial color="#ffb52e" />
        </mesh>
      )}
      <group ref={card} position={[x, PILE_TOP + SHEET, z]}>
        <group ref={turner}>
          <mesh geometry={sheet.core} castShadow>
            <meshStandardMaterial color="#efe6d2" roughness={0.9} />
          </mesh>
          <mesh geometry={sheet.face} receiveShadow>
            <meshStandardMaterial map={back} roughness={0.6} />
          </mesh>
          {hooked && (
            <group rotation={[0, 0, Math.PI]}>
              <CardFront fish={fish} depth={depth} face={sheet.face} />
            </group>
          )}
        </group>
      </group>
    </group>
  );
}

const DIE = { half: 0.21, body: 0.62, tip: 0.2, band: 0.2 };

function DieNumber({ value, face }: { value: number; face: number }) {
  const map = useArt(`die-${value}`, 128, 160, (c, w, h) => drawStencil(c, w, h, value));
  return (
    <group rotation={[0, (face * Math.PI) / 2, 0]}>
      <mesh position={[0, 0.07, DIE.half + 0.003]}>
        <planeGeometry args={[0.36, 0.45]} />
        <meshStandardMaterial map={map} transparent roughness={0.9} />
      </mesh>
    </group>
  );
}

/** Spent dice lie on the right of your board, fresh ones on the left. */
function DieMesh({ die, phase, onPick }: { die: Die; phase: Turn["phase"]; onPick: () => void }) {
  const ref = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const clock = useRef(9);
  const reduced = useReducedMotion();
  const waiting = phase === "roll" || phase === "intro";
  const spent = die.state === "gone" || waiting;
  const cream = useArt("wood-cream", 128, 128, (c, w, h) => drawPaintedWood(c, w, h, "#f7efdd"));
  const color = useArt("wood-player", 128, 128, (c, w, h) => drawPaintedWood(c, w, h, PLAYER_COLOR));
  const x = PLAYER_AT.x + (spent ? PLAYER_BOARD.spent : PLAYER_BOARD.fresh) + (die.id - 1) * 0.54;
  const z = PLAYER_AT.z + 0.33;
  const rest = BOARD_TOP + DIE.half;

  useEffect(() => {
    clock.current = waiting ? 9 : 0;
  }, [waiting]);

  useFrame((_, delta) => {
    const d = ref.current;
    if (!d || !spin.current) return;
    clock.current += delta;
    const k = ease(delta, 6, reduced);
    const tumbling = reduced ? 0 : Math.max(0, 1 - clock.current / (0.9 + die.id * 0.16));
    d.position.x = toward(d.position.x, x, k);
    d.position.z = toward(d.position.z, z, k);
    const y = rest + (die.state === "chosen" ? 0.34 : 0) + Math.abs(Math.sin(tumbling * 9)) * tumbling * 1.3;
    d.position.y = toward(d.position.y, y, tumbling ? 1 : k);
    // Real dice never land perfectly straight.
    d.rotation.y = [0.09, -0.06, 0.05][die.id] + tumbling * 3;
    spin.current.rotation.y = -DIE_FACES.indexOf(die.value as (typeof DIE_FACES)[number]) * (Math.PI / 2) + tumbling * 16;
  });

  const bodyTop = DIE.body - DIE.band;
  const radius = DIE.half * Math.SQRT2;
  const glow = die.state === "chosen" ? { emissive: "#ff9d00", emissiveIntensity: 0.45 } : { emissive: "#000000" };
  return (
    <group
      ref={ref}
      position={[x, rest, z]}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        if (phase === "catch" && !spent) onPick();
      }}
    >
      <group rotation={[-Math.PI / 2, 0, 0]}>
        <group ref={spin}>
          <mesh castShadow receiveShadow position={[0, DIE.band / 2, 0]}>
            <boxGeometry args={[DIE.half * 2, bodyTop, DIE.half * 2]} />
            <meshStandardMaterial map={cream} roughness={0.75} {...glow} />
          </mesh>
          <mesh castShadow position={[0, DIE.body / 2 + DIE.tip / 2, 0]} rotation={[0, Math.PI / 4, 0]}>
            <cylinderGeometry args={[0.02, radius, DIE.tip, 4]} />
            <meshStandardMaterial map={cream} roughness={0.75} flatShading {...glow} />
          </mesh>
          <mesh castShadow receiveShadow position={[0, -bodyTop / 2, 0]}>
            <boxGeometry args={[DIE.half * 2, DIE.band, DIE.half * 2]} />
            <meshStandardMaterial map={color} roughness={0.75} />
          </mesh>
          <mesh castShadow position={[0, -DIE.body / 2 - DIE.tip / 2, 0]} rotation={[Math.PI, Math.PI / 4, 0]}>
            <cylinderGeometry args={[0.02, radius, DIE.tip, 4]} />
            <meshStandardMaterial map={color} roughness={0.75} flatShading />
          </mesh>
          {DIE_FACES.map((v, face) => (
            <DieNumber key={face} value={v} face={face} />
          ))}
        </group>
      </group>
    </group>
  );
}

/** The cube drops a row on the madness board each time regrets push you down a level. */
function MadnessCube({ regrets }: { regrets: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const reduced = useReducedMotion();
  const wood = useArt("wood-player", 128, 128, (c, w, h) => drawPaintedWood(c, w, h, PLAYER_COLOR));
  const row = (tier: number) =>
    MADNESS_AT.z - MADNESS_BOARD.size / 2 + MADNESS_BOARD.top + (tier + 0.45) * MADNESS_BOARD.row;
  const goal = row(madnessTier(regrets));
  useFrame((_, delta) => {
    if (ref.current) ref.current.position.z = toward(ref.current.position.z, goal, ease(delta, 2.2, reduced));
  });
  return (
    <mesh ref={ref} position={[MADNESS_AT.x + MADNESS_BOARD.cubeX, BOARD_TOP + 0.095, row(0)]} rotation={[0, 0.12, 0]} castShadow>
      <boxGeometry args={[0.19, 0.19, 0.19]} />
      <meshStandardMaterial map={wood} roughness={0.7} />
    </mesh>
  );
}

function RegretCard({ index }: { index: number }) {
  const ref = useRef<THREE.Group>(null);
  const reduced = useReducedMotion();
  const sheet = useSheet(0.62, 0.86, SHEET, 0.05);
  const map = useArt("regret-back", 260, 361, drawRegretBack);
  const x = MADNESS_AT.x - 0.5 + index * 0.4;
  useFrame((_, delta) => {
    const c = ref.current;
    if (!c) return;
    const k = ease(delta, 3.5, reduced);
    c.position.y = toward(c.position.y, 0.03 + index * 0.022, k);
    c.position.z = toward(c.position.z, 6.5, k);
  });
  return (
    <group ref={ref} position={[x, 2.4, 4.4]} rotation={[0, 0.12 - index * 0.14, 0]}>
      <mesh geometry={sheet.core} castShadow>
        <meshStandardMaterial color="#efe6d2" />
      </mesh>
      <mesh geometry={sheet.face}>
        <meshStandardMaterial map={map} roughness={0.6} />
      </mesh>
    </group>
  );
}

/** A flat wooden boat piece, cut from board and printed in white. */
function Boat({ depth }: { depth: Depth }) {
  const ref = useRef<THREE.Group>(null);
  const reduced = useReducedMotion();
  const wood = useArt("wood-player", 128, 128, (c, w, h) => drawPaintedWood(c, w, h, PLAYER_COLOR));
  const print = useArt("boat-print", 320, 200, drawBoatPrint);
  const hull = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.6, 0.34);
    s.lineTo(-0.5, 0);
    s.lineTo(0.42, 0);
    s.lineTo(0.76, 0.43);
    s.lineTo(0.06, 0.35);
    s.lineTo(0.06, 0.87);
    s.lineTo(-0.5, 0.87);
    s.lineTo(-0.5, 0.34);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.24, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.035, bevelSegments: 3 });
  }, []);
  useEffect(() => () => hull.dispose(), [hull]);
  useFrame((_, delta) => {
    if (ref.current) ref.current.position.z = toward(ref.current.position.z, SEA_BOARD.rows[depth] - 0.1, ease(delta, 2.6, reduced));
  });
  return (
    <group ref={ref} position={[-2.44, BOARD_TOP + 0.03, SEA_BOARD.rows[0] - 0.1]} scale={0.66} rotation={[-0.12, 0.1, 0]}>
      <mesh geometry={hull} castShadow receiveShadow>
        <meshStandardMaterial map={wood} color="#ffffff" roughness={0.7} />
      </mesh>
      {/* The print is drawn at 200 px to one unit, with its origin 45% across and 12 px up. */}
      <mesh position={[0.08, 0.44, 0.28]}>
        <planeGeometry args={[1.6, 1]} />
        <meshBasicMaterial map={print} transparent />
      </mesh>
    </group>
  );
}

type Shot = { x: number; y: number; z: number; across: number; tall: number };

function shotFor(turn: Turn): Shot {
  if (turn.phase === "roll" || turn.phase === "intro") return { x: 0, y: 0, z: 4.35, across: 7, tall: 3.4 };
  if (turn.phase === "choose") return { x: 0, y: 0, z: -0.35 + turn.depth * 0.55, across: 6.3, tall: 5.5 };
  if (turn.result === "escaped") return { x: 0, y: 0, z: SEA_BOARD.rows[turn.hook?.depth ?? 0] + 0.2, across: 6.3, tall: 3.8 };
  // Leave room below your board for regret cards once there are some.
  return { x: 0, y: 0.45, z: turn.regrets.length > 0 ? 4.3 : 3.8, across: 7, tall: 5 };
}

/** Moves between your board and the sea, and keeps each in frame on any screen shape. */
function CameraRig({ turn }: { turn: Turn }) {
  const { camera, size } = useThree();
  const reduced = useReducedMotion();
  const look = useRef(new THREE.Vector3());
  const wait = useRef(0);
  const ready = useRef(false);
  const shown = useRef(shotFor(turn));
  const { phase } = turn;
  useEffect(() => {
    // Let the dice settle before looking up at the sea.
    if (phase === "choose") wait.current = reduced ? 0 : 1.6;
  }, [phase, reduced]);

  useFrame((_, delta) => {
    const cam = camera as THREE.PerspectiveCamera;
    wait.current -= delta;
    if (wait.current <= 0) shown.current = shotFor(turn);
    const s = shown.current;
    const half = Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2);
    const distance = Math.max(s.across / (2 * half * (size.width / size.height)), s.tall / (2 * half));
    const k = ready.current ? ease(delta, 2.8, reduced) : 1;
    ready.current = true;
    const tilt = 1.0;
    cam.position.lerp(new THREE.Vector3(s.x, s.y + distance * Math.sin(tilt), s.z + distance * Math.cos(tilt)), k);
    look.current.lerp(new THREE.Vector3(s.x, s.y, s.z), k);
    cam.lookAt(look.current);
  });
  return null;
}

function Table({ turn, dispatch }: { turn: Turn; dispatch: (a: Action) => void }) {
  const wood = useArt("table", 1024, 1024, drawTable);
  const sea = useArt("sea-board", 1080, 1314, drawSeaBoard);
  const mine = useArt("player-board", 1104, 468, drawPlayerBoard);
  const madness = useArt("madness-board", 624, 624, drawMadnessBoard);
  const dink = useArt("dink-back", 420, 280, drawDinkBack);

  return (
    <>
      <color attach="background" args={["#2c1d14"]} />
      <hemisphereLight args={["#fff4e2", "#4a3426", 1.5]} />
      <directionalLight
        position={[-6, 12, 1]}
        intensity={2.7}
        color="#fff1d8"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />
      <CameraRig turn={turn} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 1.5]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial map={wood} roughness={0.8} />
      </mesh>
      <Board w={SEA_BOARD.w} d={SEA_BOARD.d} at={{ x: 0, z: 0 }} map={sea} edge="#d8cbb0" />
      <Board w={PLAYER_BOARD.w} d={PLAYER_BOARD.d} at={PLAYER_AT} map={mine} edge="#d8cbb0" />
      <Board w={MADNESS_BOARD.size} d={MADNESS_BOARD.size} at={MADNESS_AT} map={madness} edge="#d8cbb0" />
      <Deck w={1.14} h={0.76} x={1.9} z={-3.08} map={dink} count={9} />
      <Boat depth={turn.depth} />
      {SEA_BOARD.rows.map((z, row) =>
        turn.sea[row as Depth].map((fish, i) => {
          const depth = row as Depth;
          const hooked = turn.hook?.depth === depth && turn.hook.shoal === i;
          return (
            <Shoal
              key={`${depth}${i}`}
              fish={fish}
              depth={depth}
              x={SEA_BOARD.cols[i]}
              z={z}
              active={turn.phase === "choose" && depth <= turn.depth}
              hooked={hooked}
              held={hooked && turn.result !== "escaped"}
              onFlip={() => dispatch({ type: "flip", depth, shoal: i })}
            />
          );
        })
      )}
      {turn.dice.map((d) => (
        <DieMesh key={d.id} die={d} phase={turn.phase} onPick={() => dispatch({ type: "toggleDie", id: d.id })} />
      ))}
      <MadnessCube regrets={turn.regrets.length} />
      {turn.regrets.map((r, i) => (
        <RegretCard key={r.text} index={i} />
      ))}
    </>
  );
}

export default function Scene({ turn, dispatch }: { turn: Turn; dispatch: (a: Action) => void }) {
  return (
    <Canvas shadows dpr={[1, 1.75]} gl={{ toneMappingExposure: 1.25 }} camera={{ fov: 32, position: [0, 10, 11] }} aria-hidden="true">
      <Table turn={turn} dispatch={dispatch} />
    </Canvas>
  );
}
