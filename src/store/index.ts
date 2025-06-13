import { configureStore } from '@reduxjs/toolkit';
import optionDataReducer from './slices/optionDataSlice';

export const store = configureStore({
  reducer: {
    optionData: optionDataReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch; 