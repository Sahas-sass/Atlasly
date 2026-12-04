# Atlasly — 3-Minute Demo Video & Code Walkthrough Script

Target total length: **2:50 – 3:00** (keeps safely under the **≤ 3 min** limit).

---

## Part 1: Live App Flow (~1:05)

> Start recording on the **Welcome** screen with Wi-Fi **ON** and at least one existing favourite removed if you want to show adding a fresh one cleanly.

### 0:00 – 0:15 · Welcome, Validation & Login
- **Action:** Show Welcome screen → tap **Let's Explore** → tap **Sign in** empty to flash Zod validation errors → tap **Use demo account** → tap **Sign in**.
- **Say:** *"This is Atlasly, an offline-first Travel and Countries app built with Expo and TypeScript. Forms are validated with React Hook Form and Zod, and signing in stores tokens securely in `expo-secure-store`."*

### 0:15 – 0:30 · Home, Explore & Details
- **Action:** Scroll Home's **Featured destinations** carousel → switch to **Explore** → search `reykjavik` → clear search → tap **Population** sort chip → open **Canada** (or **Japan**).
- **Say:** *"Home and Explore share cached REST Countries v5 data via RTK Query, with diacritic-insensitive search, sorting, and Wikipedia landmark hero photos. Details receives only the 3-letter country code and computes live local time plus tap-to-copy fields."*

### 0:30 – 0:45 · Favourites & Persistence Across Restart
- **Action:** Tap the Reanimated heart button on Details → open **Saved** tab → toggle **Visited** → tap **Add note** and save a short note → **force-close the app and relaunch it**.
- **Say:** *"Saving a country triggers a Reanimated spring animation, persists to user-scoped AsyncStorage, and prefetches details and images. After force-closing and restarting, the session restores from SecureStore and saved places with notes remain intact."*

### 0:45 – 1:05 · Offline-First & Reconnect Refetch
- **Action:** Turn **Wi-Fi / Mobile Data OFF** → show the orange **OfflineBanner** (`Offline mode · synced ...`) → browse Home / Explore / Saved Details → turn **Wi-Fi back ON** → show the banner disappear and pull/watch auto-refresh.
- **Say:** *"Turning off Wi-Fi triggers our NetInfo listener and displays the last-synced banner while serving cached countries and offline previews from AsyncStorage. Reconnecting triggers RTK Query's `refetchOnReconnect` automatically."*

---

## Part 2: Narrated Code Walkthrough (~1:50)

### 1:05 – 1:25 · Navigation & Typed Params
- **Open:** [`RootNavigator.tsx`](../src/navigation/RootNavigator.tsx) & [`types.ts`](../src/navigation/types.ts)
- **Say:** *"RootNavigator switches between AuthNavigator and MainTabs from Redux `authStatus`, and adjusts child `SafeAreaInsetsContext` when the offline banner is visible. Every Details route takes only `{ code: string }`."*

### 1:25 – 1:50 · Redux Store, Auth Refresh & RTK Query Slices
- **Open:** [`index.ts`](../src/store/index.ts), [`api.ts`](../src/services/api.ts), & [`countriesApi.ts`](../src/features/countries/api/countriesApi.ts)
- **Say:** *"The store combines DummyJSON's `api` with separate `countriesApi` and `photosApi` slices so Bearer tokens are never leaked to external hosts. `baseQueryWithReauth` handles mid-session `401` token refreshes, and listener middleware persists favourites and theme settings."*

### 1:50 – 2:15 · SecureStore vs. User-Scoped AsyncStorage
- **Open:** [`tokenStorage.ts`](../src/features/auth/storage/tokenStorage.ts) & [`favouritesStorage.ts`](../src/features/favourites/storage/favouritesStorage.ts)
- **Say:** *"Auth tokens live exclusively in encrypted `expo-secure-store`, while non-sensitive favourites, visited status, and travel notes live in user-scoped `AsyncStorage`."*

### 2:15 – 2:40 · Offline Cache & `setupListeners` Reconnect Bridge
- **Open:** [`networkListener.ts`](../src/features/offline/networkListener.ts) & [`countryCacheStorage.ts`](../src/features/offline/storage/countryCacheStorage.ts)
- **Say:** *"Since RTK Query's default `setupListeners` targets browser window events, `attachNetworkAndFocusListeners` bridges React Native `NetInfo` and `AppState` to `onOnline` and `onOffline`, paired with `countryCacheStorage` fallback."*

### 2:40 – 2:55 · Tests & Static Checks
- **Open / Run:** Terminal showing `npm test` (5 suites, 19 tests), `npm run typecheck`, and `npm run lint`.
- **Say:** *"All 5 Jest test suites covering Zod validation, `favouritesSlice`, country formatters, offline cache, and sync time formatting pass alongside zero TypeScript and ESLint errors. Thanks for watching."*
