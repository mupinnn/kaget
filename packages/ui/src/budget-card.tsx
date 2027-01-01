import { cn } from "@kaget/utils/cn";
import { Card } from "./card";
import { cardOutline, OpenButton } from "./open-button";
import { ProgressBar } from "./progress-bar";

export type BudgetCardProps = {
  name: string;
  /** Share of the limit spent. 1 is the whole limit. */
  spent: number;
  /** Formatted amount left, such as "$378". */
  left: string;
  /** Formatted limit, such as "$600". */
  limit: string;
  /** Formatted amount over the limit, such as "$40". Replaces the amount left. */
  over?: string;
  /** Names of the wallets funding it. */
  wallets?: string[];
  /** What still needs doing: "$50 to go". */
  note?: string;
  /** Makes the whole card open the budget. */
  onClick?: () => void;
  className?: string;
};

export function BudgetCard({
  name,
  spent,
  left,
  limit,
  over,
  wallets = [],
  note,
  onClick,
  className,
}: BudgetCardProps) {
  return (
    <Card className={cn("relative", className)}>
      <div className="flex items-baseline justify-between gap-8">
        <h3 className="text-body-strong">
          {onClick ? (
            <OpenButton onClick={onClick} className={cn(cardOutline, "after:rounded-card")}>
              {name}
            </OpenButton>
          ) : (
            name
          )}
        </h3>
        {over ? (
          <span className="font-bold text-danger">{over} over</span>
        ) : (
          <span>
            <span className="font-bold">{left}</span>{" "}
            <span className="text-muted">left of {limit}</span>
          </span>
        )}
      </div>
      <ProgressBar label={`${name} spent`} value={spent} tone={over ? "over" : "budget"} />
      {wallets.length > 0 && (
        <ul className="flex flex-wrap gap-6 md:gap-0 md:text-label md:font-normal md:text-muted">
          {wallets.map((wallet) => (
            <li
              key={wallet}
              className="rounded-chip bg-ground px-[9px] py-[3px] text-caption md:bg-transparent md:p-0 md:[font:inherit] md:not-last:after:whitespace-pre md:not-last:after:content-['_·_']"
            >
              {wallet}
            </li>
          ))}
        </ul>
      )}
      {note && <p className="text-caption text-muted">{note}</p>}
    </Card>
  );
}
