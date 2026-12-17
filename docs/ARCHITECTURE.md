# Architecture

How ZooApp is put together, and why. For setup see the [README](../README.md); for step-by-step recipes see [CONTRIBUTING](../CONTRIBUTING.md).

## Overview

ZooApp is a client for the zoo's REST API. Screens never call the network directly: they use **domain hooks**, which use **services**, which go through a single `api()` function that adds the session token and turns error responses into typed errors.

```mermaid
flowchart LR
    subgraph UI
        S[Screen<br/>src/app/…] --> C[Components<br/>ui/ and &lt;domain&gt;/]
        S --> QV[QueryView]
    end
    S --> H[Domain hook<br/>useSpecies…]
    H --> Q[useQuery<br/>SWR cache]
    Q --> SV[Service<br/>getSpecies…]
    S -- writes --> SV
    SV --> A["api() / request()"]
    A --> T[(SecureStore<br/>token)]
    A --> B[(Backend API<br/>EXPO_PUBLIC_API_URL/api)]
    P[packSync] --> B
    P --> FS[(Device files<br/>offline pack)]
```

Key ideas:

- **Thin screens.** A route file composes components and holds screen state. Logic lives in hooks, services and `utils/`.
- **One way to read data.** Every read is an SWR query behind a domain hook, rendered through `QueryView`, so loading, error, offline and empty states look and behave the same everywhere.
- **Offline is a normal state.** Cached data stays on screen when the network drops, and ZooDeck cards can be downloaded ahead of the visit.
- **One design system.** A single color palette, type scale and set of `ui/` components, taken from the design PDFs.

## Folder structure

```
src/
  app/          Routes only. Every file becomes a screen (expo-router).
  components/
    ui/         Design-system components shared by every module
    <domain>/   Components used by one module: map/, tickets/, species/, deck/, duel/, ar/…
  hooks/        Domain data hooks (useSpecies, useTickets…) and UI hooks (useScrolled…)
  services/     api(), token, one module per API domain, swr-config, offline pack
  types/        API types, one file per domain
  utils/        Pure helpers without JSX (format, date, map…)
  theme/        colors.js (the palette) and layout.ts (safe-area/footer spacing)
  contexts/     AuthContext, DuelContext
  i18n/         The app's texts: es/ (the reference) and en/, one file per area
  global.css    Tailwind layers + typography role classes
assets/
  images/       App images and icons
  models/       3D models (.glb) for AR and the 3D viewer
docs/design/    Design PDFs: design-system.pdf, mobile-app.pdf
docs/store/     Play Store listing assets (512×512 icon)
```

Never put a non-route file under `src/app/`: expo-router would turn it into a screen.

## Routing and navigation

