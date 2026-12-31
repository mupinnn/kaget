import { cn } from "@kaget/utils/cn";

const tones = {
  /** Share of a budget spent. */
  budget: { track: "h-8", fill: "bg-ink" },
  /** Share of a goal saved. */
  goal: { track: "h-10", fill: "bg-lavender" },
  /** Over budget. Say how much over in text too. */
  over: { track: "h-8", fill: "bg-danger-bar" },
};

export type ProgressBarProps = {
  /** Names the bar for screen readers. */
  label: string;
  /** Share filled, from 0 to 1. Values outside are clamped. */
  value: number;
  tone?: keyof typeof tones;
  className?: string;
};

/** Always write the amount beside it: color and length alone don't carry the state. */
export function ProgressBar({ label, value, tone = "budget", className }: ProgressBarProps) {
  const percent = Math.round(Math.min(Math.max(value, 0), 1) * 100);

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn("rounded-bar bg-track", tones[tone].track, className)}
    >
      <div
        className={cn("h-full rounded-bar", tones[tone].fill)}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
