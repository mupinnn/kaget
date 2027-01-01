import { BackIcon } from "@kaget/ui/icons";
import { List } from "@kaget/ui/list-row";
import type { ReactNode } from "react";

/** Settings that belong together: a heading over a card on a phone, and inside it above that. */
export function SettingsGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-8 md:rounded-card md:bg-surface md:px-20 md:py-[18px]">
      <h2 className="font-display text-section md:text-header-title">{title}</h2>
      {/* Rows are lower here than in a list of records. */}
      <List className="py-2 [--spacing-row:48px] md:rounded-none md:border-t md:border-divider md:p-0">
        {children}
      </List>
    </section>
  );
}

/** What a setting is now, at the end of its row. */
export function SettingValue({ icon, children }: { icon?: ReactNode; children?: ReactNode }) {
  return (
    <span className="flex items-center gap-6 text-body text-muted">
      {children}
      {icon ?? <BackIcon width={16} height={16} className="rotate-180" />}
    </span>
  );
}
