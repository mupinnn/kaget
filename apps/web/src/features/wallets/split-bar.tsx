import type { WalletBalance } from "@kaget/core/ledger";
import { cn } from "@kaget/utils/cn";

const parts = [
  { key: "free", onSurface: "bg-lime-deep", onPanel: "bg-lime" },
  { key: "budgeted", onSurface: "bg-lavender", onPanel: "bg-lavender-mid" },
  { key: "locked", onSurface: "bg-muted", onPanel: "bg-control-off" },
] as const;

/** How a wallet divides into free, budgeted and locked money. Always write the amounts nearby. */
export function SplitBar({ balance, onPanel }: { balance: WalletBalance; onPanel?: boolean }) {
  return (
    <div aria-hidden="true" className={cn("flex gap-[3px]", onPanel ? "h-10" : "h-8")}>
      {balance.balance <= 0 && <span className="flex-1 rounded-bar bg-track" />}
      {parts
        .filter(({ key }) => balance[key] > 0)
        .map((part) => (
          <span
            key={part.key}
            style={{ flexGrow: balance[part.key] }}
            className={cn("min-w-4 rounded-bar", onPanel ? part.onPanel : part.onSurface)}
          />
        ))}
    </div>
  );
}

/** "$302 free · $248 budgeted · $1,100 locked", without the parts that are zero. */
export function splitText(balance: WalletBalance, format: (amount: number) => string): string {
  return [
    `${format(balance.free)} free`,
    balance.budgeted > 0 && `${format(balance.budgeted)} budgeted`,
    balance.locked > 0 && `${format(balance.locked)} locked`,
  ]
    .filter(Boolean)
    .join(" · ");
}
