import { Dialog } from "@kaget/ui/dialog";
import { AlertIcon } from "@kaget/ui/icons";
import { cn } from "@kaget/utils/cn";
import type { ReactNode } from "react";
import { useIsMobile } from "../lib/media";

export type QuestionProps = {
  title: string;
  icon?: boolean;
  /** Fills the screen of a phone, for a question with a longer answer. */
  full?: boolean;
  onClose: () => void;
  children: ReactNode;
};

/** Asks something about an open form: over it on a phone, and in its place in a dialog. */
export function Question({ title, icon, full = false, onClose, children }: QuestionProps) {
  if (useIsMobile()) {
    return (
      <Dialog
        open
        sheet={!full}
        back={full}
        title={title}
        closeOnInteractOutside={false}
        onOpenChange={(details) => !details.open && onClose()}
      >
        {children}
      </Dialog>
    );
  }
  return (
    <div className="flex flex-1 flex-col gap-14">
      {icon && <AlertIcon className="mt-10 size-[40px] self-center text-warning-text" />}
      <h3 className={cn("font-display text-sheet-title", icon && "text-center")}>{title}</h3>
      {children}
    </div>
  );
}
