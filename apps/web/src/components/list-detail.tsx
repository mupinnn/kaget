import { DetailPanel } from "@kaget/ui/detail-panel";
import type { ReactNode } from "react";
import { useIsMobile } from "../lib/media";
import { Page, type PageProps } from "./page";

export type ListDetailProps = {
  /** The list, as a `Page`. */
  list: ReactNode;
  /** Name of the selected item. Nothing is selected without it. */
  title?: string;
  /** What the panel says from 1200px with nothing selected. */
  idle: ReactNode;
  idleTitle: string;
  onClose: () => void;
  /** Link beside the title, such as "Edit wallet". */
  action?: ReactNode;
  /** Passed to the `Page` of the selected item on a phone. */
  page?: Pick<PageProps, "settings" | "bottomBar" | "extra">;
  /** More room for the panel from 1200px. */
  wide?: boolean;
  /** The selected item. */
  children?: ReactNode;
};

/** Fills the panel beside the list until something is picked. */
export function NothingSelected({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 rounded-card border border-outline-dashed border-dashed p-20 text-center text-muted">
      <b className="font-display text-section text-ink">{title}</b>
      {children}
    </div>
  );
}

/**
 * A list with the detail of one item: on its own screen under 768px, in a drawer up to 1200px and
 * beside the list above that.
 */
export function ListDetail({
  list,
  title,
  idle,
  idleTitle,
  onClose,
  action,
  page,
  wide,
  children,
}: ListDetailProps) {
  const mobile = useIsMobile();
  const selected = title !== undefined;

  if (mobile) {
    return selected ? (
      <Page title={title} onBack={onClose} {...page}>
        {children}
      </Page>
    ) : (
      list
    );
  }

  return (
    <>
      {list}
      <DetailPanel
        className="h-dvh"
        wide={wide}
        open={selected}
        onOpenChange={(details) => !details.open && onClose()}
        title={title ?? idleTitle}
      >
        {selected ? (
          <>
            <div className="flex items-center justify-between gap-12 empty:hidden">
              <h2 className="min-w-0 truncate font-display text-header-title max-xl:hidden">
                {title}
              </h2>
              {action}
            </div>
            {children}
          </>
        ) : (
          idle
        )}
      </DetailPanel>
    </>
  );
}
