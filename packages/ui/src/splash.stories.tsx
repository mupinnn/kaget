import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { Splash } from "./splash";

const meta = {
  component: Splash,
  args: { ready: false },
  parameters: { layout: "fullscreen", docs: { story: { inline: false, height: "420px" } } },
} satisfies Meta<typeof Splash>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Holds its last frame until the app is ready. */
export const Loading: Story = {};

/** Plays its entrance once, then fades out and removes itself. */
export const Ready: Story = {
  args: { ready: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent("KaGet");
    await waitFor(() => expect(canvas.queryByRole("status")).toBeNull(), { timeout: 3000 });
  },
};
