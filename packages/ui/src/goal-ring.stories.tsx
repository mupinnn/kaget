import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { GoalRing } from "./goal-ring";

const meta = {
  component: GoalRing,
  args: { label: "New laptop", progress: 0.6, saved: "$900", target: "$1,500", locked: true },
  decorators: (Story) => (
    <div className="flex flex-col">
      <Story />
    </div>
  ),
} satisfies Meta<typeof GoalRing>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Locked: Story = {
  play: async ({ canvas }) => {
    const ring = canvas.getByRole("progressbar", { name: "New laptop saved" });
    await expect(ring).toHaveAttribute("aria-valuenow", "0.6");
  },
};

export const Reached: Story = { args: { progress: 1, saved: "$1,500", locked: false } };

export const LongAmount: Story = { args: { saved: "Rp 12,500,000", target: "Rp 20,000,000" } };
