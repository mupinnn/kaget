import { OpenButton } from "@kaget/ui/open-button";
import { ProgressBar, type ProgressBarProps } from "@kaget/ui/progress-bar";
import { cn } from "@kaget/utils/cn";

export type ProgressRowProps = {
  name: string;
  /** Names the bar for screen readers. */
  progressLabel: string;
  progress: number;
  tone: ProgressBarProps["tone"];
  /** Formatted, in bold. */
  amount: string;
  /** "left of $600" */
  detail?: string;
  onClick: () => void;
};

/** A budget or goal as one of several lines in a card. On its own it is a BudgetCard or GoalCard. */
export function ProgressRow({
  name,
  progressLabel,
  progress,
  tone,
  amount,
  detail,
  onClick,
}: ProgressRowProps) {
  return (
    <div className="relative isolate flex flex-col gap-6">
      <div className="flex justify-between gap-12">
        <h3 className="min-w-0 truncate font-bold">
          <OpenButton
            onClick={onClick}
            className="after:-inset-x-10 after:-inset-y-8 after:-z-10 after:rounded-input after:transition-colors after:duration-100 hover:after:bg-ground active:after:bg-ground"
          >
            {name}
          </OpenButton>
        </h3>
        <span className="shrink-0 text-muted">
          <span className={cn("font-bold", tone === "over" ? "text-danger" : "text-ink")}>
            {amount}
          </span>{" "}
          {detail}
        </span>
      </div>
      <ProgressBar label={progressLabel} value={progress} tone={tone} className="*:h-8" />
    </div>
  );
}