Routes are files in `src/app/` ([expo-router](https://docs.expo.dev/router/introduction/)). Typed routes are enabled (`experiments.typedRoutes` in `app.json`), so `router.push('/species/12')` is type-checked.

```
src/app/
  _layout.tsx          Root: providers + Stack (no headers, portrait)
  index.tsx            Redirects to /splash
  splash.tsx           Waits for the session check, then /(tabs) or /login
  login.tsx register.tsx forgot-password.tsx
  (tabs)/              Bottom tab bar (custom TabBar)
    index.tsx          Explore
    mizoo.tsx          MiZoo
    zoodeek.tsx        ZooDeck
    panel.tsx          Panel
  species/             index, [id]
  tickets/             index → summary → success, my-tickets
  donations/           index → summary → success, history
  deck/                index, [id], map, offline, ar/[id]
  duel/                _layout (DuelProvider), scan → play → review, debug
  points/              season (what the active points season changes)
  settings/            index (preferences: AR placement and graphics are saved, the rest a draft), view (Vista de los animales: AR or 360° for cards and duels), graphics (Calidad gráfica), storage (measures what the app keeps on the phone and frees the temporary files, `services/storage.ts`)
  about/               index (team, legal texts), credits (content credits per card and species photo, `GET /v1/credits`), licenses (by licence: content and software), software (the libraries under one licence), library (its licence text)
  profile/             index (profile, consents), delete-account (Perfil → Eliminar cuenta)
  map.tsx +not-found.tsx
```

The root layout ([src/app/_layout.tsx](../src/app/_layout.tsx)) keeps the native splash up until the fonts load, then mounts the providers in this order:

```
SafeAreaProvider → KeyboardProvider → DataProvider (SWR) → AuthProvider
   ├─ OfflinePackSync   (background download of the offline card pack)
   ├─ Stack             (all screens)
   └─ OfflineBanner     (shown on top of every screen when offline)
```

**Google sign-in.** `useGoogleSignIn` ([src/hooks/useGoogleSignIn.ts](../src/hooks/useGoogleSignIn.ts)) gets the id_token from Google's picker and calls `socialLogin('google', …)`. When the server answers 422 with `data.reason = 'age_confirmation_required'` (`isSignUpRequired`), the token is kept in memory only ([src/services/socialSignUp.ts](../src/services/socialSignUp.ts)) and `/social-sign-up` sends it again with the age, consents and optional address. The token lasts an hour; after a restart that screen asks to start over.

**Sessions.** `splash.tsx` uses `useAuth()` to decide between the tabs and `/login`. Screens that need a logged-in user call `useSessionRedirect()`, and write handlers can call `redirectIfSignedOut()` before sending a request (both in [src/hooks/useSessionRedirect.ts](../src/hooks/useSessionRedirect.ts)).

## Data layer

### `api()` and errors

[src/services/api.ts](../src/services/api.ts) is the only place that calls `fetch`, except the avatar upload in `services/profile.ts` (multipart), which throws the same `NetworkError`.

- `request(endpoint, options)` prefixes `EXPO_PUBLIC_API_URL + '/api'`, sets the JSON headers and adds `Authorization: Bearer <token>` from SecureStore. A 401 to a request that sent the stored token means the session expired or was revoked: `expireSession` ([src/services/session-expiry.ts](../src/services/session-expiry.ts)) removes the token once, however many requests fail together, and tells `AuthContext` (see below). `/logout` and requests without a stored token (a wrong password at login) don't count.
- `api<T>(endpoint, options)` calls `request` and parses the JSON body. A success with no body (204) resolves to `undefined`.
- Errors are typed:
  - `NetworkError`: the request never reached the server (`isNetworkError(e)` tells them apart). Nothing else counts as offline: a `TypeError` from the app's own code is a bug, not a lost connection.
  - `ApiValidationError` (422): `errors` holds per-field messages, ready for `TextField`'s `error` prop.
  - `ApiError`: any other failed response, with `status` and optional `data`. A body that isn't JSON (an HTML error page, a truncated response) is an `ApiError` with the response's status.

The token lives in [src/services/token.ts](../src/services/token.ts), separate from `auth.ts` to avoid a circular import.

### Services

One file per API domain in `src/services/` (`species.ts`, `tickets.ts`, `donations.ts`, `cards.ts`, `duels.ts`…). Each exports:

- a `<domain>Keys` object: the endpoint paths, which double as SWR cache keys;
- plain async functions that call `api()` and unwrap the response envelope into the types from `src/types/<domain>.ts`.

```ts
export const speciesKeys = {
	list: '/species',
	detail: (id: string | number) => `/species/${id}`,
}

export async function getSpecies(): Promise<Species[]> {
	const response = await api<SpeciesListResponse>(speciesKeys.list)
	return response.data.species || []
}
```

The open-source software licences aren't an API domain either: `scripts/licenses.js` (`npm run licenses`) writes them to `assets/licenses/software.json` from what the release app contains (the JS bundle's packages, the autolinked native modules, the Android libraries and those inside ViroReact), so they work offline. `utils/softwareLicenses.ts` loads the file only when its screens open.

`legal.ts` is not an API domain: the privacy notice and the terms live on the landing site, so the Instituto can change them without an app release. `openLegalPage('privacy' | 'terms')` opens them in a Custom Tab (`expo-web-browser`, in the app's task so Back returns to the screen) and shows the offline notice instead when there's no connection.

The optional consents (`marketing_consent`, `statistics_consent`) come in `user.consents` from `GET /profile` and change from the Privacidad switches in Perfil, each saved on its own. `PUT /profile` needs `name` and `email` and clears the personal fields it doesn't get, so a switch sends the profile as the server last returned it plus the consent: unsaved edits in the form stay unsaved.

### Reads: hooks + SWR

[src/hooks/useQuery.ts](../src/hooks/useQuery.ts) wraps SWR and returns a small `QueryResult<T>` (`data`, `error`, `isLoading`, `refresh`). Domain hooks are one-liners on top of it:

```ts
export function useSpecies() {
	return useQuery(speciesKeys.list, getSpecies)
}
```

Only `src/hooks/**` and `src/services/swr-config.tsx` may import `swr` (enforced by ESLint), so swapping or tuning the cache library touches a handful of files.

[src/services/swr-config.tsx](../src/services/swr-config.tsx) adapts SWR to React Native:

- focus revalidation comes from `AppState` (returning to the app), not browser focus;
- reconnect revalidation comes from NetInfo;
- requests aren't retried while offline; a failed revalidation keeps the cached data on screen;
- it uses its own cache provider, so the global `mutate` from `swr` does **not** reach it. Use `useDataRefresh()` instead.

### Rendering a query: `QueryView`

[src/components/ui/QueryView.tsx](../src/components/ui/QueryView.tsx) takes a `QueryResult` and renders `LoadingState`, `ErrorState` (with retry, or an offline message) or `EmptyState`, and only calls its `children(data)` when there is data. Loading and error are shown only when there is no cached data, so a failed refresh doesn't blank the screen.

### Writes

Writes are plain async service functions (e.g. `createDonation` in `services/donations.ts`) called from a screen handler. The pattern, as in `src/app/donations/summary.tsx`:

1. `if (await checkOffline())` → `notifyOffline(message)` and stop. If the write needs a session, `if (await redirectIfSignedOut()) return`.
2. Call the service function.
3. On success, refresh affected reads with [`useDataRefresh()`](../src/hooks/useDataRefresh.ts) (`refreshMyTickets`, `refreshDonations`, `refreshCards`, `refreshProfile`…).
4. On error: `isNetworkError` → `notifyOffline`; `ApiValidationError` → field errors; anything else → `Toast` with a title and message.

## State

There is no global store. State lives in three places:

| Kind                | Where                                                                                                                                                                                                                                         |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Server data         | SWR cache, through domain hooks                                                                                                                                                                                                               |
| Session             | `AuthContext` ([src/contexts/AuthContext.tsx](../src/contexts/AuthContext.tsx)): `user`, `isAuthenticated`, `login`, `register`, `socialLogin`, `logout`, `deleteAccount`, `refreshUser`. The user itself is an SWR query (`useCurrentUser`). |
| A multi-screen flow | A context scoped to that flow's layout, e.g. `DuelContext`, provided by `src/app/duel/_layout.tsx` for scan → play → review                                                                                                                   |
| Device preferences  | SecureStore, through [`services/preferences.ts`](../src/services/preferences.ts) (language, read with `useLanguage`; AR placement, read with `useArPlacement`) and [`services/hints.ts`](../src/services/hints.ts) (one-time hints)           |
| Screen UI           | `useState` in the screen                                                                                                                                                                                                                      |

On logout, and after the server deletes the account (`DELETE /account`, which also revokes the token), `useDataRefresh().clearCache()` drops every cached response so nothing leaks into the next account, even if deleting the cards fails, and the user's decrypted cards are deleted. When an account signs in, any other account's decrypted cards still on the phone (a delete that failed at logout) are deleted too.

An expired session (a 401, see the API client) is handled the same way: `AuthContext` deletes the user's data on the phone and the cache, closes every screen and opens `/login?sessionExpired=1`, which shows "Tu sesión expiró". SWR doesn't retry 401s.

## Offline support

- **Detection**: [src/hooks/useNetworkStatus.ts](../src/hooks/useNetworkStatus.ts) (`useNetworkStatus`, `checkOffline`, `isOfflineState`, `isCellularState`) on top of NetInfo.
- **Feedback**: `OfflineBanner` is mounted once in the root layout. Any code can call `notifyOffline(message?)` ([src/services/offline-notice.ts](../src/services/offline-notice.ts)) to explain why an action didn't happen.
- **Cached reads**: SWR keeps the last data in memory and revalidates on reconnect.
- **Saved reads**: the profile (with the personal QR's `qr_token`) and the user's tickets are also saved in `cards/{userId}/` (`profile.json`, `tickets.json`, through `packStore`'s `readUserData`/`writeUserData`), and `getProfile`/`getMyTickets` return them when the request never reaches the server, so both QR codes open at the gate without signal, even after a restart. Logout and an expired session delete them with the rest of the folder. Panel keeps the last profile when a refresh fails.
- **Offline card pack** (ZooDeck): the zoo may have poor coverage, so the cards' 3D models and images can be downloaded ahead of the visit.
  - [`packSync.ts`](../src/services/packSync.ts) downloads the encrypted catalog file by file (resumable, respecting cellular settings), then decrypts the files of the cards the user owns.
  - [`packStore.ts`](../src/services/packStore.ts) defines the on-device layout in the documents directory: shared encrypted `packs/{id}.bin` files and per-user decrypted copies in `cards/{userId}/` (with the saved card list, profile and tickets).
  - [`packCrypto.ts`](../src/services/packCrypto.ts) verifies and decrypts AES-GCM `.bin` files.
  - Screens read progress through `usePackStatus()`; `OfflinePackSync` in the root layout runs the sync, and `deck/offline.tsx` shows its state. Progress is emitted at most every 500 ms, and an unchanged file keeps its status object, so the detail screen's memoized card rows redraw only when their files move. Components that need one value (a size, a flag) use `usePackValue(select)` instead, which re-renders only when that value changes.
  - ZooDeck's pack card turns Aviso (the warning colors) while the pack needs the user: nothing downloaded, missing files, updates or no space.

## Points

Points are authoritative on the server. Each action that gives points (a duel win, a ticket order, a donation) awards them in its own request and returns the same `data.points` block (`PointsAward` in [`types/points.ts`](../src/types/points.ts)): `awarded`, `total`, `level`, `level_up` and the visible `season`. The app never adds points itself; after the action it revalidates the profile (`refreshProfile()`), so the header and MiZoo show the new total.

- **Duel win**: `DuelPoints` in the victory dialog.
- **Ticket order and donation**: [`PointsEarnedCard`](../src/components/points/PointsEarnedCard.tsx) under the success banner: the points counted up (`usePointsReveal`, shared with the duel), the total, the progress to the next level once the refreshed profile reports the new total, and a level-up badge. At 0 points there's no card, never "+0".
- **Season notice**: `SeasonPointsNotice` explains what the season changed for that action ("Esta compra da 20 puntos en lugar de 10"). When `base_points` is `null` (rule off, donation under the server's minimum) it doesn't compare, so the season isn't blamed.

### Points seasons

The server can run one **points mode** at a time (a season or event) that changes what each point rule gives. When the zoo makes it visible, `GET /api/points/season` returns its notice; otherwise `null`. The app only explains it: points are always the ones the server returns with each action.

- **Data**: [`services/points.ts`](../src/services/points.ts) + `usePointSeason()`; revalidated when the app returns to the foreground and on pull-to-refresh, never polled.
- **Banner**: [`SeasonBanner`](../src/components/points/SeasonBanner.tsx) on Explore, MiZoo and ZooDeck, opening `points/season`. Closing it hides it on all three (`useSeasonDismissal`, stored with the hints in SecureStore) until a season with another title arrives. MiZoo's `LevelCard` keeps a `SeasonChip` and its "Cómo ganar puntos" card (`EarnPointsCard`, which lists the steps without point values) a link, so the details stay reachable, and closing it on Explore or ZooDeck shows `SeasonDismissedToast` to point there.
- **Actions**: with `data.points.season`, the duel win and the ticket and donation success screens show `SeasonPointsNotice` (see above).
- **Icon and color**: the server sends a catalog key and four hex tones. [`utils/pointSeason.ts`](../src/utils/pointSeason.ts) maps the key to a Hugeicons icon (unknown keys → `SparklesIcon`) and falls back to the brand tones when `color` is `null`. The tones are runtime values, so they go in `style`: `text` on `soft`, `on_accent` on `accent`.

## Styling and design system

- **Source of truth**: the PDFs in [docs/design/](design/). `design-system.pdf` defines tokens and components; `mobile-app.pdf` has every screen (codes A-01…A-44, designed at 390×844).
- **NativeWind**: styling is Tailwind classes in `className`. `StyleSheet.create` is banned by lint; inline `style` is only for animated or runtime-computed values.
- **Palette**: [src/theme/colors.js](../src/theme/colors.js) is the single source of colors. Tailwind reads it (`bg-esmeralda`, `text-tinta-2`…) and TS imports it (`colors.lima`). Hex literals elsewhere are lint errors.
- **Typography**: role classes in [src/global.css](../src/global.css) (`text-h1`, `text-body`, `text-meta`…) and family classes (`font-display`, `font-sans-bold`…). Fonts: Barlow (display) and Noto Sans (text). Weight utilities like `font-bold` are not used, because on Android a custom font's weight comes from its family name.
- **Cropped images and focal points**: species photos and card thumbnails shown with "cover" use expo-image, so the server's focal point stays in frame (`image_focal` on the species list, `focal_x`/`focal_y` on the detail's `main` and `gallery` images, `thumbnail_focal` on cards). [`utils/focalPosition.ts`](../src/utils/focalPosition.ts) turns a 0–1 point into `contentPosition` with the same rule as CSS `object-position` in the admin panel (left = x·100%, top = y·100%); no point keeps the image centred. expo-image takes no `className`, so it's sized with `style` and a wrapping `View` carries the classes. `useCardFace` returns a `position` only when it falls back to the thumbnail: real card images already have the card's ratio and are never cropped. Images shown whole (`SpeciesImageViewer`, the duel's card image) and the map markers don't use it.
- **Layout helpers**: [src/theme/layout.ts](../src/theme/layout.ts) computes bottom spacing from the safe-area insets (`useFixedFooterSpace`, `useScrollBottomSpace`, tab bar padding), since the Android navigation bar height varies.
- **Components**: `src/components/ui/` holds the design-system components (Button, Card, ListCard, TextField, Checkbox, Chip, Badge, Modal, BottomSheet, Toast, QueryView, ScreenBackground, TopBar…). Module-specific pieces go in `src/components/<domain>/`.

## Languages

Every text the user sees comes from [`src/i18n/`](../src/i18n/): `es/` holds the Spanish texts, one file per area (`auth`, `tickets`, `duel`, `pack`…), and `en/` the English ones. `Strings` is the type of the Spanish dictionary, so a key missing in English, or a function whose parameters differ, fails the typecheck. A text that takes values is a function (`s.tickets.selectedCount(3)`), so each language builds its own sentence: plurals, word order and gender (Spanish "esta compra" against English "this purchase") never get glued together from pieces.

- **Reading the texts.** Components call `useStrings()` and use the object it returns (`s.settings.title`). Utils that build text take it as their first argument (`formatDate(s, date)`, `getPackSummary(s, status)`). Code outside components (services, contexts) calls `getStrings()` when it runs. A component never calls `getStrings()` while rendering: the React Compiler memoizes what a component computes from its inputs, so only a value from a hook re-renders when the language changes.
- **Formats.** Each dictionary has a `locale` (`es-MX`, `en-US`) that `formatCurrency`, `formatNumber`, `formatDate` and `formatTime` use. Prices stay in MXN.
- **Choosing the language.** The preference (`'system'`, `'es'` or `'en'`, key `zooapp_pref_language`, default `'system'`) is read once by the root layout (`useLanguageSetup`), which keeps the splash up until it's applied, so the first screen is already in the right language. `'system'` takes the first Spanish or English language in the phone's list (expo-localization) and falls back to English; the root layout re-applies it when the phone's languages change. Configuración → Idioma (`useLanguage`) switches the whole app at once and saves the choice.
- **Server content.** Species, cards, duel questions, credits and the API's messages arrive in Spanish. Every request sends `Accept-Language` with the app's language, so the server can answer in English once it supports it.
- **Lint.** `i18next/no-literal-string` (eslint-plugin-i18next) rejects literal text in JSX and in the props that show text (`title`, `label`, `message`, `accessibilityLabel`…) under `src/app` and `src/components`. Brand names (ZooApp, ZooDeck, Sahuatoba), numbers and punctuation are allowed.

## Maps

The zoo map uses MapLibre (`@maplibre/maplibre-react-native`). Screens: `src/app/map.tsx` (visitor map) and `src/app/deck/map.tsx` (ZooDeck map with duel locations). Layers and markers are in `src/components/map/`, camera logic in `useMapCamera`, data in `services/map.ts` + `useMapData` / `useZooDeckMap`, location in `useUserLocation`.

**Visit checks.** The server decides whether a duel needs the visitor to be inside the zoo (and to have a ticket), and `GET /map/species` says so in `visit.enforced`. While it's off, the scanner never asks for location and nothing is blocked. While it's on, the scanner asks on arrival and checks the visit before scanning. Starting and submitting a duel ([`startDuelHere`, `submitDuelHere`](../src/services/duels.ts)) ask for location only if the server answers `location_required`, so a setting changed mid-visit still works.

## AR and 3D

- **Library**: ViroReact (`@reactvision/react-viro`), configured through its config plugin in `app.json` (`xRMode: ["AR"]`). It needs a development build and a phone with ARCore.
- **Where**: the card AR screen is `src/app/deck/ar/[id].tsx`; scenes and camera UI live in `src/components/ar/` (`ModelPlacementScene`, `Viewer360Scene`, `ArCameraControls`…). The card 3D viewer is in `src/components/deck/CardViewerScene.tsx`.
- **Fallback**: [`useArAvailability`](../src/hooks/useArAvailability.ts) returns `'ar'`, `'unsupported'`, `'no-camera'` or `'forced'`; anything but `'ar'` shows the 360° view instead. Its `camera` option asks for the camera only while AR is wanted, and asks again each time it turns back on.
- **AR or 360° view** ("Vista de los animales"): on a phone with ARCore, the card AR screen and the duel each open in their own view saved per device ([`useAnimalView`](../src/hooks/useAnimalView.ts) with scope `'cards'` or `'duel'`, `'ar'` or `'360'`), read once when the screen opens. Cards use SecureStore key `zooapp_pref_animal_view` and default to `'ar'`, the showcase; duels use `zooapp_pref_duel_view` and default to `'360'`, since a duel is a quiz answered on foot and the 360° view needs no surface or camera. Choosing one never changes the other. [`AnimalViewSwitch`](../src/components/ar/AnimalViewSwitch.tsx) sits on the bottom edge, under the controls (the camera controls in a slot of fixed height, or the duel's start button and answers), so it stays in the same spot in both views, and switches both ways, saving the choice. In a duel it's there only before the quiz (placing and A-20): once "Empezar duelo" is tapped the duel keeps its view, since a switch would blank the screen and ask for the animal's place mid-question; Configuración has one row that sums up both ("Tarjetas: AR · Duelos: 360°") and opens [`settings/view`](../src/app/settings/view.tsx), where each has its own section with the recommended view marked, and the card's button names the view it opens ("Ver en AR" or "Ver en 360°"). A switch closes the open view through its `useViroExit`, then calls its `reset()` so it can mount again later, and only then mounts the other one; the switch is disabled until that ends, and back pressed meanwhile leaves instead. Each view starts over: AR places the animal again (in a duel, A-20 goes back to placing). The camera is asked for only when AR is chosen: if it's denied, the screen stays in the 360° view with a toast, and the saved choice doesn't change. "¿No encuentras una superficie?" (after 10 s of AR without a surface, [`useSurfaceOffer`](../src/hooks/useSurfaceOffer.ts)) switches to the 360° view for that visit only. Without ARCore there's no switch: the 360° view is the only one.
- **Placement** (A-28/A-29, and the duel's A-20): `ModelPlacementScene` has two modes, chosen in Configuración → "Colocación del animal" and saved per device ([`services/preferences.ts`](../src/services/preferences.ts), SecureStore key `zooapp_pref_ar_placement`, default `'plane'`). The card AR screen and the duel read it with [`useArPlacement`](../src/hooks/useArPlacement.ts) once per AR session, and don't mount the navigator until it's known, so the mode never changes mid-session. The selfie and the 360° view don't use it.
  - `'plane'` ("En una superficie", the default): `ViroARPlaneSelector` shows the detected planes and the user taps one. The model is pinned to the tapped world point (not to the plane, whose centre ARCore keeps moving), turned to face the camera, and the GLB starts loading then.
  - `'auto'` ("Automática", Model Viewer style, marked Experimental in the settings sheet and row): the GLB loads as AR opens. The animal floats ahead at life size, its centre 10° below the screen centre, at the distance where its bounding box fits on screen (`getBoundingBoxAsync`, read before the model turns, since Viro's box is world-aligned). `onCameraARHitTest` reports the hit test at the screen centre: up to 30 times a second while the phone moves, none while it holds still. Only upward planes count (never feature points), and the lowest is the floor. A lime ring marks the floor hit; between hits, which blink at the edge of the mapped plane, it marks where the view's centre meets the floor, but only within 0.6 m of the last real hit (farther, that ray can pass under a wall). Once the point holds still for 0.5 s (a timer, since events stop when the phone does; the tolerance grows with the distance), the animal lands, faces the camera, stays pinned to that world point and starts its idle animation. "Colocar de nuevo" floats it again. The pure logic is in [`utils/arPlacement.ts`](../src/utils/arPlacement.ts).
- **Altitude** (birds): a card's `model_altitude` is the distance in metres (0 to 5) from the ground to the model's base; missing counts as 0. The card AR screen and the duel fix it with the model's URL and pass it to AR and to the 360° view. Only the animal rises: the placed point, the ring, the blob, the receiver and the savanna stay on the ground. Plane mode raises the model inside its node. Auto mode raises the point the animal glides to (`raised` in `utils/arPlacement.ts`), so it still floats ahead at the usual height until there's a floor. In both, and in the 360° view, the shadow camera targets the raised animal (its box only fits the animal), and the AR receiver counts the altitude as extra height, since the tilted light throws the shadow further. The 360° view also moves a flying animal back so it's seen without looking straight up, 6 m at most; the fixed camera can't look up, so it moves the animal back faster and shows it lower when its height plus the altitude passes about 3.3 m, which keeps its top below a three-line duel question (`animalDistance` and `shownAltitude` in `utils/view360.ts`). The 3D card view and the selfie have no floor and ignore it.
- **Per-frame updates**: the auto hit-test handler keeps its state in a ref and moves the model and ring nodes with `setNativeProps` (it works on `ViroNode` under Fabric), only after they move more than 1 cm: no React render per frame, and the AR view keeps ARCore's 30 fps. Hit tests are switched off (`onCameraARHitTest` undefined) once the animal is placed and while the view closes: Viro's GL thread emitting an event while Fabric removes the view deadlocks the app (an ANR). `useViroExit` exposes `closing` from the moment an exit is asked; a view with per-frame events (`perFrameEvents`, AR in auto mode) is unmounted 200 ms later, about six frames of margin since Viro gives no signal that the events have stopped. Plane mode, the selfie and the 3D views close as before.
- **Shadows and light in AR** (`ArLights`, `ArShadow`): both placement modes light the animal with fixed daylight (the 360° view's sky and sun colours, made for duels outdoors). The sun comes from above, tilted 30° from the camera's side and turned 30° to one side, fixed when the animal is placed, so its shadow falls behind it and doesn't swing as the user walks around (`lightFromCamera`). Only the animal casts. An invisible `ViroQuad` with `arShadowReceiver`, sized to the animal's turned footprint plus the shadow it throws, shows the live shadow on the real floor, and the contact-shadow blob (`assets/images/ar/contact-shadow.png`, the 360° one at 1.8× opacity) grounds the feet. Viro draws no shadow unless the navigator has `shadowsEnabled`: the card AR screen and the duel set it when the graphics level allows the live shadow, the selfie never does. Bitmasks stay at their default of 1 on the light (`influenceBitMask`), the model and the receiver (`lightReceivingBitMask`); everything that must not cast (blob, receiver, ring) sets `shadowCastingBitMask={0}`. The shadow camera is placed in world space and grows with the animal, with the same math as the 360° view ([`utils/shadow.ts`](../src/utils/shadow.ts)). In plane mode the blob and shadow appear with the model at the tapped point. In auto mode nothing shows while the animal floats, the blob follows the ring through the same `setNativeProps` path, and the receiver and the shadow show at landing. The light casts from the moment the scene mounts, with its shadow camera parked far below the floor until the animal is placed: the shadow map and shaders are then set up while the camera opens, not in a frozen frame as the animal appears. Viro allocates the shadow map as 32 layers however many lights cast, so its memory is 32 × 4 bytes × size²: 128 MB at `SHADOW_MAP_SIZE` 1024 (2048 takes 512 MB, which froze a 4 GB phone for about two seconds and made Android kill other apps). The shadow camera's box is only 3× the animal's size, which keeps the edges sharp at 1024: along the light a shadow lines up with its animal, so the box needs to fit the animal, not the length of its shadow. The live shadow costs no measurable fps: the view stays at ARCore's 30. ARCore's room light estimate isn't used: Viro runs ARCore in `ENVIRONMENTAL_HDR` mode, and `onAmbientLightUpdate` only reports the ambient-intensity mode's values, so it always sends 0 and `#000000`.
- **Graphics quality** (Configuración → "Calidad gráfica", its own screen [`settings/graphics.tsx`](../src/app/settings/graphics.tsx)): a level (`'auto'`, `'high'`, `'medium'`, `'saver'` or `'custom'`, SecureStore key `zooapp_pref_graphics`, default `'auto'`) turns five effects on or off (`GraphicsEffects`, presets in [`utils/settings.ts`](../src/utils/settings.ts)): in AR the daylight, the live shadow and the blob; in the 360° view the savanna scenario and its live shadow. Alta turns everything on. Media drops only the AR live shadow, whose map takes memory next to the camera and ARCore; it's there to choose by hand. Ahorro keeps the daylight and the blob, drops both live shadows, and replaces the savanna (about 80 MB of graphics memory once decoded, the app's heaviest cost) with the plain ground disc under a plain sky, without loading `savanna.glb` or its sky image. Automática goes by the memory the phone reports, which is less than the box says (a 4 GB phone reports about 3.4): Ahorro under 3 GB or when the phone doesn't report it, Alta from 3 GB; the option says which level this phone gets; expo-device's year class isn't used, because on Android it's guessed from an old table (a 2024 moto g reads as 2015). Touching a switch makes the level Personalizada, whose mix is saved apart (`zooapp_pref_graphics_custom`). The 360° live shadow needs the savanna: the plain ground is unlit, and an `arShadowReceiver` quad doesn't work outside AR. The screen pins an estimated battery use at the bottom, weighted from the measurements below: the savanna 5, the AR live shadow 4 (its map's memory, next to the camera and ARCore), the 360° one 1, the daylight and the blob 0.5, so Alta reads high, Media medium and Ahorro low. The card AR screen and the duel read the level with [`useSessionGraphics`](../src/hooks/useSessionGraphics.ts), once per session, and wait for it before mounting a view; the scene gets the effects through `viroAppProps`, the navigators set `shadowsEnabled` from them, and without the 360° shadow the GVR view also skips its second of ground at start. Measured on a moto g 5G (2024): AR holds 30 fps at both levels; the 360° view holds 60 fps at both. At Alta the app peaks at about 290 MB of graphics memory in AR (160 MB without the live shadow) and 320 MB in the 360° view. Measure it with `adb shell dumpsys gpu --gpumem`: `dumpsys meminfo` misses the shadow map. The selfie ignores the setting.
- **360° view** (`Viewer360` + `Viewer360Scene`, used by the card AR screen and the duel): the animal stands in a savanna scenario (`assets/models/scenario/savanna.glb`, with `assets/images/view360/savanna-sky.jpg` as the sky). The scenario is laid out around −Z, where the animal stands: a clear area 6 m wide from 1.5 to 8.5 m, framed by plants and rocks. Its ground has the sun's shadows baked into its texture, so only the animal casts a live shadow: the scenario and helper quads set `shadowCastingBitMask` to 0, and the sun's shadow box follows the animal. With `shadowsEnabled`, every start of the GVR view shows only the ground for about a second before head tracking begins. GVR's head tracking sometimes starts very late or never; until it does, the camera sits at a fixed default pose looking straight down, so the screen shows one solid colour. The scene spots that exact pose (`isUntrackedPose`), and if it lasts 3 seconds after the models load, `Viewer360` creates the view again (unmount, release, remount, at most twice). If that doesn't help either, the view comes back with a fixed camera, the one phones without a gyroscope get from the start ([`useHasGyroscope`](../src/hooks/useHasGyroscope.ts) asks Android through expo-device): the same scene in `Viro3DSceneNavigator`, where only the drag moves anything. Since that camera can't be tilted, it sits lower (0.7 m) and tall animals stand further back, so the animal fits between the duel's question and answers. `onFixedCameraChange` tells the card AR screen, which then hides the recenter button and explains only the drag. The scenario, the sky (`Viro360Image` rotation) and the directional light all turn with the animal's heading: when it's first placed and on every recenter. The sun's direction is turned in code (`rotateAroundY` in [`utils/view360.ts`](../src/utils/view360.ts)). A plain ground disc stands in while the scenario loads or if it fails. Until the animal is placed and the scenario has loaded (or failed), `Viewer360` covers the view with a Niebla panel and a spinner, under the screen's controls and the drag layer; it then waits 300 ms (Viro reports a model loaded a moment before drawing it) and fades out over 450 ms. It reports the cover through `onCoverChange`: the card AR screen shows no loading notice of its own over it, and shows the recenter button only once it's gone. The cover comes back for each tracking restart and lifts 20 s after the last start at most, since a phone kept lying flat never places the animal. The scenario is built and baked in Blender outside the repo; changing it means re-exporting it from there. Its cost is graphics memory, not frame rate, and it comes from textures, since each one is decoded to full size with mipmaps (a 1024² image takes about 5.6 MB, a 512² one 1.4 MB). So the export keeps 1024² only for the trees, the props big enough on screen to need it, and exports every other prop's colour at 512². Closed meshes (rocks, logs, trees) are one-sided.
- **Selfie** (A-30): [`src/app/deck/selfie/[id].tsx`](../src/app/deck/selfie/[id].tsx) runs ARCore on the front camera (`frontCameraEnabled` on `ViroARSceneNavigator`) with `SelfieScene`. The front camera has no plane tracking, so the animal stands at a fixed spot in front of where the session started, and [`useModelGestures`](../src/hooks/useModelGestures.ts) moves, resizes and turns it from a touch layer above the view. It needs ARCore like the AR view: on a phone without it the card's Selfie button looks disabled and a tap shows a toast explaining why (the selfie screen itself shows a notice instead of a 360° view). The front-camera session runs at about 20 fps, so the animal starts still and a tap animates it. `ViroCameraTexture` (a camera feed inside a 3D scene) isn't used: no ViroReact release ships its Android native code, and it crashes.
- **Photos** (A-29 → A-32): both shutters call the AR navigator's `_takeScreenshot`, which captures the camera and the animal without the controls. `PhotoReview` shows the shot in `PhotoFrame` (the animal's name, the zoo and its logo); keeping it captures the frame with `react-native-view-shot` as the final JPEG. [`src/app/deck/photo.tsx`](../src/app/deck/photo.tsx) saves it to the gallery (`expo-media-library`, write-only access) or opens the share menu (`expo-sharing`). [`services/photo.ts`](../src/services/photo.ts) keeps every shot in `cache/photos/` and clears it when the flow ends; nothing is uploaded.
- **Pauses**: anything that starts another activity pauses the app, and ARCore with it: the camera goes black and, on resume, ARCore re-creates its anchors, so a placed animal jumps. Android's permission request is one even when the permission is already granted (it closes without showing anything), so code that can run with an AR view open reads a permission before requesting it; [`getDuelCoordinates`](../src/services/location.ts) only requests location when it isn't allowed yet.
- **Scene rules**: Viro components are not React Native views (no `className`, no layout props). Scene components are defined at module level and receive data through `viroAppProps`. UI over the camera is a normal React Native layer positioned above the navigator.
- **Gestures**: outside rear-camera plane AR, Viro's views don't handle touches, so drags go through a `PanResponder` layer above them (`CardViewerFrame`, `Viewer360`, `useModelGestures`). PanResponder reuses its `gestureState` object: copy `dx`/`dy` and the touches when the event arrives, before using them in a state updater.
- **Models**: `.glb` files in `assets/models/` (bundled) or from the offline pack (downloaded). `metro.config.js` registers the 3D extensions as assets and `src/assets.d.ts` types the imports.

## Native configuration and builds

Native code is generated by `npx expo prebuild` from `app.json` and its config plugins (expo-router, splash screen, ViroReact, camera, secure store, date picker, MapLibre, image, web browser, sharing, localization). Treat `android/` and `ios/` as generated output.

**Sign in with Google.** `@react-native-google-signin/google-signin` links itself on Android and has no entry in `plugins`: with no options its plugin expects Firebase's `google-services.json`, which the app doesn't use. The Android side needs no file, only an Android OAuth client in the same Google Cloud project with the package `digital.zooappdurango.app` and the SHA-1 of every signing key (the debug keystore, the upload key and Play App Signing's key); without it the picker fails with `DEVELOPER_ERROR`. The app asks for an id_token for the web client (`EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`), which the server verifies. iOS needs the plugin with `iosUrlScheme` before the button can show there.

**App ID.** The package name (Android) and bundle identifier (iOS) are `digital.zooappdurango.app`, the reverse of the app's domain `zooappdurango.digital`. Google Play never lets it change after the first upload. Changing it needs `npx expo prebuild --clean`, and the phone installs it as a separate app, so a build with another ID keeps its own login and downloads.

**App icon and splash.** Both are the white logo from `assets/images/zoo-logo.svg` on Esmeralda (`#06733A`). `icon.png` (1024, square) is the legacy and store icon; the adaptive icon is `android-icon-foreground.png` plus `backgroundColor`, with the logo 52dp wide on the 108dp canvas, a little inside the largest size every launcher mask (circle, squircle, teardrop) keeps whole, about 55dp; `android-icon-monochrome.png` is the same logo for Android 13 themed icons. The splash shows `splash-icon.png` at 158dp: Android 12+ crops the splash image to a 192dp circle, and the logo's farthest pixel reaches it at about 160dp. Android 12+ renders the splash icon at a lower resolution and scales it up, so it looks slightly soft whatever the source (a vector drawable didn't help); the app's own loading screen (`splash.tsx`) shows the logo sharp right after. Export new versions from the SVG at high resolution (e.g. Inkscape) rather than scaling the PNGs.

**Permissions.** The release manifest asks only for location, camera, internet, vibration and, on Android 12 and lower, storage writes. Some config plugins add more by default (the microphone from `expo-image-picker`, gallery reads from `expo-media-library`), and `android.blockedPermissions` in `app.json` removes them: the app saves photos with write-only access, which on Android 13+ needs no permission, and picks the profile photo with the system photo picker. Google Play asks for a declaration for photo, video, audio and microphone access, so check the merged list (`npx expo config --type introspect`) after adding a native package.

**iOS.** Everything under `ios` in `app.json` reaches only the iOS build. The app is for iPhone only (`supportsTablet: false`) and its icon is the same `icon.png`. App Review rejects generic permission texts, so `ios.infoPlist` explains in Spanish what the camera, location and photos are for, and the camera, location and secure store plugins get the texts they would otherwise add by default turned off (microphone, location in the background, motion, Face ID), since the app uses none of them. `usesNonExemptEncryption: false` answers App Store Connect's encryption question: besides HTTPS, the app only decrypts its own offline card pack (AES-GCM through `expo-crypto`) to protect that content, which the export rules exempt; confirm the answer again if the app ever encrypts user data itself. Check the merged `Info.plist` with `npx expo config --type introspect` after adding a native package, as with Android's permissions. iOS's swipe back from the left edge would leave a Viro screen without `useViroExit`, so the four screens with a Viro view (the card's 3D view, AR, the selfie and the duel) turn it off with [`useNoSwipeBack`](../src/hooks/useNoSwipeBack.ts); every other screen keeps it. It also turns it off on the parent screen, since `duel/play` is reached with `replace` and is the only screen in the duel's stack. When the camera is denied in AR, the iOS toast has an "Abrir Ajustes" link, because iOS asks only once.

**EAS builds.** `eas.json` defines the `development`, `preview` and `production` profiles (see the [README](../README.md#building-and-releasing)). EAS builds from the repo as git sees it, so `.env` never reaches it: each profile reads the variables of the EAS environment with the same name. `versionCode` is stored on EAS (`appVersionSource: "remote"`) and raised on each production build; `version` in `app.json` is the visible version name.

A native rebuild (`npx expo run:android`) is needed after adding or upgrading a package with native code, or after changing `app.json` plugins or native settings. Everything else hot-reloads through Metro.

## Tooling

- **TypeScript** strict, `@/` alias for `src/`.
- **ESLint** (`eslint-config-expo` + project rules): bans `StyleSheet.create`, hex colors outside the palette, `swr` imports outside hooks, and literal text in JSX (it comes from `src/i18n/`).
- **Prettier** with `prettier-plugin-tailwindcss`: tabs, single quotes, no semicolons, sorted classes.
- **React Compiler** is enabled (`experiments.reactCompiler`), so manual `useMemo`/`useCallback` are rarely needed for performance.
