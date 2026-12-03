import NetInfo, { type NetInfoState } from '@react-native-community/netinfo';
import type { ThunkDispatch, UnknownAction } from '@reduxjs/toolkit';
import { AppState } from 'react-native';

import { setNetworkStatus } from './networkSlice';

type ListenerActions = {
  onFocus: () => UnknownAction;
  onFocusLost: () => UnknownAction;
  onOnline: () => UnknownAction;
  onOffline: () => UnknownAction;
};

function isStateOffline(state: NetInfoState): boolean {
  return state.isConnected === false || state.isInternetReachable === false;
}

/**
 * Custom handler for RTK Query's `setupListeners` in React Native.
 * Bridges NetInfo connectivity events and AppState focus events to Redux + RTK Query,
 * enabling `refetchOnReconnect` when the device comes back online.
 */
export function attachNetworkAndFocusListeners(
  dispatch: ThunkDispatch<any, any, any>,
  { onFocus, onFocusLost, onOnline, onOffline }: ListenerActions,
): () => void {
  let wasOffline = false;

  const handleNetInfo = (state: NetInfoState) => {
    const offline = isStateOffline(state);

    dispatch(
      setNetworkStatus({
        isConnected: state.isConnected ?? true,
        isInternetReachable: state.isInternetReachable,
        connectionType: state.type,
      }),
    );

    if (offline && !wasOffline) {
      dispatch(onOffline());
    } else if (!offline && wasOffline) {
      dispatch(onOnline());
    }
    wasOffline = offline;
  };

  NetInfo.fetch()
    .then(handleNetInfo)
    .catch(() => {});
  const unsubscribeNetInfo = NetInfo.addEventListener(handleNetInfo);

  const appStateSub = AppState.addEventListener('change', (nextState) => {
    if (nextState === 'active') dispatch(onFocus());
    else if (nextState === 'background') dispatch(onFocusLost());
  });

  return () => {
    unsubscribeNetInfo();
    appStateSub.remove();
  };
}
