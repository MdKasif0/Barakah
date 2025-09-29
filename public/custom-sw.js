
// This file needs to be in the public directory.

self.addEventListener('push', (event) => {
    let payload = {
        title: 'Barakah',
        body: 'You have a new message.',
        icon: '/barakah-logo.png',
        badge: '/barakah-badge.png',
        vibrate: [200, 100, 200],
        actions: [
            { action: 'open', title: 'Open App' },
            { action: 'snooze', title: 'Snooze 10 min' },
        ]
    };

    try {
        const parsedData = event.data.json();
        payload = { ...payload, ...parsedData };
    } catch (e) {
        // Payload is not JSON, use default or simple text
        payload.body = event.data.text();
    }

    const options = {
        body: payload.body,
        icon: payload.icon,
        badge: payload.badge,
        vibrate: payload.vibrate,
        tag: payload.tag || 'barakah-reminder',
        actions: payload.actions,
        data: {
            url: self.location.origin,
            ...payload.data
        },
    };

    event.waitUntil(
        self.registration.showNotification(payload.title, options)
    );
});


self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    const notificationData = event.notification.data || {};

    if (event.action === 'snooze') {
        const snoozedTitle = `(Snoozed) ${event.notification.title}`;
        const snoozedOptions = {
            ...event.notification,
            tag: event.notification.tag + '-snoozed',
        };

        event.waitUntil(
            new Promise(resolve => setTimeout(resolve, 10 * 60 * 1000)).then(() => {
                self.registration.showNotification(snoozedTitle, snoozedOptions);
            })
        );

    } else if (event.action === 'open' || !event.action) {
        event.waitUntil(
            clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
                const urlToOpen = notificationData.url || self.location.origin;

                for (let i = 0; i < clientList.length; i++) {
                    const client = clientList[i];
                    if (client.url === urlToOpen && 'focus' in client) {
                        return client.focus();
                    }
                }
                if (clients.openWindow) {
                    return clients.openWindow(urlToOpen);
                }
            })
        );
    }
});


self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'test-notification') {
        const title = 'Barakah Test';
        const options = {
            body: 'This is a test notification to check your settings.',
            icon: '/barakah-logo.png',
            badge: '/barakah-badge.png',
            vibrate: [200, 100, 200],
        };
        event.waitUntil(self.registration.showNotification(title, options));
    }
});

    