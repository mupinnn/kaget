import { Portal } from "@ark-ui/react/portal";
import { Toaster as ArkToaster, createToaster, Toast } from "@ark-ui/react/toast";
import { cn } from "@kaget/utils/cn";
import type { ReactNode } from "react";
import { CheckIcon, CloseIcon, InfoIcon, WarnIcon } from "./icons";
import { Spinner } from "./spinner";

type ToastText = {
  /** Up to about 30 characters. */
  title: string;
  /** One more line. */
  description?: string;
  /** Called once it is on screen, which can be later: it waits for the `Toaster`. */
  onShow?: () => void;
};

type ToastAction = { label: string; onClick: () => void };

export type ToastOptions = ToastText &
  /** Something happened, or is now ready. Leaves after 5 seconds. */
  (
    | { variant: "message" | "success"; action?: undefined; icon?: undefined }
    /** Asks for one optional step. Stays until the action or a dismiss. */
    | { variant: "action"; action: ToastAction; icon: ReactNode }
    /** Something is running. It can't be dismissed: show another toast when it ends. */
    | { variant: "busy"; action?: undefined; icon?: undefined }
    /** Something failed. Stays until the action or a dismiss. */
    | { variant: "error"; action?: ToastAction; icon?: undefined }
  );

const arkTypes = {
  message: "info",
  success: "success",
  action: "info",
  busy: "loading",
  error: "error",
};

const icons = {
  message: <InfoIcon />,
  success: <CheckIcon />,
  busy: <Spinner />,
  error: <WarnIcon />,
};

const toaster = createToaster({
  placement: "bottom-end",
  offsets: { left: "0px", top: "0px", right: "var(--toast-right)", bottom: "var(--toast-bottom)" },
});

/**
 * Shows a short message over the screen, without blocking it. There is one at a time: a newer one
 * replaces it. Use a `Notice` for a warning inside a form, and a `ConfirmSheet` for a question that
 * needs an answer.
 */
export function showToast({ title, description, variant, action, icon, onShow }: ToastOptions) {
  toaster.remove();
  toaster.create({
    title,
    description,
    type: arkTypes[variant],
    duration: variant === "message" || variant === "success" ? 5000 : Number.POSITIVE_INFINITY,
    closable: variant !== "busy",
    action,
    meta: { icon: variant === "action" ? icon : icons[variant] },
    onStatusChange: ({ status }) => status === "visible" && onShow?.(),
  });
}

/** Where toasts appear: above BottomNav, or bottom right from 768px. Render it once. */
export function Toaster() {
  return (
    // Beside the page, since an open dialog hides everything in it from screen readers.
    <Portal>
      {" "}
      <ArkToaster
        toaster={toaster}
        className={cn(
          "w-[calc(100%-32px)] [--toast-bottom:116px] [--toast-right:16px]",
          "md:w-[358px] md:[--toast-bottom:24px] md:[--toast-right:24px]",
        )}
      >
        {({ type, title, description, closable, action, meta }) => (
          <Toast.Root
            role={type === "error" ? "alert" : "status"}
            className={cn(
              "flex min-h-row w-full items-center gap-12 rounded-tile bg-panel py-8 pr-8 pl-16 text-body text-on-panel shadow-hero [--color-focus:var(--color-lime)]",
              "data-[state=open]:animate-pop-in data-[state=closed]:animate-fade-out",
            )}
          >
            <span className={cn("shrink-0 text-lime", type === "error" && "text-danger-on-ink")}>
              {meta?.icon}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-2 py-4">
              <Toast.Title className="font-bold">{title}</Toast.Title>
              {description && (
                <Toast.Description className="text-caption text-on-ink-muted">
                  {description}
                </Toast.Description>
              )}
            </div>
            {action && (
              <Toast.ActionTrigger className="min-h-touch shrink-0 cursor-pointer rounded-pill bg-lime px-14 text-label font-bold text-on-lime transition-colors duration-100 hover:bg-lime-deep active:bg-lime-deep">
                {action.label}
              </Toast.ActionTrigger>
            )}
            {closable && (
              <Toast.CloseTrigger
                aria-label="Dismiss"
                className="flex size-touch shrink-0 cursor-pointer items-center justify-center rounded-pill text-on-ink-muted transition-colors duration-100 hover:text-on-panel active:text-on-panel"
              >
                <CloseIcon width={18} height={18} strokeWidth="2.4" />
              </Toast.CloseTrigger>
            )}
          </Toast.Root>
        )}
      </ArkToaster>
    </Portal>
  );
}
