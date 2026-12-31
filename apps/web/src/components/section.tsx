import { cn } from "@kaget/utils/cn";
import type { ReactNode } from "react";

export type SectionProps = {
  title: string;
  /** Link or `TextButton` at the end of the heading. */
  action?: ReactNode;
  className?: string;
  children: ReactNode;
};

/** A heading with what belongs under it. */
export function Section({ title, action, className, children }: SectionProps) {
  return (
    <section className={cn("flex flex-col gap-10", className)}>
      <div className="flex items-baseline justify-between gap-12">
        <h2 className="font-display text-section">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
