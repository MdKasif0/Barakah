
// This file is injected into the service worker by next-pwa.
// It's a good place to add custom service worker logic.

self.addEventListener('push', event => {
    const payload = event.data ? event.data.json() : {};
    
    const title = payload.title || 'Barakah';
    const options = {
        body: payload.body || 'A new message from Barakah.',
        icon: payload.icon || '/barakah-logo.png',
        badge: payload.badge || '/barakah-badge.png',
        vibrate: payload.vibrate || [200, 100, 200],
        tag: payload.tag || 'barakah-notification',
        data: {
            url: payload.data?.url || '/home',
            prayerName: payload.data?.prayerName,
        },
        actions: [
            { action: 'snooze', title: 'Snooze 10 min' },
            { action: 'open_app', title: 'Open App' },
        ]
    };

    event.waitUntil(self.registration.showNotification(title, options));
});


self.addEventListener('notificationclick', event => {
    const notification = event.notification;
    notification.close();
    
    const urlToOpen = new URL(notification.data.url || '/', self.location.origin).href;

    if (event.action === 'snooze') {
        const prayerName = notification.data.prayerName || 'Prayer';
        // Snooze for 10 minutes (600,000 milliseconds)
        setTimeout(() => {
            self.registration.showNotification(`${prayerName} Reminder (Snoozed)`, {
                ...notification,
                tag: `snoozed-${notification.tag}-${Date.now()}`,
                data: { ...notification.data, originalTag: notification.tag },
                actions: [
                    { action: 'open_app', title: 'Open App' }
                ]
            });
        }, 10 * 60 * 1000);
    } else {
        // This handler attempts to focus an existing window/tab before opening a new one.
        event.waitUntil(
            self.clients.matchAll({
                type: 'window',
                includeUncontrolled: true
            }).then(clientList => {
                // If a window is already open, focus it.
                for (let i = 0; i < clientList.length; i++) {
                    let client = clientList[i];
                    if (client.url === urlToOpen && 'focus' in client) {
                        return client.focus();
                    }
                }
                // If no window is open, open a new one.
                if (self.clients.openWindow) {
                    return self.clients.openWindow(urlToOpen);
                }
            })
        );
    }
});


self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'test-notification') {
    self.registration.showNotification('Test Notification', {
      body: 'This is a test notification from Barakah!',
      icon: '/barakah-logo.png',
      badge: '/barakah-badge.png',
      vibrate: [200, 100, 200],
      tag: 'test-notification',
    });
  }
});
