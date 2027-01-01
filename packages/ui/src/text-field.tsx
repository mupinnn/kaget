import { Field } from "@ark-ui/react/field";
import { cn } from "@kaget/utils/cn";
import type { ComponentProps } from "react";
import { FieldFrame, type FieldFrameProps, fieldVariants } from "./field-frame";

export type TextFieldProps = ComponentProps<"input"> & FieldFrameProps;

/**
 * Text input. For money, use CurrencyField. Takes Ark UI's `Field.Root` options and everything an
 * input takes. `className` goes to the input.
 */
export function TextField({
  label,
  variant = "form",
  hideLabel,
  inline,
  help,
  error,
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
    <FieldFrame
      label={label}
      variant={variant}
      hideLabel={hideLabel}
      inline={inline}
      help={help}
      error={error}
      id={id}
      ids={ids}
      target={target}
      invalid={invalid}
      disabled={disabled}
      readOnly={readOnly}
      required={required}
    >
      <Field.Input className={cn(fieldVariants[variant].input, className)} {...props} />
    </FieldFrame>
  );
}
