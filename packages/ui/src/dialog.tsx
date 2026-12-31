import { Dialog as ArkDialog } from "@ark-ui/react/dialog";
import { Portal } from "@ark-ui/react/portal";
import { cn } from "@kaget/utils/cn";
import type { ReactNode } from "react";
import { HoldWhileClosing } from "./hold-while-closing";
import { IconButton } from "./icon-button";
import { CloseIcon } from "./icons";

export type DialogProps = Omit<ArkDialog.RootProps, "children"> & {
  title: string;
  /** For Enter to save, make this a `<form>` with a `type="submit"` Button. */
  children: ReactNode;
  /** Goes to the box itself. */
  className?: string;
};

/**
 * Holds a form: record, create and edit, fund, withdraw. Fills the screen under 768px. Its content
 * unmounts on close, so a form starts fresh each time. Takes every prop of Ark UI's `Dialog.Root`,
 * such as `closeOnInteractOutside={false}` to keep it open on a click outside.
 */
export function Dialog({ title, children, className, ...props }: DialogProps) {
  return (
    <ArkDialog.Root lazyMount unmountOnExit {...props}>
      <Portal>
        <ArkDialog.Backdrop className="fixed inset-0 bg-scrim/50 data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in" />
        <ArkDialog.Positioner className="fixed inset-0 flex">
          <ArkDialog.Content
            className={cn(
              "flex w-full flex-col gap-14 overflow-y-auto bg-surface px-20 py-22",
              "md:m-auto md:max-h-[calc(100dvh-48px)] md:w-[480px] md:rounded-[28px] md:p-[24px]",
              "data-[state=closed]:animate-sheet-out data-[state=open]:animate-sheet-in",
              "md:data-[state=closed]:animate-pop-out md:data-[state=open]:animate-pop-in",
              className,
            )}
          >
            <ArkDialog.Context>
              {(dialog) => (
                <HoldWhileClosing open={props.open !== false && dialog.open}>
                  <div className="flex items-center justify-between gap-12">
                    <ArkDialog.Title className="font-display text-header-title">
                      {title}
                    </ArkDialog.Title>
                    <ArkDialog.CloseTrigger asChild>
                      <IconButton label="Close" className="bg-ground">
                        <CloseIcon />
                      </IconButton>
                    </ArkDialog.CloseTrigger>
                  </div>
                  {children}
                </HoldWhileClosing>
              )}
            </ArkDialog.Context>
          </ArkDialog.Content>
        </ArkDialog.Positioner>
      </Portal>
    </ArkDialog.Root>
  );
}
