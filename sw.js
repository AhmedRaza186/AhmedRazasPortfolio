import { precacheAndRoute, createHandlerBoundToURL } from 'workbox-precaching';
import { registerRoute, NavigationRoute } from 'workbox-routing';
import { StaleWhileRevalidate, CacheFirst } from 'workbox-strategies';
import { ExpirationPlugin } from 'workbox-expiration';
import { clientsClaim } from 'workbox-core';

clientsClaim();
self.skipWaiting();

// self.__WB_MANIFEST is injected by vite-plugin-pwa
precacheAndRoute(self.__WB_MANIFEST || []);

const sameOrigin = (url) => url.origin === self.location.origin;

// Every address on the site is the same single-page app, so offline any of them (/work, /?for=recruiter)
// opens the cached shell. Files opened directly (the CV PDF, an image) and the API go to the network.
registerRoute(
  new NavigationRoute(createHandlerBoundToURL('/index.html'), {
    denylist: [/\.[a-z0-9]{2,5}$/i, /^\/api\//],
  }),
);

// Pictures: shown from the cache straight away, refreshed in the background, so a replaced photo
// with the same name still updates on the next visit.
registerRoute(
  ({ request, url }) => sameOrigin(url) && request.destination === 'image',
  new StaleWhileRevalidate({
    cacheName: 'images',
    plugins: [new ExpirationPlugin({ maxEntries: 250, maxAgeSeconds: 30 * 24 * 60 * 60, purgeOnQuotaError: true })],
  }),
);

// Code kept out of the precache (three.js for the 3D homes) once it has been loaded
registerRoute(
  ({ request, url }) => sameOrigin(url) && (request.destination === 'script' || request.destination === 'worker'),
  new StaleWhileRevalidate({
    cacheName: 'scripts',
    plugins: [new ExpirationPlugin({ maxEntries: 60, purgeOnQuotaError: true })],
  }),
);

// Google Fonts: the stylesheet can change, the font files never do
registerRoute(({ url }) => url.origin === 'https://fonts.googleapis.com', new StaleWhileRevalidate({ cacheName: 'google-fonts-css' }));
registerRoute(
  ({ url }) => url.origin === 'https://fonts.gstatic.com',
  new CacheFirst({
    cacheName: 'google-fonts',
    plugins: [new ExpirationPlugin({ maxEntries: 30, maxAgeSeconds: 365 * 24 * 60 * 60 })],
  }),
);
