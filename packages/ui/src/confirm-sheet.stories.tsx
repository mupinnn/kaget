import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen } from "storybook/test";
import { ConfirmSheet } from "./confirm-sheet";

const meta = {
  component: ConfirmSheet,
  args: {
    open: true,
    onClose: fn(),
    onConfirm: fn(),
    title: "Delete this goal?",
    description: "$900 returns to free money in Main Bank and Second Bank.",
    confirmLabel: "Delete goal",
  },
  // An open modal covers the docs page, so each story gets its own frame there.
  parameters: { docs: { story: { inline: false, height: "400px" } } },
} satisfies Meta<typeof ConfirmSheet>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Mobile: Story = {
  globals: { viewport: { value: "mobile" } },
  play: async ({ args, userEvent }) => {
    const sheet = screen.getByRole("dialog", { name: "Delete this goal?" });
    await expect(sheet.getBoundingClientRect().bottom).toBe(window.innerHeight);
    // The safe choice is the one Enter would press.
    await expect(screen.getByRole("button", { name: "Keep it" })).toHaveFocus();

    await userEvent.click(screen.getByRole("button", { name: "Delete goal" }));
    await expect(args.onConfirm).toHaveBeenCalledOnce();
    await expect(args.onClose).not.toHaveBeenCalled();
  },
};

export const Desktop: Story = {
  globals: { viewport: { value: "desktop" } },
};
