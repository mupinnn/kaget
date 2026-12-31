import type { Meta, StoryObj } from "@storybook/react-vite";
import * as icons from "./icons";

const meta = { title: "Foundations/Icons" } satisfies Meta;

export default meta;

export const Icons: StoryObj = {
  render: () => (
    <ul className="grid grid-cols-5 gap-20">
      {Object.entries(icons).map(([name, Icon]) => (
        <li key={name} className="flex flex-col items-center gap-8 text-caption">
          <Icon />
          {name}
        </li>
      ))}
    </ul>
  ),
};
