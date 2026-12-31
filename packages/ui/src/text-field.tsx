import { Field } from "@ark-ui/react/field";
import { cn } from "@kaget/utils/cn";
import type { ComponentProps } from "react";

const variants = {
  /** Sits inside a Card. */
  form: {
    label: "text-caption text-muted",
    input: "h-touch rounded-input bg-ground px-12 text-body-strong",
  },
  /** A note or search field on the screen itself. Only screen readers get the label. */
  standalone: {
    label: "sr-only",
    input: "h-field rounded-field bg-surface px-14 text-body",
  },
};

export type TextFieldProps = ComponentProps<"input"> &
  Omit<Field.RootBaseProps, "asChild"> & {
    label: string;
    variant?: keyof typeof variants;
  };

/**
 * Text input. For money, pass `inputMode="decimal"`. Takes Ark UI's `Field.Root` options, such as
 * `invalid`, and everything an input takes. `className` goes to the input.
 */
export function TextField({
  label,
  variant = "form",
  id,
  ids,
  target,
  invalid,
  disabled,
  readOnly,
  required,
  className,
  ...props
}: TextFieldProps) {
  return (
    // These go on the root so that Ark links the label and shares the state between the parts.
    <Field.Root
      id={id}
      ids={ids}
      target={target}
      invalid={invalid}
      disabled={disabled}
      readOnly={readOnly}
      required={required}
      className="relative flex w-full flex-col gap-4"
    >
      <Field.Label className={variants[variant].label}>{label}</Field.Label>
      <Field.Input
        className={cn("w-full placeholder:text-muted", variants[variant].input, className)}
        {...props}
      />
    </Field.Root>
  );
}
