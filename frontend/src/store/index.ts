import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";
import { baseApi } from "../services/baseApi";

// Import API slices so their injectEndpoints() calls execute
import "../services/authApi";
import "../services/storageApi";
import "../services/sharingApi";
import "../services/publicLinksApi";
import "../services/adminApi";
import "../services/searchApi";
import "../services/fileVersionsApi";
import "../services/recentApi";
import "../services/starredApi";
import "../services/dashboardApi";
import "../services/trashApi";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [baseApi.reducerPath]: baseApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(baseApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

