import type { Meta, StoryObj } from "@storybook/react-vite";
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
