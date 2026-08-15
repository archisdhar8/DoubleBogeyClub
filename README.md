# Double Bogey Club

A premium, social-first golf app built with Expo 57. Double Bogey Club combines round stories and reactions with on-course GPS, assisted shot detection, scoring, friendly formats, and virtual stakes.

## Core MVP

- Dark black and Augusta-green interface across onboarding, feed, Golf, Discover, Clubs, Profile, and recaps.
- Golf tab with OpenGolfAPI course discovery, tee selection, player setup, and offline course caching.
- Foreground GPS, satellite maps, front/center/back yardages, hazards, tap-to-measure, and draggable targets.
- Score, putts, fairway, GIR, penalties, confirmed shot suggestions, manual shots, undo, and persisted active rounds.
- Stroke Play, Match Play, Skins, Nassau, and Wolf with live per-player scores and virtual stakes only.
- Completed GPS rounds save to the existing profile/feed experience.
- Optional Supabase email OTP, shared feed data, realtime-ready schema, avatar storage, and Row Level Security.

## Run in Expo Go

1. Install Node.js 22.13 or newer and Expo Go.
2. Install dependencies and start Expo:

   ```bash
   npm install
   npm start
   ```

3. Scan the QR code with Expo Go. Foreground location, maps, and device motion work without a custom development client.

The app remains usable without backend credentials. It falls back to seeded social content, the offline GPS demo course, and local active-round persistence.

## Supabase private beta

1. Create a Supabase project.
2. Apply [`supabase/migrations/202608150001_core_mvp.sql`](supabase/migrations/202608150001_core_mvp.sql) with the Supabase CLI or SQL editor.
3. Copy `.env.example` to `.env` and set:

   ```bash
   EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your-public-anon-key
   ```

4. Enable email OTP in Supabase Auth and restart Expo.

Only the public anonymous key belongs in the Expo environment. Service-role keys and database credentials must never be bundled in the app.

## Course data and maps

Course search and scorecards come from OpenGolfAPI under ODbL 1.0. The app displays provider attribution and distinguishes GPS-ready geometry from scorecard-only records. The included DBC GPS Demo Course uses synthetic geometry for product testing and must not be used for real play.

`react-native-maps` uses Apple Maps on iOS in Expo Go and Google Maps on Android. Store-distributed Android builds require the normal Google Maps API-key configuration described by Expo.

## Quality checks

```bash
npm run typecheck
npm test
npx expo export --platform ios
npx expo export --platform web
```

Automated tests cover round utilities, geospatial distance calculations, demo geometry, shot-suggestion thresholds, poor-accuracy rejection, and friendly-match scoring.
