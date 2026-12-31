import { cn } from "@kaget/utils/cn";
import { type ReactNode, useSyncExternalStore } from "react";
import { IconButton } from "./icon-button";
import { CloseIcon } from "./icons";
import { Modal } from "./modal";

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
 * over the page below that. Under 768px, give the detail its own screen instead.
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
    <Modal
      open={open}
      onClose={onClose}
      aria-label={title}
      className={cn(
        "ml-auto h-dvh w-[360px] gap-14 overflow-y-auto bg-surface p-[24px] backdrop:bg-ink/40",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-12">
        <h2 className="font-display text-header-title">{title}</h2>
        <IconButton label="Close" onClick={onClose} className="bg-ground">
          <CloseIcon />
        </IconButton>
      </div>
      {children}
    </Modal>
  );
}
