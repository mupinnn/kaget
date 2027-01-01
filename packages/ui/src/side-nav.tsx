import { cn } from "@kaget/utils/cn";
import type { ComponentProps, ReactNode } from "react";
import { Avatar } from "./avatar";
import { AddIcon, SettingsIcon } from "./icons";
import { LogoMark } from "./logo";

export type SideNavProps = ComponentProps<"nav"> & {
  /** SideNavAdd element. */
  action: ReactNode;
  /** SideNavProfile element. */
  footer: ReactNode;
};

/**
 * Main navigation from 768px: slim with icons over labels, and full width from 1200px. Pass
 * SideNavItem elements as children. Under 768px, use BottomNav.
 */
export function SideNav({ action, footer, className, children, ...props }: SideNavProps) {
  return (
    <nav
      aria-label="Main"
      className={cn(
        "flex w-[88px] shrink-0 flex-col items-center gap-6 border-r border-track py-20",
        "xl:w-[232px] xl:items-stretch xl:px-16 xl:py-[24px]",
        className,
      )}
      {...props}
    >
      <div className="flex items-center gap-10 xl:px-8 xl:pb-[18px]">
        <LogoMark aria-hidden="true" className="h-[36px] xl:h-[34px]" />
        <span className="font-display text-sheet-title max-xl:sr-only">KaGet</span>
      </div>
      {action}
      {children}
      <div className="mt-auto">{footer}</div>
    </nav>
  );
}

export type SideNavItemProps = ComponentProps<"a"> & {
  icon: ReactNode;
  /** What needs doing there, such as "Action needed". Shows a dot. */
  marker?: string;
};

/** Set `aria-current="page"` on the current page. TanStack Router's `createLink` does it for you. */
export function SideNavItem({ icon, marker, className, children, ...props }: SideNavItemProps) {
  return (
    <a
      className={cn(
        "relative flex h-[60px] w-[68px] flex-col items-center justify-center gap-4 rounded-field text-nav text-muted transition-colors duration-100",
        "hover:bg-track hover:text-ink active:bg-track active:text-ink",
        "xl:h-touch xl:w-full xl:flex-row xl:justify-start xl:gap-12 xl:rounded-control xl:px-14 xl:text-body xl:font-semibold",
        "aria-[current=page]:bg-surface aria-[current=page]:text-ink",
        className,
      )}
      {...props}
    >
      {icon}
      {children}
      {marker && (
        <span
          role="img"
          aria-label={marker}
          className="size-10 rounded-full bg-warning-strong max-xl:absolute max-xl:top-6 max-xl:right-16 xl:ml-auto"
        />
      )}
    </a>
  );
}

/** Lime button that opens Record. */
export function SideNavAdd({ className, ...props }: ComponentProps<"a">) {
  return (
    <a
      className={cn(
        "my-14 flex size-[56px] shrink-0 items-center justify-center gap-8 rounded-full bg-lime font-bold text-on-lime",
        "transition-colors duration-100 hover:bg-lime-deep active:bg-lime-deep",
        "xl:mt-0 xl:h-[48px] xl:w-full",
        className,
      )}
      {...props}
    >
      <AddIcon />
      <span className="max-xl:sr-only">Record</span>
    </a>
  );
}

export type SideNavProfileProps = ComponentProps<"a"> & { name: string };

/** Profile that opens Settings. With no name, it shows Si Kaget. */
export function SideNavProfile({ name, className, ...props }: SideNavProfileProps) {
  return (
    <a
      className={cn(
        "flex min-h-touch min-w-touch items-center justify-center gap-10 rounded-control transition-colors duration-100 hover:bg-track active:bg-track xl:p-8",
        className,
      )}
      {...props}
    >
      <Avatar name={name} className="max-xl:hidden" />
      <span aria-hidden={!name} className="min-w-0 flex-1 truncate font-bold max-xl:hidden">
        {name || "Settings"}
      </span>
      <SettingsIcon className="shrink-0" />
      <span className="sr-only">Settings</span>
    </a>
  );
}
