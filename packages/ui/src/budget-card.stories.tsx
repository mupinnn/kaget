import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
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

export const PartlyFunded: Story = {
  args: { left: "$328", limit: "$550", note: "$50 to go" },
};

export const OverBudget: Story = {
  args: { name: "Fun", spent: 1.4, left: "$0", limit: "$100", over: "$40", wallets: [] },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("$40 over")).toBeVisible();
    await expect(canvas.queryByText(/left of/)).toBeNull();
  },
};

export const Clickable: StoryObj<typeof meta> = {
  args: { onClick: fn() },
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole("button", { name: "Food" });
    // The far corner of the card hits the button too.
    const { right, bottom } = (button.closest(".relative") as Element).getBoundingClientRect();
    const target = document.elementFromPoint(right - 20, bottom - 8);
    await expect(target).toBe(button);
    await userEvent.click(target as Element);
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};
