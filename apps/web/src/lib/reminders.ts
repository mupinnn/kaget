import { useSyncExternalStore } from "react";

export const REMINDERS_TAG = "kaget-reminders";

/** Only Chrome has this, so TypeScript doesn't know it. */
type PeriodicSync = {
  register: (tag: string, options: { minInterval: number }) => Promise<void>;
  unregister: (tag: string) => Promise<void>;
};

const isSupported = () =>
  typeof ServiceWorkerRegistration !== "undefined" &&
  "periodicSync" in ServiceWorkerRegistration.prototype &&
  "Notification" in window;

/** Chrome grants periodic sync once KaGet is installed. It never asks the user. */
let allowed = false;

function subscribe(onChange: () => void) {
  if (!isSupported()) return () => {};
  let status: PermissionStatus | undefined;
  let stopped = false;
  const update = () => {
    allowed = status?.state === "granted";
    onChange();
  };
  navigator.permissions
    .query({ name: "periodic-background-sync" as PermissionName })
    .then((result) => {
      if (stopped) return;
      status = result;
      status.addEventListener("change", update);
      update();
    })
    .catch(() => {});
  return () => {
    stopped = true;
    status?.removeEventListener("change", update);
  };
}

/** Whether this browser can send reminders. */
export const useCanRemind = (): boolean => useSyncExternalStore(subscribe, () => allowed);

/** Asks to show notifications and has the browser wake the service worker now and then. */
export async function startReminders(): Promise<void> {
  if ((await Notification.requestPermission()) !== "granted") {
    throw new Error("Notifications are blocked. Allow them for KaGet in your browser’s settings.");
  }
  const { periodicSync } = await getRegistration();
  await periodicSync.register(REMINDERS_TAG, { minInterval: 12 * 60 * 60 * 1000 });
}

export async function stopReminders(): Promise<void> {
  const { periodicSync } = await getRegistration();
  await periodicSync.unregister(REMINDERS_TAG);
}

async function getRegistration() {
  // `ready` would wait forever when there is none, as in development.
  const registration = await navigator.serviceWorker.getRegistration();
  if (!registration) throw new Error("Reminders could not be turned on. Reload and try again.");
  return registration as ServiceWorkerRegistration & { periodicSync: PeriodicSync };
}
