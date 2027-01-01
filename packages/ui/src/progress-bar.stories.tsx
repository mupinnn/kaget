import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { ProgressBar } from "./progress-bar";

const meta = {
  component: ProgressBar,
  args: { className: "w-[350px]" },
} satisfies Meta<typeof ProgressBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Budget: Story = { args: { label: "Food spent", value: 0.37 } };

export const Goal: Story = { args: { label: "New laptop saved", value: 0.6, tone: "goal" } };

export const Share: Story = {
  args: { label: "Main Bank spent", value: 0.42, tone: "share" },
};

export const Over: Story = {
  args: { label: "Fun spent", value: 1.2, tone: "over" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("progressbar", { name: "Fun spent" })).toHaveAttribute(
      "aria-valuenow",
      "1",
    );
  },
};
