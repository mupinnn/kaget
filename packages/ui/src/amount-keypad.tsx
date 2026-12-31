import { cn } from "@kaget/utils/cn";

const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "delete"] as const;

const MAX_LENGTH = 8;

/** Applies one key to the typed amount. Ignores keys that would make it invalid. */
function press(value: string, key: (typeof keys)[number], decimals: number) {
  if (key === "delete") return value.slice(0, -1);
  if (key === ".") {
    return decimals === 0 || value.includes(".") ? value : `${value || "0"}.`;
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
  decimals = 2,
  className,
}: AmountKeypadProps) {
  return (
    <div className={cn("flex flex-col gap-12", className)}>
      <div className="text-center">
        <output className="block font-display text-display-xl">{amount}</output>
        {hint && <p className="text-caption text-muted">{hint}</p>}
      </div>
      <div className="grid grid-cols-3 gap-6">
        {keys.map((key) => (
          <button
            key={key}
            type="button"
            aria-label={key === "delete" ? "Delete" : key === "." ? "Decimal point" : undefined}
            onClick={() => onChange(press(value, key, decimals))}
            className="h-touch cursor-pointer rounded-field bg-surface font-display text-key"
          >
            {key === "delete" ? "⌫" : key}
          </button>
        ))}
      </div>
    </div>
  );
}
