import { Switch } from "@ark-ui/react/switch";
import { cn } from "@kaget/utils/cn";

export type ToggleProps = Omit<Switch.RootProps, "children"> & { label: string };

/**
 * On or off setting. The whole row is the switch, so place it straight in a List. Takes every prop
 * of Ark UI's `Switch.Root`.
 */
export function Toggle({ label, className, ...props }: ToggleProps) {
  return (
    <Switch.Root
      {...props}
      className={cn(
        "relative flex min-h-row w-full cursor-pointer items-center gap-12 font-bold select-none",
        // The input that has focus is hidden, so show the browser's focus ring on the row.
        "data-focus-visible:[outline:auto]",
        className,
      )}
    >
      <Switch.Label className="flex-1">{label}</Switch.Label>
      <Switch.Control className="flex h-[26px] w-[44px] shrink-0 items-center rounded-full bg-control-off px-[3px] transition-colors data-[state=checked]:bg-ink">
        <Switch.Thumb className="size-20 rounded-full bg-surface transition-transform data-[state=checked]:translate-x-[18px] motion-reduce:transition-none" />
      </Switch.Control>
      {/* Ark renders a plain checkbox. The role makes screen readers say "on" and "off". */}
      <Switch.HiddenInput role="switch" />
    </Switch.Root>
  );
}
