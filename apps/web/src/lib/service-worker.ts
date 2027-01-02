import { registerSW } from "virtual:pwa-register";
import { RefreshIcon } from "@kaget/ui/icons";
import { showToast } from "@kaget/ui/toast";
import { createElement } from "react";

const HOUR = 60 * 60 * 1000;
const UPDATE_TIMEOUT = 10_000;

/**
 * Puts the whole app on the device, and says so once. Later it looks for new versions and offers
 * them. The toasts wait until a screen under /app is open. Does nothing in development.
 */
export function watchServiceWorker(): void {
  // Left from a visit that ended on the landing page.
  if (offlineNotice() === "waiting") showOfflineReady();

  const update = registerSW({
    onOfflineReady() {
      // The browser can install it again, after a forced reload for example.
      if (offlineNotice()) return;
      saveOfflineNotice("waiting");
      showOfflineReady();
    },
    onNeedRefresh: () => offerUpdate(update),
    onRegisteredSW: (_url, registration) => registration && checkOnReturn(registration),
  });
  reloadOnNewVersion();
}

const OFFLINE_KEY = "kaget-offline-notice";

function offlineNotice() {
  try {
    return localStorage.getItem(OFFLINE_KEY);
  } catch {
    return null;
  }
}

function saveOfflineNotice(state: "waiting" | "shown") {
  try {
    localStorage.setItem(OFFLINE_KEY, state);
  } catch {}
}

const showOfflineReady = () =>
  showToast({
    variant: "success",
    title: "Ready to use offline",
    description: "KaGet now opens without internet.",
    onShow: () => saveOfflineNotice("shown"),
  });

/** After a dismiss it comes back when the app is next opened, since the new version still waits. */
const offerUpdate = (update: () => Promise<void>) =>
  showToast({
    variant: "action",
    title: "Update available",
    description: "A new version of KaGet is ready.",
    icon: createElement(RefreshIcon),
    action: { label: "Update", onClick: () => runUpdate(update) },
  });

/** Lets the new version take over, which reloads the page. */
function runUpdate(update: () => Promise<void>) {
  showToast({ variant: "busy", title: "Updating…" });
  update();
  setTimeout(
    () =>
      showToast({
        variant: "error",
        title: "Could not update",
        description: "Close KaGet and open it again.",
        action: { label: "Try again", onClick: () => runUpdate(update) },
      }),
    UPDATE_TIMEOUT,
  );
}

/**
 * Reloads every open tab once a new version takes over, as the old files are gone by then. The
 * plugin does this only for tabs that were opened after the first visit.
 */
function reloadOnNewVersion() {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
  let hadVersion = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (hadVersion) window.location.reload();
    hadVersion = true;
  });
}

/** An installed app can stay open for days, and the browser only checks when a page loads. */
function checkOnReturn(registration: ServiceWorkerRegistration) {
  let checkedAt = Date.now();
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible" || Date.now() - checkedAt < HOUR) return;
    checkedAt = Date.now();
    // Fails without a connection. The next return tries again.
    registration.update().catch(() => {});
  });
}
