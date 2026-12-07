# Atlasly

An offline-first **Travel & Countries** mobile application built for **IN3210 Assignment 2** using React Native, Expo SDK 58, TypeScript, Redux Toolkit, and RTK Query. Explore ~250 countries, save destinations to a user-scoped travel tracker (with bucket-list/visited tracking and offline travel notes), and keep browsing seamlessly when the device goes offline.

Repository: <https://github.com/Sahas-sass/Atlasly>  
Android Release APK: <https://github.com/Sahas-sass/Atlasly/releases/latest>

---

## Features

- **Authentication & Session Security**
  - Welcome, Login, and Register screens with `react-hook-form` + `zod` schema validation (`src/features/auth/validation/schemas.ts`).
  - DummyJSON authentication (`POST /auth/login`, `GET /auth/me`, `POST /auth/refresh`, simulated `POST /users/add`) plus a one-tap **Use demo account** shortcut (`emilys` / `emilyspass`).
  - Encrypted token persistence via `expo-secure-store` (`src/features/auth/storage/tokenStorage.ts`)—tokens are never stored in `AsyncStorage`.
  - Cold-start session restoration (retains cached session if launched offline) and mid-session `401` token refresh coalescing (`src/services/api.ts`).
- **Countries Discovery (`Home`, `Explore`, `Details`)**
  - **Home:** Signed-in greeting with avatar, search shortcut, region filter chips, featured landmark carousel (Wikimedia Commons via Wikipedia `pageimages` API with flag fallback), top-10 populous countries, and pull-to-refresh.
  - **Explore:** Live deferred search across name, official name, capital, and ISO alpha-3 code (diacritic-insensitive: `reykjavik` matches `Reykjavík`), region chips, sorting (`A–Z`, `Population`, `Area`), and `Landlocked` filter.
  - **Details:** Typed `{ code }` route parameter only, Wikimedia landmark hero (flag fallback), quick facts, computed live local time (`formatLocalTime`), tap-to-copy fields via `expo-clipboard`, clickable neighbouring countries, external Google Maps / Wikipedia links, and an **offline summary preview** fallback when full details aren't cached yet.
- **Favourites & Personal Travel Tracker**
  - Reanimated spring-animated heart toggle (`src/features/favourites/components/FavouriteButton.tsx`) across country cards, featured cards, and Details.
  - User-scoped `AsyncStorage` persistence (`atlasly.favourites.<userKey>`), **All / Bucket list / Visited** filter tabs, and offline travel notes up to 200 characters (`src/features/favourites/screens/FavouritesScreen.tsx`).
  - Saving a country while online automatically prefetches its full details, flag PNG, and landmark hero image for offline viewing.
- **Offline-First Twist**
  - `@react-native-community/netinfo` + `AppState` bridged to Redux (`networkSlice`) and RTK Query `setupListeners` (`src/features/offline/networkListener.ts`).
  - High-contrast **OfflineBanner** showing the last-synced relative timestamp (e.g. `Offline mode · synced 12m ago`).
  - Country list (`atlasly.cache.countries`) and country details (`atlasly.cache.country.<CODE>`) cached in `AsyncStorage` (`src/features/offline/storage/countryCacheStorage.ts`).
  - Automatic background refetch (`refetchOnReconnect: true`) when connectivity returns.
- **Profile, Theme & Resilience**
  - Profile screen with user details, saved/visited count shortcut, persisted **System / Light / Dark** appearance switcher (`src/features/settings/`), and logout.
  - Global React `ErrorBoundary` (`src/components/ErrorBoundary/ErrorBoundary.tsx`).

---

## Screenshots

| Welcome | Login | Home | Explore |
| :---: | :---: | :---: | :---: |
| ![Welcome](docs/screenshots/welcome.jpeg) | ![Login](docs/screenshots/login.jpeg) | ![Home](docs/screenshots/home.jpeg) | ![Explore](docs/screenshots/explore.jpeg) |

| Details | Saved Places | Profile |
| :---: | :---: | :---: |
| ![Details](docs/screenshots/details.jpeg) | ![Saved Places](docs/screenshots/favourites.jpeg) | ![Profile](docs/screenshots/profile.jpeg) |

