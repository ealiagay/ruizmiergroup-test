import "server-only";
import type { NextResponse } from "next/server";
import { accessTokenSeconds } from "./tokens";

export const accessCookieName = "ruizmier_access";
export const refreshCookieName = "ruizmier_refresh";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
} as const;

export function setSessionCookies(
  response: NextResponse,
  session: { accessToken: string; refreshToken: string; expiresAt: Date },
) {
  response.cookies.set(accessCookieName, session.accessToken, {
    ...cookieOptions,
    path: "/",
    maxAge: accessTokenSeconds,
  });
  response.cookies.set(refreshCookieName, session.refreshToken, {
    ...cookieOptions,
    path: "/api/auth",
    expires: session.expiresAt,
  });
}

export function clearSessionCookies(response: NextResponse) {
  response.cookies.set(accessCookieName, "", {
    ...cookieOptions,
    path: "/",
    maxAge: 0,
  });
  response.cookies.set(refreshCookieName, "", {
    ...cookieOptions,
    path: "/api/auth",
    maxAge: 0,
  });
}
