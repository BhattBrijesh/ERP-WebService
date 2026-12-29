import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { IUser } from "./Login/LoginType";

interface AuthState {
  fullName: string | null;
  email: string | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoginPending: boolean;
  role: string;
  user: IUser | null;
  institutionId: string | null;
  userId: string | null;
  sessionId: string | null;
}

const initialState: AuthState = {
  fullName: null,
  email: null,
  accessToken: null,
  isAuthenticated: false,
  isLoginPending: false,
  role: "",
  user: null,
  institutionId: null,
  userId: null,
  sessionId: null,
};

interface SetCredentialsPayload {
  email: string;
  accessToken: string;
}

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (state, action: PayloadAction<SetCredentialsPayload>) => {
      const { email, accessToken } = action.payload;
      state.email = email;
      state.accessToken = accessToken;
      state.isAuthenticated = Boolean(accessToken);
    },
    setUserName: (state, action) => {
      state.fullName = action.payload.fullName;
    },
    setToken: (
      state,
      action: PayloadAction<{ accessToken: string; refreshToken?: string }>,
    ) => {
      state.accessToken = action.payload.accessToken;
      state.isAuthenticated = Boolean(action.payload.accessToken);
    },
    setUser: (state, action: PayloadAction<IUser | null>) => {
      state.user = action.payload;
      if (action.payload?.email) state.email = action.payload.email;
      if (action.payload?.fullname) state.fullName = action.payload.fullname;
      if (action.payload?.role) state.role = action.payload.role;
      if (action.payload?.id) state.userId = action.payload.id;
    },
    setRole: (state, action: PayloadAction<string>) => {
      state.role = action.payload;
    },
    setInstitutionId: (state, action: PayloadAction<string | null>) => {
      state.institutionId = action.payload;
    },
    setLoginPending: (state, action: PayloadAction<boolean>) => {
      state.isLoginPending = action.payload;
    },
    hydrateFromToken: (
      state,
      action: PayloadAction<{
        accessToken: string;
        role: string;
        userId: string;
        sessionId: string;
      }>,
    ) => {
      state.accessToken = action.payload.accessToken;
      state.role = action.payload.role;
      state.userId = action.payload.userId;
      state.sessionId = action.payload.sessionId;
      state.isAuthenticated = Boolean(action.payload.accessToken);
    },
    logout: () => ({ ...initialState }),
  },
});

export const {
  setCredentials,
  setToken,
  setUser,
  setRole,
  logout,
  setUserName,
  setInstitutionId,
  setLoginPending,
  hydrateFromToken,
} = authSlice.actions;

export default authSlice.reducer;