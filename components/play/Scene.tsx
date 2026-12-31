"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { SEA, target, type Action, type Depth, type Shoal, type Turn } from "@/lib/preview/fishing";

// A low-detail tabletop built from plain shapes. No model or texture files.

const TIERS: { y: number; z: number; color: string }[] = [
  { y: 0, z: 0, color: "#3fb4d8" },
  { y: -0.9, z: 3.1, color: "#1b7fb0" },
  { y: -1.8, z: 6.2, color: "#0d4d78" },
];
const PILE_X = [-2.1, 0, 2.1];
const TRAY = new THREE.Vector3(0, 0.2, 2.2);

const PIPS: Record<number, [number, number][]> = {
  1: [[0, 0]],
  2: [[-1, -1], [1, 1]],
  3: [[-1, -1], [0, 0], [1, 1]],
  4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
};

function useReducedMotion() {
  const [reduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  return reduced;
}

const ease = (delta: number, speed: number, reduced: boolean) => (reduced ? 1 : 1 - Math.exp(-speed * delta));

function Pips({ value, position, rotation }: { value: number; position: [number, number, number]; rotation: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      {PIPS[value].map(([x, y], i) => (
        <mesh key={i} position={[x * 0.17, y * 0.17, 0]}>
          <circleGeometry args={[0.07, 16]} />
          <meshBasicMaterial color="#1f2d3a" />
        </mesh>
      ))}
    </group>
  );
}

/** Turn that brings each value to the top of the die. */
const FACE_UP: Record<number, [number, number]> = {
  1: [0, 0],
  6: [Math.PI, 0],
  2: [-Math.PI / 2, 0],
  5: [Math.PI / 2, 0],
  3: [0, Math.PI / 2],
  4: [0, -Math.PI / 2],
};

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
  const clock = useRef(0);
  const reduced = useReducedMotion();
  useEffect(() => {
    clock.current = 0;
  }, [rolled]);

  useFrame((_, delta) => {
    const die = ref.current;
    if (!die) return;
    clock.current += delta;
    const k = ease(delta, 9, reduced);
    const tumbling = rolled && !reduced ? Math.max(0, 1 - clock.current / (0.8 + index * 0.12)) : 0;
    const x = home.x + (index - 1.5) * 0.92;
    const y = home.y + (state === "chosen" ? 0.55 : 0) + Math.abs(Math.sin(tumbling * 9)) * tumbling * 1.5;
    die.position.x += (x - die.position.x) * k;
    die.position.y += (y - die.position.y) * (tumbling ? 1 : k);
    die.position.z += (home.z - die.position.z) * k;
    const [rx, rz] = FACE_UP[value];
    die.rotation.set(rx + tumbling * 14, 0, rz + tumbling * 11);
    const size = state === "gone" ? 0.001 : 1;
    die.scale.setScalar(die.scale.x + (size - die.scale.x) * k);
  });

  const h = 0.311;
  return (
    <group
      ref={ref}
      position={[home.x + (index - 1.5) * 0.92, home.y, home.z]}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        if (pickable && state !== "gone") onPick();
      }}
    >
      <mesh castShadow>
        <boxGeometry args={[0.62, 0.62, 0.62]} />
        <meshStandardMaterial color={state === "chosen" ? "#f79c04" : "#fffaf0"} roughness={0.45} />
      </mesh>
      <Pips value={1} position={[0, h, 0]} rotation={[-Math.PI / 2, 0, 0]} />
      <Pips value={6} position={[0, -h, 0]} rotation={[Math.PI / 2, 0, 0]} />
      <Pips value={2} position={[0, 0, h]} rotation={[0, 0, 0]} />
      <Pips value={5} position={[0, 0, -h]} rotation={[0, Math.PI, 0]} />
      <Pips value={3} position={[h, 0, 0]} rotation={[0, Math.PI / 2, 0]} />
      <Pips value={4} position={[-h, 0, 0]} rotation={[0, -Math.PI / 2, 0]} />
    </group>
  );
}

function Creature({ shoal }: { shoal: Shoal }) {
  const ref = useRef<THREE.Group>(null);
  const age = useRef(0);
  const reduced = useReducedMotion();
  const { color, shape } = shoal.creature;
  const body: [number, number, number] =
    shape === "round" ? [0.62, 0.52, 0.5] : shape === "long" ? [1.05, 0.24, 0.24] : [0.78, 0.32, 0.26];

  useFrame((state, delta) => {
    if (!ref.current) return;
    age.current += delta;
    const grow = reduced ? 1 : Math.min(1, age.current / 0.45);
    ref.current.scale.setScalar(grow * 0.95);
    ref.current.position.y = 0.55 + grow * 0.65 + (reduced ? 0 : Math.sin(state.clock.elapsedTime * 2) * 0.07);
    ref.current.rotation.y = reduced ? 0.35 : 0.35 + Math.sin(state.clock.elapsedTime * 0.9) * 0.35;
  });

  const eyes: [number, number, number][] = [
    [body[0] * 0.62, body[1] * 0.35, body[2] * 0.72],
    [body[0] * 0.62, body[1] * 0.35, -body[2] * 0.72],
  ];
  return (
    <group ref={ref} scale={0.001}>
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
          <mesh position={[0.05, 0, i === 0 ? 0.06 : -0.06]}>
            <sphereGeometry args={[0.055, 10, 10]} />
            <meshStandardMaterial color="#0d151c" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

const SHADOW_SCALE = { small: 0.45, medium: 0.7, large: 1 };

function FishShadow({ size }: { size: number }) {
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.62, 0.3);
    s.lineTo(-0.36, 0);
    s.lineTo(-0.62, -0.3);
    s.quadraticCurveTo(-0.45, -0.12, -0.28, -0.08);
    s.quadraticCurveTo(0.2, -0.42, 0.62, 0);
    s.quadraticCurveTo(0.2, 0.42, -0.28, 0.08);
    s.quadraticCurveTo(-0.45, 0.12, -0.62, 0.3);
    return s;
  }, []);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} scale={size}>
      <shapeGeometry args={[shape]} />
      <meshBasicMaterial color="#04263a" />
    </mesh>
  );
}

