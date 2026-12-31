import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, waitFor } from "storybook/test";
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

export const Help: Story = {
  args: { label: "Budget name", help: "Pick something you will recognise in records." },
  decorators: inCard,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("textbox")).toHaveAccessibleDescription(
      "Pick something you will recognise in records.",
    );
  },
};

/** Checks when the user leaves the field, and clears the error as soon as the value is valid. */
export const Invalid: Story = {
  args: { label: "Budget name", placeholder: "Food", help: "You can rename it later." },
  decorators: inCard,
  render: (args) => {
    const [error, setError] = useState("");
    return (
      <TextField
        {...args}
        error={error}
        onBlur={(event) => setError(event.target.value ? "" : "Enter a name for this budget.")}
        onChange={(event) => event.target.value && setError("")}
      />
    );
  },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole("textbox", { name: "Budget name" });
    await expect(input).toBeValid();
    await userEvent.click(input);
    await userEvent.tab();
    await expect(input).toBeInvalid();
    // The error replaces the help text.
    await waitFor(() => expect(input).toHaveAccessibleDescription("Enter a name for this budget."));

    await userEvent.type(input, "F");
    await expect(input).toBeValid();
    await waitFor(() => expect(input).toHaveAccessibleDescription("You can rename it later."));

    // Leave the story showing the error.
    await userEvent.clear(input);
    await userEvent.tab();
    await expect(input).toBeInvalid();
  },
};

export const Standalone: Story = {
  args: { label: "Note", variant: "standalone", placeholder: "Add a note" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: "Note" })).toBeVisible();
  },
};

export const StandaloneInvalid: Story = {
  args: {
    label: "Note",
    variant: "standalone",
    defaultValue: "Weekly shop",
    error: "Your note was not saved. Try again.",
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: "Note" })).toBeInvalid();
  },
};
