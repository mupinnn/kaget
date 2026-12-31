import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, screen, waitFor } from "storybook/test";
import { Button } from "./button";
import { Modal } from "./modal";

const meta = {
  component: Modal,
  args: { open: false, onClose: () => {} },
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open</Button>
        <Modal
          open={open}
          onClose={() => setOpen(false)}
          aria-label="Example"
          className="m-auto bg-surface p-20"
        >
          <Button variant="dark" onClick={() => setOpen(false)}>
            Done
          </Button>
        </Modal>
      </>
    );
  },
} satisfies Meta<typeof Modal>;

export default meta;

export const OpenAndClose: StoryObj<typeof meta> = {
  play: async ({ canvas, userEvent }) => {
    const opener = canvas.getByRole("button", { name: "Open" });

    // Twice, to prove `open` stays in step with the element after closing.
    for (let i = 0; i < 2; i++) {
      await userEvent.click(opener);
      const dialog = screen.getByRole("dialog", { name: "Example" });
      await expect(dialog).toBeVisible();
      await expect(dialog).toContainElement(document.activeElement as HTMLElement);
      await userEvent.click(screen.getByRole("button", { name: "Done" }));
      await waitFor(() => expect(dialog).not.toBeVisible());
      await expect(opener).toHaveFocus();
    }

    // The browser closes a dialog on Esc by itself; synthetic key events can't trigger that.
    await userEvent.click(opener);
    const dialog = screen.getByRole<HTMLDialogElement>("dialog", { name: "Example" });
    dialog.close();
    await waitFor(() => expect(dialog).not.toBeVisible());
    await userEvent.click(opener);
    await expect(dialog).toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: "Done" }));
  },
};
