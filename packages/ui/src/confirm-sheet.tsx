import { cn } from "@kaget/utils/cn";
import { useId } from "react";
import { Button } from "./button";
import { Modal } from "./modal";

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
  const id = useId();

  return (
    <Modal
      open={open}
      onClose={onClose}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
      className={cn(
        "mt-auto w-full gap-12 rounded-t-sheet bg-ground px-20 pt-[24px] pb-22 backdrop:bg-ink/55",
        "md:m-auto md:w-[480px] md:rounded-[28px] md:bg-surface md:p-[24px] md:backdrop:bg-ink/50",
        className,
      )}
    >
      <h2 id={`${id}-title`} className="font-display text-sheet-title">
        {title}
      </h2>
      <p id={`${id}-description`} className="text-muted">
        {description}
      </p>
      <Button variant="dark" onClick={onClose}>
        {cancelLabel}
      </Button>
      <Button variant="danger" onClick={onConfirm}>
        {confirmLabel}
      </Button>
    </Modal>
  );
}
