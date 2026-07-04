# AquaLine Tracker

AquaLine Tracker is an **offline, manual water tracker** built around a calm
daily **timeline**. Instead of a circle, bottle, drop grid, or glass shelf, the
app shows your day as a vertical timeline. You add water entries at specific
times and see how your intake is distributed across Morning, Afternoon, and
Evening.

The app is built with **React Native + Expo** and is **Android-focused**,
portrait-only, and works fully in **airplane mode**.

---

## Features

- **Daily water timeline** — a vertical, chronological view of your day.
- **Morning / Afternoon / Evening** sections with per-section totals.
- **Add water by time** — current time, a custom time, or a previous date.
- **Quick amounts** — 150 ml, 250 ml, 330 ml, 500 ml, plus custom amounts.
- **Daily goal** — shown as a thin progress strip above the timeline.
- **Edit and delete** entries; the section updates automatically when the time changes.
- **History by date** — daily summaries in reverse chronological order.
- **Weekly chart** — seven simple bars built from plain React Native views.
- **In-app reminder cards** — gentle, non-urgent notes shown only while the app is open.
- **Reset day** — clear a single day after confirmation.
- **Local-only storage** — everything is stored on the device with AsyncStorage.

---

## Manual tracking disclaimer

> **AquaLine Tracker is a manual water tracker. It does not detect drinking
> automatically and does not connect to Health Connect, Google Fit, sensors, or
> wearable devices.**

This note appears in onboarding, in Settings, and here in the README. Water
entries are always added manually by you.

---

## Not a medical app

AquaLine Tracker is a simple, offline, wellness-style manual tracking utility.
It is **not** a medical, diagnostic, treatment, sports-performance, or
children's app, and it is **not** a game. It does not provide medical advice,
does not diagnose dehydration or any condition, and does not detect drinking
automatically. There is no betting, gambling, coins, cash, prizes, real-money
rewards, leaderboards, or competitive mechanics.

---

## Offline-first

The app runs entirely on the device. There is no backend, no cloud sync, and no
account registration. You can add, edit, browse, and reset entries with no
network connection at all.

### Airplane mode support

Because there are no network calls, AquaLine Tracker works exactly the same in
airplane mode as it does online. Nothing about the app depends on connectivity.

### No internet / no permissions

The app requests **no runtime permissions** and does **not** include the
`INTERNET` permission in its Android manifest. It does not require location,
camera, microphone, contacts, storage/gallery, files, notifications, calendar,
alarms, activity recognition, or body sensors.

### No sensors

AquaLine Tracker does not read any device sensors and does not perform automatic
water detection.

### No Google Fit

There is no Google Fit SDK and no Google Fit integration.

### No Health Connect

There is no Health Connect SDK and no Health Connect integration.

### No wearable integration

There is no wearable or smartwatch integration of any kind.

### No automatic water detection

The app never guesses or auto-logs drinks. Every entry is added manually by you.

---

## In-app reminders (no notifications)

> **AquaLine Tracker uses in-app reminder cards only. It does not send system
> notifications.**

Reminders are calm cards that appear on the home timeline **while the app is
open**. They are based on today's timeline, section progress, and the current
time. For example:

- If Morning has no entries and the time is after 11:00.
- If Afternoon has no entries and the time is after 16:00.
- If Evening has no entries and the time is after 20:00.
- If the daily total is still below your goal.

You can turn reminders on or off, and toggle each section reminder, in
**Settings → Reminders**.

### No notification permission

The app does **not** use `expo-notifications`, push notifications, background
services, alarm managers, or calendar integration, and it does **not** request
notification permission. Reminders never appear as phone notifications.

---

## How the timeline works

### Daily timeline

The home screen is a vertical timeline. A muted teal line runs down the day, and
each water entry appears as a soft water marker on the line with its time,
amount, and optional label.

### Morning / Afternoon / Evening sections

Entries are grouped into three sections by their time:

| Section    | Time range     |
|------------|----------------|
| Morning    | 05:00 – 11:59  |
| Afternoon  | 12:00 – 17:59  |
| Evening    | 18:00 – 23:59  |

Times before 05:00 are safely placed in Morning, and times after 23:59 are
safely placed in Evening. If a stored entry is missing its section, the app
falls back to **Morning**.

### Add water by time

Tap a quick amount to add for the current time, or open the entry screen to pick
a custom time (`HH:mm`) and date (`YYYY-MM-DD`). A "Now" button fills in the
current time.

### Edit entry

Editing an entry lets you change its date, time, amount, and label. When the
time changes, the section is recalculated automatically, and the daily total,
weekly chart, and history values all update.

### Daily goal

Set a daily goal (default **2000 ml**) in **Settings → Daily goal**. Progress is
shown as a thin strip: for example "850 of 2000 ml", "43% of today's goal",
"1150 ml left", or "Goal reached". If the goal is missing or zero, the app uses
2000 ml. Progress is capped visually at 100% but the real total is always shown.

### History by date

