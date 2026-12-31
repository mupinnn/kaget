import type { Meta, StoryObj } from "@storybook/react-vite";
import { Spinner } from "./spinner";

const meta = { component: Spinner } satisfies Meta<typeof Spinner>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
