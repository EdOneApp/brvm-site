"use client";
import { useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";

const N = 22;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const backOut = (t: number) => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

/** Une séance se dessine : des bougies montent une à une, puis le X de Xofa se forme. */
function Candles({ progress }: { progress: MutableRefObject<number> }) {
  const data = useMemo(() => {
    let p = 1;
    return Array.from({ length: N }, (_, i) => {
      const o = p, c = o + (Math.sin(i * 1.7) * 0.32 + 0.14 + (i > 14 ? 0.18 : 0));
      p = c;
      const hi = Math.max(o, c) + 0.18 + ((i * 37) % 7) / 30, lo = Math.min(o, c) - 0.18 - ((i * 13) % 5) / 30;
      return { o, c, hi, lo, up: c >= o };
    });
  }, []);
  const refs = useRef<(THREE.Group | null)[]>([]);
  const up = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3ddc97", emissive: "#1fa37a", emissiveIntensity: 0.55, roughness: 0.35 }), []);
  const down = useMemo(() => new THREE.MeshStandardMaterial({ color: "#f2545b", emissive: "#8a1f25", emissiveIntensity: 0.5, roughness: 0.35 }), []);
  const wick = useMemo(() => new THREE.MeshBasicMaterial({ color: "#a9b5ae" }), []);
  useFrame(() => {
    const p = progress.current;
    refs.current.forEach((g, i) => {
      if (!g) return;
      const k = clamp01((p * 1.15 - i / N) * 6);
      g.visible = k > 0;
      g.scale.setScalar(Math.max(0.001, backOut(k)));
      g.position.y = (1 - k) * -1.2;
    });
  });
  return (
    <group position={[-(N * 0.42) / 2, -1.6, 0]}>
      {data.map((d, i) => {
        const h = Math.max(0.06, Math.abs(d.c - d.o));
        return (
          <group key={i} position={[i * 0.42, 0, 0]} ref={el => void (refs.current[i] = el)}>
            <mesh material={wick} position={[0, (d.hi + d.lo) / 2, 0]}><boxGeometry args={[0.035, d.hi - d.lo, 0.035]} /></mesh>
            <mesh material={d.up ? up : down} position={[0, (d.o + d.c) / 2, 0]}><boxGeometry args={[0.26, h, 0.26]} /></mesh>
          </group>
        );
      })}
    </group>
  );
}

function Mark({ progress }: { progress: MutableRefObject<number> }) {
  const g = useRef<THREE.Group>(null), a = useRef<THREE.Mesh>(null), b = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const k = clamp01((progress.current - 0.72) / 0.22), e = backOut(k);
    if (!g.current || !a.current || !b.current) return;
    g.current.visible = k > 0;
    g.current.position.y = 2.1 + Math.sin(clock.elapsedTime * 1.3) * 0.08;
    a.current.position.x = (1 - e) * -3; b.current.position.x = (1 - e) * 3;
    g.current.rotation.y = (1 - e) * 1.4 + Math.sin(clock.elapsedTime * 0.6) * 0.15;
    g.current.scale.setScalar(0.001 + e);
  });
  return (
    <group ref={g} position={[2.6, 2.1, 0.6]}>
      <mesh ref={a} rotation={[0, 0, Math.PI / 4]}><boxGeometry args={[1.5, 0.24, 0.24]} /><meshStandardMaterial color="#d8b36a" emissive="#b8893a" emissiveIntensity={0.6} metalness={0.6} roughness={0.25} /></mesh>
      <mesh ref={b} rotation={[0, 0, -Math.PI / 4]}><boxGeometry args={[1.5, 0.24, 0.24]} /><meshStandardMaterial color="#1fa37a" emissive="#0f6e52" emissiveIntensity={0.6} metalness={0.4} roughness={0.3} /></mesh>
      <mesh><sphereGeometry args={[0.17, 24, 24]} /><meshBasicMaterial color="#f4efe3" /></mesh>
    </group>
  );
}

function Rig({ progress }: { progress: MutableRefObject<number> }) {
  useFrame(({ camera, clock }) => {
    const p = progress.current, t = clock.elapsedTime;
    camera.position.set(Math.sin(t * 0.18) * 1.2 + (1 - p) * -1.5, 1.4 + p * 0.6, 10.5 - p * 1.6);
    camera.lookAt(0, 0.4, 0);
  });
  return null;
}

export default function LoaderScene({ progress }: { progress: MutableRefObject<number> }) {
  return (
    <Canvas dpr={[1, 1.75]} camera={{ fov: 38, position: [0, 1.4, 10] }} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={0.5} color="#9fd8c0" />
      <directionalLight position={[4, 8, 6]} intensity={1.5} />
      <pointLight position={[-5, 3, 3]} intensity={30} color="#d8b36a" />
      <gridHelper args={[30, 40, "#2c4a3e", "#14271f"]} position={[0, -1.62, 0]} />
      <Candles progress={progress} />
      <Mark progress={progress} />
      <Sparkles count={90} scale={[14, 6, 6]} size={2.2} speed={0.35} color="#f0d49a" opacity={0.6} />
      <Rig progress={progress} />
    </Canvas>
  );
}
