import type { NextRequest } from "next/server";
import {
  accessCookieName,
  clearSessionCookies,
  refreshCookieName,
} from "@/modules/auth/cookies";
import { authResponse, isSameOrigin } from "@/modules/auth/http";
import { revokeSession } from "@/modules/auth/session";

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request))
    return authResponse(403, { message: "Origen no permitido." });

  try {
    const refreshToken = request.cookies.get(refreshCookieName)?.value;
    const accessToken = request.cookies.get(accessCookieName)?.value;
    if (refreshToken || accessToken)
      await revokeSession(refreshToken, accessToken);

    const response = authResponse(200, { message: "Sesión cerrada." });
    clearSessionCookies(response);
    return response;
  } catch (error) {
    console.error(
      "Error al cerrar sesión",
      error instanceof Error ? error.name : "UnknownError",
    );
    return authResponse(500, { message: "No se pudo cerrar la sesión." });
  }
}
