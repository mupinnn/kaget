import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Card } from "./card";
import { TextField } from "./text-field";

const meta = {
  component: TextField,
  decorators: (Story) => (
    <div className="w-[350px]">
      <Story />
    </div>
  ),
} satisfies Meta<typeof TextField>;

export default meta;
type Story = StoryObj<typeof meta>;

const inCard: Story["decorators"] = (Story) => (
  <Card>
    <Story />
  </Card>
);

export const Form: Story = {
  args: { label: "Budget name", defaultValue: "Food" },
  decorators: inCard,
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole("textbox", { name: "Budget name" });
    await userEvent.type(input, " and drinks");
    await expect(input).toHaveValue("Food and drinks");
  },
};

export const Money: Story = {
  args: { id: "limit", label: "Monthly limit", defaultValue: "600", inputMode: "decimal" },
  decorators: inCard,
  play: async ({ canvas }) => {
    // A custom id must not break the link to the label.
    await expect(canvas.getByRole("textbox", { name: "Monthly limit" })).toHaveAttribute(
      "id",
      "limit",
    );
  },
};

export const Invalid: Story = {
  args: { label: "Budget name", invalid: true },
  decorators: inCard,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: "Budget name" })).toBeInvalid();
  },
};

export const Standalone: Story = {
  args: { label: "Note", variant: "standalone", placeholder: "Add a note" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: "Note" })).toBeVisible();
  },
};
