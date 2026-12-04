# AI Usage Disclosure — Atlasly

This document details how AI assistance was used while building **Atlasly**, along with specific cases where AI-generated output was reviewed, corrected, or redesigned during development.

---

## How AI Was Used

AI coding assistance was used across the project for:

1. **Project scaffolding & design system:** Structuring the feature-based folder layout (`src/features/*`), theme design tokens (`src/theme/tokens.ts`), and typed React Navigation stacks (`src/navigation/types.ts`).
2. **State management & API layer:** Drafting RTK Query slices (`authApi`, `countriesApi`, `photosApi`), `baseQueryWithReauth` token refresh logic, Redux slices (`authSlice`, `favouritesSlice`, `networkSlice`, `settingsSlice`), and `createListenerMiddleware` persistence handlers.
3. **Offline-first & travel UX features:** Implementing `AsyncStorage` country/details caching (`countryCacheStorage`), user-scoped favourites with visited/notes tracking (`favouritesStorage`), `NetInfo` connectivity handling, `OfflineBanner`, Reanimated heart animations, Explore sorting/filtering, and Details live local time & clipboard copy.
4. **Testing & documentation:** Writing Jest (`jest-expo`) unit tests and drafting `README.md` and `AI_USAGE.md`.

All generated code was inspected, verified with `npm test`, `npm run typecheck`, and `npm run lint`, and tested live on Android via Expo Go.

---

## Cases Where AI Output Was Corrected or Changed

### 1. RTK Query `setupListeners` in React Native (No-op by Default)

- **What AI initially did:** Used the standard `setupListeners(store.dispatch)` call in `src/store/index.ts` to enable `refetchOnReconnect`.
- **Issue found:** Inspecting `@reduxjs/toolkit`'s `setupListeners.ts` showed that the default handler checks `typeof window === 'undefined' || !window.addEventListener` and returns `noop` in React Native—meaning `refetchOnReconnect` would never trigger on mobile devices.
- **Correction:** Removed the default call from `src/store/index.ts` and implemented `attachNetworkAndFocusListeners` in `src/features/offline/networkListener.ts` to bridge `@react-native-community/netinfo` and `AppState` to RTK Query's `onOnline`, `onOffline`, `onFocus`, and `onFocusLost` actions (mounted in `App.tsx`).

### 2. Reanimated `SharedValue` Assignment Flagged by ESLint React Compiler Rules

- **What AI initially did:** Animated `FavouriteButton` in `src/features/favourites/components/FavouriteButton.tsx` by mutating `scale.value = withSequence(...)` and reading `scale.value` inside `useAnimatedStyle`.
- **Issue found:** `npm run lint` failed with `react-hooks/immutability` (`scale cannot be modified`) under Expo SDK 58's ESLint rules.
- **Correction:** Replaced direct `.value` reads/writes with Reanimated v4's `scale.get()` and `scale.set(...)` API, resolving the lint error while preserving the spring pulse animation.

### 3. Jest `immer` ESM Resolution & `formatPopulation` Rounding Mismatch

- **What AI initially did:** Configured `jest.config.js` with only `preset: 'jest-expo'` and wrote a unit test expecting `formatPopulation(125_700_000)` to return `'125.7M'`.
- **Issue found:**
  1. `favouritesSlice.test.ts` failed with `Must use import to load ES Module: .../immer/dist/immer.legacy-esm.js` because `jest-expo`'s default `transformIgnorePatterns` skipped `immer`.
  2. `country.test.ts` failed because `formatPopulation` in `src/features/countries/utils/country.ts` intentionally formats scaled values `>= 100` without decimal places (`126M`).
- **Correction:** Added `immer`, `@reduxjs/toolkit`, `react-redux`, and `reselect` to `transformIgnorePatterns` in `jest.config.js`, added `"types": ["jest"]` to `tsconfig.json`, and updated `country.test.ts` to test both `>= 100` rounding (`125_700_000 -> "126M"`) and `< 100` decimal formatting (`22_500_000 -> "22.5M"`).

### 4. Decoupling `favouritesSlice` from `authSlice` & Fixing Fast Refresh Warnings

- **What AI initially did:** Imported the `logout` thunk directly from `src/features/auth/authSlice.ts` into `src/features/favourites/favouritesSlice.ts` to clear in-memory favourites on sign-out.
- **Issue found:** That import pulled `authApi` (triggering RTK Query's `injectEndpoints` override error on Metro Fast Refresh) and `expo-secure-store` into pure Redux unit tests.
- **Correction:** Added a dependency-free `isLogoutSettled` matcher in `src/services/authEvents.ts` and `overrideExisting: true` in `src/features/auth/api/authApi.ts`, keeping `favouritesSlice` cleanly decoupled from native storage modules.
