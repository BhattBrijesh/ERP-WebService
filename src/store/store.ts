import { configureStore, combineReducers } from "@reduxjs/toolkit";
import { persistStore, persistReducer } from "redux-persist";
import authReducer from "../pages/Auth/authSlice";

const storage = {
  getItem: (key: string) =>
    Promise.resolve(
      typeof window !== "undefined" ? window.localStorage.getItem(key) : null
    ),
  setItem: (key: string, value: string) =>
    Promise.resolve(
      typeof window !== "undefined"
        ? window.localStorage.setItem(key, value)
        : undefined
    ),
  removeItem: (key: string) =>
    Promise.resolve(
      typeof window !== "undefined"
        ? window.localStorage.removeItem(key)
        : undefined
    ),
};

const rootReducer = combineReducers({
  auth: authReducer,
});

const persistConfig = {
  key: "root",
  storage,
  whitelist: ["auth"],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [
          "persist/PERSIST",
          "persist/REHYDRATE",
          "persist/PAUSE",
          "persist/PURGE",
          "persist/REGISTER",
          "persist/FLUSH",
        ],
      },
    }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;