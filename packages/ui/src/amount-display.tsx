import { cn } from "@kaget/utils/cn";
import type { ReactNode } from "react";
import { ErrorMessage } from "./error-message";

export type AmountDisplayProps = {
  /** Formatted, such as "$24.5" while typing. */
  amount: string;
  /** What happens after saving: "$185.50 left there after this". */
  hint?: ReactNode;
  /** What is wrong with the amount and how to fix it. Replaces `hint`. */
  error?: ReactNode;
  className?: string;
};

/** The amount being typed on an AmountKeypad. */
export function AmountDisplay({ amount, hint, error, className }: AmountDisplayProps) {
  return (
    <div className={cn("flex flex-col gap-2 py-6 text-center", className)}>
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
        <p className="min-h-[18px] text-label font-normal text-muted">{hint}</p>
      )}
    </div>
  );
}
