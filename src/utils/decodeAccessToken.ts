import { jwtDecode } from "jwt-decode";

export interface AccessTokenPayload {
    userId: string;
    role: string;
    mobile?: string;
    sessionId: string;
    tenantId?: number;
    permissions?: unknown[];
    type: "access";
    jti: string;
    iat: number;
    exp: number;
}

export function decodeAccessToken(
    token: string | null | undefined,
): AccessTokenPayload | null {
    if (!token) return null;
    try {
        return jwtDecode<AccessTokenPayload>(token);
    } catch {
        return null;
    }
}

export function isAccessTokenExpired(
    token: string | null | undefined,
    skewSeconds = 30,
): boolean {
    if (!token) return true;
    const payload = decodeAccessToken(token);
    if (!payload?.exp) return true;
    const nowSec = Math.floor(Date.now() / 1000);
    return payload.exp - skewSeconds <= nowSec;
}