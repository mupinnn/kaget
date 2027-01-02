import { useSyncExternalStore } from "react";

/** Only Chromium browsers have this, so TypeScript doesn't know it. */
type InstallPrompt = Event & { prompt: () => Promise<unknown> };

let prompt: InstallPrompt | undefined;
const listeners = new Set<() => void>();

function setPrompt(next?: InstallPrompt) {
  prompt = next;
  for (const listener of listeners) listener();
}

/** Keeps the browser's offer to install KaGet. It comes early, often before Settings is open. */
export function watchInstall(): void {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    setPrompt(event as InstallPrompt);
  });
  window.addEventListener("appinstalled", () => setPrompt());
}

const isInstalled = () =>
  window.matchMedia("(display-mode: standalone)").matches ||
  ("standalone" in navigator && navigator.standalone === true);

/** iPads say they are Macs, but no Mac has a touch screen. */
const isAppleMobile = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1);

export type InstallWay = "prompt" | "share";

function installWay(): InstallWay | undefined {
  if (isInstalled()) return undefined;
  if (prompt) return "prompt";
  return isAppleMobile() ? "share" : undefined;
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
}

/**
 * How KaGet can be installed here: by asking the browser, or by hand from the Share menu on an
 * iPhone or iPad. Undefined when it already is, or can't be.
 */
export const useInstallWay = (): InstallWay | undefined =>
  useSyncExternalStore(subscribe, installWay);

/** Shows the browser's own question. Each offer works once, and the browser may make a new one. */
export function askToInstall(): void {
  prompt?.prompt().catch(() => {});
  setPrompt();
}
