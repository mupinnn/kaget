import { Drawer } from "@ark-ui/react/drawer";
import { Portal } from "@ark-ui/react/portal";
import { cn } from "@kaget/utils/cn";
import { type ReactNode, useSyncExternalStore } from "react";
import { IconButton } from "./icon-button";
import { CloseIcon } from "./icons";

// Same width as `--breakpoint-xl` in styles.css; media queries can't read variables.
const INLINE_QUERY = "(min-width: 75rem)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(INLINE_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export type DetailPanelProps = {
  /** Whether something is selected. From 1200px the panel stays visible either way. */
  open: boolean;
  onClose: () => void;
  /** Kind of thing shown, such as "Expense". Titles the overlay and names the panel. */
  title: string;
  /** The selected item. With nothing selected, a short summary of the list and a prompt. */
  children: ReactNode;
  className?: string;
};

/**
 * Shows the selected record, budget, goal or wallet. Sits beside the list from 1200px and opens
 * over the page as a drawer below that. Under 768px, give the detail its own screen instead.
 */
export function DetailPanel({ open, onClose, title, children, className }: DetailPanelProps) {
  const inline = useSyncExternalStore(subscribe, () => window.matchMedia(INLINE_QUERY).matches);

  if (inline) {
    return (
      <aside
        aria-label={title}
        className={cn(
          "flex w-[340px] shrink-0 flex-col gap-14 overflow-y-auto bg-surface p-[24px]",
          className,
        )}
      >
        {children}
      </aside>
    );
  }

  return (
    <Drawer.Root
      open={open}
      // Ark's drawer reports a close twice: when asked for, and again once it has closed.
      onOpenChange={(details) => open && !details.open && onClose()}
      swipeDirection="end"
      lazyMount
      unmountOnExit
    >
      <Portal>
        <Drawer.Backdrop className="fixed inset-0 bg-ink/40" />
        <Drawer.Positioner className="fixed inset-0 flex justify-end">
          <Drawer.Content
            className={cn(
              "flex w-[360px] max-w-full flex-col gap-14 overflow-y-auto bg-surface p-[24px]",
              className,
            )}
          >
            <div className="flex items-center justify-between gap-12">
              <Drawer.Title className="font-display text-header-title">{title}</Drawer.Title>
              <Drawer.CloseTrigger asChild>
                <IconButton label="Close" className="bg-ground">
                  <CloseIcon />
                </IconButton>
              </Drawer.CloseTrigger>
            </div>
            {children}
          </Drawer.Content>
        </Drawer.Positioner>
      </Portal>
    </Drawer.Root>
  );
}
