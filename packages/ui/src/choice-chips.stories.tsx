import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect } from "storybook/test";
import { Card } from "./card";
import { ChoiceChips } from "./choice-chips";

const meta = {
  component: ChoiceChips,
  args: {
    label: "Paid with",
    options: [
      { value: "main", label: "Main Bank" },
      { value: "second", label: "Second Bank" },
      { value: "cash", label: "Cash" },
      { value: "e-wallet", label: "E-wallet" },
    ],
    value: "main",
  },
  render: (args) => {
    const [value, setValue] = useState(args.value);
    return (
      <Card className="w-[350px]">
        <ChoiceChips {...args} value={value} onValueChange={(details) => setValue(details.value)} />
      </Card>
    );
  },
} satisfies Meta<typeof ChoiceChips>;

export default meta;

export const Default: StoryObj<typeof meta> = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByText("Cash"));
    await expect(canvas.getByRole("radio", { name: "Cash" })).toBeChecked();

    // Arrow keys move the selection, and only one stays selected.
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("radio", { name: "E-wallet" })).toBeChecked();
    await expect(canvas.getAllByRole("radio", { checked: true })).toHaveLength(1);
  },
};

export const Even: StoryObj<typeof meta> = {
  args: {
    even: true,
    hideLabel: true,
    label: "What to do with Food",
    options: [
      { value: "return", label: "Return to free" },
      { value: "roll", label: "Roll over" },
    ],
    value: "roll",
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("radiogroup", { name: "What to do with Food" })).toBeVisible();
    const width = (name: string) =>
      canvas.getByRole("radio", { name }).closest("label")?.getBoundingClientRect().width;
    await expect(width("Roll over")).toBe(width("Return to free"));
  },
};

export const Invalid: StoryObj<typeof meta> = {
  args: { value: null, error: "Choose a wallet to pay from." },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("radiogroup")).toHaveAccessibleDescription(
      "Choose a wallet to pay from.",
    );
  },
};

export const DisabledOption: StoryObj<typeof meta> = {
  args: {
    options: [
      { value: "main", label: "Main Bank" },
      { value: "cash", label: "Cash", disabled: true },
    ],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("radio", { name: "Cash" })).toBeDisabled();
  },
};
