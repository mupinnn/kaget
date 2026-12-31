import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect } from "storybook/test";
import { Card } from "./card";
import { DateField } from "./date-field";

const meta = {
  component: DateField,
  args: {
    label: "Date",
    value: "2027-01-12",
    today: "2027-01-12",
    max: "2027-01-12",
    onValueChange: () => {},
  },
  decorators: (Story) => (
    <Card className="w-[380px] max-w-full">
      <Story />
    </Card>
  ),
  render: (args) => {
    const [value, setValue] = useState(args.value);
    return <DateField {...args} value={value} onValueChange={setValue} />;
  },
} satisfies Meta<typeof DateField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Date: Today" }));
    await expect(await canvas.findByText("January 2027")).toBeVisible();
    // Dates after `max` can't be picked.
    await expect(canvas.getByRole("button", { name: /January 13, 2027/ })).toHaveAttribute(
      "data-disabled",
    );
    await userEvent.click(canvas.getByRole("button", { name: /January 8, 2027/ }));
    await expect(await canvas.findByRole("button", { name: "Date: Jan 8, 2027" })).toBeVisible();
  },
};

export const Open: Story = { args: { defaultOpen: true } };

export const Optional: Story = {
  args: {
    label: "Target date, optional",
    value: "2027-05-31",
    max: undefined,
    min: "2027-01-12",
    clearLabel: "Remove date",
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: /May 31, 2027/ }));
    await userEvent.click(await canvas.findByRole("button", { name: /Remove date|clear/i }));
    await expect(canvas.getByRole("button", { name: /Pick a date/ })).toBeVisible();
  },
};
