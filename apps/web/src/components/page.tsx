import { IconButton } from "@kaget/ui/icon-button";
import { BackIcon, SettingsIcon } from "@kaget/ui/icons";
import { cn } from "@kaget/utils/cn";
import type { ReactNode } from "react";
import { IconLink } from "./icon-link";

export type PageProps = {
  title: ReactNode;
  /** Small line above the title on a phone, at the end of the header from 768px. */
  subtitle?: ReactNode;
  /** Before the title on a phone, where the title gets smaller: the avatar on Home. */
  leading?: ReactNode;
  /** Shows a back button. For screens below a tab. */
  onBack?: () => void;
  /** The side menu leads here, so from 768px it needs no back button. */
  inSideNav?: boolean;
  /** Main action, at the end of the header from 768px. Under that, put it in the page. */
  action?: ReactNode;
  /** Before the main action, and beside Settings on a phone. */
  extra?: ReactNode;
  /** Settings has no link to itself. */
  settings?: boolean;
  /** Off where there is no bottom bar to scroll clear of. */
  bottomBar?: boolean;
  className?: string;
  children: ReactNode;
};

/** The scrolling part of a screen, with its heading. */
export function Page({
  title,
  subtitle,
  leading,
  onBack,
  inSideNav = false,
  action,
  extra,
  settings = true,
  bottomBar = true,
  className,
  children,
}: PageProps) {
  return (
    <main
      className={cn(
        "flex min-w-0 flex-1 flex-col gap-14 px-20 pt-22",
        bottomBar ? "pb-[112px]" : "pb-22",
        "md:h-dvh md:gap-20 md:overflow-y-auto md:px-[32px] md:py-[24px]",
      )}
    >
      <header className="flex min-h-touch shrink-0 items-center justify-between gap-12">
        {onBack && (
          <IconButton label="Back" onClick={onBack} className={cn(inSideNav && "md:hidden")}>
            <BackIcon />
          </IconButton>
        )}
        {leading && <div className="shrink-0 md:hidden">{leading}</div>}
        <div className="flex min-w-0 flex-1 flex-col md:flex-row md:items-center md:justify-between md:gap-12">
          {subtitle && (
            <p className="shrink-0 md:order-last text-label font-normal text-muted">{subtitle}</p>
          )}
          <h1
            className={cn(
              "truncate font-display",
              onBack
                ? "text-header-title max-md:text-center md:text-screen-title"
                : leading
                  ? "text-greeting md:text-screen-title"
                  : "text-screen-title",
            )}
          >
            {title}
          </h1>
        </div>
        {extra}
        {action && <div className="shrink-0 max-md:hidden">{action}</div>}
        {settings ? (
          <IconLink to="/app/settings" label="Settings" className="md:hidden">
            <SettingsIcon />
          </IconLink>
        ) : (
          onBack && !extra && <span className="w-touch md:hidden" />
        )}
      </header>
      <div className={cn("flex flex-1 flex-col gap-14 md:gap-16", className)}>{children}</div>
    </main>
  );
}
