import type { Preview } from "@storybook/react-vite";
import "../src/styles.css";

const preview: Preview = {
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    // Accessibility violations fail the story's test.
    a11y: { test: "error" },
  },
};

export default preview;
