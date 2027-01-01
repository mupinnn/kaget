import { pastMonths } from "@kaget/core/history";
import { monthName } from "@kaget/core/month";
import { Link } from "@tanstack/react-router";
import { useLedger } from "../../data/queries";
import { useMonth } from "../../lib/today";

/** "‹ January". Shows nothing in the first month. */
export function PastMonthsLink() {
  const { month } = useMonth();
  const last = pastMonths(useLedger(), month).at(-1);
  if (!last) return null;

  return (
    <Link
      to="/app/budgets/history"
      className="flex h-touch shrink-0 items-center gap-4 rounded-pill bg-surface px-14 text-label transition-colors duration-100 hover:bg-lime-soft active:bg-lime-soft md:px-[18px] md:text-body md:font-semibold"
    >
      <span className="sr-only">Past months,</span>
      <span aria-hidden="true">‹</span>
      {monthName(last)}
    </Link>
  );
}
