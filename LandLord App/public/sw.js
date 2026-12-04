/**
 * CiaoNest Landlord — service worker for Web Push (works when tab/browser is closed).
 */

self.addEventListener('push', (event) => {
  let data = { title: 'CiaoNest', body: 'New message', url: '/messages' };

  try {
    if (event.data) {
      data = { ...data, ...event.data.json() };
    }
  } catch {
    data.body = event.data?.text() ?? data.body;
  }

  const options = {
    body: data.body,
    icon: '/icon.png',
    badge: '/icon.png',
    tag: data.tag ?? 'ciaonest-message',
    renotify: true,
    data: { url: data.url },
  };

  event.waitUntil(self.registration.showNotification(data.title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = event.notification.data?.url ?? '/messages';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          client.navigate(url);
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(url);
      }
    }),
  );
});

/** Relay in-app socket alerts when page is open in background (optional). */
self.addEventListener('message', (event) => {
  if (event.data?.type !== 'SHOW_MESSAGE_NOTIFICATION') return;

  const { title, body, url, tag } = event.data;
  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: '/icon.png',
      tag: tag ?? 'ciaonest-message',
      data: { url },
    }),
  );
});
