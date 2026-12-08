import "server-only";
import { NextRequest, NextResponse } from "next/server";

export function authResponse(status: number, body: { message: string }) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export function isSameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin) return true;

  const host = request.headers.get("host") ?? request.nextUrl.host;
  return (
    origin === `https://${host}` ||
    (/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) &&
      origin === `http://${host}`)
  );
}
