import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import {
  HeaderLogo,
  LogoLockupHorizontal,
  LogoLockupStacked,
  LogoMark,
  LogoMarkCalm,
  LogoWordmark,
} from "./logo";

const meta = {
  component: LogoMark,
  subcomponents: {
    LogoMarkCalm,
    LogoWordmark,
    LogoLockupHorizontal,
    LogoLockupStacked,
    HeaderLogo,
  },
  args: { className: "h-[88px]" },
} satisfies Meta<typeof LogoMark>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Mark: Story = {
  play: async ({ canvas }) => {
    // Only the height is set.
    const { width } = canvas.getByRole("img", { name: "KaGet" }).getBoundingClientRect();
    await expect(width).toBe(88);
  },
};

export const Calm: Story = { render: (args) => <LogoMarkCalm {...args} /> };

export const Wordmark: Story = { render: (args) => <LogoWordmark {...args} /> };

export const WordmarkLight: Story = {
  render: (args) => (
    <div className="bg-panel p-20 text-on-panel">
      <LogoWordmark {...args} />
    </div>
  ),
};

export const LockupHorizontal: Story = { render: (args) => <LogoLockupHorizontal {...args} /> };

export const LockupStacked: Story = {
  args: { className: "h-[200px]" },
  render: (args) => <LogoLockupStacked {...args} />,
};

export const Header: Story = { render: () => <HeaderLogo /> };
