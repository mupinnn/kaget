import { cn } from "@kaget/utils/cn";
import { cardOutline, OpenButton } from "./open-button";

export type WalletTileProps = {
  name: string;
  /** Formatted amount the bank holds. */
  balance: string;
  /** Formatted amount that is not budgeted or locked. */
  free: string;
  /** Makes the whole tile open the wallet. */
  onClick?: () => void;
  className?: string;
};

/** One wallet. Lay tiles out in a two-column grid with `gap-10`. */
export function WalletTile({ name, balance, free, onClick, className }: WalletTileProps) {
  return (
    <div className={cn("relative flex flex-col rounded-tile bg-surface px-14 py-12", className)}>
      <span className="text-label font-normal text-muted">
        {onClick ? (
          <OpenButton onClick={onClick} className={cn(cardOutline, "after:rounded-tile")}>
            {name}
          </OpenButton>
        ) : (
          name
        )}
      </span>
      <span className="text-tile-amount">{balance}</span>
      <span className="text-caption text-muted">{free} free</span>
    </div>
  );
}
