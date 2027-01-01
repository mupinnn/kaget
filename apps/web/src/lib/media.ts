import { useSyncExternalStore } from "react";

// Same widths as `--breakpoint-md` and `--breakpoint-xl` in the UI package's styles.css.
const MOBILE_QUERY = "(max-width: 47.99rem)";
const DESKTOP_QUERY = "(min-width: 75rem)";

function createMediaHook(query: string): () => boolean {
  const subscribe = (onChange: () => void) => {
    const media = window.matchMedia(query);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  };
  return () => useSyncExternalStore(subscribe, () => window.matchMedia(query).matches);
}

/** Under 768px: details get their own screen and amounts are typed on a keypad. */
export const useIsMobile = createMediaHook(MOBILE_QUERY);

/** From 1200px: room for two columns. */
export const useIsDesktop = createMediaHook(DESKTOP_QUERY);

export const usePrefersDark = createMediaHook("(prefers-color-scheme: dark)");
