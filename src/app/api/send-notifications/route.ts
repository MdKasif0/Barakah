
import { type NextRequest, NextResponse } from 'next/server';
import webpush from 'web-push';
import { getPrayerTimes } from '@/lib/prayer-times';
import { parse } from 'date-fns';

// In a real application, you would use Netlify's KV store.
// We'll simulate it with an in-memory object for this example.
// import { kv } from "@netlify/kv";
const simulatedKVStore: { [key: string]: any } = {};

// Ensure VAPID keys are set in environment variables
if (process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(
    'mailto:your-email@example.com', // Replace with your contact email
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
} else {
  console.error("VAPID keys are not set. Push notifications will not work.");
}


export async function POST(request: NextRequest) {
  // Add a security check, e.g., a secret cron token
  const cronSecret = request.headers.get('Authorization')?.replace('Bearer ', '');
  if (cronSecret !== process.env.CRON_SECRET) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    // 1. Fetch all user subscriptions from Netlify KV
    // const subscriptionKeys = await kv.list({ prefix: "subscription:" });
    // This is a simulation. Replace with actual KV call.
    const subscriptions = Object.values(simulatedKVStore);

    if (subscriptions.length === 0) {
      return NextResponse.json({ success: true, message: 'No subscriptions to process.' });
    }

    // Process each subscription
    for (const sub of subscriptions) {
        if(!sub.location || !sub.calculationMethod) continue;

        try {
            // 2. Get today's prayer times for the user's location
            const prayerTimes = await getPrayerTimes(new Date(), sub.location, sub.calculationMethod);
            const now = new Date();

            // 3. Schedule notifications for upcoming prayers
            for (const prayerName of ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha']) {
                const prayerTimeStr = prayerTimes[prayerName as keyof typeof prayerTimes];
                const prayerTime = parse(prayerTimeStr, "HH:mm", now);
                
                // Only schedule for prayers that haven't passed today
                if (prayerTime > now) {
                    const payload = JSON.stringify({
                        title: `Barakah: ${prayerName} Time`,
                        body: `It's time for the ${prayerName} prayer.`,
                        icon: '/barakah-logo.png',
                        badge: '/barakah-badge.png',
                        vibrate: [200, 100, 200],
                        tag: `${prayerName.toLowerCase()}-reminder`
                    });

                    // The web-push library itself does not support delayed sending.
                    // A true cron-based system would have separate jobs for each prayer time.
                    // For a simple daily cron, we'll send all notifications for that day at once
                    // for demonstration purposes. In a real-world scenario, you would use a more
                    // sophisticated scheduler or multiple cron jobs.
                    
                    // For this example, we will just send it immediately for demonstration.
                    await webpush.sendNotification(sub.subscription, payload);
                }
            }
        } catch(error: any) {
            console.error(`Failed to process subscription for ${sub.id}:`, error);
            // 4. Handle expired/invalid subscriptions
            if (error.statusCode === 410 || error.statusCode === 404) {
                console.log(`Subscription ${sub.id} has expired or is invalid. Deleting.`);
                // await kv.delete(`subscription:${sub.id}`);
                delete simulatedKVStore[sub.id]; // Simulation
            }
        }
    }

    return NextResponse.json({ success: true, message: `Processed ${subscriptions.length} subscriptions.` });

  } catch (error) {
    console.error('Cron job for sending notifications failed:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({ success: false, error: errorMessage }, { status: 500 });
  }
}
