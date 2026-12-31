import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { List, ListRow } from "./list-row";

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

export const Selected: Story = { args: { onClick: fn(), selected: true } };
