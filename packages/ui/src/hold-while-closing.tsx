import { memo, type ReactNode } from "react";

export type HoldWhileClosingProps = { open: boolean; children: ReactNode };

/**
 * Keeps an overlay's last content while it animates out. The page has often cleared the selected
 * item by then, and the overlay would show an empty state on its way out.
 */
export const HoldWhileClosing = memo(
  ({ children }: HoldWhileClosingProps) => children,
  (_previous, next) => !next.open,
);
