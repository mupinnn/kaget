import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { ExpandableRow, List, ListRow } from "./list-row";

const meta = {
  component: ListRow,
  subcomponents: { List },
  args: { title: "Green Market", subtitle: "Food · Second Bank", amount: "−$32.00" },
  render: (args) => (
    <List className="w-[350px]">
      <ListRow {...args} />
      <ListRow title="Salary" subtitle="Main Bank" amount="+$3,200" income />
    </List>
  ),
} satisfies Meta<typeof ListRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Records: Story = {};

export const Clickable: Story = {
  args: { onClick: fn() },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Green Market/ }));
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};

export const Leading: Story = {
  args: {
    leading: <span className="size-12 rounded-full bg-lavender" />,
    title: "Food",
    subtitle: "Budget",
    amount: "$168",
  },
};

export const Selected: Story = { args: { onClick: fn(), selected: true } };

export const Expandable: Story = {
  render: () => (
    <List className="w-[350px]">
      <ExpandableRow
        title="Fresh Basket"
        subtitle="Food · Main Bank"
        amount="−$48.20"
        badge="3 items"
      >
        Groceries
      </ExpandableRow>
    </List>
  ),
  play: async ({ canvas, userEvent }) => {
    const row = canvas.getByRole("button", { name: /Fresh Basket/ });
    await expect(canvas.queryByText("Groceries")).toBeNull();
    await userEvent.click(row);
    await expect(row).toHaveAttribute("aria-expanded", "true");
    await expect(await canvas.findByText("Groceries")).toBeVisible();
  },
};
