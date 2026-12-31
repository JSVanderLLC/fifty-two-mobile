# 52

A calm planner built on 52 numbered weeks instead of months. iPhone app, built with Expo
and shipped with EAS, the same way as Field Kit (`mojo-mobile-enterprise`).

## What is here

- Four spaces: **Cycle**, **Week** (opens first), **Today**, **Journal**, with a centre button for a quick journal note.
- Habits with a weekly target and a "smallest version that still counts"; tick them per day.
- Tasks for a day or for the week, and a one-line intention per week.
- Cycles are 52 consecutive weeks from a start week (default: the week of Monday 4 January 2027), with no January reset. See `src/lib/dates.ts`.
- Soft glass look, light and dark, matching the web version. Tokens are in `src/theme.ts`.
- Everything is saved on the phone (`AsyncStorage`, one JSON document, `src/lib/store.tsx`). No account, no server.

## Not here yet

- Home Screen widget (needs a native widget target and an App Group so it can read the app's data).
- iCloud sync, photo and voice journal entries, reminders, changing the cycle start date in the app.
- Bringing over data from the web version.

## Run

```sh
npm install
npm run typecheck
npm test            # date engine
npx expo start      # Expo Go, or press w for the browser
```

## TestFlight

```sh
npx eas-cli@latest init          # once: creates the EAS project under the owner in app.json
npm run release:ios              # build in Expo's cloud and upload to App Store Connect
```

Before the first release, check `app.json`: `owner` (`mojosystems`) and
`ios.bundleIdentifier` (`io.mojosystems.fiftytwo`) were chosen to match Field Kit and have
not been registered with Apple yet. `assets/icon.png` is a placeholder.

Status: exercised in the iOS simulator (iPhone 18 Pro, iOS 27.3), in Expo Go and as a
standalone Release build. Not yet run on a physical iPhone.
