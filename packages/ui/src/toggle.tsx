import { cn } from "@kaget/utils/cn";

export type ToggleProps = {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  className?: string;
};

/** On or off setting. The whole row is the switch, so place it straight in a List. */
export function Toggle({ label, checked, onChange, className }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        "group flex min-h-row w-full cursor-pointer items-center gap-12 text-left font-bold",
        className,
      )}
    >
      <span className="flex-1">{label}</span>
      <span className="flex h-[26px] w-[44px] shrink-0 items-center rounded-full bg-control-off px-[3px] group-aria-checked:justify-end group-aria-checked:bg-ink">
        <span className="size-20 rounded-full bg-surface" />
      </span>
    </button>
  );
}
