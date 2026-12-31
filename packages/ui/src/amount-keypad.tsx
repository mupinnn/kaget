import { cn } from "@kaget/utils/cn";
import type { ReactNode } from "react";
import { ErrorMessage } from "./error-message";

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
  /** `value` formatted for display, such as "$24.5". */
  amount: string;
  /** What happens after saving: "$185.50 left there after this". */
  hint?: string;
  /** What is wrong with the amount and how to fix it. Replaces `hint`. */
  error?: ReactNode;
  /** Digits allowed after the decimal point. */
  decimals?: number;
  className?: string;
};

/** In-app number pad for mobile. On web, amounts are typed in a CurrencyField. */
export function AmountKeypad({
  value,
  onChange,
  amount,
  hint,
  error,
  decimals = 2,
  className,
}: AmountKeypadProps) {
  return (
    <div className={cn("flex flex-col gap-12", className)}>
      <div className="text-center">
        <output
          className={cn(
            "block font-display wrap-anywhere",
            amount.length > 11 ? "text-display-md" : "text-display-xl",
            error && "text-danger",
          )}
        >
          {amount}
        </output>
        {error ? (
          <ErrorMessage role="alert" className="justify-center">
            {error}
          </ErrorMessage>
        ) : (
          hint && <p className="text-caption text-muted">{hint}</p>
        )}
      </div>
      <div className="grid grid-cols-3 gap-6">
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
    </div>
  );
}
