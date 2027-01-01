import { cn } from "@kaget/utils/cn";
import { OpenButton } from "./open-button";

export type DataTableRow = {
  id: string;
  date: string;
  name: string;
  /** Budget the record counts against, or its type: "Food, 3 items", "Income". */
  category: string;
  /** Shown when the table is at least 700px wide. */
  wallet?: string;
  /** Formatted, with its sign: "−$32.00" for spending, "+$3,200.00" for income. */
  amount: string;
  /** Colors the amount as income. The plus sign still has to be in `amount`. */
  income?: boolean;
};

export type DataTableProps = {
  /** Names the table for screen readers. */
  label: string;
  /** Newest first. */
  rows: DataTableRow[];
  selectedId?: string;
  /** Opens the record in the DetailPanel. */
  onSelect: (id: string) => void;
  className?: string;
};

/** Records on web. Use ListRow on small screens. */
export function DataTable({ label, rows, selectedId, onSelect, className }: DataTableProps) {
  return (
    <div className={cn("@container rounded-card bg-surface p-8", className)}>
      <table
        aria-label={label}
        className="w-full table-fixed border-separate border-spacing-0 text-left"
      >
        <thead className="text-caption text-muted">
          <tr className="*:h-[40px] *:px-6 *:font-normal *:first:pl-16 *:last:pr-16">
            <th className="w-[116px]">Date</th>
            <th className="w-[34%]">Name</th>
            <th>Budget or type</th>
            <th className="hidden @min-[700px]:table-cell">Wallet</th>
            <th className="w-[132px] text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.id}
              aria-current={row.id === selectedId || undefined}
              className={cn(
                "relative *:h-[56px] *:border-t *:border-divider *:px-6 *:first:pl-16 *:last:pr-16",
                "*:transition-colors *:duration-100 *:first:rounded-l-input *:last:rounded-r-input",
                row.id === selectedId ? "*:bg-lime-soft" : "hover:*:bg-ground active:*:bg-ground",
              )}
            >
              <td>{row.date}</td>
              <td>
                <OpenButton
                  onClick={() => onSelect(row.id)}
                  className="max-w-full truncate font-bold after:rounded-input"
                >
                  {row.name}
                </OpenButton>
              </td>
              <td className="truncate">{row.category}</td>
              <td className="hidden truncate @min-[700px]:table-cell">{row.wallet}</td>
              <td className={cn("text-right font-bold", row.income && "text-positive")}>
                {row.amount}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
