// Listen for push events
self.addEventListener('push', event => {
    let data = {};
    if (event.data) {
        try {
            data = event.data.json();
        } catch (e) {
            console.error('Push event data is not valid JSON:', event.data.text());
            data = { title: 'Barakah', body: event.data.text() };
        }
    }

    const title = data.title || 'Barakah';
    const options = {
        body: data.body || 'You have a new notification.',
        icon: data.icon || '/barakah-logo.png', // Main icon
        badge: data.badge || '/barakah-badge.png', // Small icon for notification bar
        vibrate: [200, 100, 200, 100, 200, 100, 200],
        tag: data.tag || 'barakah-notification', // Unique tag to prevent duplicate notifications
        renotify: true, // Allow re-notification for the same tag
        actions: [
            { action: 'snooze', title: 'Snooze 10 min' },
            { action: 'open', title: 'Open App' },
        ],
        data: { // Pass original data to the notification
            ...data.data,
            originalTitle: title,
            originalBody: data.body,
            originalTag: data.tag
        }
    };

    event.waitUntil(
        self.registration.showNotification(title, options)
    );
});

// Listen for notification clicks
self.addEventListener('notificationclick', event => {
    event.notification.close(); // Close the notification

    const handleAction = async () => {
        if (event.action === 'snooze') {
            const originalData = event.notification.data;
            const snoozedTitle = `(Snoozed) ${originalData.originalTitle}`;

            // Wait 10 minutes (600,000 milliseconds)
            await new Promise(resolve => setTimeout(resolve, 600000));
            
            // Show a new notification
            return self.registration.showNotification(snoozedTitle, {
                body: originalData.originalBody,
                icon: event.notification.icon,
                badge: event.notification.badge,
                tag: `${originalData.originalTag}-snoozed-${Date.now()}`, // Unique tag for snoozed notification
                data: originalData,
                 actions: [
                    { action: 'snooze', title: 'Snooze 10 min' },
                    { action: 'open', title: 'Open App' },
                ],
            });

        } else { // Default action: 'open' or clicking the notification body
            // This code focuses on an existing tab or opens a new one
            return self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clientList => {
                const urlToOpen = new URL('/prayer', self.location.origin).href;

                // Check if there's already a tab open with the target URL
                const client = clientList.find(c => new URL(c.url).pathname === new URL(urlToOpen).pathname);

                if (client) {
                    return client.focus(); // Focus the existing tab
                }
                // If not, open a new tab
                return self.clients.openWindow(urlToOpen);
            });
        }
    };

    event.waitUntil(handleAction());
});
