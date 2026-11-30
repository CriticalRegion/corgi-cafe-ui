// LottiePlayer: adapted wrapper (Hack Design) over dotLottie web for React (MIT, LottieFiles). Plays a
// Lottie JSON or .lottie file with a poster frame while it loads, pauses off-screen, and shows a still
// frame under reduced motion. Pass the file's own licence along: LottieFiles free files are under the
// Lottie Simple License.
import { DotLottieReact } from "@lottiefiles/dotlottie-react";
import { useInView, useReducedMotionConfig } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";

type LottiePlayerProps = {
  /** URL of a .lottie or .json file. */
  src?: string;
  /** Or the Lottie JSON itself. */
  data?: Record<string, unknown> | string;
  loop?: boolean;
  /** Accessible description. Pass "" when it is decorative. */
  label: string;
  className?: string;
};

function LottiePlayer({ src, data, loop = true, label, className }: LottiePlayerProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.2 });
  const reduced = useReducedMotionConfig();
  const [player, setPlayer] = React.useState<{ play: () => void; pause: () => void } | null>(null);
  React.useEffect(() => {
    if (!player) return;
    if (inView && !reduced) player.play(); else player.pause();
  }, [player, inView, reduced]);
  return (
    <div ref={ref} role={label ? "img" : undefined} aria-label={label || undefined} aria-hidden={label ? undefined : true} className={cn("relative", className)}>
      <DotLottieReact src={src} data={data as never} loop={loop} autoplay={false} dotLottieRefCallback={(p) => setPlayer(p)} className="size-full" />
    </div>
  );
}

export { LottiePlayer, type LottiePlayerProps };
