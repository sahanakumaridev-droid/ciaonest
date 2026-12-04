/**
 * CiaoNest Student — service worker for Web Push (works when tab/browser is closed).
 */

self.addEventListener('push', (event) => {
  let data = { title: 'CiaoNest', body: 'New message', url: '/dashboard/messages' };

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
    tag: data.tag ?? 'ciaonest-student-message',
    renotify: true,
    data: { url: data.url },
  };

  event.waitUntil(self.registration.showNotification(data.title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const rawUrl = event.notification.data?.url ?? '/dashboard/messages';
  const targetUrl = rawUrl.startsWith('http')
    ? rawUrl
    : new URL(rawUrl, self.location.origin).href;

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.startsWith(self.location.origin) && 'focus' in client) {
          client.navigate(targetUrl);
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    }),
  );
});

self.addEventListener('message', (event) => {
  if (event.data?.type !== 'SHOW_MESSAGE_NOTIFICATION') return;

  const { title, body, url, tag } = event.data;
  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: '/icon.png',
      tag: tag ?? 'ciaonest-student-message',
      data: { url },
    }),
  );
});
