# IN3210 Assignment 2 — Atlasly Mobile App Report

**Project:** Atlasly — Travel & Countries Explorer (Offline-First)  
**Repository:** <https://github.com/Sahas-sass/Atlasly>  
**Stack:** Expo SDK 58 (`58.1.0`), React Native (`0.88.1`), TypeScript (`strict`), Redux Toolkit (`2.16.0`), RTK Query, React Navigation v7, Zod (`4.6.7`), React Hook Form (`7.92.0`), Reanimated (`4.7.1`), Jest (`jest-expo`)

---

## 1. Executive Summary

**Atlasly** is a cross-platform mobile application that lets travellers authenticate, browse ~250 countries, inspect live local time and rich country metadata, curate a personal travel tracker (bucket list vs. visited + offline travel notes), and continue using the app reliably without an internet connection.

**Coursework Twist — Offline-First:** Atlasly detects connectivity transitions via `@react-native-community/netinfo`, surfaces a live **OfflineBanner** with the last-synced timestamp, serves cached country lists and details from `AsyncStorage`, falls back to a summary preview for uncached countries, and automatically refetches via RTK Query `refetchOnReconnect` when connectivity returns.

---

## 2. Rubric Coverage Matrix

| Criterion | Implementation Highlights | Key Files |
| :--- | :--- | :--- |
| **Authentication & Validation** | React Hook Form + Zod (`loginSchema`, `registerSchema`), DummyJSON auth, `expo-secure-store` tokens, cold-start session restore, mid-session `401` refresh | [`schemas.ts`](../src/features/auth/validation/schemas.ts), [`tokenStorage.ts`](../src/features/auth/storage/tokenStorage.ts), [`authSlice.ts`](../src/features/auth/authSlice.ts), [`api.ts`](../src/services/api.ts) |
| **API Integration & Data Display** | Paginated REST Countries v5 (`response_fields` projection), Wikimedia Commons photos via Wikipedia `pageimages`, Home featured carousel, Explore search/region/sort/landlocked, Details facts & live time | [`countriesApi.ts`](../src/features/countries/api/countriesApi.ts), [`photosApi.ts`](../src/features/countries/api/photosApi.ts), [`country.ts`](../src/features/countries/utils/country.ts) |
| **Navigation** | Auth stack vs. Floating bottom tabs, typed `HomeStack`, `ExploreStack`, `FavouritesStack`; `Details` receives only `{ code: string }` | [`RootNavigator.tsx`](../src/navigation/RootNavigator.tsx), [`types.ts`](../src/navigation/types.ts), [`FloatingTabBar.tsx`](../src/navigation/FloatingTabBar.tsx) |
| **State Management** | Redux Toolkit + 3 isolated RTK Query slices + `createListenerMiddleware` persistence | [`index.ts`](../src/store/index.ts), [`rootReducer.ts`](../src/store/rootReducer.ts) |
| **Favourites & Persistence** | Per-user scoped `AsyncStorage` favourites, Bucket list / Visited status, offline travel notes, image & details prefetching on save | [`favouritesSlice.ts`](../src/features/favourites/favouritesSlice.ts), [`favouritesStorage.ts`](../src/features/favourites/storage/favouritesStorage.ts), [`favouritesPersistence.ts`](../src/features/favourites/favouritesPersistence.ts) |
| **Offline-First Twist** | `NetInfo` + `AppState` `setupListeners` bridge, `OfflineBanner` with `lastSyncedAt`, AsyncStorage list/details cache, summary preview fallback, `refetchOnReconnect` | [`networkListener.ts`](../src/features/offline/networkListener.ts), [`countryCacheStorage.ts`](../src/features/offline/storage/countryCacheStorage.ts), [`OfflineBanner.tsx`](../src/features/offline/components/OfflineBanner.tsx) |
| **UI/UX & Bonus Features** | Navy/gold/cream design system, Feather icons everywhere, `>= 44dp` touch targets, persisted Dark/Light/System theme, Reanimated spring heart, global `ErrorBoundary` | [`tokens.ts`](../src/theme/tokens.ts), [`FavouriteButton.tsx`](../src/features/favourites/components/FavouriteButton.tsx), [`ProfileScreen.tsx`](../src/features/profile/screens/ProfileScreen.tsx) |
| **Code Quality & Tests** | `tsc --noEmit` (0 errors), `eslint .` (0 errors), 5 Jest suites (19 passing tests) | [`jest.config.js`](../jest.config.js) |

---

## 3. System Architecture & Data Flow

