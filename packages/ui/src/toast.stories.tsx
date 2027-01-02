import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, waitFor } from "storybook/test";
import { settled } from "../.storybook/settled";
import { Button } from "./button";
import { RefreshIcon } from "./icons";
import { showToast, Toaster, type ToastOptions } from "./toast";

type Args = { options: ToastOptions };

const meta = {
  title: "Toast",
  render: ({ options }) => (
    <>
      <Button className="w-auto" onClick={() => showToast(options)}>
        Show
      </Button>
      <Toaster />
    </>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Show" }));
    await settled();
  },
  // It is fixed to the window, so each story gets its own frame on the docs page.
  parameters: { docs: { story: { inline: false, height: "240px" } } },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<Args>;

const dismiss = { name: "Dismiss" };

export const Message: Story = {
  args: { options: { variant: "message", title: "Backup saved", onShow: fn() } },
  play: async (context) => {
    await meta.play(context);
    await expect(screen.getByRole("status", { name: "Backup saved" })).toBeVisible();
    await expect(context.args.options.onShow).toHaveBeenCalledOnce();
    await expect(context.canvas.getByRole("button", { name: "Show" })).toHaveFocus();
    await context.userEvent.click(screen.getByRole("button", dismiss));
    await waitFor(() => expect(screen.queryByRole("status")).not.toBeInTheDocument());
  },
};

export const Success: Story = {
  args: {
    options: {
      variant: "success",
      title: "Ready to use offline",
      description: "KaGet now opens without internet.",
    },
  },
};

export const WithAction: Story = {
  args: {
    options: {
      variant: "action",
      title: "Update available",
      description: "A new version of KaGet is ready.",
      action: { label: "Update", onClick: fn() },
      icon: <RefreshIcon />,
    },
  },
  play: async (context) => {
    await meta.play(context);
    // A newer one takes the place of the last.
    await meta.play(context);
    await expect(screen.getAllByRole("status")).toHaveLength(1);
    await context.userEvent.click(screen.getByRole("button", { name: "Update" }));
    await expect(context.args.options.action?.onClick).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByRole("status")).not.toBeInTheDocument());
  },
};

export const Busy: Story = {
  args: { options: { variant: "busy", title: "Updating…" } },
  play: async (context) => {
    await meta.play(context);
    await expect(screen.getByRole("status", { name: "Updating…" })).toBeVisible();
    await expect(screen.queryByRole("button", dismiss)).not.toBeInTheDocument();
  },
};

export const Failed: Story = {
  args: {
    options: {
      variant: "error",
      title: "Could not update",
      description: "Close KaGet and open it again.",
      action: { label: "Try again", onClick: fn() },
    },
  },
  play: async (context) => {
    await meta.play(context);
    await expect(screen.getByRole("alert", { name: "Could not update" })).toBeVisible();
  },
};

export const Mobile: Story = {
  ...Success,
  globals: { viewport: { value: "mobile" } },
  play: async (context) => {
    await meta.play(context);
    const toast = screen.getByRole("status").getBoundingClientRect();
    await expect([toast.left, window.innerWidth - toast.right]).toEqual([16, 16]);
    await expect(window.innerHeight - toast.bottom).toBe(116);
  },
};
