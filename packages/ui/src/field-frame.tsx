import { Field } from "@ark-ui/react/field";
import type { ReactNode } from "react";
import { ErrorMessage } from "./error-message";

const input = [
  "w-full border-[1.5px] border-transparent transition-colors duration-100 placeholder:text-muted",
  "hover:border-control-off aria-invalid:border-danger",
  "disabled:cursor-not-allowed disabled:border-transparent disabled:bg-track disabled:text-control-off",
].join(" ");

export const fieldVariants = {
  /** Sits inside a Card. */
  form: {
    label: "text-caption text-muted",
    input: `${input} h-touch rounded-input bg-ground px-12 text-body-strong`,
  },
  /** A note or search field on the screen itself. Only screen readers get the label. */
  standalone: {
    label: "sr-only",
    input: `${input} h-field rounded-field bg-surface px-14 text-body`,
  },
};

export type FieldFrameProps = Omit<Field.RootBaseProps, "asChild"> & {
  label: string;
  variant?: keyof typeof fieldVariants;
  /** A short hint under the input. */
  help?: ReactNode;
  /**
   * What is wrong and how to fix it. Replaces `help` and marks the field invalid. Set it when the
   * user leaves the field or saves, not on each key, and clear it as soon as the value is valid.
   */
  error?: ReactNode;
};

/** The label and message around an input. TextField and CurrencyField build on it. */
export function FieldFrame({
  label,
  variant = "form",
  help,
  error,
  invalid = Boolean(error),
  children,
  ...props
}: FieldFrameProps & { children: ReactNode }) {
  return (
    <Field.Root invalid={invalid} className="relative flex w-full flex-col gap-4" {...props}>
      <Field.Label className={fieldVariants[variant].label}>{label}</Field.Label>
      {children}
      {invalid && error ? (
        <Field.ErrorText asChild>
          <ErrorMessage>{error}</ErrorMessage>
        </Field.ErrorText>
      ) : (
        help && <Field.HelperText className="text-caption text-muted">{help}</Field.HelperText>
      )}
    </Field.Root>
  );
}
