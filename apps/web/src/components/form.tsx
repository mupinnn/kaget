import { Button, type ButtonProps } from "@kaget/ui/button";
import { Card } from "@kaget/ui/card";
import { CurrencyField, type CurrencyFieldProps } from "@kaget/ui/currency-field";
import { ErrorMessage } from "@kaget/ui/error-message";
import { cn } from "@kaget/utils/cn";
import type { ComponentProps, ReactNode } from "react";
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
  /** How the save button looks. */
  variant?: ButtonProps["variant"];
  /** Takes the place of the save button while saving can't work. */
  instead?: ReactNode;
  /** More buttons, above the save button. */
  before?: ReactNode;
  /** From 768px, puts `before` and the save button next to each other. */
  sideBySide?: boolean;
  /** More buttons, under the save button. */
  after?: ReactNode;
  /** The keypad on a phone. Stays in reach together with the save button. */
  keypad?: ReactNode;
  children: ReactNode;
};

/** The inside of a form dialog. Enter saves. */
export function Form({
  onSubmit,
  submit,
  disabled,
  pending,
  error,
  variant,
  instead,
  before,
  sideBySide = false,
  after,
  keypad,
  children,
}: FormProps) {
  const explain = useExplain();
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (!disabled) onSubmit();
      }}
      className={cn("flex flex-1 flex-col gap-12 bg-inherit md:gap-14", keypad && "max-md:gap-10")}
    >
      {children}
      <div
        className={cn(
          "mt-auto flex flex-col gap-10 pt-6",
          sideBySide && "md:grid md:grid-cols-2",
          // Long forms scroll on a phone. A single button stays in reach.
          !before &&
            !after &&
            "max-md:sticky max-md:-bottom-[18px] max-md:-mb-[18px] max-md:bg-inherit max-md:pb-[18px]",
          // With the keypad it would cover most of a low screen.
          keypad && "[@media(max-height:560px)]:static",
        )}
      >
        {keypad}
        {error && (
          <ErrorMessage role="alert" className="md:col-span-full">
            {explain(error)}
          </ErrorMessage>
        )}
        {before}
        {instead || (
          <Button type="submit" variant={variant} disabled={disabled} loading={pending}>
            {submit}
          </Button>
        )}
        {after}
      </div>
    </form>
  );
}

/** Holds one field on a phone. In a dialog the fields need no card. */
export function FieldCard({ className, ...props }: ComponentProps<"div">) {
  return <Card className={cn("gap-6 px-14 py-10 md:p-0", className)} {...props} />;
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
