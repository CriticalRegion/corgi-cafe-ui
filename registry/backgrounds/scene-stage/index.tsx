// SceneStage: original (Hack Design) on React Three Fiber and drei (MIT, Poimandres). A 3D stage with the
// defaults that keep web 3D from looking cheap: studio lighting from lightformers (no network fetch), ACES
// tone mapping, soft contact shadows, a 30° camera that frames the model, a damped orbit with limits, a
// poster and progress while loading, rendering only when something changes, pausing off-screen and stepping
// resolution down on slow devices. Reduced motion: no auto-rotation. See docs/3D_SOURCES.md for the checklist.
import * as React from "react";
import { Canvas, type ThreeElements } from "@react-three/fiber";
import { Bounds, Center, ContactShadows, Environment, Lightformer, OrbitControls, PerformanceMonitor, useGLTF, useProgress } from "@react-three/drei";
import { useInView, useReducedMotionConfig } from "motion/react";
import { ACESFilmicToneMapping } from "three";
import { cn } from "@/lib/utils";

type EnvironmentPreset = "apartment" | "city" | "dawn" | "forest" | "lobby" | "night" | "park" | "studio" | "sunset" | "warehouse";

type SceneStageProps = {
  /** The model: <GltfModel src="/model.glb" /> or your own meshes. It is centred and framed for you. */
  children: React.ReactNode;
  /** What the scene shows, for screen readers ("Boom box, front view"). */
  label: string;
  /** Image of the finished scene shown until the model has loaded. */
  poster?: string;
  /** "lightformers" (default, offline studio light), a drei preset (fetched from a CDN) or your own HDRI. */
  environment?: "lightformers" | EnvironmentPreset | { files: string };
  /** Slow turntable. Off under reduced motion. */
  autoRotate?: boolean;
  /** Let people turn the model. Default true. */
  orbit?: boolean;
  /** Let people zoom. Default false: zoom fights page scrolling. */
  zoom?: boolean;
  /** Soft contact shadow under the model. Default true. */
  shadows?: boolean;
  className?: string;
};

function StudioLights() {
  return (
    <Environment resolution={256} frames={1}>
      <Lightformer form="rect" intensity={2.2} position={[0, 4, 3]} scale={[8, 3, 1]} />
      <Lightformer form="rect" intensity={1} position={[-5, 1, -1]} rotation-y={Math.PI / 2} scale={[6, 2, 1]} />
      <Lightformer form="rect" intensity={0.6} position={[5, 1, -1]} rotation-y={-Math.PI / 2} scale={[6, 2, 1]} />
      <Lightformer form="ring" intensity={1.4} position={[2, 3, 4]} scale={1.5} />
    </Environment>
  );
}

function Loading({ poster, label }: { poster?: string; label: string }) {
  const { active, progress, total } = useProgress();
  const [done, setDone] = React.useState(false);
  React.useEffect(() => {
    if (active) return;
    const t = window.setTimeout(() => setDone(true), total === 0 ? 300 : 0);
    return () => window.clearTimeout(t);
  }, [active, total]);
  if (done) return null;
  return (
    <div className="pointer-events-none absolute inset-0 flex items-end justify-center" role="status">
      {poster && <img src={poster} alt="" className="absolute inset-0 size-full object-contain" />}
      <span className="relative mb-4 rounded-full bg-background/85 px-3 py-1 font-mono text-xs tabular-nums text-muted-foreground">
        Loading {label}: {Math.round(progress)}%
      </span>
    </div>
  );
}

/** A glTF/GLB model. Compress it first (npx @gltf-transform/cli optimize in.glb out.glb). */
function GltfModel({ src, ...props }: { src: string } & Omit<ThreeElements["group"], "children">) {
  const { scene } = useGLTF(src);
  return (
    <group {...props}>
      <primitive object={scene} />
    </group>
  );
}

function SceneStage({ children, label, poster, environment = "lightformers", autoRotate = false, orbit = true, zoom = false, shadows = true, className }: SceneStageProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.1 });
  const reduced = useReducedMotionConfig();
  const [dpr, setDpr] = React.useState(1.5);
  const spinning = autoRotate && !reduced;
  return (
    <div ref={ref} role="img" aria-label={label} className={cn("relative aspect-[4/3] w-full overflow-hidden", className)}>
      <Canvas camera={{ fov: 30, position: [0, 0.8, 6] }} dpr={dpr} gl={{ antialias: true, alpha: true, toneMapping: ACESFilmicToneMapping }} frameloop={!inView ? "never" : spinning ? "always" : "demand"}>
        <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(Math.min(2, window.devicePixelRatio))} />
        {environment === "lightformers" ? <StudioLights /> : typeof environment === "string" ? <Environment preset={environment} /> : <Environment files={environment.files} />}
        <directionalLight position={[3, 5, 4]} intensity={0.8} />
        <React.Suspense fallback={null}>
          <Bounds fit clip observe margin={1.2}>
            <Center top>{children}</Center>
          </Bounds>
          {shadows && <ContactShadows position={[0, -0.001, 0]} opacity={0.38} scale={10} blur={2.6} far={4} resolution={512} frames={1} />}
        </React.Suspense>
        {orbit && (
          <OrbitControls makeDefault enableDamping enablePan={false} enableZoom={zoom} autoRotate={spinning} autoRotateSpeed={0.6} minPolarAngle={Math.PI / 4} maxPolarAngle={Math.PI / 2.05} />
        )}
      </Canvas>
      <Loading poster={poster} label={label} />
    </div>
  );
}

const preloadModel = (src: string) => useGLTF.preload(src);

export { SceneStage, GltfModel, preloadModel, type SceneStageProps };
