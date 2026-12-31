import { cn } from "@kaget/utils/cn";

export type WalletTileProps = {
  name: string;
  /** Formatted amount the bank holds. */
  balance: string;
  /** Formatted amount that is not budgeted or locked. */
  free: string;
  className?: string;
};

/** One wallet. Lay tiles out in a two-column grid with `gap-10`. */
export function WalletTile({ name, balance, free, className }: WalletTileProps) {
  return (
    <div className={cn("flex flex-col rounded-tile bg-surface px-14 py-12", className)}>
      <span className="text-label font-normal text-muted">{name}</span>
      <span className="text-tile-amount">{balance}</span>
      <span className="text-caption text-muted">{free} free</span>
    </div>
  );
}
