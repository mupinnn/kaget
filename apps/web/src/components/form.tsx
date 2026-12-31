import { Button } from "@kaget/ui/button";
import { CurrencyField, type CurrencyFieldProps } from "@kaget/ui/currency-field";
import { ErrorMessage } from "@kaget/ui/error-message";
import { cn } from "@kaget/utils/cn";
import type { ReactNode } from "react";
import { currencyFieldProps, useMoney } from "../lib/money";
import { useExplain } from "../lib/refusal";

export type FormProps = {
  onSubmit: () => void;
  /** The save button: a verb and, where it helps, the amount. */
  submit: ReactNode;
  disabled?: boolean;
  pending?: boolean;
  /** Why saving failed. */
  error?: Error | null;
  /** More buttons, under the save button. */
  actions?: ReactNode;
  children: ReactNode;
};

/** The inside of a form dialog. Enter saves. */
export function Form({ onSubmit, submit, disabled, pending, error, actions, children }: FormProps) {
  const explain = useExplain();
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (!disabled) onSubmit();
      }}
      className="flex flex-1 flex-col gap-14 bg-inherit"
    >
      {children}
      <div
        className={cn(
          "mt-auto flex flex-col gap-10 pt-6",
          // Long forms scroll on a phone. A single button stays in reach.
          !actions &&
            "max-md:sticky max-md:-bottom-22 max-md:-mb-22 max-md:bg-inherit max-md:pb-22",
        )}
      >
        {error && <ErrorMessage role="alert">{explain(error)}</ErrorMessage>}
        <Button type="submit" disabled={disabled} loading={pending}>
          {submit}
        </Button>
        {actions}
      </div>
    </form>
  );
}

export type MoneyFieldProps = Omit<
  CurrencyFieldProps,
  "value" | "onChange" | "onValueChange" | "currency"
> & {
  /** The typed text. Read it with `parseMoney`. */
  value: string;
  onChange: (value: string) => void;
};

/** An amount in the user's currency. */
export function MoneyField({ onChange, ...props }: MoneyFieldProps) {
  const { currency } = useMoney();
  return (
    <CurrencyField
      placeholder="0"
      {...currencyFieldProps(currency)}
      {...props}
      onValueChange={(details) => onChange(details.value)}
    />
  );
}
