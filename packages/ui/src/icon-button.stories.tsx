import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { IconButton } from "./icon-button";
import { BackIcon, CloseIcon, SettingsIcon } from "./icons";

const meta = {
  component: IconButton,
  args: { onClick: fn() },
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Back: Story = {
  args: { label: "Back", children: <BackIcon /> },
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole("button", { name: "Back" });
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledOnce();
    await expect(getComputedStyle(button).width).toBe("44px");
  },
};

export const Close: Story = {
  args: { label: "Close", children: <CloseIcon /> },
};

export const Settings: Story = {
  args: { label: "Settings", children: <SettingsIcon /> },
};

export const Disabled: Story = {
  args: { label: "Back", disabled: true, children: <BackIcon /> },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Back" })).toBeDisabled();
  },
};

export const Loading: Story = {
  args: { label: "Close", loading: true, children: <CloseIcon /> },
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole("button", { name: "Close" });
    await expect(button).toHaveAttribute("aria-busy", "true");
    await expect(button.querySelector("svg")).toBeNull();

    button.focus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};
