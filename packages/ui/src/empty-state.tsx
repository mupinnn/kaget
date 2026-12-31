import { cn } from "@kaget/utils/cn";
import type { ReactNode } from "react";
import firstWallet from "./assets/illustrations/first-wallet.svg";
import noBudgets from "./assets/illustrations/no-budgets.svg";
import noGoals from "./assets/illustrations/no-goals.svg";
import noRecords from "./assets/illustrations/no-records.svg";

const illustrations = {
  "first-wallet": { src: firstWallet, alt: "Si Kaget looks surprised into an empty open wallet" },
  "no-budgets": { src: noBudgets, alt: "Si Kaget beside two empty jars" },
  "no-goals": { src: noGoals, alt: "Si Kaget pointing at a flag on a hill" },
  "no-records": { src: noRecords, alt: "Si Kaget holding a pencil next to a blank notebook" },
};

export type EmptyStateProps = {
  illustration: keyof typeof illustrations;
  title: string;
  /** One sentence. */
  description: string;
  /** One primary Button. */
  action: ReactNode;
  className?: string;
};

/** Shown when a list has nothing in it yet. */
export function EmptyState({
  illustration,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  const { src, alt } = illustrations[illustration];

  return (
    <div className={cn("flex flex-col items-center gap-12 px-16 text-center", className)}>
      <img src={src} alt={alt} width={300} height={229} />
      <h2 className="font-display text-sheet-title">{title}</h2>
      <p className="text-muted">{description}</p>
      {action}
    </div>
  );
}