---

## Setup & Running Locally

### Prerequisites

- Node.js 20+ and npm
- Expo Go app on iOS/Android (or an Android Emulator / iOS Simulator)
- A free API key from [restcountries.com/sign-up](https://restcountries.com/sign-up)

### Installation

1. **Clone the repository and install dependencies**
   ```bash
   git clone https://github.com/Sahas-sass/Atlasly.git
   cd Atlasly
   npm install
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Open `.env.local` and paste your key:
   ```env
   EXPO_PUBLIC_RESTCOUNTRIES_KEY=your_key_here
   ```
   *(Expo automatically loads `.env.local`, which is git-ignored.)*

3. **Start the development server**
   ```bash
   npx expo start --lan --port 8082
   ```
   Scan the QR code in Expo Go (or press `a` for Android / `i` for iOS).

### Demo Credentials

- **Username:** `emilys`
- **Password:** `emilyspass`
- Or tap **Use demo account** on the Login screen. *(DummyJSON's `/users/add` endpoint simulates registration without persisting new accounts on the server.)*

### Android Release APK (Standalone Install)

Download the prebuilt standalone Android `.apk` from [GitHub Releases (`v1.0.0`)](https://github.com/Sahas-sass/Atlasly/releases/tag/v1.0.0) (built via Expo EAS Build) to install and run Atlasly directly on Android without Expo Go or a local dev server.

---

## Available Scripts & Testing

| Command | Description |
| :--- | :--- |
| `npm start` | Start Expo dev server |
| `npm run android` | Start Expo and open Android |
| `npm run ios` | Start Expo and open iOS |
| `npm test` | Run Jest unit tests (`jest-expo`) |
| `npm run typecheck` | Run TypeScript compiler (`tsc --noEmit`) |
| `npm run lint` | Run ESLint across the repository |
| `npm run format` | Format `src/**/*.{ts,tsx}` and `App.tsx` with Prettier |

### Unit Test Suites (5 suites, 19 tests)

- `src/features/auth/validation/__tests__/schemas.test.ts` — Zod `loginSchema` & `registerSchema` rules
- `src/features/favourites/__tests__/favouritesSlice.test.ts` — `favouritesReducer`, visited/note actions, hydration deduplication, session-expiry reset, and selectors
- `src/features/countries/utils/__tests__/country.test.ts` — population/area/currency/local-time formatting, API mappers, filtering, and sorting
- `src/features/offline/storage/__tests__/countryCacheStorage.test.ts` — `AsyncStorage` country list & details cache + corrupt JSON recovery
- `src/features/offline/utils/__tests__/time.test.ts` — relative sync-time formatting

---

## Architecture Overview

Atlasly follows a **feature-based modular architecture** under `src/`:

```text
src/
├── components/           # Shared UI primitives (Avatar, Button, ErrorBoundary, IconButton, Logo, Screen, StateView, TextField)
├── features/
│   ├── auth/             # DummyJSON authApi, SecureStore tokenStorage, authSlice, Zod schemas, Auth screens
│   ├── countries/        # REST Countries v5 & Wikipedia photos RTK Query slices, mappers/utils, Home/Explore/Details
│   ├── favourites/       # favouritesSlice, listener persistence + image prefetch, Reanimated FavouriteButton, FavouritesScreen
│   ├── offline/          # networkSlice, NetInfo/AppState listener, countryCacheStorage, OfflineBanner, time utils
│   ├── profile/          # ProfileScreen (user card, saved/visited summary, appearance switcher, logout)
│   └── settings/         # Persisted System/Light/Dark mode slice & AsyncStorage helper
├── navigation/           # RootNavigator, AuthNavigator, MainTabs, typed stacks & FloatingTabBar
├── services/             # DummyJSON base API with 401 token refresh, authEvents, error formatting
├── store/                # Redux store, rootReducer, typed hooks
└── theme/                # Navy/gold/cream design tokens, typography, ThemeProvider
```

### Offline-First & Reconnect Flow

```mermaid
flowchart TD
  UI["Screens (Home, Explore, Details)"] --> RTK["RTK Query (countriesApi / photosApi)"]
  RTK --> Check{"Online & Reachable?"}
  Check -->|Yes| API["REST Countries v5 / Wikimedia"]
  API -->|Success| Save["Save to AsyncStorage + Update lastSyncedAt"]
  Save --> UI
  Check -->|No or Network Error| Cache["Load from AsyncStorage Cache"]
  Cache -->|Found| UI
  Cache -->|Details Missing| Fallback["Render CountrySummary Offline Preview"]
  NetInfo["NetInfo Reconnect Event"] --> Listener["setupListeners -> onOnline()"]
  Listener -->|refetchOnReconnect| RTK
```

---

## State Management & Why RTK Query

Atlasly uses **Redux Toolkit + RTK Query** instead of manual `useEffect` + `fetch` or raw thunks for API data:

1. **Shared cache & request deduplication:** `HomeScreen`, `ExploreScreen`, and `DetailsScreen` (neighbour country names) all read from `useGetCountriesQuery()`, sharing one cached dataset with 30-minute retention (`keepUnusedDataFor: 60 * 30`).
2. **Automatic reconnect refetching:** Pairing `refetchOnReconnect: true` with a React Native `setupListeners` bridge triggers automatic background refreshes as soon as connectivity returns.
3. **Pure slices with `createListenerMiddleware`:** `favouritesSlice` and `settingsSlice` stay pure and easy to unit-test while `AsyncStorage` persistence and image prefetching run cleanly in middleware.
4. **Centralized `401` re-authentication:** `baseQueryWithReauth` in `src/services/api.ts` intercepts expired DummyJSON tokens mid-session, coalesces concurrent `/auth/refresh` calls, updates `SecureStore`, and retries the original request.

---

## Key Decisions

1. **Separate RTK Query API slices per host (`api` vs `countriesApi` vs `photosApi`)**
   - *Decision:* Keep DummyJSON auth endpoints on `src/services/api.ts`, REST Countries v5 on `src/features/countries/api/countriesApi.ts`, and Wikimedia/Wikipedia on `src/features/countries/api/photosApi.ts`.
   - *Why:* `src/services/api.ts` attaches the signed-in user's Bearer token to every request. Isolating third-party hosts prevents credential leakage, keeps `User-Agent` headers compliant with Wikimedia's robot policy, and lets each API manage its own cache lifetime.

2. **Split persistence by sensitivity (`expo-secure-store` vs user-scoped `AsyncStorage`)**
   - *Decision:* Store `accessToken`, `refreshToken`, and session user in `expo-secure-store` (Keychain / Keystore), while storing favourites, travel notes, theme preference, and cached country payloads in `AsyncStorage` keyed by user (`atlasly.favourites.<userKey>`).
   - *Why:* Sensitive auth credentials require OS-encrypted storage, whereas ~250 country records and non-sensitive wishlist/theme preferences fit `AsyncStorage`. Scoping favourites per user keeps multi-account testing clean on one device.

3. **Custom React Native `setupListeners` bridge + `SafeAreaInsetsContext` banner offset**
   - *Decision:* Implement `attachNetworkAndFocusListeners` in `src/features/offline/networkListener.ts` using `@react-native-community/netinfo` and `AppState`, and pass `top: 0` via `SafeAreaInsetsContext.Provider` in `RootNavigator` whenever `OfflineBanner` is visible.
   - *Why:* RTK Query's default `setupListeners(dispatch)` listens to browser `window`/`document` events, which are no-ops in React Native. Adjusting child `top` insets prevents screens with `SafeAreaView` or full-bleed absolute top bars (`DetailsScreen`) from double-padding or hiding under the offline banner.

4. **Typed code-only route params with offline summary fallback**
   - *Decision:* Navigate to `Details` with only `{ code: string }` (`CountryDetailsParams`) rather than serializing full country objects, and fall back to the cached `CountrySummary` if offline details aren't cached yet.
   - *Why:* ID-only params keep navigation type-safe, support recursive navigation between neighbouring border countries (`navigation.push('Details', { code })`), and avoid stale screen state—while the summary fallback ensures offline users still see flags and key facts instead of an error screen.
