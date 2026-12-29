const REFRESH_KEY = "refreshToken";

export const tokenStorage = {
    getRefresh: (): string | null => {
        try {
            return localStorage.getItem(REFRESH_KEY);
        } catch {
            return null;
        }
    },
    setRefresh: (token: string): void => {
        try {
            localStorage.setItem(REFRESH_KEY, token);
        } catch {
            /* ignore */
        }
    },
    clearRefresh: (): void => {
        try {
            localStorage.removeItem(REFRESH_KEY);
        } catch {
            /* ignore */
        }
    },
};