import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { BudgetCard } from "./budget-card";

const meta = {
  component: BudgetCard,
  args: {
    name: "Food",
    spent: 0.37,
    left: "$378",
    limit: "$600",
    wallets: ["Main Bank", "Second Bank"],
    className: "w-[350px]",
  },
} satisfies Meta<typeof BudgetCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const OnBudget: Story = {};

export const OverBudget: Story = {
  args: { name: "Fun", spent: 1.4, left: "$0", limit: "$100", over: "$40", wallets: [] },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("$40 over")).toBeVisible();
    await expect(canvas.queryByText(/left of/)).toBeNull();
  },
};