The History screen lists each day that has entries, newest first. Each card
shows the date, daily total, goal state, Morning / Afternoon / Evening totals,
and the entry count. Tap a card to open that day and edit or reset it.

### Weekly chart

The Weekly Chart screen shows the last 7 days as seven simple vertical bars
(plain React Native views — no chart library). It also shows the weekly total,
daily average, best day, and goal-days count. Missing days count as 0 ml.

---

## Local storage

All data is stored locally with `@react-native-async-storage/async-storage`
under a single key. The stored object contains your entries and settings (daily
goal, reminder settings, compact mode, and the onboarding flag).

Loading is defensive: stored data is merged with safe defaults, empty storage
returns defaults, missing fields are filled in, and corrupted JSON falls back to
defaults instead of crashing. The app never crashes on empty arrays, missing
sections, invalid dates or times, invalid amounts, or missing route params.

---

## Visual style

**Style name: “AquaLine Daily Timeline.”** The mood is calm, chronological,
clean, practical, light, and organized — deliberately non-medical and
non-sport. The palette uses a warm-white background, pale-aqua timeline cards,
deep blue-gray text, a muted-teal timeline line, soft-sky-blue water markers,
light-sand note cards, and slate-gray secondary text.

### Daily Water Timeline layout uniqueness

The main screen is intentionally **not** a circular ring, bottle tracker,
drop-grid, glass shelf, spreadsheet logbook, three-card preset layout, or a
mascot-centered dashboard. It is a timeline-first layout: a compact header with
the app title and a settings icon, a date label, a thin goal strip, gentle
reminder notes, Morning / Afternoon / Evening timeline blocks with water
markers, small quick-add amount chips, and small shortcut chips for the weekly
chart and history. There is no large vertical stack of identical buttons.

### App icon concept

A rounded-square pale-aqua icon with a vertical timeline line and three water
dots representing Morning, Afternoon, and Evening. Clean, readable at small
size, with no medical symbols. See `assets/icon.png` and
`assets/adaptive-icon.png`.

### Splash screen concept

A centered vertical water timeline with three dots, the app name “AquaLine
Tracker”, and a pale-aqua background — calm and simple, with no heavy image
assets. See `assets/splash.png`.

---

## Project structure

```
aqualine-tracker/
├── App.js                      # Providers + navigation
├── index.js                    # Entry point
├── app.json                    # Expo config (icon, splash, Android, SDK 35)
├── package.json
├── babel.config.js
├── metro.config.js
├── proguard-rules.pro          # R8 / ProGuard keep rules
├── assets/                     # Custom icon, adaptive icon, splash
├── scripts/
│   └── patch-android-signing.js
├── src/
│   ├── theme.js
│   ├── context/AppDataContext.js
│   ├── storage/storage.js
│   ├── utils/                  # datetime, timeline, reminders, validation, weekly
│   ├── components/             # ProgressStrip, TimelineSection, Chip, Rows, etc.
│   └── screens/                # 9 screens
└── .github/workflows/android-build.yml
```

---

## Getting started

### Prerequisites

- Node.js 20+
- npm
- For native builds: JDK 17 and the Android SDK (Platform 35, Build-Tools 35.0.0)

### Scaffold (reference)

This project follows the standard Expo template. To recreate the base:

```bash
npx create-expo-app aqualine-tracker
```

### Install dependencies through Expo

Always install packages with `npx expo install` so versions match the Expo SDK:

```bash
npx expo install @react-native-async-storage/async-storage
npx expo install @react-navigation/native @react-navigation/native-stack
npx expo install react-native-screens react-native-safe-area-context
npx expo install expo-asset expo-constants expo-font expo-modules-core
npx expo install expo-splash-screen expo-status-bar expo-build-properties
```

Every imported package is listed in `package.json` as a **direct** dependency;
nothing relies on transitive dependencies.

If you cloned this repository, just run:

```bash
npm install
npx expo install --fix
```

### Run locally

```bash
npm run start
# then press "a" to open on an Android device/emulator, or scan the QR in Expo Go
```

### Verify Expo setup

```bash
npx expo-doctor
npx expo install --check
```

---

## Build Android locally

AquaLine Tracker uses the Expo prebuild workflow to generate the native Android
project.

```bash
# 1. Generate the native android/ project
npx expo prebuild --platform android --no-install

# 2. Apply the custom ProGuard rules
cp proguard-rules.pro android/app/proguard-rules.pro

# 3. Build a release APK
cd android
./gradlew assembleRelease

# 4. Build a release AAB
./gradlew bundleRelease
```

Outputs:

- APK: `android/app/build/outputs/apk/release/app-release.apk`
- AAB: `android/app/build/outputs/bundle/release/app-release.aab`

Signing is injected by `scripts/patch-android-signing.js` (see below). For an
unsigned local test build you can skip signing and use a debug build with
`./gradlew assembleDebug`.

---

## Android signing (PKCS12)

**Never commit a keystore or passwords to the repository.** They are provided at
build time via GitHub Secrets.

### Generate a PKCS12 keystore

Use the **same password** for the keystore and the key:

