import { NumberInput } from "@ark-ui/react/number-input";
import { cn } from "@kaget/utils/cn";
import type { KeyboardEvent } from "react";
import { FieldFrame, type FieldFrameProps, fieldVariants } from "./field-frame";

export type CurrencyFieldProps = Omit<NumberInput.RootProps, "children" | "asChild" | "ids"> &
  Omit<FieldFrameProps, "variant" | "target"> & {
    /** ISO 4217 code, such as "USD" or "IDR". */
    currency?: string;
    placeholder?: string;
  };

/** Home and End should move the cursor. Ark would set the amount to `min` or `max`. */
function keepHomeAndEnd(event: KeyboardEvent) {
  if (event.key === "Home" || event.key === "End") event.stopPropagation();
}

/**
 * Amount of money, formatted when the user leaves the field: 1234.5 becomes $1,234.50. Place it in
 * a Card. Takes every prop of Ark UI's `NumberInput.Root`. `className` goes to the input.
 *
 * To control it, keep the text (`details.value`) in state and calculate with
 * `details.valueAsNumber`, which is `NaN` when empty. Check the amount in `onValueCommit`, which
 * runs on blur and Enter. An amount outside `min` and `max` stays as typed so `error` can explain it.
 */
export function CurrencyField({
  label,
  hideLabel,
  inline,
  help,
  error,
  id,
  ids,
  invalid = Boolean(error),
  disabled,
  readOnly,
  required,
  currency = "USD",
  min = 0,
  formatOptions,
  placeholder,
  className,
  ...props
}: CurrencyFieldProps) {
  return (
    <FieldFrame
      label={label}
      hideLabel={hideLabel}
      inline={inline}
      help={help}
      error={error}
      id={id}
      ids={ids}
      invalid={invalid}
      disabled={disabled}
      readOnly={readOnly}
      required={required}
    >
      <NumberInput.Root
        min={min}
        clampValueOnBlur={false}
        onKeyDownCapture={keepHomeAndEnd}
        {...props}
        formatOptions={{ style: "currency", currency, ...formatOptions }}
      >
        <NumberInput.Input
          placeholder={placeholder}
          // Ark also sets this while an amount outside the range is still being typed.
          aria-invalid={invalid}
          onBeforeInput={(event) => {
            if (min >= 0 && event.data?.includes("-")) event.preventDefault();
          }}
          className={cn(fieldVariants.form.input, "text-input", className)}
        />
      </NumberInput.Root>
    </FieldFrame>
  );
}
