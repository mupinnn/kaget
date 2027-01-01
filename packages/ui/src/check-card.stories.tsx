import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { CheckCard } from "./check-card";

const meta = {
  component: CheckCard,
  args: { label: "Food", detail: "$168 left in this wallet", className: "w-[350px]" },
} satisfies Meta<typeof CheckCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    // The whole card picks it.
    await userEvent.click(canvas.getByText("$168 left in this wallet"));
    await expect(canvas.getByRole("checkbox", { name: "Food" })).toBeChecked();
  },
};

export const Checked: Story = {
  args: { defaultChecked: true, detail: "$168 now, $70 after", amount: "−$98" },
};

export const Disabled: Story = { args: { disabled: true } };
