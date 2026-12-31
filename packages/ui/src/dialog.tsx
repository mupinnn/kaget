import { cn } from "@kaget/utils/cn";
import { type ReactNode, useId } from "react";
import { IconButton } from "./icon-button";
import { CloseIcon } from "./icons";
import { Modal } from "./modal";

export type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  /** For Enter to save, make this a `<form>` with a `type="submit"` Button. */
  children: ReactNode;
  className?: string;
};

/** Holds a form: record, create and edit, fund, withdraw. Fills the screen under 768px. */
export function Dialog({ open, onClose, title, children, className }: DialogProps) {
  const titleId = useId();

  return (
    <Modal
      open={open}
      onClose={onClose}
      aria-labelledby={titleId}
      className={cn(
        "h-dvh w-full gap-14 overflow-y-auto bg-surface px-20 py-22 backdrop:bg-ink/50",
        "md:m-auto md:h-fit md:max-h-[calc(100dvh-48px)] md:w-[480px] md:rounded-[28px] md:p-[24px]",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-12">
        <h2 id={titleId} className="font-display text-header-title">
          {title}
        </h2>
        <IconButton label="Close" onClick={onClose} className="bg-ground">
          <CloseIcon />
        </IconButton>
      </div>
      {children}
    </Modal>
  );
}
