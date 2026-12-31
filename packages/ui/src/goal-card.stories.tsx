import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { GoalCard } from "./goal-card";

const meta = {
  component: GoalCard,
  args: {
    name: "New laptop",
    progress: 0.6,
    saved: "$900",
    target: "$1,500",
    remaining: "$600 to go",
    locked: true,
    className: "w-[350px]",
  },
} satisfies Meta<typeof GoalCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Locked: Story = {};

export const Reached: Story = {
  args: { progress: 1, saved: "$1,500", remaining: "Target reached", locked: false },
  play: async ({ canvas }) => {
    await expect(canvas.queryByText("Locked")).toBeNull();
  },
};
