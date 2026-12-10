"use client";

import {
  Component,
  useEffect,
  useState,
  useRef,
  type MutableRefObject,
  type ReactNode,
} from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import * as THREE from "three";

// The eclipse-disc hero — the Naresh-Khatri / Txemalon pattern:
// one <Canvas>, one scene component, dpr capped, a single 3D centrepiece.
// A white "sun" disc sits behind a black "moon" disc; scroll progress
// (0..1, driven by GSAP ScrollTrigger in Hero) moves the moon across the
// sun: full white -> crescent -> totality (oxblood corona) -> crescent out.
// Pointer parallax is subtle, desktop only, and disabled under reduced motion.
//
// The whole scene is scaled 0.72 and lifted (+1.0 units) so the white sun
// clears the bottom headline zone: white headline text never crosses the
// white sun, at any width. The static CSS disc in Hero matches this size
// (48vh) and position (top 28%) so the fallback looks the same.
//
// If WebGL is unavailable the Canvas must NOT mount at all: R3F throws
// "Error creating WebGL context" and, without a boundary, React unmounts
// the whole homepage. So this file guards twice — a pre-flight
// WebGL-availability check (test context, freed immediately) and an error
// boundary around the Canvas. On any failure it renders nothing and the
// static CSS disc underneath shows instead.

// Error boundary: a Canvas failure must kill only the 3D disc, never the page.
class DiscErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(): void {
    // Swallow: the static CSS disc underneath is the designed fallback.
  }

  render(): ReactNode {
    return this.state.hasError ? null : this.props.children;
  }
}

// Pre-flight check: can this browser actually create a WebGL context?
// The test context is freed immediately so it never eats a context slot.
function webglAvailable(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!gl) return false;
    const lose = gl.getExtension("WEBGL_lose_context");
    if (lose) lose.loseContext();
    return true;
  } catch {
    return false;
  }
}

function Disc({
  progressRef,
  reduced,
}: {
  progressRef: MutableRefObject<number>;
  reduced: boolean;
}) {
  const moon = useRef<THREE.Group>(null);
  const corona = useRef<THREE.Mesh>(null);
  const rings = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });

  useFrame((state, delta) => {
    const p = progressRef.current;
    const t = state.clock.elapsedTime;
    // Moon travels left -> right across the sun.
    const x = THREE.MathUtils.lerp(-3.4, 3.4, p);
    if (moon.current) {
      moon.current.position.x = THREE.MathUtils.damp(
        moon.current.position.x,
        x,
        4,
        delta,
      );
      if (!reduced) {
        const px = state.pointer.x * 0.25;
        const py = state.pointer.y * 0.15;
        pointer.current.x = THREE.MathUtils.damp(pointer.current.x, px, 3, delta);
        pointer.current.y = THREE.MathUtils.damp(pointer.current.y, py, 3, delta);
        moon.current.position.y = pointer.current.y;
      }
    }
    // Totality peaks at p = 0.5: corona fades in, rings breathe.
    const totality = Math.max(0, 1 - Math.abs(p - 0.5) * 2.4);
    if (corona.current) {
      const mat = corona.current.material as THREE.MeshBasicMaterial;
      mat.opacity = totality * 0.95;
      const s = 1 + Math.sin(t * 0.8) * 0.02 * totality;
      corona.current.scale.setScalar(s);
    }
    if (rings.current) {
      rings.current.rotation.z = reduced ? 0 : t * 0.05;
      rings.current.position.x = moon.current?.position.x ?? x;
      rings.current.position.y = moon.current?.position.y ?? 0;
    }
  });

  return (
    // Scaled 0.72 and lifted +1.0: the white sun sits in the upper half
    // of the viewport, clear of the headline block at the bottom.
    <group position={[0, 1.0, 0]} scale={0.72}>
      {/* Sun — the white field the disc crosses */}
      <mesh position={[0, 0, -0.2]}>
        <circleGeometry args={[1.55, 96]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      {/* Orbital rings (eclipse echoes) */}
      <group ref={rings}>
        <mesh rotation={[0, 0, 0]}>
          <ringGeometry args={[2.05, 2.07, 96]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.3} side={THREE.DoubleSide} />
        </mesh>
        <mesh>
          <ringGeometry args={[2.55, 2.56, 96]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.18} side={THREE.DoubleSide} />
        </mesh>
      </group>
      {/* Corona — oxblood ring, visible at totality */}
      <mesh ref={corona} position={[0, 0, 0.05]}>
        <ringGeometry args={[1.62, 1.78, 96]} />
        <meshBasicMaterial color="#8c1d2f" transparent opacity={0} side={THREE.DoubleSide} />
      </mesh>
      {/* Moon — the black disc */}
      <group ref={moon} position={[-3.4, 0, 0.1]}>
        <mesh>
          <circleGeometry args={[1.6, 96]} />
          <meshBasicMaterial color="#0a0a0a" />
        </mesh>
        <mesh position={[0, 0, 0.01]}>
          <ringGeometry args={[1.6, 1.63, 96]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.5} side={THREE.DoubleSide} />
        </mesh>
      </group>
      <Stars radius={40} depth={20} count={900} factor={2} saturation={0} fade speed={0.4} />
    </group>
  );
}

function EclipseCanvas({
  progressRef,
  reduced,
}: {
  progressRef: MutableRefObject<number>;
  reduced: boolean;
}) {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 0, 6], fov: 42 }}
      gl={{ antialias: true, alpha: false }}
      performance={{ min: 0.5 }}
      aria-hidden="true"
      className="!absolute !inset-0"
    >
      <color attach="background" args={["#0a0a0a"]} />
      <Disc progressRef={progressRef} reduced={reduced} />
    </Canvas>
  );
}

export default function EclipseDisc({
  progressRef,
  reduced,
}: {
  progressRef: MutableRefObject<number>;
  reduced: boolean;
}) {
  // null = check not run yet (first client render); false = no WebGL.
  const [webglOk, setWebglOk] = useState<boolean | null>(null);

  useEffect(() => {
    setWebglOk(webglAvailable());
  }, []);

  // No WebGL (or check pending): render nothing — the static CSS disc
  // underneath in Hero is the fallback and stays visible.
  if (webglOk !== true) return null;

  return (
    <DiscErrorBoundary>
      <EclipseCanvas progressRef={progressRef} reduced={reduced} />
    </DiscErrorBoundary>
  );
}
