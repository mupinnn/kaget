import { useLayoutEffect, useState } from "react";
import { usePrefersDark } from "./media";

const KEY = "kaget-theme";

/**
 * What the visitor picked on the landing page, if anything. The setup uses it and saves it as the
 * first theme of the app. Storage can be blocked. Then the choice lasts until they leave the page.
 */
export function landingTheme() {
  try {
    const saved = localStorage.getItem(KEY);
    return saved === "light" || saved === "dark" ? saved : undefined;
  } catch {
    return undefined;
  }
}

function saveChoice(theme: "light" | "dark") {
  try {
    localStorage.setItem(KEY, theme);
  } catch {}
}

/** Follows the device until the visitor picks. Once set up, the app has its own theme. */
export function useLandingTheme() {
  const [choice, setChoice] = useState(landingTheme);
  const prefersDark = usePrefersDark();
  const dark = choice ? choice === "dark" : prefersDark;

  // Before painting, so the other theme never flashes.
  useLayoutEffect(() => {
    if (!choice) return;
    const { dataset } = document.documentElement;
    dataset.theme = choice;
    return () => {
      delete dataset.theme;
    };
  }, [choice]);

  const toggle = () => {
    const next = dark ? "light" : "dark";
    saveChoice(next);
    setChoice(next);
  };
  return { dark, toggle };
}
