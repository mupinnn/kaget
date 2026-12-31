import { Dialog as ArkDialog } from "@ark-ui/react/dialog";
import { Portal } from "@ark-ui/react/portal";
import { cn } from "@kaget/utils/cn";
import type { ReactNode } from "react";
import { IconButton } from "./icon-button";
import { CloseIcon } from "./icons";

export type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  /** For Enter to save, make this a `<form>` with a `type="submit"` Button. */
  children: ReactNode;
  className?: string;
};

/**
 * Holds a form: record, create and edit, fund, withdraw. Fills the screen under 768px. Its content
 * unmounts on close, so a form starts fresh each time.
 */
export function Dialog({ open, onClose, title, children, className }: DialogProps) {
  return (
    <ArkDialog.Root
      open={open}
      onOpenChange={(details) => !details.open && onClose()}
      // A stray click would lose what was typed.
      closeOnInteractOutside={false}
      lazyMount
      unmountOnExit
    >
      <Portal>
        <ArkDialog.Backdrop className="fixed inset-0 bg-ink/50" />
        <ArkDialog.Positioner className="fixed inset-0 flex">
          <ArkDialog.Content
            className={cn(
              "flex w-full flex-col gap-14 overflow-y-auto bg-surface px-20 py-22",
              "md:m-auto md:max-h-[calc(100dvh-48px)] md:w-[480px] md:rounded-[28px] md:p-[24px]",
              className,
            )}
          >
            <div className="flex items-center justify-between gap-12">
              <ArkDialog.Title className="font-display text-header-title">{title}</ArkDialog.Title>
              <ArkDialog.CloseTrigger asChild>
                <IconButton label="Close" className="bg-ground">
                  <CloseIcon />
                </IconButton>
              </ArkDialog.CloseTrigger>
            </div>
            {children}
          </ArkDialog.Content>
        </ArkDialog.Positioner>
      </Portal>
    </ArkDialog.Root>
  );
}
