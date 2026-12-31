import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "../button";

// Tailwind only generates classes it finds written in full.
const motions = [
  { name: "fade", use: "Backdrops", enter: "animate-fade-in", exit: "animate-fade-out" },
  { name: "pop", use: "Centered dialogs", enter: "animate-pop-in", exit: "animate-pop-out" },
  { name: "sheet", use: "From the bottom", enter: "animate-sheet-in", exit: "animate-sheet-out" },
  { name: "drawer", use: "From the right", enter: "animate-drawer-in", exit: "animate-drawer-out" },
];

const meta = { title: "Foundations/Motion" } satisfies Meta;

export default meta;

/** With reduced motion on, all of them only fade. */
export const Motion: StoryObj = {
  render: () => {
    const [shown, setShown] = useState(true);
    return (
      <div className="flex flex-col gap-16">
        <Button variant="dark" onClick={() => setShown(!shown)}>
          {shown ? "Play exit" : "Play entrance"}
        </Button>
        <ul className="grid grid-cols-2 gap-16">
          {motions.map((motion) => (
            <li key={motion.name} className="flex w-[160px] flex-col gap-4">
              <div className="h-[96px] overflow-hidden rounded-card bg-track">
                <div className={`h-full bg-ink ${shown ? motion.enter : motion.exit}`} />
              </div>
              <span className="font-bold">{motion.name}</span>
              <span className="text-caption text-muted">{motion.use}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  },
};
