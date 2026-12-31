import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, waitFor } from "storybook/test";
import { settled } from "../.storybook/settled";
import { ConfirmSheet } from "./confirm-sheet";

const meta = {
  component: ConfirmSheet,
  args: {
    open: true,
    onOpenChange: fn(),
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
    const sheet = screen.getByRole("alertdialog", { name: "Delete this goal?" });
    await settled();
    await expect(sheet.getBoundingClientRect().bottom).toBe(window.innerHeight);
    // The safe choice is the one Enter would press.
    const cancel = screen.getByRole("button", { name: "Keep it" });
    await waitFor(() => expect(cancel).toHaveFocus());

    await userEvent.click(screen.getByRole("button", { name: "Delete goal" }));
    await expect(args.onConfirm).toHaveBeenCalledOnce();
    await expect(args.onOpenChange).not.toHaveBeenCalled();

    await userEvent.click(cancel);
    await expect(args.onOpenChange).toHaveBeenCalledExactlyOnceWith({ open: false });
  },
};

export const Desktop: Story = {
  globals: { viewport: { value: "desktop" } },
};
