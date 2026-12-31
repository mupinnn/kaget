import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, screen, waitFor } from "storybook/test";
import { Button } from "./button";
import { Dialog } from "./dialog";
import { TextField } from "./text-field";

const onSave = fn();

const meta = {
  component: Dialog,
  args: { open: true, onClose: () => {}, title: "Record", children: null },
  // An open modal covers the docs page, so each story gets its own frame there.
  parameters: { docs: { story: { inline: false, height: "480px" } } },
  render: (args) => {
    const [open, setOpen] = useState(args.open);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Record</Button>
        <Dialog {...args} open={open} onClose={() => setOpen(false)}>
          <form
            className="flex flex-col gap-14"
            onSubmit={(event) => {
              event.preventDefault();
              onSave();
              setOpen(false);
            }}
          >
            <TextField label="Amount" inputMode="decimal" defaultValue="24.50" />
            <TextField label="Note" placeholder="Add a note" />
            <Button type="submit" variant="dark">
              Save expense
            </Button>
          </form>
        </Dialog>
      </>
    );
  },
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {
  globals: { viewport: { value: "desktop" } },
  play: async ({ userEvent }) => {
    const dialog = screen.getByRole("dialog", { name: "Record" });
    await expect(dialog.getBoundingClientRect().width).toBe(480);

    onSave.mockClear();
    await userEvent.type(screen.getByRole("textbox", { name: "Note" }), "Lunch{Enter}");
    await expect(onSave).toHaveBeenCalledOnce();
    await waitFor(() => expect(dialog).not.toBeVisible());
  },
};

export const Mobile: Story = {
  globals: { viewport: { value: "mobile" } },
  play: async () => {
    const { width, height } = screen.getByRole("dialog").getBoundingClientRect();
    await expect([width, height]).toEqual([window.innerWidth, window.innerHeight]);
  },
};
