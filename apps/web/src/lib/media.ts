import { useSyncExternalStore } from "react";

// Same width as `--breakpoint-md` in the UI package's styles.css.
const MOBILE_QUERY = "(max-width: 47.99rem)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(MOBILE_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** Under 768px: details get their own screen and amounts are typed on a keypad. */
export function useIsMobile(): boolean {
  return useSyncExternalStore(subscribe, () => window.matchMedia(MOBILE_QUERY).matches);
}
