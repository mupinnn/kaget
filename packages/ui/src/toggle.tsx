import { Switch } from "@ark-ui/react/switch";
import { cn } from "@kaget/utils/cn";
import { type ReactNode, useId } from "react";
import { ErrorMessage } from "./error-message";
import { Spinner } from "./spinner";

export type ToggleProps = Omit<Switch.RootProps, "children"> & {
  label: string;
  /** While it saves by itself. Shows a spinner and ignores clicks. */
  loading?: boolean;
  /** When saving fails, flip it back and say so: "Not saved. Try again." */
  error?: ReactNode;
};

/**
 * On or off setting. The whole row is the switch, so place it straight in a List. Takes every prop
 * of Ark UI's `Switch.Root`.
 */
export function Toggle({
  label,
  loading = false,
  error,
  readOnly,
  className,
  ...props
}: ToggleProps) {
  const errorId = useId();

  return (
    <div>
      <Switch.Root
        {...props}
        readOnly={readOnly || loading}
        className={cn(
          "group relative flex min-h-row w-full cursor-pointer items-center gap-12 font-bold select-none",
          "data-disabled:cursor-not-allowed",
          loading && "pointer-events-none",
          className,
        )}
      >
        <Switch.Label className="flex-1">{label}</Switch.Label>
        <Switch.Control
          className={cn(
            "flex h-[26px] w-[44px] shrink-0 items-center rounded-full bg-control-off px-[3px]",
            "[transition:background-color_150ms,box-shadow_100ms]",
            "data-focus-visible:focus-ring data-disabled:opacity-45 data-[state=checked]:bg-ink",
            "ring-lime-soft group-not-data-disabled:group-hover:ring-[5px] group-not-data-disabled:group-active:ring-[5px]",
          )}
        >
          <Switch.Thumb className="flex size-20 items-center justify-center rounded-full bg-surface transition-transform data-[state=checked]:translate-x-[18px] motion-reduce:transition-none">
            {loading && <Spinner className="size-[14px] text-ink" />}
          </Switch.Thumb>
        </Switch.Control>
        {/* Ark renders a plain checkbox. The role makes screen readers say "on" and "off". */}
        <Switch.HiddenInput
          role="switch"
          aria-busy={loading || undefined}
          aria-describedby={error ? errorId : undefined}
        />
      </Switch.Root>
      {error && (
        <ErrorMessage role="alert" id={errorId} className="mb-10">
          {error}
        </ErrorMessage>
      )}
    </div>
  );
}
