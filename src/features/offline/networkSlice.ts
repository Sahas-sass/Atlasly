import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type NetworkState = {
  isConnected: boolean;
  isInternetReachable: boolean | null;
  connectionType: string | null;
  lastSyncedAt: number | null;
};

const initialState: NetworkState = {
  isConnected: true,
  isInternetReachable: null,
  connectionType: null,
  lastSyncedAt: null,
};

const networkSlice = createSlice({
  name: 'network',
  initialState,
  reducers: {
    setNetworkStatus(state, { payload }: PayloadAction<Omit<NetworkState, 'lastSyncedAt'>>) {
      state.isConnected = payload.isConnected;
      state.isInternetReachable = payload.isInternetReachable;
      state.connectionType = payload.connectionType;
    },
    setLastSyncedAt(state, { payload }: PayloadAction<number | null>) {
      state.lastSyncedAt = payload;
    },
  },
});

export const { setNetworkStatus, setLastSyncedAt } = networkSlice.actions;
export const networkReducer = networkSlice.reducer;

/* ---------- selectors ---------- */

type WithNetwork = { network: NetworkState };

export const selectNetworkState = (state: WithNetwork) => state.network;

export const selectIsOffline = (state: WithNetwork) =>
  !state.network.isConnected || state.network.isInternetReachable === false;

export const selectLastSyncedAt = (state: WithNetwork) => state.network.lastSyncedAt;
