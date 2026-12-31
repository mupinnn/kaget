import type { Preview } from "@storybook/react-vite";
import "../src/styles.css";
import { settled } from "./settled";

const preview: Preview = {
  tags: ["autodocs"],
  globalTypes: {
    theme: {
      description: "Theme",
      toolbar: { icon: "contrast", items: ["system", "light", "dark"], dynamicTitle: true },
    },
  },
  initialGlobals: { theme: "system" },
  // On the root element, because overlays render outside the story.
  beforeEach: ({ globals }) => {
    if (globals.theme === "system") delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = globals.theme;
  },
  // Runs before the accessibility check, which would misread colors that are still fading.
  afterEach: settled,
  parameters: {
    layout: "centered",
    // Accessibility violations fail the story's test.
    a11y: { test: "error" },
    // The design's frame sizes. Stories pick one with `globals.viewport`, also when run as tests.
    viewport: {
      options: {
        mobile: { name: "Mobile", styles: { width: "390px", height: "844px" } },
        tablet: { name: "Tablet", styles: { width: "1024px", height: "768px" } },
        desktop: { name: "Desktop", styles: { width: "1440px", height: "900px" } },
      },
    },
  },
};

export default preview;
