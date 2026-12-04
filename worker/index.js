// Custom service worker logic. next-pwa bundles this file (worker/index.js)
// into the generated service worker at build time.

const DEFAULT_ICON = '/barakah-logo-192.png';
const DEFAULT_BADGE = '/barakah-badge.png';
const SNOOZE_MS = 10 * 60 * 1000;

function parsePushPayload(event) {
  if (!event.data) return {};
  try {
    return event.data.json();
  } catch {
    // Payload was plain text rather than JSON.
    return { body: event.data.text() };
  }
}

self.addEventListener('push', (event) => {
  const payload = parsePushPayload(event);
  const title = payload.title || 'Barakah';
  const options = {
    body: payload.body || 'A new message from Barakah.',
    icon: payload.icon || DEFAULT_ICON,
    badge: payload.badge || DEFAULT_BADGE,
    vibrate: payload.vibrate || [200, 100, 200],
    tag: payload.tag || 'barakah-notification',
    data: {
      url: (payload.data && payload.data.url) || '/home',
      prayerName: payload.data && payload.data.prayerName,
    },
    actions: [
      { action: 'snooze', title: 'Snooze 10 min' },
      { action: 'open_app', title: 'Open App' },
    ],
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  const notification = event.notification;
  const data = notification.data || {};
  notification.close();

  if (event.action === 'snooze') {
    const prayerName = data.prayerName || 'Prayer';
    // A service worker can be stopped while idle, so keep it alive with
    // waitUntil until the snoozed notification has been shown.
    event.waitUntil(
      new Promise((resolve) => setTimeout(resolve, SNOOZE_MS)).then(() =>
        self.registration.showNotification(`${prayerName} Reminder (Snoozed)`, {
          body: notification.body || `It's time for the ${prayerName} prayer.`,
          icon: notification.icon || DEFAULT_ICON,
          badge: DEFAULT_BADGE,
          tag: `snoozed-${notification.tag || 'barakah'}`,
          data,
          actions: [{ action: 'open_app', title: 'Open App' }],
        })
      )
    );
    return;
  }

  const urlToOpen = new URL(data.url || '/home', self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // Prefer focusing an already-open Barakah window.
      for (const client of clientList) {
        if (client.url.startsWith(self.location.origin) && 'focus' in client) {
          if ('navigate' in client && client.url !== urlToOpen) {
            return client.navigate(urlToOpen).then((c) => (c ? c.focus() : client.focus()));
          }
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(urlToOpen);
      }
      return undefined;
    })
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'test-notification') {
    event.waitUntil(
      self.registration.showNotification('Test Notification', {
        body: 'This is a test notification from Barakah!',
        icon: DEFAULT_ICON,
        badge: DEFAULT_BADGE,
        vibrate: [200, 100, 200],
        tag: 'test-notification',
      })
    );
  }
});