function Pile({ shoal, x, active, flipped, onFlip }: { shoal: Shoal; x: number; active: boolean; flipped: boolean; onFlip: () => void }) {
  const card = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const [hover, setHover] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    document.body.style.cursor = hover && active ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hover, active]);

  useFrame((state, delta) => {
    if (card.current) {
      const goal = flipped ? Math.PI : 0;
      card.current.rotation.x += (goal - card.current.rotation.x) * ease(delta, 7, reduced);
      const lift = Math.sin(card.current.rotation.x) * 0.9 + (hover && active ? 0.12 : 0);
      card.current.position.y += (0.36 + lift - card.current.position.y) * ease(delta, 14, reduced);
    }
    if (ring.current && !reduced) {
      ring.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 3.2) * 0.035);
    }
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
      {[0.06, 0.14, 0.22].map((y, i) => (
        <mesh key={y} position={[i * 0.02, y, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.5, 0.06, 1.15]} />
          <meshStandardMaterial color="#e9dcc0" />
        </mesh>
      ))}
      <group ref={card} position={[0, 0.36, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.5, 0.05, 1.15]} />
          <meshStandardMaterial color="#9fdcf0" />
        </mesh>
        <group position={[0, 0.03, 0]}>
          <FishShadow size={SHADOW_SCALE[shoal.shadow]} />
        </group>
        <mesh position={[0, -0.028, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.36, 1.01]} />
          <meshStandardMaterial color="#fff3d6" />
        </mesh>
      </group>
      {active && (
        <mesh ref={ring} position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.82, 1.46]} />
          <meshBasicMaterial color="#f79c04" />
        </mesh>
      )}
      {flipped && <Creature shoal={shoal} />}
    </group>
  );
}

function Boat({ depth }: { depth: Depth }) {
  const ref = useRef<THREE.Group>(null);
  const line = useRef<THREE.Mesh>(null);
  const reduced = useReducedMotion();
  useFrame((state, delta) => {
    if (ref.current && !reduced) {
      ref.current.rotation.z = Math.sin(state.clock.elapsedTime * 1.3) * 0.05;
      ref.current.position.y = 0.42 + Math.sin(state.clock.elapsedTime * 1.7) * 0.05;
    }
    if (line.current) {
      const length = 0.5 + depth * 0.9;
      line.current.scale.y += (length - line.current.scale.y) * ease(delta, 4, reduced);
      line.current.position.y = 1.15 - line.current.scale.y / 2;
    }
  });
  return (
    <group ref={ref} position={[0, 0.42, -1.95]}>
      <mesh castShadow scale={[1, 0.45, 0.5]} rotation={[0, 0, 0]}>
        <cylinderGeometry args={[1, 0.62, 1, 8]} />
        <meshStandardMaterial color="#c4452d" flatShading />
      </mesh>
      <mesh position={[0, 0.24, 0]} scale={[0.94, 0.06, 0.45]}>
        <cylinderGeometry args={[1, 1, 1, 8]} />
        <meshStandardMaterial color="#f1dfb8" flatShading />
      </mesh>
      <mesh position={[-0.35, 0.5, 0]} castShadow>
        <boxGeometry args={[0.5, 0.5, 0.42]} />
        <meshStandardMaterial color="#fffaf0" />
      </mesh>
      <mesh position={[-0.35, 0.8, 0]} castShadow>
        <boxGeometry args={[0.62, 0.1, 0.54]} />
        <meshStandardMaterial color="#0668a0" />
      </mesh>
      <mesh position={[0.72, 0.75, 0]} rotation={[0, 0, -0.75]}>
        <cylinderGeometry args={[0.025, 0.035, 1.2, 6]} />
        <meshStandardMaterial color="#5b3a1e" />
      </mesh>
      <mesh ref={line} position={[1.13, 0.9, 0]} scale={[1, 0.5, 1]}>
        <cylinderGeometry args={[0.012, 0.012, 1, 4]} />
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
  const home = useMemo(() => new THREE.Vector3(TRAY.x, tier.y + 0.42, tier.z + TRAY.z), [tier]);
  const rolled = turn.phase !== "intro" && turn.phase !== "roll";
  const creature = target(turn);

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
          {SEA[depth as Depth].map((shoal, i) => (
            <Pile
              key={i}
              shoal={shoal}
              x={PILE_X[i]}
              active={turn.phase === "choose" && depth === turn.depth}
              flipped={creature === shoal && turn.result !== "escaped"}
              onFlip={() => dispatch({ type: "flip", shoal: i })}
            />
          ))}
        </group>
      ))}
      <mesh position={[home.x, home.y - 0.37, home.z]} receiveShadow castShadow>
        <boxGeometry args={[4.1, 0.14, 1.05]} />
        <meshStandardMaterial color="#8a5a33" />
      </mesh>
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
