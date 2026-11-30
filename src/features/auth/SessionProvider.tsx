import React, { createContext, useContext, useMemo, useState } from 'react';

/**
 * Temporary in-memory session so the auth flow can be navigated.
 * Replaced by the Redux auth slice + SecureStore token in the authentication part.
 */
type Session = { isSignedIn: boolean; signIn: () => void; signOut: () => void };

const SessionContext = createContext<Session | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [isSignedIn, setSignedIn] = useState(false);
  const value = useMemo(
    () => ({ isSignedIn, signIn: () => setSignedIn(true), signOut: () => setSignedIn(false) }),
    [isSignedIn],
  );
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used inside SessionProvider');
  return ctx;
}
