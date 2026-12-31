import { DetailPanel } from "@kaget/ui/detail-panel";
import type { ReactNode } from "react";
import { useIsMobile } from "../lib/media";
import { Page } from "./page";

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
  /** The selected item. */
  children?: ReactNode;
};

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
  children,
}: ListDetailProps) {
  const mobile = useIsMobile();
  const selected = title !== undefined;

  if (mobile) {
    return selected ? (
      <Page title={title} onBack={onClose}>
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
