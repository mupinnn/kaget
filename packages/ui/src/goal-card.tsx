import { cn } from "@kaget/utils/cn";
import { Card } from "./card";
import { ProgressBar } from "./progress-bar";

export type GoalCardProps = {
  name: string;
  /** Share of the target saved. 1 is reached. */
  progress: number;
  /** Formatted amount saved, such as "$900". */
  saved: string;
  /** Formatted target, such as "$1,500". */
  target: string;
  /** What is still needed, in words: "$600 to go". */
  remaining: string;
  /** True until the target is reached. */
  locked?: boolean;
  className?: string;
};

export function GoalCard({
  name,
  progress,
  saved,
  target,
  remaining,
  locked = false,
  className,
}: GoalCardProps) {
  return (
    <Card className={cn("gap-10 rounded-pill p-16", className)}>
      <div className="flex items-baseline justify-between gap-8">
        <h3 className="text-[1rem] font-bold">{name}</h3>
        {locked && (
          <span className="rounded-input bg-ink px-10 py-4 text-caption font-semibold text-surface">
            Locked
          </span>
        )}
      </div>
      <p className="text-muted">
        <span className="font-display text-figure-md text-ink">{saved}</span> of {target}
      </p>
      <ProgressBar label={`${name} saved`} value={progress} tone="goal" />
      <p className="text-label font-normal text-muted">{remaining}</p>
    </Card>
  );
}
