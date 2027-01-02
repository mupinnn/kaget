/// <reference lib="webworker" />

import { dueReminders } from "@kaget/core/reminders";
import {
  cleanupOutdatedCaches,
  createHandlerBoundToURL,
  precacheAndRoute,
} from "workbox-precaching";
import { NavigationRoute, registerRoute } from "workbox-routing";
import { db, readLedger } from "./data/db";
import { REMINDERS_TAG } from "./lib/reminders";

declare const self: ServiceWorkerGlobalScope;

/*
 * Keeps the whole app on the device, so it opens offline. A new version is downloaded in the
 * background. It takes over when someone chooses Update, or once every tab and window of the old one
 * is closed.
 */
precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();
// Every address is the same page. The router does the rest.
registerRoute(new NavigationRoute(createHandlerBoundToURL("/index.html")));

// Without this, a tab from the very first visit would not notice an update.
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

// The plugin sends it when someone chooses Update.
self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") self.skipWaiting();
});

/** Chrome sends it now and then to installed apps. TypeScript doesn't know it yet. */
type PeriodicSyncEvent = ExtendableEvent & { tag: string };

self.addEventListener("periodicsync", (event) => {
  const sync = event as PeriodicSyncEvent;
  if (sync.tag === REMINDERS_TAG) sync.waitUntil(showReminders());
});

async function showReminders() {
  const shown = Object.fromEntries(
    (await db.shownReminders.toArray()).map(({ kind, about }) => [kind, about]),
  );
  for (const { kind, about, title, body, url } of dueReminders(
    await readLedger(),
    new Date(),
    shown,
  )) {
    await self.registration.showNotification(title, {
      body,
      // A newer one of the same kind replaces it.
      tag: kind,
      icon: "/icons/icon-192.png",
      badge: "/icons/badge.png",
      data: url,
    });
    await db.shownReminders.put({ kind, about });
  }
}

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(openApp(String(event.notification.data)));
});

/** Brings up KaGet if it is open. It may hold an unfinished form, so it stays where it is. */
async function openApp(url: string) {
  const windows = await self.clients.matchAll({ type: "window" });
  // The landing page doesn't count.
  const open = windows.find((client) => new URL(client.url).pathname.startsWith("/app"));
  if (open) await open.focus();
  else await self.clients.openWindow(url);
}
