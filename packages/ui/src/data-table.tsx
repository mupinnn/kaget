import { cn } from "@kaget/utils/cn";

export type DataTableRow = {
  id: string;
  date: string;
  name: string;
  /** Budget the record counts against, or its type: "Food, 3 items", "Income". */
  category: string;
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
    <div className={cn("rounded-card bg-surface p-8", className)}>
      <table
        aria-label={label}
        className="w-full table-fixed border-separate border-spacing-0 text-left"
      >
        <thead className="text-caption text-muted">
          <tr className="*:h-[40px] *:px-6 *:font-normal *:first:pl-16 *:last:pr-16">
            <th className="w-[92px]">Date</th>
            <th className="w-[50%]">Name</th>
            <th>Budget or type</th>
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
                row.id === selectedId &&
                  "*:bg-lime-soft *:first:rounded-l-input *:last:rounded-r-input",
              )}
            >
              <td>{row.date}</td>
              <td>
                {/* The button's ::after covers the row, so a click anywhere selects it. */}
                <button
                  type="button"
                  onClick={() => onSelect(row.id)}
                  className="max-w-full cursor-pointer truncate text-left font-bold after:absolute after:inset-0"
                >
                  {row.name}
                </button>
              </td>
              <td className="truncate">{row.category}</td>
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
