import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface EmergencyContact {
  _id: string;
  name: string;
  phone: string;
  email: string;
  relationship: string;
  priority: number;
}

interface UserState {
  user: any | null;
  emergencyContacts: EmergencyContact[];
  settings: {
    shakeSensitivity: number;
    autoRecord: boolean;
    shareLocation: boolean;
    notifications: boolean;
  };
}

const initialState: UserState = {
  user: null,
  emergencyContacts: [],
  settings: {
    shakeSensitivity: 1.8,
    autoRecord: true,
    shareLocation: true,
    notifications: true,
  },
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<any>) => {
      state.user = action.payload;
    },
    updateUserProfile: (state, action: PayloadAction<Partial<any>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },
    setEmergencyContacts: (state, action: PayloadAction<EmergencyContact[]>) => {
      state.emergencyContacts = action.payload;
    },
    addEmergencyContact: (state, action: PayloadAction<EmergencyContact>) => {
      state.emergencyContacts.push(action.payload);
    },
    updateEmergencyContact: (state, action: PayloadAction<EmergencyContact>) => {
      const index = state.emergencyContacts.findIndex(
        contact => contact._id === action.payload._id
      );
      if (index !== -1) {
        state.emergencyContacts[index] = action.payload;
      }
    },
    removeEmergencyContact: (state, action: PayloadAction<string>) => {
      state.emergencyContacts = state.emergencyContacts.filter(
        contact => contact._id !== action.payload
      );
    },
    updateSettings: (state, action: PayloadAction<Partial<UserState['settings']>>) => {
      state.settings = { ...state.settings, ...action.payload };
    },
    logout: (state) => {
      state.user = null;
      state.emergencyContacts = [];
      state.settings = initialState.settings;
    },
  },
});

export const {
  setUser,
  updateUserProfile,
  setEmergencyContacts,
  addEmergencyContact,
  updateEmergencyContact,
  removeEmergencyContact,
  updateSettings,
  logout,
} = userSlice.actions;

export default userSlice.reducer;