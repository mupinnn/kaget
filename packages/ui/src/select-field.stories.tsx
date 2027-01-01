import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, waitFor } from "storybook/test";
import { Card } from "./card";
import { SelectField } from "./select-field";

const meta = {
  component: SelectField,
  args: {
    label: "Budget",
    options: [
      { value: "food", label: "Food" },
      { value: "transport", label: "Transport" },
      { value: "none", label: "No budget" },
    ],
    value: "food",
    onValueChange: () => {},
  },
  decorators: (Story) => (
    <Card className="mb-[180px] w-[350px]">
      <Story />
    </Card>
  ),
  render: (args) => {
    const [value, setValue] = useState(args.value);
    return (
      <SelectField {...args} value={value} onValueChange={(details) => setValue(details.value)} />
    );
  },
} satisfies Meta<typeof SelectField>;

export default meta;

export const Row: StoryObj<typeof meta> = {
  args: { row: true },
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("combobox", { name: "Budget" });
    await userEvent.click(trigger);
    await userEvent.click(await canvas.findByRole("option", { name: "No budget" }));
    await waitFor(() => expect(trigger).toHaveTextContent("No budget"));
  },
};

export const Default: StoryObj<typeof meta> = {
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("combobox", { name: "Budget" });
    await userEvent.click(trigger);
    await userEvent.click(await canvas.findByRole("option", { name: "Transport" }));
    await waitFor(() => expect(trigger).toHaveTextContent("Transport"));
  },
};
