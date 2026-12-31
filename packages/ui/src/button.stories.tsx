import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { Button } from "./button";

const meta = {
  component: Button,
  args: { onClick: fn() },
  decorators: (Story) => (
    <div className="w-[350px]">
      <Story />
    </div>
  ),
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: { children: "New budget" },
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole("button", { name: "New budget" });
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledOnce();
    // Proves Tailwind and the tokens are wired up, not just that the element rendered.
    await expect(getComputedStyle(button).height).toBe("52px");
    await expect(getComputedStyle(button).backgroundColor).toBe("rgb(200, 241, 105)");
  },
};

export const Dark: Story = {
  args: { variant: "dark", children: "Save expense" },
};

export const Danger: Story = {
  args: { variant: "danger", children: "Delete budget" },
};

export const Add: Story = {
  args: { variant: "add", children: "+ Add item" },
};
