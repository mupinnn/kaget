import { cn } from "@kaget/utils/cn";
import { useEffect, useState } from "react";

/** How long Si Kaget takes to pop in and gasp, and the name to rise. */
const ENTRANCE_MS = 800;

export type SplashProps = {
  /** True once the app has loaded. The splash fades out then, or after its entrance if later. */
  ready: boolean;
  className?: string;
};

/**
 * Covers the page while the app loads, then removes itself. Render the app under it as soon as it
 * is ready, so the splash never holds it back.
 */
export function Splash({ ready, className }: SplashProps) {
  const [entered, setEntered] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setEntered(true), ENTRANCE_MS);
    return () => clearTimeout(timer);
  }, []);

  if (gone) return null;

  const leaving = ready && entered;

  return (
    <div
      role="status"
      onAnimationEnd={(event) => {
        // The coin, mouth and name bubble their own ends up here.
        if (leaving && event.target === event.currentTarget) setGone(true);
      }}
      className={cn(
        "fixed inset-0 z-50 flex flex-col items-center justify-center gap-14 bg-ground",
        leaving && "animate-fade-out [animation-duration:200ms]",
        className,
      )}
    >
      <svg
        aria-hidden="true"
        width="120"
        height="120"
        viewBox="0 0 200 200"
        className="animate-splash-coin fill-on-lime motion-reduce:animate-none"
      >
        <circle cx="100" cy="100" r="96" className="fill-lime" />
        <circle cx="72" cy="84" r="16" />
        <circle cx="128" cy="84" r="16" />
        <ellipse
          cx="100"
          cy="138"
          rx="17"
          ry="22"
          className="origin-[100px_138px] animate-splash-gasp motion-reduce:animate-none"
        />
      </svg>
      <p className="animate-splash-name text-center motion-reduce:animate-none">
        <span className="block font-display text-display-md">KaGet</span>
        Kawan Budget
      </p>
    </div>
  );
}
