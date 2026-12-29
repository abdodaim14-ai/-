/* Daaem Al-Mawaheb Web Push service worker. */
self.addEventListener('push', (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch (_) {
    payload = { body: event.data ? event.data.text() : '' };
  }

  const options = {
    body: payload.body || 'لديك إشعار جديد من داعم المواهب.',
    icon: payload.icon || 'https://i.postimg.cc/0yZxfgx2/Picsart-26-01-13-17-01-28-072.png',
    badge: payload.badge || 'https://i.postimg.cc/0yZxfgx2/Picsart-26-01-13-17-01-28-072.png',
    tag: payload.tag || 'daaem-platform-notification',
    renotify: Boolean(payload.renotify),
    actions: Array.isArray(payload.actions) ? payload.actions.slice(0, 2) : [],
    data: {
      url: payload.url || '/-/messages.html',
      notificationType: payload.type || 'community'
    }
  };

  event.waitUntil(self.registration.showNotification(payload.title || 'داعم المواهب للقرآن الكريم', options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  let targetUrl = '/-/messages.html';
  try {
    const candidate = new URL(event.notification.data?.url || targetUrl, self.location.origin);
    if (candidate.protocol === 'https:' &&
        (candidate.origin === self.location.origin || candidate.origin !== 'null')) {
      targetUrl = candidate.href;
    }
  } catch (_) {}

  event.waitUntil((async () => {
    // External publication links open as a normal browser tab/window.
    const target = new URL(targetUrl, self.location.origin);
    if (target.origin !== self.location.origin) {
      if (self.clients.openWindow) return self.clients.openWindow(target.href);
      return;
    }

    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of windows) {
      if (new URL(client.url).origin === self.location.origin && 'focus' in client) {
        await client.navigate(target.href);
        return client.focus();
      }
    }
    if (self.clients.openWindow) return self.clients.openWindow(target.href);
  })());
});
