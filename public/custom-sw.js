
// Listen for push events
self.addEventListener('push', event => {
  let payload;
  try {
    payload = event.data.json();
  } catch (e) {
    console.error('Could not parse push notification payload:', e);
    // Fallback for plain text payloads
    payload = {
      title: 'Barakah',
      body: event.data.text(),
      icon: '/barakah-logo.png',
      badge: '/barakah-badge.png',
    };
  }

  const { title, body, icon, badge, vibrate, tag } = payload;

  const options = {
    body: body,
    icon: icon || '/barakah-logo.png',
    badge: badge || '/barakah-badge.png', // Badge for Android notification bar
    vibrate: vibrate || [200, 100, 200],
    tag: tag || 'barakah-notification', // Groups notifications
    renotify: true,
    actions: [
      { action: 'open-app', title: 'Open App' },
      // Note: Snooze functionality requires more complex server-side logic
      // { action: 'snooze', title: 'Snooze 10 min' } 
    ],
    // The data payload can be used to pass URLs or other info to the 'notificationclick' event
    data: {
      url: self.registration.scope // Opens the base URL of the app
    }
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

// Listen for notification clicks
self.addEventListener('notificationclick', event => {
  event.notification.close(); // Close the notification

  const urlToOpen = event.notification.data.url || '/';

  // This opens the app window or focuses it if already open.
  event.waitUntil(
    clients.matchAll({
      type: 'window',
      includeUncontrolled: true
    }).then(clientList => {
      // Check if there's already a window open
      for (let i = 0; i < clientList.length; i++) {
        const client = clientList[i];
        if (client.url === urlToOpen && 'focus' in client) {
          return client.focus();
        }
      }
      // If not, open a new window
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    })
  );
});
