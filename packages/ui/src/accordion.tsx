import { Accordion as Ark } from "@ark-ui/react/accordion";
import { cn } from "@kaget/utils/cn";
import type { ReactNode } from "react";

export type AccordionProps = Omit<Ark.RootProps, "children"> & {
  /** `id` is the item's value and ends up in HTML ids, so no spaces. `title` is a level 3 heading. */
  items: { id: string; title: string; content: ReactNode }[];
};

/**
 * Questions that open their answers, each in a white card. Several can be open at once. Takes every
 * prop of Ark UI's `Accordion.Root`.
 */
export function Accordion({ items, className, ...props }: AccordionProps) {
  return (
    <Ark.Root multiple {...props} className={cn("flex flex-col gap-12", className)}>
      {items.map(({ id, title, content }) => (
        <Ark.Item key={id} value={id} className="rounded-card bg-surface">
          <h3>
            <Ark.ItemTrigger className="flex min-h-touch w-full cursor-pointer items-center gap-10 rounded-card px-22 py-[18px] text-left font-bold">
              <Ark.ItemIndicator className="shrink-0 transition-transform duration-100 data-[state=open]:rotate-90 motion-reduce:transition-none">
                <svg aria-hidden="true" width="10" height="10" viewBox="0 0 10 10">
                  <path d="M1 0l8 5-8 5z" fill="currentColor" />
                </svg>
              </Ark.ItemIndicator>
              {title}
            </Ark.ItemTrigger>
          </h3>
          <Ark.ItemContent className="-mt-8 px-22 pb-[18px] text-muted">{content}</Ark.ItemContent>
        </Ark.Item>
      ))}
    </Ark.Root>
  );
}
