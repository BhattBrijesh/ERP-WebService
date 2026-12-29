import { QueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import store from "@/store/store";

export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 60 * 1000,
            gcTime: 5 * 60 * 1000,
            refetchOnWindowFocus: false,
            retry: (failureCount, error) => {

                if (isAxiosError(error) && error.response && error.response.status < 500) {
                    return false;
                }
                return failureCount < 2;
            },
        },
    },
});


let hadToken = Boolean(store.getState().auth.accessToken);
store.subscribe(() => {
    const hasToken = Boolean(store.getState().auth.accessToken);
    if (hadToken && !hasToken) queryClient.clear();
    hadToken = hasToken;
});