```mermaid
flowchart TD
  App["App.tsx (ErrorBoundary, ThemeProvider, Store)"] --> Nav["RootNavigator"]
  Nav -->|Signed Out| Auth["AuthNavigator (Welcome, Login, Register)"]
  Nav -->|Signed In| Tabs["MainTabs + FloatingTabBar"]
  Tabs --> Home["HomeScreen"]
  Tabs --> Explore["ExploreScreen"]
  Tabs --> Favs["FavouritesScreen"]
  Tabs --> Profile["ProfileScreen"]
  Home --> Details["DetailsScreen ({ code })"]
  Explore --> Details
  Favs --> Details

  Home --> CountriesAPI["RTK Query: countriesApi"]
  Explore --> CountriesAPI
  Details --> CountriesAPI
  Details --> PhotosAPI["RTK Query: photosApi"]

  CountriesAPI -->|Online| RC["REST Countries v5"]
  CountriesAPI -->|Save / Fallback| Cache["AsyncStorage (countryCacheStorage)"]
  NetInfo["NetInfo + AppState"] -->|onOnline| CountriesAPI
  NetInfo -->|Offline State| Banner["OfflineBanner (lastSyncedAt)"]
```

### Persistence Boundary by Sensitivity

| Storage Mechanism | What Is Stored | Why This Store Was Chosen |
| :--- | :--- | :--- |
| **expo-secure-store** | `accessToken`, `refreshToken`, `user` snapshot | Backed by iOS Keychain and Android Keystore; sensitive credentials never touch unencrypted `AsyncStorage`. |
| **AsyncStorage (User-Scoped)** | Saved countries, `visited` flags, offline travel notes (`atlasly.favourites.<userKey>`) | Non-sensitive personal preferences scoped per account (`userKeyFor`) so multi-user logins stay isolated. |
| **AsyncStorage (App Cache & Settings)** | Country list (`atlasly.cache.countries`), country details (`atlasly.cache.country.<CODE>`), theme (`atlasly.themeMode`) | Larger read-only API payloads and appearance settings that must load instantaneously offline. |

---

## 4. App Walkthrough (Device Screenshots)

| Welcome | Login | Home | Explore |
| :---: | :---: | :---: | :---: |
| ![Welcome](screenshots/welcome.jpeg) | ![Login](screenshots/login.jpeg) | ![Home](screenshots/home.jpeg) | ![Explore](screenshots/explore.jpeg) |

| Details | Saved Places | Profile |
| :---: | :---: | :---: |
| ![Details](screenshots/details.jpeg) | ![Saved Places](screenshots/favourites.jpeg) | ![Profile](screenshots/profile.jpeg) |

---

## 5. Key Engineering Decisions

1. **Isolated RTK Query Slices per Host:** DummyJSON auth endpoints live in [`api.ts`](../src/services/api.ts), while REST Countries v5 ([`countriesApi.ts`](../src/features/countries/api/countriesApi.ts)) and Wikipedia ([`photosApi.ts`](../src/features/countries/api/photosApi.ts)) have separate `createApi` slices so DummyJSON Bearer tokens are never sent to external hosts.
2. **React Native `setupListeners` Bridge:** Because RTK Query's default `setupListeners` relies on browser `window` events (no-ops in React Native), [`networkListener.ts`](../src/features/offline/networkListener.ts) connects `NetInfo` and `AppState` directly to `onOnline`, `onOffline`, `onFocus`, and `onFocusLost`.
3. **Coalesced `401` Mid-Session Refresh:** `baseQueryWithReauth` in [`api.ts`](../src/services/api.ts) deduplicates concurrent token refreshes via a shared `inflightRefresh` promise and broadcasts `tokensRefreshed` / `sessionExpired` events via [`authEvents.ts`](../src/services/authEvents.ts) without creating circular imports.
4. **Offline Summary Preview Fallback:** Navigating to [`DetailsScreen.tsx`](../src/features/countries/screens/DetailsScreen.tsx) with only `{ code }` falls back to `CountrySummary` from the cached list or favourites if full details aren't cached yet, preventing dead-end offline errors.

---

## 6. Verification Summary

- **Jest (`npm test`):** 5 test suites, 19 tests passing ([`schemas.test.ts`](../src/features/auth/validation/__tests__/schemas.test.ts), [`favouritesSlice.test.ts`](../src/features/favourites/__tests__/favouritesSlice.test.ts), [`country.test.ts`](../src/features/countries/utils/__tests__/country.test.ts), [`countryCacheStorage.test.ts`](../src/features/offline/storage/__tests__/countryCacheStorage.test.ts), [`time.test.ts`](../src/features/offline/utils/__tests__/time.test.ts)).
- **TypeScript (`npm run typecheck`):** `tsc --noEmit` — 0 errors.
- **ESLint (`npm run lint`):** `eslint .` — 0 errors, 0 warnings.
