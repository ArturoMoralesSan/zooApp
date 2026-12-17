# ZooApp

Visitor app for **Zoológico Sahuatoba** (Durango, Mexico). It helps visitors plan and enjoy their visit, buy tickets, donate, learn about the species, and play **ZooDeck**, a collectible-card game with QR duels and an augmented-reality view of each animal.

ZooApp is an Android app built with Expo development builds. Its interface is in Spanish and English.

## Documentation

| Document                                     | Read it to…                                                                         |
| -------------------------------------------- | ----------------------------------------------------------------------------------- |
| **README.md** (this file)                    | set up the project and run it on a phone                                            |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | understand how the app is organized: routing, data, offline, design system, AR      |
| [CONTRIBUTING.md](CONTRIBUTING.md)           | learn the workflow and code standards, and add screens, data, modules or components |
| [docs/design/](docs/design/)                 | see the UI source of truth (`design-system.pdf`, `mobile-app.pdf`)                  |
| [AGENTS.md](AGENTS.md)                       | (for AI coding agents) the condensed rules they follow in this repo                 |

## Features

- **Explore**: the home tab, with featured events and shortcuts to tickets, the map, species and donations.
- **Map**: an interactive map of the zoo (MapLibre) with zones, points of interest, species and the visitor's location.
- **Species**: a searchable catalog with a detail page for each animal.
- **Tickets**: see entry prices; buy tickets and show them as QR codes, with the points the purchase earned.
- **Donations**: donate to the zoo, see the points earned and the donation history.
- **Payment switch**: buying and donating show only when the server allows them (`GET /payments/status`); otherwise the app lists ticket prices, points visitors to the box office and hides donations (the Explore card and Panel's donation history).
- **ZooDeck**: collect animal cards, see them in 3D, in AR with a live shadow on the real floor (on a surface you tap, or placed automatically on the floor, an experimental option in Configuración) or in a 360° view of a savanna (switch between them in the view, or before a duel's quiz; cards open in AR and duels in 360° by default, each remembers its own last choice and both are set in Configuración), with a graphics quality setting (Automática, Alta, Ahorro or each effect by hand) for slower phones, take photos and selfies with the animal in the zoo's frame to save or share, and download the cards for offline use.
- **Duels**: scan a QR code at an enclosure and answer a quiz to win that animal's card.
- **MiZoo**: the visitor's level and points, ZooDeck progress, the zoo's species, a species of the day and how to earn points.
- **Point seasons**: when the zoo runs a points season, a banner on Explore, MiZoo and ZooDeck announces it, and a screen lists which actions give more or fewer points.
- **Languages**: the app is in Spanish and English. By default it follows the phone (Spanish or English; any other language gets English), and Configuración → Idioma picks one. Content from the zoo's server (species, cards, duel questions, server messages) stays in Spanish.
- **Panel / Profile**: the visitor's account, personal QR code, and ticket and donation history. The personal QR and the tickets open offline once they have been loaded.
- **Session expiry**: when the server no longer accepts the session, the app deletes the account's data on the phone and returns to the login with a notice.
- **Recognition diploma**: once the visitor reaches the level or the donated total the zoo sets (`GET /diploma`), Panel → Mi cuenta offers "Reclamar mi diploma", which downloads the PDF (`GET /diploma/download`) and opens the share sheet to view, save or send it. Below it, "Recibir mi diploma en casa" asks the zoo to mail the printed copy (`POST /diploma/shipping`) to the address and postal code saved in Perfil (both optional, also asked at sign-up), then shows whether it is pending or sent, with the tracking number.
- **Sign in with Google**: login and sign-up show "Continuar con Google" (Google's native account picker, `@react-native-google-signin/google-signin`). The id_token goes to `POST /auth/google`: an existing account (or one with the same email) signs in; a new one first confirms the age and consents on its own screen (`social-sign-up`), with the optional address. Accounts created this way have no password, so Eliminar cuenta asks for a confirmation instead. Hidden when `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` is empty, and on iPhone until the iOS client is set.
- **Legal**: sign-up asks the visitor to declare their age (13 or older, or with a guardian's authorization) and offers the privacy notice's optional uses of their data (promotions, usage statistics), off by default. The privacy notice and the terms, hosted on the landing site, open in an in-app browser from sign-up, Perfil and Acerca de.
- **Privacy in Perfil**: two switches change the optional consents at any time, and **Perfil → Eliminar cuenta** deletes the account for good after the password is confirmed, then clears the session and everything of the account kept on the phone, and login confirms it with a toast. The public page `/eliminar-cuenta` on the backend points to that same label.
- **Password recovery**: "¿Olvidaste tu contraseña?" asks the server to email a 6-digit code (`POST /password/forgot`) and opens the backend's reset page in an in-app browser, where the code and the new password are entered. That page's "Volver a la app" button (`zooapp://login?passwordReset=1`) closes it and login confirms with a toast; the same link opens the app when the page was reached from the email. Resetting closes every session of the account.

## Tech stack

| Area       | Choice                                                             |
| ---------- | ------------------------------------------------------------------ |
| Framework  | Expo SDK 57, React Native 0.86, React 19, TypeScript (strict)      |
| Navigation | expo-router (file-based routes in `src/app/`)                      |
| Styling    | NativeWind v4 (Tailwind CSS 3.4), Barlow + Noto Sans fonts         |
| Data       | `fetch` wrapper + SWR, NetInfo for connectivity                    |
| Maps       | MapLibre React Native                                              |
| AR / 3D    | ViroReact (`@reactvision/react-viro`)                              |
| Photos     | react-native-view-shot, expo-media-library, expo-sharing           |
| Storage    | expo-secure-store (session token), expo-file-system (offline pack) |
| Icons      | Hugeicons                                                          |
| Sign-in    | @react-native-google-signin/google-signin (Sign in with Google)    |
| Languages  | Typed dictionaries in `src/i18n/`, expo-localization               |

## Prerequisites

You need Node.js with npm 11, JDK 17, the Android SDK and an Android phone. The steps differ slightly between operating systems.

### Node.js and npm

The project is pinned to **Node 24.22.3 and npm 11.21.3** (`volta` and `engines` in `package.json`). Use npm 11: the Expo CLI does not work properly with npm 12 yet. We recommend [Volta](https://docs.volta.sh/guide/getting-started), which switches to the pinned versions by itself inside the project.

```bash
# Linux / macOS
curl https://get.volta.sh | bash

# Windows
winget install Volta.Volta

# Then
volta install node@24.22.3 npm@11.21.3
```

### JDK 17

Required to compile development builds.

```bash
# Linux / macOS, with sdkman (https://sdkman.io)
curl -s "https://get.sdkman.io" | bash
sdk install java 17.0.20-tem
```

On Windows, download JDK 17 from [Adoptium Temurin](https://adoptium.net/temurin/releases/?version=17).

### Android SDK and phone

1. Install [Android Studio](https://developer.android.com/studio) and, from its SDK Manager, the Android SDK Platform 36, Build-Tools and Platform-Tools.
2. Set `ANDROID_HOME` to the SDK folder and add `$ANDROID_HOME/platform-tools` to your `PATH`.
3. On the phone, enable **Developer options** and **USB debugging**, connect it, and check that it appears in:

   ```bash
   adb devices
   ```

AR features need a phone that supports ARCore (Google Play Services for AR). The emulator can run most of the app, but not AR.

The full official guide is Expo's [Set up your environment](https://docs.expo.dev/get-started/set-up-your-environment/?mode=development-build&buildEnv=local) (development build, local).

## Getting started

```bash
# 1. Clone and install
git clone https://github.com/ArturoMoralesSan/zooApp.git
cd zooApp
npm install

# 2. Configure the environment
cp .env-example .env
# then edit .env (see below)

# 3. Build and install the development build on the phone
npx expo prebuild --clean
npx expo run:android
```

Step 3 compiles the native app and installs it on the connected phone. You only need to repeat it when native code changes (see [When to rebuild](#when-to-rebuild)). For day-to-day work, start the dev server and open the already-installed app:

```bash
npx expo start
```

### Environment variables

`.env` is ignored by git. Copy `.env-example` and fill in:

| Variable                           | Required | Description                                                                                                                                                  |
| ---------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `EXPO_PUBLIC_API_URL`              | yes      | Backend base URL, e.g. `http://192.168.1.20:8000` (no trailing `/api`). The app won't start without it.                                                      |
| `EXPO_PUBLIC_ZOODECK_QUIZ_DEBUG`   | no       | `1` (dev only) enables a fake duel that needs no QR code or backend quiz.                                                                                    |
| `EXPO_PUBLIC_ZOODECK_FORCE_360`    | no       | `1` (dev only) shows the 360° view instead of AR, to test it on any phone.                                                                                   |
| `EXPO_PUBLIC_ZOODECK_NOAR_SUPPORT` | no       | `1` (dev only) makes any phone behave as one without ARCore (360° view, no AR selfie).                                                                       |
| `EXPO_PUBLIC_ZOODECK_NO_GYRO`      | no       | `1` (dev only) makes the 360° view behave as on a phone without a gyroscope (fixed camera).                                                                  |
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` | no       | Google Cloud "Web application" client ID (the one the server lists in `GOOGLE_APP_CLIENT_IDS`). Empty: no Google button. Set it in the EAS environments too. |
| `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` | no       | Google Cloud iOS client ID. Without it the Google button stays hidden on iPhone.                                                                             |

Restart Metro with `npx expo start -c` after changing `.env`: the values are written into the bundle.

**Local backend.** Keep the production URL in `.env` and put the local one in `.env.local` (also ignored by git), which Expo loads on top of `.env`:

```
EXPO_PUBLIC_API_URL=http://localhost:8000
```

On the phone, `localhost` is the phone itself: with it connected over USB, forward the port with `adb reverse tcp:8000 tcp:8000` (again after each reconnect). Over Wi-Fi, use your computer's LAN IP instead and make the backend listen on `0.0.0.0`. To go back to production, delete or rename `.env.local` and restart Metro with `-c`. Plain `http://` only works in development builds; release builds require HTTPS.

## Scripts and commands

| Command                        | What it does                                                               |
| ------------------------------ | -------------------------------------------------------------------------- |
| `npx expo start`               | Start the Metro dev server (`-c` clears its cache)                         |
| `npm run android`              | Build and install the Android development build (`expo run:android`)       |
| `npm run lint`                 | ESLint (must report 0 problems)                                            |
| `npm run typecheck`            | Type-check, app and tests (must report 0 errors)                           |
| `npm test`                     | Unit and integration tests (Jest); `npm test -- <path>` runs one file      |
| `npm run test:ci`              | Tests with coverage, as CI runs them (report in `coverage/`)               |
| `npx prettier --write <files>` | Format files (tabs, single quotes, no semicolons, sorted Tailwind classes) |
| `npx expo install <package>`   | Add a dependency with the version that matches SDK 57                      |

## Building and releasing

Release builds run on [EAS Build](https://docs.expo.dev/build/introduction/). The project belongs to the `zoologico-sahuatoba` organization on expo.dev; ask to be invited, then install the CLI and log in:

```bash
npm install -g eas-cli
eas login
```

| Profile       | Output | For                                                          |
| ------------- | ------ | ------------------------------------------------------------ |
| `development` | APK    | Development build with the dev client, installed from a link |
| `preview`     | APK    | Release build to share with testers                          |
| `production`  | AAB    | Google Play; EAS raises `versionCode` on every build         |

```bash
eas build -p android --profile production
eas submit -p android --latest
```

- **Environment variables**: EAS never sees `.env`. Each build reads the variables of its environment on expo.dev (`eas env:list --environment production`); all three point `EXPO_PUBLIC_API_URL` at the production backend. The ZooDeck debug flags are never set there.
- **Version**: `version` in `app.json` is the name users see (`1.0.0`); raise it for each release. `versionCode` lives on EAS (`appVersionSource: "remote"`).
- **Open-source licences**: run `npm run licenses` and commit `assets/licenses/software.json` if packages changed since the last release (see [CONTRIBUTING](CONTRIBUTING.md#releases)).
- **Signing**: EAS keeps the upload keystore and Google Play holds the app signing key (Play App Signing). Keep a backup from `eas credentials` somewhere the zoo controls.
- **Google Play**: `eas submit` sends the build to the Internal testing track as a draft, using a Google Cloud service account with release rights in Play Console. Promote it to other tracks from Play Console. The very first AAB has to be uploaded by hand, since the Play API can't create the app.

## Troubleshooting

### When to rebuild

| You changed…                                                           | Do this                            |
| ---------------------------------------------------------------------- | ---------------------------------- |
| JS/TS code, components, screens                                        | Nothing, it hot-reloads            |
| `tailwind.config.js`, `metro.config.js`, `src/theme/colors.js`, `.env` | Restart Metro: `npx expo start -c` |
| Added/upgraded a native package, or changed `app.json` plugins         | Rebuild: `npx expo run:android`    |

### Common problems

- **"EXPO_PUBLIC_API_URL no está definida"**: `.env` is missing or Metro was started before you created it. Create it and run `npx expo start -c`.
- **The app opens in Expo Go and crashes**: this project uses native modules (AR, maps) that Expo Go doesn't include. Use the development build installed by `npx expo run:android`.
- **The phone can't reach the local API**: over USB, run `adb reverse tcp:8000 tcp:8000` again (it's lost on reconnect); over Wi-Fi, check that phone and computer are on the same network, that `EXPO_PUBLIC_API_URL` uses the computer's LAN IP and that the backend listens on `0.0.0.0`.
- **Styles don't update** after editing the Tailwind config or the palette: restart Metro with `-c`.
- **Build fails with a Java error**: check `java -version` reports 17.

## Roadmap

- **Payment provider integration**: connect ticket purchases and donations to a payment gateway.
- **Settings**: on the screen (Panel → Configuración) the language, the animal view (AR or 360°, chosen apart for cards and for duels on its own screen), the AR placement and the graphics quality are saved and used; storage shows what the app keeps on the phone (the ZooDeck pack and the temporary files of 3D models, images and map tiles), frees the temporary files and links to each download; dark mode is still a visual draft.
- **Server content in English**: species, cards, duel questions, credits and API messages come from the server in Spanish. The app already sends `Accept-Language` (`es` or `en`); the backend needs translated fields and a way to enter them in the admin panel, and the app must then refresh its cached data when the language changes. The privacy notice, the terms and the Play Store listing are also Spanish only.
- **AR lighting from the room**: match the animal's light to ARCore's estimate. Viro runs ARCore in HDR mode and doesn't pass the estimate to JS, so it needs a change in Viro's native code.
- **Duel timer**: a time limit per question, starting once the animal is placed in AR (or the 360° view has loaded), so looking for a surface never counts.
- **Help**: complete the Panel's help section.
- **About and credits**: the screens (Panel → Acerca de ZooApp) are a draft. The content credits and licences come from `GET /api/v1/credits`; the screens still need the real team names (the team section stays hidden until `TEAM` in `src/utils/about.ts` has them).
- **Achievements and rewards**: MiZoo sections backed by the API (achievements earned by playing, rewards redeemed with points).
- **iOS release**: configure, test and publish the iOS build. Sign in with Google on iPhone also needs an iOS client in Google Cloud, `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` and the library's config plugin with its `iosUrlScheme` in `app.json`; App Review then also requires Sign in with Apple.

## License

See [LICENSE](LICENSE).
