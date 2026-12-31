import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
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

export const Clickable: StoryObj<typeof meta> = {
  args: { onClick: fn() },
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole("button", { name: "New laptop" });
    // The far corner of the card hits the button too.
    const { right, bottom } = (button.closest(".relative") as Element).getBoundingClientRect();
    const target = document.elementFromPoint(right - 20, bottom - 8);
    await expect(target).toBe(button);
    await userEvent.click(target as Element);
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};