```bash
keytool -genkeypair -v -storetype PKCS12 \
  -keystore aqualine-tracker-release-key.p12 \
  -alias aqualine_tracker_key \
  -keyalg RSA -keysize 2048 -validity 10000
```

### Add GitHub Secrets

Base64-encode the keystore and add these repository secrets:

```bash
base64 -i aqualine-tracker-release-key.p12 | pbcopy   # macOS
# or: base64 -w0 aqualine-tracker-release-key.p12      # Linux
```

| Secret name                 | Value                                   |
|-----------------------------|-----------------------------------------|
| `ANDROID_KEYSTORE_BASE64`   | Base64 of the `.p12` file               |
| `ANDROID_KEYSTORE_PASSWORD` | Keystore password                       |
| `ANDROID_KEY_ALIAS`         | `aqualine_tracker_key`                  |
| `ANDROID_KEY_PASSWORD`      | Key password (same as keystore password)|

The CI writes `android/keystore.properties` and `android/app/release.p12` from
these secrets, runs the signing patch, builds, and then deletes both files.

### How signing is injected

`scripts/patch-android-signing.js` runs **after** `expo prebuild`. It adds a
`release` signing config to `android/app/build.gradle` that reads its values from
`android/keystore.properties`, and points the release build type at it. The
script is idempotent and stores no secrets.

---

## Release optimization (R8 / ProGuard)

The app uses standard Android **R8 / ProGuard** only — no third-party
obfuscation libraries. In `app.json`, `expo-build-properties` enables:

```json
"enableProguardInReleaseBuilds": true,
"enableShrinkResourcesInReleaseBuilds": true
```

**Recommended two-step verification.** First confirm a non-minified release
launches, then enable minify + shrink and re-test:

1. Temporarily set both flags to `false` in `app.json`, prebuild, and build a
   release APK. Confirm it launches cleanly.
2. Set both flags back to `true`, prebuild again, rebuild, and re-test the
   launch. The included `proguard-rules.pro` keeps React Native, Hermes, Expo
   modules, and AsyncStorage classes.

---

## GitHub Actions

The workflow at `.github/workflows/android-build.yml` runs on push to `main`
(and on manual dispatch). It:

1. Checks out the repo and sets up Node.js and JDK 17.
2. Installs the Android SDK, then Platform 35 and Build-Tools 35.0.0 via
   `sdkmanager "platforms;android-35" "build-tools;35.0.0"`.
3. Runs `npm install`, then `npx expo install --fix`.
4. Runs `npx expo-doctor` and `npx expo install --check`.
5. Runs `npx expo prebuild --platform android`.
6. Decodes the keystore and writes `keystore.properties` from GitHub Secrets.
7. Injects the release signing config and builds a **signed release APK** and
   **signed release AAB**.
8. Uploads the APK and AAB as workflow artifacts, then deletes the signing files.

CI is responsible for a fast, stable, signed build only. There is no mandatory
emulator smoke-test on free runners.

---

## Google Play compatibility notes

### Android API 35

The app compiles and targets **Android API level 35** (`compileSdkVersion 35`,
`targetSdkVersion 35`) via `expo-build-properties`. It does **not** target API 34.
`minSdkVersion` is **24**, compatible with React Native 0.79.

### 16 KB page size compatibility

The project uses a current Expo SDK / React Native version whose native
libraries support Android 15+ **16 KB memory page sizes**, so the final AAB is
compatible with devices that use 16 KB pages. No old native libraries are added.

### No forbidden SDKs

There are no Firebase, ads, analytics, payment, Google Fit, Health Connect,
sensor, wearable, notification, or background-task SDKs. No unnecessary native
modules are included.

---

## Local launch verification checklist

A green CI build is **not** proof that the app launches. Before release, install
the release APK on a real device or emulator and verify it:

```bash
adb install app-release.apk
adb logcat
```

Confirm there are **no** errors such as: "Cannot find native module", "Module
has not been registered", "Invariant Violation", "theme.fonts.regular is
undefined", AsyncStorage JSON parse crash, missing route params crash, invalid
date/time/number crash, or undefined timeline-section crash.

Then walk through:

- First launch with empty storage (onboarding shows).
- Add a Morning entry, an Afternoon entry, and an Evening entry.
- Add a custom-time entry.
- Edit an entry's time and confirm the section updates.
- Edit an entry's amount.
- Delete an entry.
- Reset the selected day.
- Change the daily goal.
- Check timeline rendering, history by date, and the weekly chart.
- Check the in-app reminder cards.
- Reset all local data, relaunch the app.
- Launch in airplane mode.
- Confirm no sensor, Google Fit, Health Connect, wearable, notification, or
  internet permission is requested.

---

## Privacy note

AquaLine Tracker stores water entries, goals, timeline history, reminders, and
settings **only on this device**. No account, no ads, no analytics, no internet
connection, no sensors, no Google Fit, no Health Connect, and no notification
permission.

---

## License

This project is provided as-is for personal use. Add a license of your choice.
