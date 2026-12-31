import { Progress } from "@ark-ui/react/progress";
import { LockIcon } from "./icons";

export type GoalRingProps = {
  /** The goal's name, for screen readers. */
  label: string;
  /** Share of the target saved. 1 is reached. */
  progress: number;
  /** Formatted amount saved, such as "$900". */
  saved: string;
  /** Formatted target, such as "$1,500". */
  target: string;
  /** True until the target is reached. */
  locked?: boolean;
};

/** Main figure of one goal on a phone. */
export function GoalRing({ label, progress, saved, target, locked = false }: GoalRingProps) {
  return (
    <Progress.Root
      min={0}
      max={1}
      value={Math.min(Math.max(progress, 0), 1)}
      className="relative self-center"
    >
      <Progress.Circle aria-label={`${label} saved`} className="[--size:200px] [--thickness:18px]">
        <Progress.CircleTrack className="stroke-track" />
        <Progress.CircleRange className="stroke-lavender transition-[stroke-dashoffset] duration-300 motion-reduce:transition-none" />
      </Progress.Circle>
      <div className="absolute inset-[24px] flex flex-col items-center justify-center text-center">
        {locked && <LockIcon width="24" height="24" strokeWidth="2.2" />}
        <span
          className={saved.length > 8 ? "font-display text-key" : "font-display text-figure-lg"}
        >
          {saved}
        </span>
        <span className="text-label font-normal text-muted">of {target}</span>
      </div>
    </Progress.Root>
  );
}
