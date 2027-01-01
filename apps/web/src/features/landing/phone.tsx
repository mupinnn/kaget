import { BottomNav, BottomNavAdd, BottomNavItem } from "@kaget/ui/bottom-nav";
import { IconButton } from "@kaget/ui/icon-button";
import {
  BackIcon,
  BudgetsIcon,
  GoalsIcon,
  HomeIcon,
  RecordsIcon,
  SettingsIcon,
} from "@kaget/ui/icons";
import { cn } from "@kaget/utils/cn";
import type { ReactNode } from "react";

export type PhoneProps = {
  /** Describes the whole picture. */
  label: string;
  className?: string;
  children: ReactNode;
};

/**
 * A picture of a phone screen, built from the real components so it follows the theme. Nothing in
 * it can be used. The phone layout has to hold on wide windows too, so avoid `md:` in here.
 */
export function Phone({ label, className, children }: PhoneProps) {
  return (
    <div
      role="img"
      aria-label={label}
      className="shrink-0 overflow-hidden rounded-[48px] border-8 border-[light-dark(var(--color-panel),var(--color-ink-raised))] bg-ground [zoom:0.8] max-[420px]:[zoom:0.76] max-[360px]:[zoom:0.66]"
    >
      <div
        inert
        className={cn(
          "relative flex h-[844px] w-[390px] flex-col gap-14 overflow-hidden px-20 pt-22 text-body select-none",
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}

/** Header of a screen below a tab. */
export function PhoneHeader({ title, settings = false }: { title: string; settings?: boolean }) {
  return (
    <div className="flex min-h-touch items-center justify-between">
      <IconButton label="Back">
        <BackIcon />
      </IconButton>
      <span className="font-display text-header-title">{title}</span>
      {settings ? (
        <IconButton label="Settings">
          <SettingsIcon />
        </IconButton>
      ) : (
        <span className="w-touch" />
      )}
    </div>
  );
}

export function PhoneHeading({ title, action }: { title: string; action?: string }) {
  return (
    <div className="mt-2 -mb-4 flex items-baseline justify-between">
      <span className="font-display text-section">{title}</span>
      {action && <span className="text-label underline underline-offset-2">{action}</span>}
    </div>
  );
}

export function PhoneNav({ current }: { current: "Home" | "Budgets" }) {
  const tab = (name: string, icon: ReactNode) => (
    <BottomNavItem icon={icon} aria-current={name === current ? "page" : undefined}>
      {name}
    </BottomNavItem>
  );
  return (
    <BottomNav className="absolute">
      {tab("Home", <HomeIcon />)}
      {tab("Records", <RecordsIcon />)}
      <BottomNavAdd />
      {tab("Budgets", <BudgetsIcon />)}
      {tab("Goals", <GoalsIcon />)}
    </BottomNav>
  );
}
