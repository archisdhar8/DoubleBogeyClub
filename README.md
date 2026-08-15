# Double Bogey Club

A polished, local-first Expo prototype for sharing golf rounds, telling funny round stories, finding compatible playing partners, and keeping friend groups active.

The Play tab also includes friendly Match Play, Skins, Nassau, and Wolf games. Stakes use local virtual points only; the prototype does not process real-money wagers or payments.

## Run it on your phone

1. Install [Node.js LTS](https://nodejs.org/) (Node 22.13 or newer) and the free **Expo Go** app from the iOS App Store or Google Play.
2. In Terminal, change into this folder and install packages:

   ```bash
   cd "/Users/archisdhar/Documents/Double Bogey Club"
   npm install
   ```

3. Start Expo:

   ```bash
   npm start
   ```

4. Put the computer and phone on the same Wi-Fi network. On iPhone, open the Camera app and scan the QR code; on Android, open Expo Go and tap **Scan QR code**.
5. If the phone cannot connect on a managed or guest Wi-Fi network, stop Expo with `Ctrl+C`, then use `npx expo start --tunnel` and scan the new QR code.

No API key, database, Xcode project, or paid account is required.

## Simulators

With Expo running, press `i` for the iOS Simulator (macOS + Xcode required), or `a` for an Android emulator (Android Studio and a configured virtual device required). You can also run `npm run ios` or `npm run android` directly.

## Quality checks

```bash
npm run typecheck
npm test
npx expo export --platform ios
```

The app is designed to run offline after its JavaScript bundle has loaded. Seed data, score entry, reactions, comments, join requests, profile controls, and newly published rounds are local. Onboarding completion is persisted with AsyncStorage; other prototype state resets when Expo Go reloads.
