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

export const Disabled: Story = {
  args: { disabled: true },
  render: (args) => (
    <div className="flex flex-col gap-12">
      <Button {...args}>New budget</Button>
      <Button {...args} variant="dark">
        Save expense
      </Button>
      <Button {...args} variant="danger">
        Delete budget
      </Button>
      <Button {...args} variant="add">
        + Add item
      </Button>
    </div>
  ),
  play: async ({ canvas }) => {
    for (const button of canvas.getAllByRole("button")) await expect(button).toBeDisabled();
  },
};

const onSubmit = fn((event: { preventDefault: () => void }) => event.preventDefault());

export const Loading: Story = {
  args: { loading: true },
  render: (args) => (
    <form className="flex flex-col gap-12" onSubmit={onSubmit}>
      <Button {...args} type="submit">
        Creating
      </Button>
      <Button {...args} variant="dark">
        Saving
      </Button>
      <Button {...args} variant="danger">
        Deleting
      </Button>
      <Button {...args} variant="add">
        Adding
      </Button>
    </form>
  ),
  play: async ({ args, canvas, userEvent }) => {
    onSubmit.mockClear();
    const submit = canvas.getByRole("button", { name: "Creating" });
    await expect(submit).toHaveAttribute("aria-busy", "true");

    submit.focus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onClick).not.toHaveBeenCalled();
    await expect(onSubmit).not.toHaveBeenCalled();
    await expect(submit).toHaveFocus();
  },
};
