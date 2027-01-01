import { Dialog } from "@ark-ui/react/dialog";
import { Portal } from "@ark-ui/react/portal";
import { cn } from "@kaget/utils/cn";
import type { ReactNode } from "react";
import { Button } from "./button";
import { HoldWhileClosing } from "./hold-while-closing";

export type ConfirmSheetProps = Omit<Dialog.RootProps, "children"> & {
  onConfirm: () => void;
  /** "Delete this goal?" */
  title: string;
  /** What happens to the money: "$900 returns to free money in Main Bank." */
  description: string;
  /** "Delete goal" */
  /** Details to check before deciding, between the text and the buttons. */
  children?: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  /** Goes to the sheet itself. */
  className?: string;
};

/**
 * Confirms something that can't be undone, such as a delete. A bottom sheet under 768px and a centered dialog above. Clicks outside don't
 * close it, because it asks for a decision. Takes every prop of Ark UI's `Dialog.Root`.
 */
export function ConfirmSheet({
  onConfirm,
  title,
  description,
  children,
  confirmLabel,
  cancelLabel = "Keep it",
  className,
  ...props
}: ConfirmSheetProps) {
  return (
    <Dialog.Root
      // Focuses the close trigger, which is the safe choice, and ignores clicks outside.
      role="alertdialog"
      lazyMount
      unmountOnExit
      {...props}
    >
      <Portal>
        <Dialog.Backdrop className="fixed inset-0 bg-scrim/55 data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in md:bg-scrim/50" />
        <Dialog.Positioner className="fixed inset-0 flex">
          <Dialog.Content
            className={cn(
              "mt-auto flex w-full flex-col gap-12 rounded-t-sheet bg-[light-dark(var(--color-ground),var(--color-surface))] px-20 pt-[24px] pb-22",
              "md:m-auto md:w-[480px] md:rounded-[28px] md:bg-surface md:p-[24px]",
              "data-[state=closed]:animate-sheet-out data-[state=open]:animate-sheet-in",
              "md:data-[state=closed]:animate-pop-out md:data-[state=open]:animate-pop-in",
              className,
            )}
          >
            <Dialog.Context>
              {(dialog) => (
                <HoldWhileClosing open={props.open !== false && dialog.open}>
                  <Dialog.Title className="font-display text-sheet-title">{title}</Dialog.Title>
                  <Dialog.Description className="text-muted">{description}</Dialog.Description>
                  {children}
                  <Dialog.CloseTrigger asChild>
                    <Button variant="dark">{cancelLabel}</Button>
                  </Dialog.CloseTrigger>
                  <Button variant="danger" onClick={onConfirm}>
                    {confirmLabel}
                  </Button>
                </HoldWhileClosing>
              )}
            </Dialog.Context>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
