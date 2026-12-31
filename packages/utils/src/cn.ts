import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/*
 * Token names from @kaget/ui/styles.css. Without them tailwind-merge reads `text-body` as a color
 * and drops it next to `text-ink`.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      animate: [
        "fade-in",
        "fade-out",
        "pop-in",
        "pop-out",
        "sheet-in",
        "sheet-out",
        "drawer-in",
        "drawer-out",
        "splash-coin",
        "splash-gasp",
        "splash-name",
        "skeleton",
      ],
      spacing: ["touch", "field", "button", "row", "fab", "nav"],
      shadow: ["hero"],
      radius: [
        "bar",
        "chip",
        "input",
        "control",
        "field",
        "tile",
        "card",
        "pill",
        "hero",
        "button",
        "sheet",
        "nav",
      ],
      text: [
        "display-xl",
        "display-md",
        "figure-lg",
        "figure-md",
        "screen-title",
        "sheet-title",
        "key",
        "greeting",
        "header-title",
        "section",
        "tile-amount",
        "input",
        "body-strong",
        "body",
        "label",
        "caption",
        "nav",
      ],
    },
  },
});

/** Joins class names; later Tailwind classes win over conflicting earlier ones. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
