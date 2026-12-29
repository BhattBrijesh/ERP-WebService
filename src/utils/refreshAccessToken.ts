import { apiClient } from "../axios/axios";
import store from "../store/store";
import {
  setToken,
  setUser,
  setRole,
  hydrateFromToken,
  logout,
} from "../pages/Auth/authSlice";
import { tokenStorage } from "./tokenStorage";
import { decodeAccessToken } from "./decodeAccessToken";

let refreshPromise: Promise<string | null> | null = null;

export function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    const refreshToken = tokenStorage.getRefresh();

    refreshPromise = apiClient
      .post("/auth/refresh-token", {
        source: "WEB",
        ...(refreshToken ? { refreshToken } : {}),
      })
      .then(({ data }) => {
        const token: string = data.data.accessToken;
        const newRefresh: string | undefined = data.data.refreshToken;

        // Decode role/userId/sessionId from the JWT
        const payload = decodeAccessToken(token);

        if (payload?.role && payload?.userId && payload?.sessionId) {
          store.dispatch(
            hydrateFromToken({
              accessToken: token,
              role: payload.role,
              userId: payload.userId,
              sessionId: payload.sessionId,
            }),
          );
        } else {
          store.dispatch(setToken({ accessToken: token }));
        }

        if (newRefresh) tokenStorage.setRefresh(newRefresh);

        // If backend returned user, hydrate profile too
        if (data.data.user) {
          store.dispatch(setUser(data.data.user));
          if (data.data.user.role) {
            store.dispatch(setRole(data.data.user.role));
          }
        }

        return token;
      })
      .catch(() => {
        tokenStorage.clearRefresh();
        store.dispatch(logout());
        return null;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}