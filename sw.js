// ÉCHO — Service worker pour la réception des notifications push Android/Web
// en arrière-plan. Les données sont chiffrées par Web Push (VAPID) jusqu'à l'appareil.

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { title: 'ÉCHO', body: event.data ? event.data.text() : '' };
  }
  event.waitUntil(
    self.registration.showNotification(data.title || 'ÉCHO', {
      body: data.body || '',
      tag: data.tag || 'echo-notification',
      data: { link: data.link || null },
      vibrate: [80, 40, 80],
      renotify: Boolean(data.tag),
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const link = event.notification.data?.link;
  const targetUrl = new URL(link || '/', self.location.origin);
  if (targetUrl.origin !== self.location.origin) targetUrl.href = `${self.location.origin}/`;
  const target = targetUrl.href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client) {
          if (link) void client.navigate(target);
          return client.focus();
        }
      }
      return self.clients.openWindow(target);
    }),
  );
});
