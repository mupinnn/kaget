import { Dialog } from "@ark-ui/react/dialog";
import { Portal } from "@ark-ui/react/portal";
import { cn } from "@kaget/utils/cn";
import { Button } from "./button";

export type ConfirmSheetProps = {
  open: boolean;
  /** Called by the safe choice and by Esc. */
  onClose: () => void;
  onConfirm: () => void;
  /** "Delete this goal?" */
  title: string;
  /** What happens to the money: "$900 returns to free money in Main Bank." */
  description: string;
  /** "Delete goal" */
  confirmLabel: string;
  cancelLabel?: string;
  className?: string;
};

/** Confirms a delete. A bottom sheet under 768px and a centered dialog above. */
export function ConfirmSheet({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel,
  cancelLabel = "Keep it",
  className,
}: ConfirmSheetProps) {
  return (
    <Dialog.Root
      // Focuses the close trigger, which is the safe choice, and ignores clicks outside.
      role="alertdialog"
      open={open}
      onOpenChange={(details) => !details.open && onClose()}
      lazyMount
      unmountOnExit
    >
      <Portal>
        <Dialog.Backdrop className="fixed inset-0 bg-ink/55 md:bg-ink/50" />
        <Dialog.Positioner className="fixed inset-0 flex">
          <Dialog.Content
            className={cn(
              "mt-auto flex w-full flex-col gap-12 rounded-t-sheet bg-ground px-20 pt-[24px] pb-22",
              "md:m-auto md:w-[480px] md:rounded-[28px] md:bg-surface md:p-[24px]",
              className,
            )}
          >
            <Dialog.Title className="font-display text-sheet-title">{title}</Dialog.Title>
            <Dialog.Description className="text-muted">{description}</Dialog.Description>
            <Dialog.CloseTrigger asChild>
              <Button variant="dark">{cancelLabel}</Button>
            </Dialog.CloseTrigger>
            <Button variant="danger" onClick={onConfirm}>
              {confirmLabel}
            </Button>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
