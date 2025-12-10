import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface EmergencyState {
  activeEmergency: any | null;
  emergencyHistory: any[];
  isEmergencyActive: boolean;
  lastTriggered: string | null;
}

const initialState: EmergencyState = {
  activeEmergency: null,
  emergencyHistory: [],
  isEmergencyActive: false,
  lastTriggered: null,
};

const emergencySlice = createSlice({
  name: 'emergency',
  initialState,
  reducers: {
    triggerEmergencyAlert: (state, action: PayloadAction<any>) => {
      state.activeEmergency = {
        ...action.payload,
        id: Date.now().toString(),
        status: 'active'
      };
      state.isEmergencyActive = true;
      state.lastTriggered = new Date().toISOString();
      
      state.emergencyHistory.unshift(state.activeEmergency);
      
      // Keep only last 50 emergencies
      if (state.emergencyHistory.length > 50) {
        state.emergencyHistory = state.emergencyHistory.slice(0, 50);
      }
    },
    resolveEmergency: (state) => {
      if (state.activeEmergency) {
        state.activeEmergency.status = 'resolved';
        state.activeEmergency.resolvedAt = new Date().toISOString();
      }
      state.isEmergencyActive = false;
    },
    cancelEmergency: (state) => {
      if (state.activeEmergency) {
        state.activeEmergency.status = 'cancelled';
        state.activeEmergency.cancelledAt = new Date().toISOString();
      }
      state.isEmergencyActive = false;
    },
    clearEmergencyHistory: (state) => {
      state.emergencyHistory = [];
    },
  },
});

export const { triggerEmergencyAlert, resolveEmergency, cancelEmergency, clearEmergencyHistory } = emergencySlice.actions;
export default emergencySlice.reducer;