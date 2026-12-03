import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type NetworkState = {
  isConnected: boolean;
  isInternetReachable: boolean | null;
  connectionType: string | null;
};

const initialState: NetworkState = {
  isConnected: true,
  isInternetReachable: null,
  connectionType: null,
};

const networkSlice = createSlice({
  name: 'network',
  initialState,
  reducers: {
    setNetworkStatus(_state, { payload }: PayloadAction<NetworkState>) {
      return payload;
    },
  },
});

export const { setNetworkStatus } = networkSlice.actions;
export const networkReducer = networkSlice.reducer;

/* ---------- selectors ---------- */

type WithNetwork = { network: NetworkState };

export const selectNetworkState = (state: WithNetwork) => state.network;

export const selectIsOffline = (state: WithNetwork) =>
  !state.network.isConnected || state.network.isInternetReachable === false;
