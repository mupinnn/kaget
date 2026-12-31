import { sum } from "@kaget/core/ledger";
import { monthName } from "@kaget/core/month";
import { leftovers, shortfalls } from "@kaget/core/month-start";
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
  const gaps = shortfalls(ledger, month);
  if (rows.length === 0 && gaps.length === 0) return null;

  const [title, text, action] =
    rows.length > 0
      ? [
          `${format(sum(rows.map((row) => row.total)))} left over`,
          rows.length === 1
            ? `${rows[0]?.budget.name} is waiting for your choice.`
            : `${rows.length} budgets are waiting for your choice.`,
          "Review leftovers",
        ]
      : [
          `${monthName(month)} is ${format(sum(gaps.map((gap) => gap.short)))} short`,
          "Some budgets or goals got less than usual.",
          "See what is short",
        ];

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
