import { cn } from "@kaget/utils/cn";
import { Card } from "./card";
import { LockIcon } from "./icons";
import { cardOutline, OpenButton } from "./open-button";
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
  /** Makes the whole card open the goal. */
  onClick?: () => void;
  className?: string;
};

export function GoalCard({
  name,
  progress,
  saved,
  target,
  remaining,
  locked = false,
  onClick,
  className,
}: GoalCardProps) {
  return (
    <Card className={cn("relative gap-10 rounded-pill p-16", className)}>
      <div className="flex items-baseline justify-between gap-8">
        <h3 className="text-[1rem] font-bold">
          {onClick ? (
            <OpenButton onClick={onClick} className={cn(cardOutline, "after:rounded-pill")}>
              {name}
            </OpenButton>
          ) : (
            name
          )}
        </h3>
        {locked && (
          <span className="flex items-center gap-4 rounded-input bg-ink px-10 py-4 text-caption font-semibold text-surface">
            <LockIcon
              width="12"
              height="12"
              className="text-[light-dark(var(--color-lime),currentColor)]"
            />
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
