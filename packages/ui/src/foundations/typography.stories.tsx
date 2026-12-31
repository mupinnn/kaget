import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

const display = [
  "display-xl",
  "display-md",
  "figure-lg",
  "figure-md",
  "screen-title",
  "sheet-title",
  "key",
  "greeting",
  "header-title",
  "section",
];

const text = ["tile-amount", "input", "body-strong", "body", "label", "caption", "nav"];

const meta = { title: "Foundations/Typography" } satisfies Meta;

export default meta;

function Samples({ family, styles }: { family: string; styles: string[] }) {
  return styles.map((name) => (
    <p
      key={name}
      style={{
        fontFamily: `var(--font-${family})`,
        fontSize: `var(--text-${name})`,
        lineHeight: `var(--text-${name}--line-height)`,
        fontWeight: `var(--text-${name}--font-weight)`,
      }}
    >
      {name} $2,102
    </p>
  ));
}

export const Typography: StoryObj = {
  render: () => (
    <div className="flex flex-col gap-12">
      <Samples family="display" styles={display} />
      <Samples family="text" styles={text} />
    </div>
  ),
  play: async () => {
    // Proves the self-hosted font files load, not just that the names are set.
    for (const family of ["Bricolage Grotesque Variable", "Hanken Grotesk Variable"]) {
      await expect(await document.fonts.load(`700 16px "${family}"`)).not.toHaveLength(0);
    }
  },
};
