import { useAppSelector } from '@/store/hooks';

import { selectIsOffline, selectNetworkState } from './networkSlice';

/** Convenience hook for reading connectivity state and offline status from Redux. */
export function useNetworkStatus() {
  const network = useAppSelector(selectNetworkState);
  const isOffline = useAppSelector(selectIsOffline);
  return { ...network, isOffline };
}
