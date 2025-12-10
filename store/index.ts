import { configureStore } from '@reduxjs/toolkit';
import emergencySlice from './slices/emergencySlice';
import locationSlice from './slices/locationSlice';
import userSlice from './slices/userSlice';

export const store = configureStore({
  reducer: {
    location: locationSlice,
    emergency: emergencySlice,
    user: userSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;