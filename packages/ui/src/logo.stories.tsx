import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { HeaderLogo, Logo } from "./logo";

const meta = {
  component: Logo,
  subcomponents: { HeaderLogo },
  args: { className: "h-[88px]" },
} satisfies Meta<typeof Logo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Mark: Story = {
  play: async ({ canvas }) => {
    const image = canvas.getByRole<HTMLImageElement>("img", { name: "KaGet" });
    await image.decode();
    await expect(image.naturalWidth).toBeGreaterThan(0);
    await expect(image.getBoundingClientRect().width).toBe(88);
  },
};

export const Calm: Story = { args: { variant: "mark-calm" } };

export const Wordmark: Story = { args: { variant: "wordmark" } };

export const WordmarkLight: Story = {
  args: { variant: "wordmark-light" },
  decorators: (Story) => (
    <div className="bg-ink p-20">
      <Story />
    </div>
  ),
};

export const LockupHorizontal: Story = { args: { variant: "lockup-horizontal" } };

export const LockupStacked: Story = { args: { variant: "lockup-stacked", className: "h-[200px]" } };

export const Header: Story = { render: () => <HeaderLogo /> };
