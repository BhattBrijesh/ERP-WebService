import { decodeAccessToken } from "./decodeAccessToken";

const SKEW_SECONDS = 30;

export function isAccessTokenExpired(
    token: string | null | undefined,
): boolean {
    if (!token) return true;

    const payload = decodeAccessToken(token);
    if (!payload?.exp) return true;

    const nowSec = Math.floor(Date.now() / 1000);
    return payload.exp - SKEW_SECONDS <= nowSec;
}