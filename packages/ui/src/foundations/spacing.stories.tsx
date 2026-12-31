import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

const steps = [2, 4, 6, 8, 10, 12, 14, 16, 20, 22];

const meta = { title: "Foundations/Spacing" } satisfies Meta;

export default meta;

export const Spacing: StoryObj = {
  render: () => (
    <ul className="flex flex-col gap-8">
      {steps.map((step) => (
        <li key={step} className="flex items-center gap-12">
          <div className="h-16 bg-ink" style={{ width: `var(--spacing-${step})` }} />
          {step}
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvas }) => {
    await expect(getComputedStyle(canvas.getByRole("list")).gap).toBe("8px");
  },
};
