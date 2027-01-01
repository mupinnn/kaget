import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect } from "storybook/test";
import { List } from "./list-row";
import { Toggle } from "./toggle";

const meta = {
  component: Toggle,
  args: { label: "Remind me at month start", checked: true },
  render: (args) => {
    const [checked, setChecked] = useState(args.checked);
    return (
      <List className="w-[350px]">
        <Toggle
          {...args}
          checked={checked}
          onCheckedChange={(details) => setChecked(details.checked)}
        />
      </List>
    );
  },
} satisfies Meta<typeof Toggle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const On: Story = {};

export const Off: Story = {
  args: { label: "Hide amounts", checked: false },
  play: async ({ canvas, userEvent }) => {
    const toggle = canvas.getByRole("switch", { name: "Hide amounts" });
    await expect(toggle).not.toBeChecked();
    // Clicking the text works too, because the row itself is the switch.
    await userEvent.click(canvas.getByText("Hide amounts"));
    await expect(toggle).toBeChecked();

    await userEvent.keyboard(" ");
    await expect(toggle).not.toBeChecked();
  },
};

export const Loading: Story = {
  args: { label: "Hide amounts", checked: false, loading: true },
  play: async ({ canvas, userEvent }) => {
    const toggle = canvas.getByRole("switch");
    await expect(toggle).toHaveAttribute("aria-busy", "true");
    toggle.focus();
    await userEvent.keyboard(" ");
    await expect(toggle).not.toBeChecked();
  },
};

export const Failed: Story = {
  args: { label: "Hide amounts", checked: false, error: "Not saved. Try again." },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("switch")).toHaveAccessibleDescription("Not saved. Try again.");
  },
};

export const Disabled: Story = {
  args: { checked: false, disabled: true, help: "Needs KaGet installed from Chrome" },
  play: async ({ canvas }) => {
    const toggle = canvas.getByRole("switch", { name: "Remind me at month start" });
    await expect(toggle).toBeDisabled();
    await expect(toggle).toHaveAccessibleDescription("Needs KaGet installed from Chrome");
  },
};
