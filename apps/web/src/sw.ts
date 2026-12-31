/// <reference lib="webworker" />
import {
  cleanupOutdatedCaches,
  createHandlerBoundToURL,
  precacheAndRoute,
} from "workbox-precaching";
import { NavigationRoute, registerRoute } from "workbox-routing";

declare const self: ServiceWorkerGlobalScope;

/*
 * Keeps the whole app on the device, so it opens offline. A new version is downloaded in the
 * background and takes over once every tab and window of the old one is closed. It never reloads a
 * page someone is typing in.
 */
precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();
// Every address is the same page. The router does the rest.
registerRoute(new NavigationRoute(createHandlerBoundToURL("/index.html")));
