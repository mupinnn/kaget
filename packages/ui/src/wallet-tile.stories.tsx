import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { WalletTile } from "./wallet-tile";

const meta = {
  component: WalletTile,
  args: { name: "Main Bank", balance: "$2,400", free: "$1,620" },
  render: (args) => (
    <div className="grid w-[350px] grid-cols-2 gap-10">
      <WalletTile {...args} />
      <WalletTile name="Cash" balance="$180" free="$140" />
    </div>
  ),
} satisfies Meta<typeof WalletTile>;

export default meta;

export const Default: StoryObj<typeof meta> = {};

export const Clickable: StoryObj<typeof meta> = {
  args: { onClick: fn() },
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole("button", { name: "Main Bank" });
    // The far corner of the card hits the button too.
    const { right, bottom } = (button.closest(".relative") as Element).getBoundingClientRect();
    const target = document.elementFromPoint(right - 20, bottom - 8);
    await expect(target).toBe(button);
    await userEvent.click(target as Element);
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};
