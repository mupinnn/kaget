import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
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

export const WithDetails: Story = {
  args: {
    title: "Replace everything?",
    description: "This backup replaces all data in this browser.",
    children: <p className="font-bold">kaget-2027-01-12.json</p>,
    cancelLabel: "Keep my current data",
    confirmLabel: "Replace with this backup",
  },
  play: async () => {
    const sheet = screen.getByRole("alertdialog", { name: "Replace everything?" });
    await expect(sheet).toHaveTextContent("kaget-2027-01-12.json");
  },
};

export const Closing: Story = {
  render: (args) => {
    const [open, setOpen] = useState(true);
    return (
      <ConfirmSheet
        {...args}
        open={open}
        onOpenChange={(details) => setOpen(details.open)}
        title={open ? args.title : "Nothing to delete"}
      />
    );
  },
  play: async ({ userEvent }) => {
    const sheet = screen.getByRole("alertdialog");
    await userEvent.click(screen.getByRole("button", { name: "Keep it" }));
    // It leaves with the text it had, though the page has already changed it.
    await waitFor(() => expect(sheet).toHaveAttribute("data-state", "closed"));
    await expect(sheet).toHaveTextContent("Delete this goal?");
    await waitFor(() => expect(sheet).not.toBeInTheDocument());
  },
};
