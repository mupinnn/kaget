import { IconButton } from "@kaget/ui/icon-button";
import { BackIcon, SettingsIcon } from "@kaget/ui/icons";
import { cn } from "@kaget/utils/cn";
import type { ReactNode } from "react";
import { IconLink } from "./icon-link";

export type PageProps = {
  title: ReactNode;
  /** Small line above the title on a phone, at the end of the header from 768px. */
  subtitle?: ReactNode;
  /** Shows a back button. For screens below a tab. */
  onBack?: () => void;
  /** Main action, at the end of the header from 768px. Under that, put it in the page. */
  action?: ReactNode;
  /** Settings has no link to itself. */
  settings?: boolean;
  className?: string;
  children: ReactNode;
};

/** The scrolling part of a screen, with its heading. */
export function Page({
  title,
  subtitle,
  onBack,
  action,
  settings = true,
  className,
  children,
}: PageProps) {
  return (
    <main
      className={cn(
        "flex min-w-0 flex-1 flex-col gap-14 px-20 pt-22 pb-[112px]",
        "md:h-dvh md:gap-20 md:overflow-y-auto md:px-[32px] md:py-[24px]",
      )}
    >
      <header className="flex min-h-touch shrink-0 items-center justify-between gap-12">
        {onBack && (
          <IconButton label="Back" onClick={onBack}>
            <BackIcon />
          </IconButton>
        )}
        <div className="flex min-w-0 flex-1 flex-col md:flex-row-reverse md:items-center md:justify-between md:gap-12">
          {subtitle && (
            <p className="shrink-0 text-caption text-muted md:text-label md:font-normal">
              {subtitle}
            </p>
          )}
          <h1
            className={cn(
              "truncate font-display",
              onBack
                ? "text-header-title max-md:text-center md:text-screen-title"
                : "text-screen-title",
            )}
          >
            {title}
          </h1>
        </div>
        {action && <div className="shrink-0 max-md:hidden">{action}</div>}
        {settings ? (
          <IconLink to="/settings" label="Settings" className="md:hidden">
            <SettingsIcon />
          </IconLink>
        ) : (
          onBack && <span className="w-touch md:hidden" />
        )}
      </header>
      <div className={cn("flex flex-col gap-14 md:gap-16", className)}>{children}</div>
    </main>
  );
}
