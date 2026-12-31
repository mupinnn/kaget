import { Dialog as ArkDialog } from "@ark-ui/react/dialog";
import { Portal } from "@ark-ui/react/portal";
import { cn } from "@kaget/utils/cn";
import { createContext, type ReactNode, useContext, useState } from "react";
import { createPortal } from "react-dom";
import { HoldWhileClosing } from "./hold-while-closing";
import { IconButton } from "./icon-button";
import { BackIcon, CloseIcon } from "./icons";

const HeaderEnd = createContext<HTMLElement | null>(null);

/** Puts a form's own control at the end of the dialog's header, such as the date of a record. */
export function DialogHeaderEnd({ children }: { children: ReactNode }) {
  const end = useContext(HeaderEnd);
  return end && createPortal(children, end);
}

export type DialogProps = Omit<ArkDialog.RootProps, "children"> & {
  title: string;
  /** For Enter to save, make this a `<form>` with a `type="submit"` Button. */
  children: ReactNode;
  /** Comes up from the bottom of a phone, over the screen it is about. Needs its own way to close. */
  sheet?: boolean;
  /** A second step: shows an arrow instead of a cross on a phone. */
  back?: boolean;
  /** Goes to the box itself. */
  className?: string;
};

/**
 * Holds a form: record, create and edit, fund, withdraw. Fills the screen under 768px. Its content
 * unmounts on close, so a form starts fresh each time. Takes every prop of Ark UI's `Dialog.Root`,
 * such as `closeOnInteractOutside={false}` to keep it open on a click outside.
 */
export function Dialog({
  title,
  children,
  sheet = false,
  back = false,
  className,
  ...props
}: DialogProps) {
  const [end, setEnd] = useState<HTMLElement | null>(null);

  return (
    <ArkDialog.Root lazyMount unmountOnExit {...props}>
      <Portal>
        <ArkDialog.Backdrop className="fixed inset-0 bg-scrim/50 data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in" />
        <ArkDialog.Positioner className="fixed inset-0 flex">
          <ArkDialog.Content
            className={cn(
              "flex w-full flex-col gap-12 overflow-y-auto bg-ground px-20 pt-22 pb-[18px] outline-none md:gap-14 md:bg-surface",
              sheet && "max-md:mt-auto max-md:max-h-[calc(100dvh-24px)] max-md:rounded-t-sheet",
              "md:m-auto md:max-h-[calc(100dvh-48px)] md:w-[480px] md:rounded-[28px] md:p-[24px]",
              "data-[state=closed]:animate-sheet-out data-[state=open]:animate-sheet-in",
              "md:data-[state=closed]:animate-pop-out md:data-[state=open]:animate-pop-in",
              className,
            )}
          >
            <ArkDialog.Context>
              {(dialog) => (
                <HoldWhileClosing open={props.open !== false && dialog.open}>
                  <div
                    className={cn(
                      "items-center md:flex md:justify-between md:gap-12",
                      !sheet &&
                        "grid grid-cols-[minmax(44px,1fr)_minmax(0,auto)_minmax(44px,1fr)] gap-8",
                    )}
                  >
                    <ArkDialog.Title
                      className={cn(
                        "font-display",
                        sheet
                          ? "text-sheet-title md:text-header-title"
                          : "text-header-title max-md:truncate max-md:text-center",
                      )}
                    >
                      {title}
                    </ArkDialog.Title>
                    <div ref={setEnd} className="justify-self-end empty:hidden" />
                    <ArkDialog.CloseTrigger asChild>
                      <IconButton
                        label="Close"
                        className={cn(
                          "md:bg-ground",
                          sheet ? "max-md:hidden" : "max-md:order-first",
                        )}
                      >
                        {back && <BackIcon className="md:hidden" />}
                        <CloseIcon className={cn(back && "max-md:hidden")} />
                      </IconButton>
                    </ArkDialog.CloseTrigger>
                  </div>
                  <HeaderEnd value={end}>{children}</HeaderEnd>
                </HoldWhileClosing>
              )}
            </ArkDialog.Context>
          </ArkDialog.Content>
        </ArkDialog.Positioner>
      </Portal>
    </ArkDialog.Root>
  );
}
