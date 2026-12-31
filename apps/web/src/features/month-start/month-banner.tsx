import { sum } from "@kaget/core/ledger";
import { leftovers } from "@kaget/core/month-start";
import { Link } from "@tanstack/react-router";
import { useLedger } from "../../data/queries";
import { useMoney } from "../../lib/money";
import { useMonth } from "../../lib/today";

/** Says that the new month needs a decision. Shows nothing otherwise. */
export function MonthBanner() {
  const ledger = useLedger();
  const { month } = useMonth();
  const { format } = useMoney();
  const rows = leftovers(ledger, month);
  if (rows.length === 0) return null;

  const title = `${format(sum(rows.map((row) => row.total)))} left over`;
  const text =
    rows.length === 1
      ? `${rows[0]?.budget.name} is waiting for your choice.`
      : `${rows.length} budgets are waiting for your choice.`;
  const action = "Review leftovers";

  return (
    <section
      aria-label="New month"
      className="flex flex-wrap items-center justify-between gap-12 rounded-card bg-warning-bg px-16 py-14"
    >
      <div>
        <h2 className="text-body-strong">{title}</h2>
        <p className="text-caption">{text}</p>
      </div>
      <Link
        to="/month-start"
        className="flex min-h-touch items-center rounded-button bg-ink px-20 text-label text-surface"
      >
        {action}
      </Link>
    </section>
  );
}
