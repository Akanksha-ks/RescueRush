import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface LocationState {
  currentLocation: any;
  locationHistory: any[];
  isTracking: boolean;
  lastUpdated: string | null;
}

const initialState: LocationState = {
  currentLocation: null,
  locationHistory: [],
  isTracking: false,
  lastUpdated: null,
};

const locationSlice = createSlice({
  name: 'location',
  initialState,
  reducers: {
    updateLocation: (state, action: PayloadAction<any>) => {
      state.currentLocation = action.payload;
      state.locationHistory.push({
        ...action.payload,
        timestamp: new Date().toISOString(),
      });
      state.lastUpdated = new Date().toISOString();
      
      // Keep only last 100 locations
      if (state.locationHistory.length > 100) {
        state.locationHistory = state.locationHistory.slice(-100);
      }
    },
    startTracking: (state) => {
      state.isTracking = true;
    },
    stopTracking: (state) => {
      state.isTracking = false;
    },
    clearLocationHistory: (state) => {
      state.locationHistory = [];
    },
  },
});

export const { updateLocation, startTracking, stopTracking, clearLocationHistory } = locationSlice.actions;
export default locationSlice.reducer;