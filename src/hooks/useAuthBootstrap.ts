import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { refreshAccessToken } from "../utils/refreshAccessToken";
import { isPublicRoute } from "../routes/paths";
import type { RootState } from "../store/store";

export function useAuthBootstrap(): boolean {
    const accessToken = useSelector((s: RootState) => s.auth.accessToken);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        let cancelled = false;

        async function run() {
            // 1. Redux already has a token → done
            if (accessToken) {
                if (!cancelled) setReady(true);
                return;
            }

            // 2. Public routes → skip refresh
            if (isPublicRoute(window.location.pathname)) {
                if (!cancelled) setReady(true);
                return;
            }

            // 3. Cold boot → call refresh once
            await refreshAccessToken();

            if (!cancelled) setReady(true);
        }

        run();
        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return ready;
}