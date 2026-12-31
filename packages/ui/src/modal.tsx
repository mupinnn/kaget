import { cn } from "@kaget/utils/cn";
import { type ComponentProps, useEffect, useRef } from "react";

export type ModalProps = Omit<ComponentProps<"dialog">, "open" | "onClose" | "ref"> & {
  open: boolean;
  /** Called when the user closes it with Esc. Set `open` to false here. */
  onClose: () => void;
};

/**
 * Base for Dialog, ConfirmSheet and DetailPanel, not for use on its own. The native modal dialog
 * keeps focus inside, closes on Esc and gives focus back afterwards. Needs an accessible name.
 */
export function Modal({ open, onClose, className, ...props }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || open === dialog.open) return;
    if (open) dialog.showModal();
    else dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      // Also fires after our own close(), when `open` is already false.
      onClose={() => open && onClose()}
      className={cn("max-h-none max-w-none flex-col text-ink open:flex", className)}
      {...props}
    />
  );
}
