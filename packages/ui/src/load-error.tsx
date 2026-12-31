import { cn } from "@kaget/utils/cn";
import type { ReactNode } from "react";
import { Button } from "./button";
import { Card } from "./card";
import { ErrorMessage } from "./error-message";

export type LoadErrorProps = {
  /** "Records did not load." */
  children: ReactNode;
  onRetry: () => void;
  /** True while trying again. */
  retrying?: boolean;
  className?: string;
};

/** Shown in place of content that could not load. */
export function LoadError({ children, onRetry, retrying, className }: LoadErrorProps) {
  return (
    <Card className={cn("items-start", className)}>
      <ErrorMessage role="alert">{children}</ErrorMessage>
      <Button variant="add" loading={retrying} onClick={onRetry} className="w-auto">
        {retrying ? "Trying again" : "Try again"}
      </Button>
    </Card>
  );
}
