import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, screen, waitFor } from "storybook/test";
import { settled } from "../.storybook/settled";
import { Button } from "./button";
import { DateField } from "./date-field";
import { Dialog, DialogHeaderEnd } from "./dialog";
import { TextField } from "./text-field";

const onSave = fn();

const meta = {
  component: Dialog,
  args: { open: true, title: "Record", children: null },
  // An open modal covers the docs page, so each story gets its own frame there.
  parameters: { docs: { story: { inline: false, height: "480px" } } },
  render: (args) => {
    const [open, setOpen] = useState(args.open);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Record</Button>
        <Dialog {...args} open={open} onOpenChange={(details) => setOpen(details.open)}>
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
    await settled();
    await expect(dialog.getBoundingClientRect().width).toBe(480);

    onSave.mockClear();
    await userEvent.type(screen.getByRole("textbox", { name: "Note" }), "Lunch{Enter}");
    await expect(onSave).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  },
};

export const Mobile: Story = {
  globals: { viewport: { value: "mobile" } },
  play: async () => {
    await settled();
    const { width, height } = screen.getByRole("dialog").getBoundingClientRect();
    await expect([width, height]).toEqual([window.innerWidth, window.innerHeight]);
  },
};

export const Sheet: Story = {
  args: { sheet: true },
  globals: { viewport: { value: "mobile" } },
  play: async () => {
    await settled();
    const { top, bottom } = screen.getByRole("dialog").getBoundingClientRect();
    await expect(bottom).toBe(window.innerHeight);
    await expect(top).toBeGreaterThan(100);
  },
};

/** The calendar is outside the dialog in the page, but still belongs to it. */
export const WithDate: Story = {
  globals: { viewport: { value: "mobile" } },
  render: (args) => {
    const [date, setDate] = useState("2027-01-12");
    return (
      <Dialog {...args}>
        <DialogHeaderEnd>
          <DateField
            variant="pill"
            className="w-[116px]"
            label="Date"
            value={date}
            onValueChange={setDate}
          />
        </DialogHeaderEnd>
      </Dialog>
    );
  },
  play: async ({ userEvent }) => {
    await settled();
    const input = screen.getByRole("textbox", { name: "Date" });
    await userEvent.click(input);
    await userEvent.click(await screen.findByRole("button", { name: /January 8, 2027/ }));
    await expect(input).toHaveValue("01/08/2027");
    await userEvent.click(input);
    await screen.findByText("January 2027");
    // Escape closes the calendar first.
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByText("January 2027")).not.toBeVisible());
    await expect(screen.getByRole("dialog", { name: "Record" })).toBeVisible();
  },
};

export const Closing: Story = {
  args: { open: false },
  play: async ({ canvas, userEvent }) => {
    const opener = canvas.getByRole("button", { name: "Record" });
    const open = async () => {
      await userEvent.click(opener);
      const dialog = await screen.findByRole("dialog", { name: "Record" });
      await waitFor(() => expect(dialog).toContainElement(document.activeElement as HTMLElement));
      return dialog;
    };
    const expectClosed = async () => {
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
      await waitFor(() => expect(opener).toHaveFocus());
    };

    await open();
    await userEvent.keyboard("{Escape}");
    await expectClosed();

    await open();
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    await expectClosed();

    await open();
    await userEvent.click(document.documentElement);
    await expectClosed();
  },
};

export const IgnoresClicksOutside: Story = {
  args: { closeOnInteractOutside: false },
  play: async ({ userEvent }) => {
    const dialog = screen.getByRole("dialog", { name: "Record" });
    await waitFor(() => expect(dialog).toContainElement(document.activeElement as HTMLElement));
    await userEvent.click(document.documentElement);
    // Closing is not immediate, so give it the chance to go wrong.
    await new Promise((resolve) => setTimeout(resolve, 100));
    await expect(dialog).toHaveAttribute("data-state", "open");
  },
};
