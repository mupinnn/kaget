import { cn } from "@kaget/utils/cn";

const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "delete"] as const;

/** Enough for billions of rupiah. */
const MAX_LENGTH = 10;

/** Applies one key to the typed amount. Ignores keys that would make it invalid. */
function press(value: string, key: (typeof keys)[number], decimals: number) {
  if (key === "delete") return value.slice(0, -1);
  if (key === ".") {
    return value.includes(".") ? value : `${value || "0"}.`;
  }
  const fraction = value.split(".")[1];
  if (value.length >= MAX_LENGTH || (fraction && fraction.length >= decimals)) return value;
  return value === "0" ? key : value + key;
}

export type AmountKeypadProps = {
  /** What has been typed so far, such as "24.5". Empty before the first key. */
  value: string;
  onChange: (value: string) => void;
  /** Digits allowed after the decimal point. */
  decimals?: number;
  className?: string;
};

/**
 * In-app number pad for mobile, with the amount in an AmountDisplay. On web, amounts are typed in a
 * CurrencyField.
 */
export function AmountKeypad({ value, onChange, decimals = 2, className }: AmountKeypadProps) {
  return (
    <div className={cn("grid grid-cols-3 gap-6", className)}>
      {keys.map((key) => (
        <button
          key={key}
          type="button"
          aria-label={key === "delete" ? "Delete" : key === "." ? "Decimal point" : undefined}
          disabled={key === "." && decimals === 0}
          onClick={() => onChange(press(value, key, decimals))}
          className={cn(
            "h-touch cursor-pointer rounded-field bg-surface font-display text-key transition-colors duration-100",
            "enabled:hover:bg-lime-soft enabled:active:bg-lime-soft",
            "disabled:cursor-not-allowed disabled:text-control-off",
          )}
        >
          {key === "delete" ? "⌫" : key}
        </button>
      ))}
    </div>
  );
}
