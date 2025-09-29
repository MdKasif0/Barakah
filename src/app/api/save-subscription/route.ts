
import { type NextRequest, NextResponse } from 'next/server';

// In a real application, you would use Netlify's KV store.
// We'll simulate it with an in-memory object for this example.
// import { kv } from "@netlify/kv";
const simulatedKVStore: { [key: string]: any } = {};

/**
 * API route to save a push notification subscription.
 * In a real application, this would save to a database or KV store.
 */
export async function POST(request: NextRequest) {
  try {
    const { subscription, location, calculationMethod } = await request.json();

    if (!subscription || !subscription.endpoint) {
      return NextResponse.json({ success: false, error: 'Invalid subscription object' }, { status: 400 });
    }

    // In a real app, you might use a user ID if the user is logged in.
    // For anonymous users, a unique ID can be generated from the subscription endpoint.
    const crypto = require('crypto');
    const id = crypto.createHash('sha256').update(subscription.endpoint).digest('hex');

    const dataToStore = {
      id,
      subscription,
      location, // User's location for calculating prayer times
      calculationMethod, // User's preferred calculation method
    };

    // TODO: Replace this with your actual Netlify KV `set` command.
    // await kv.set(`subscription:${id}`, dataToStore);
    simulatedKVStore[id] = dataToStore;

    console.log('Received subscription to save:', JSON.stringify(dataToStore));

    // Respond with success
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error('Error saving subscription:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({ success: false, error: errorMessage }, { status: 500 });
  }
}
