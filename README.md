# Firebase Studio

This is a NextJS starter in Firebase Studio.

To get started, take a look at src/app/page.tsx.

## Quran Text License and Attribution

The Quranic text used in this application is provided by [Tanzil.net](http://tanzil.net). The text is distributed under the [Creative Commons Attribution 3.0 License](https://creativecommons.org/licenses/by/3.0/).

We are grateful to the Tanzil project for their work in providing a high-quality, verified source for the Holy Quran.

## Quality Assurance Checklist

This checklist provides a set of guidelines for ensuring the application is performant, accessible, and well-optimized.

### Performance

- **Image Optimization**: All images should be served using `next/image` to ensure they are properly optimized, lazy-loaded, and served in modern formats like WebP.
- **Code Splitting**: Next.js automatically splits code by page. Continue this practice by dynamically importing large components that are not needed on initial load.
- **Bundle Size**: Regularly analyze the client-side bundle size using `@next/bundle-analyzer` to identify and remove or replace heavy libraries.
- **Lighthouse Target**: Aim for a Lighthouse Performance score of 90+ on mobile. Test on a simulated "Slow 4G, 4x CPU slowdown" network.

### Accessibility (WCAG 2.1 AA)

- **Semantic HTML**: Use HTML5 elements (`<nav>`, `<main>`, `<header>`, etc.) correctly to define the structure of the page.
- **Keyboard Navigation**: All interactive elements (buttons, links, inputs) must be focusable and operable using only the keyboard. The focus order should be logical.
- **ARIA Attributes**: Use ARIA (Accessible Rich Internet Applications) roles and attributes where necessary, especially for custom components like modals and dropdowns.
- **Color Contrast**: Ensure text has a contrast ratio of at least 4.5:1 against its background (3:1 for large text).
- **Form Labels**: All form inputs must have associated `<label>` tags.

### SEO & PWA

- **Meta Tags**: Each page should have a unique and descriptive `<title>` and `<meta name="description" ...>` tag for better search engine indexing.
- **PWA Manifest**: Create a `public/manifest.json` file to enable Progressive Web App features, allowing users to "install" the app on their devices.
- **Service Worker**: Implement a service worker for offline capabilities and caching strategies.
- **robots.txt**: Add a `public/robots.txt` file to guide search engine crawlers.

### Privacy & Analytics

For analytics, adopt a privacy-first approach. Avoid invasive tracking.
- **Opt-In Only**: Only track user behavior if they explicitly consent. Do not run analytics scripts without permission.
- **Minimal Data**: Collect only the essential data needed, such as page views on popular features (e.g., Qibla vs. Quran Reader). Avoid collecting personal or location data.
- **Recommended Tool**: Consider a simple, privacy-focused analytics service like Plausible or Fathom.

## Future Development with Firebase

This application is built to be frontend-first but can be easily extended with a Firebase backend. Here’s how you could add common features:

### 1. User Authentication with Firebase Auth

- **Goal**: Allow users to sign up and log in to sync their settings and bookmarks across devices.
- **Steps**:
    1. In the Firebase Console, enable Firebase Authentication and choose your desired sign-in methods (e.g., Email/Password, Google).
    2. Use the Firebase SDK to implement `createUserWithEmailAndPassword` and `signInWithEmailAndPassword` functions.
    3. Create a "context" in React to manage and provide the user's authentication state throughout the app.
    4. Protect user-specific pages by checking the auth state.

### 2. Cloud Sync for Bookmarks & Settings with Firestore

- **Goal**: Save a user's Quran bookmarks and app settings to the cloud.
- **Steps**:
    1. Set up Cloud Firestore in the Firebase Console.
    2. Define Firestore Security Rules to ensure users can only read/write their own data. A common pattern is to structure data by user ID: `/users/{userId}/bookmarks`.
    3. When a user logs in, fetch their settings and bookmarks from Firestore.
    4. When a user changes a setting or adds a bookmark, write the change to their Firestore document.

### 3. Server-Side Adhan Scheduling with Cloud Functions

- **Goal**: Deliver prayer notifications even when the app is not open in the browser.
- **Steps**:
    1. Use Firebase Cloud Messaging (FCM) to send push notifications.
    2. When a user enables notifications, save their FCM device token to their user profile in Firestore.
    3. Create a Firebase Cloud Function that runs on a schedule (e.g., daily).
    4. This function would:
        - Fetch prayer times for users based on their saved locations.
        - Schedule subsequent, short-lived functions (or use a service like Cloud Tasks) to trigger a push notification at the precise prayer time.
        - Send a notification to the user's registered device token.

## Resources

- **Adhan (JavaScript)** — high-precision prayer-time library (use in-browser).
- **PrayTimes.js** — lightweight alternate prayer-times implementation (small & fast).
- **Qibla helper (npm qibla)** — small library to compute bearing from coordinates.
- **Tanzil** — downloadable licensed Quran text (CC BY 3.0; include attribution).
- **Firebase Studio** — cloud IDE/workspace you plan to use for development.
- **Netlify docs** — how to deploy a static site / SPA.
