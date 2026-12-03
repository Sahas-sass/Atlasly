/**
 * Public DummyJSON test user (from https://dummyjson.com/users).
 * DummyJSON only simulates sign-up, so accounts created in the app cannot log in;
 * this built-in user is what testers and the demo video sign in with.
 */
export const DEMO_ACCOUNT = { username: 'emilys', password: 'emilyspass' } as const;

export const SIMULATED_SIGNUP_NOTE =
  'The DummyJSON demo API does not save new accounts, so they cannot sign in. Tap "Use demo account" to continue.';

/** Access tokens from DummyJSON last this long; the refresh token renews them. */
export const TOKEN_LIFETIME_MINS = 60;
