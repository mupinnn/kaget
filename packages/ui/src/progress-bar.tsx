import { Progress } from "@ark-ui/react/progress";
import { cn } from "@kaget/utils/cn";

const tones = {
  /** Share of a budget spent. */
  budget: { track: "h-8", fill: "bg-ink" },
  /** Share of a goal saved. */
  goal: { track: "h-10", fill: "bg-lavender" },
  /** Share spent of what one wallet gave to a budget. */
  share: { track: "h-8", fill: "bg-lavender" },
  /** On the dark BalanceHero. */
  hero: { track: "h-8 bg-ink-raised", fill: "bg-lime" },
  /** Over budget. Say how much over in text too. */
  over: { track: "h-8", fill: "bg-danger-bar" },
};

export type ProgressBarProps = Omit<Progress.RootProps, "children" | "value"> & {
  /** Names the bar for screen readers. */
  label: string;
  /** Share filled, from 0 to 1 unless you pass `min` and `max`. Values outside are clamped. */
  value: number;
  tone?: keyof typeof tones;
};

/**
 * Always write the amount beside it: color and length alone don't carry the state. Takes every prop
 * of Ark UI's `Progress.Root`.
 */
export function ProgressBar({
  label,
  value,
  min = 0,
  max = 1,
  tone = "budget",
  ...props
}: ProgressBarProps) {
  return (
    <Progress.Root {...props} min={min} max={max} value={Math.min(Math.max(value, min), max)}>
      <Progress.Track aria-label={label} className={cn("rounded-bar bg-track", tones[tone].track)}>
        <Progress.Range
          className={cn(
            "h-full rounded-bar transition-[width] duration-300 motion-reduce:transition-none",
            tones[tone].fill,
          )}
        />
      </Progress.Track>
    </Progress.Root>
  );
}
