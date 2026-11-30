// ProductViewer: adapted wrapper (Hack Design) over Google's <model-viewer> (Apache-2.0). A 3D product viewer
// with neutral studio lighting, a soft shadow, a poster until the model loads, drag to turn, and "View in your
// space" AR on phones (Scene Viewer on Android, Quick Look on iOS). Reduced motion: no auto-rotation.
import * as React from "react";
import { useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/utils";

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      "model-viewer": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & Record<string, unknown>;
    }
  }
}

type ProductViewerProps = {
  /** GLB/glTF file. Compress it first (gltf-transform). */
  src: string;
  /** Describes the product for screen readers and as the poster's alt. */
  alt: string;
  /** Image shown until the model loads; a render of the same angle avoids a jump. */
  poster?: string;
  /** Show the AR button on supported phones. Add iosSrc (USDZ) for the best iOS result. */
  ar?: boolean;
  iosSrc?: string;
  autoRotate?: boolean;
  /** Starting angle, e.g. "30deg 75deg 105%". */
  cameraOrbit?: string;
  /** 0 to 2. Default 1. */
  shadowIntensity?: number;
  className?: string;
  children?: React.ReactNode;
};

function ProductViewer({ src, alt, poster, ar = true, iosSrc, autoRotate = false, cameraOrbit, shadowIntensity = 1, className, children }: ProductViewerProps) {
  const reduced = useReducedMotionConfig();
  const [ready, setReady] = React.useState(false);
  React.useEffect(() => { import("@google/model-viewer").then(() => setReady(true)); }, []);
  const flag = (on: boolean) => (on ? "" : undefined);
  return (
    <div className={cn("relative aspect-square w-full overflow-hidden rounded-lg bg-muted", className)}>
      {!ready && poster && <img src={poster} alt={alt} className="absolute inset-0 size-full object-contain" />}
      <model-viewer
        src={src}
        alt={alt}
        poster={poster}
        ios-src={iosSrc}
        ar={flag(ar)}
        ar-modes="webxr scene-viewer quick-look"
        camera-controls=""
        disable-zoom=""
        touch-action="pan-y"
        auto-rotate={flag(autoRotate && !reduced)}
        auto-rotate-delay="1500"
        rotation-per-second="18deg"
        interaction-prompt="auto"
        camera-orbit={cameraOrbit}
        environment-image="neutral"
        exposure="1"
        shadow-intensity={String(shadowIntensity)}
        shadow-softness="1"
        loading="lazy"
        style={{ width: "100%", height: "100%", background: "transparent", "--poster-color": "transparent" } as React.CSSProperties}
      >
        {ar && (
          <button slot="ar-button" type="button" className="absolute bottom-3 right-3 rounded-full bg-background/90 px-3 py-1.5 text-sm font-medium shadow-raised focus-visible:outline-2 focus-visible:outline-ring">
            View in your space
          </button>
        )}
        {children}
      </model-viewer>
    </div>
  );
}

export { ProductViewer, type ProductViewerProps };
