# Firebase Studio

This is a NextJS starter in Firebase Studio.

To get started, take a look at src/app/page.tsx.

## YouTube Content Notice

This application embeds video content from YouTube. All embedded content is subject to YouTube's Terms of Service. This app does not host, distribute, or cache video or audio streams. For more information on YouTube's policies regarding embedding, please see their official documentation: [YouTube's Guide to Embedding Videos](https://developers.google.com/youtube/player_parameters).

## Quran Text License and Attribution

The Quranic text used in this application is provided by [Tanzil.net](http://tanzil.net). The text is distributed under the [Creative Commons Attribution 3.0 License](https://creativecommons.org/licenses/by/3.0/).

We are grateful to the Tanzil project for their work in providing a high-quality, verified source for the Holy Quran.

## Duas: Content Licensing and Contribution Guide

The Duas feature relies on content stored in `public/data/duas.json`. Ensuring the authenticity and proper licensing of this content is crucial.

### Sourcing Duas

1.  **Quranic Verses**: Duas taken directly from the Quran are preferred. The `source` field must include the Surah name and verse number (e.g., "Quran 2:201").
2.  **Authentic Hadith**: Duas from the Hadith should be from recognized collections (e.g., Sahih al-Bukhari, Sahih Muslim, Jami` at-Tirmidhi). The `source` field must include the book and hadith number.
3.  **Scholarly Sources**: Duas attributed to recognized Islamic scholars are also permissible, provided the source is cited.

### Example `duas.json` entry
Here is an example of what a complete entry in `duas.json` should look like:
```json
{
  "id": "dua-travel-001",
  "title": "Dua for Travel",
  "arabic": "سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَٰذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَىٰ رَبِّنَا لَمُنقَلِبُونَ",
  "transliteration": "Subhanalladhi sakh-khara lana hadha wa ma kunna lahu muqrinin. Wa inna ila Rabbina lamunqalibun.",
  "translation": "Glory to Him who has subjected this to us, and we could never have it (by our own efforts). And verily, to Our Lord we are to return.",
  "source": "Quran 43:13-14",
  "categories": ["travel", "protection"],
  "tags": ["journey", "safety"],
  "audioUrl": "/sounds/duas/dua-travel-001.mp3",
  "license": "public-domain",
  "authenticity": "sahih"
}
```

### Content Fields in `duas.json`

When adding a new dua, all fields in the JSON object are required:

*   `id`: A unique identifier string (e.g., "dua-051").
*   `title`: A short, descriptive title in English.
*   `arabic`: The full Arabic text of the dua.
*   `transliteration`: A phonetic transliteration of the Arabic text.
*   `translation`: The English translation of the dua.
*   `source`: The origin of the dua (e.g., "Quran 17:24", "Sahih al-Bukhari 6306").
*   `categories`: An array of one or more relevant categories (e.g., `["family", "parents"]`).
*   `tags`: An array of specific keywords to aid in search (e.g., `["mercy", "forgiveness"]`).
*   `audioUrl`: The path to an optional MP3 audio file (e.g., `/sounds/duas/dua-051.mp3`). Must be `null` if no audio exists.
*   `license`: The license under which the content (text and audio) is provided. Use "public-domain" for Quranic verses and classical texts. For contributed audio, consult on the appropriate license.
*   `authenticity`: A tag indicating the authenticity of the hadith (`sahih`, `hasan`, `daif`). For Quranic duas, use `sahih`. Use `unknown` if not applicable.

### Adding Licensed Audio

- Audio files must be your own work or licensed for reuse.
- Place the audio file in the `public/sounds/duas/` directory.
- The filename should match the dua's `id` (e.g., `dua-051.mp3`).
- Update the `audioUrl` field in `duas.json` with the correct path.

By contributing, you agree that your contributions are your own and that you grant the project a perpetual, worldwide, non-exclusive, no-charge, royalty-free, irrevocable copyright license to reproduce and distribute your work.

## MoodVerse: Content and Theming Guide

The MoodVerse feature is designed to be easily updated. The content is sourced from a single JSON file, and the visual themes can be customized using Tailwind CSS classes.

### How to Add or Update Verses

All verses for the MoodVerse feature are stored in `public/data/moodverses/moodverses.json`.

**To add a new verse:**

1.  Open the `moodverses.json` file.
2.  Add a new JSON object to the array with the following structure:

    ```json
    {
      "id": "verse-unique-id",
      "ref": "Sura:Ayah",
      "sura": 2,
      "ayah": 153,
      "translation": "O you who have believed, seek help through patience and prayer. Indeed, Allah is with the patient.",
      "moods": ["patience", "stress", "hopeful"]
    }
    ```

**Field Descriptions:**

*   `id`: A unique string to identify the verse (e.g., "verse-2-153"). **Required and must be unique.**
*   `ref`: A user-friendly reference string (e.g., "2:153"). **Required.**
*   `sura`: The sura number (e.g., `2`). **Required.**
*   `ayah`: The ayah number (e.g., `153`). **Required.**
*   `translation`: The English translation of the verse. **Required.**
*   `moods`: An array of one or more mood categories. **Required.** The available moods are:
    `"sad"`, `"stress"`, `"demotivated"`, `"hopeful"`, `"grateful"`, `"courage"`, `"patience"`, `"forgiveness"`, `"calm"`, `"surprise"`.

### How to Customize Themes and Colors

The background gradients for the MoodCard and the generated shareable images can be customized.

1.  **MoodCard Gradients**:
    *   Open `src/components/moodverse/mood-card.tsx`.
    *   Locate the `moodGradients` constant.
    *   Modify the Tailwind CSS gradient classes (e.g., `from-blue-200 to-blue-300`) for each mood.

2.  **Shareable Image Themes**:
    *   Open `src/app/moodverse/share/[id]/page.tsx`.
    *   Locate the `themes` constant.
    *   Add, remove, or edit the key-value pairs. The key is the theme name displayed in the UI, and the value is a string of Tailwind CSS gradient classes.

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
