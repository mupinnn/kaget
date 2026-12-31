import { Card } from "./card";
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
  className?: string;
};

export function BudgetCard({
  name,
  spent,
  left,
  limit,
  over,
  wallets = [],
  className,
}: BudgetCardProps) {
  return (
    <Card className={className}>
      <div className="flex items-baseline justify-between gap-8">
        <h3 className="text-body-strong">{name}</h3>
        {over ? (
          <span className="font-bold text-danger">{over} over</span>
        ) : (
          <span>
            <span className="font-bold">{left}</span>{" "}
            <span className="text-caption text-muted">left of {limit}</span>
          </span>
        )}
      </div>
      <ProgressBar label={`${name} spent`} value={spent} tone={over ? "over" : "budget"} />
      {wallets.length > 0 && (
        <ul className="flex flex-wrap gap-6">
          {wallets.map((wallet) => (
            <li key={wallet} className="rounded-chip bg-ground px-[9px] py-[3px] text-caption">
              {wallet}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
