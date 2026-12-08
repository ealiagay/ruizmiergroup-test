import type { NextRequest } from "next/server";
import { refreshCookieName, setSessionCookies } from "@/modules/auth/cookies";
import { authResponse, isSameOrigin } from "@/modules/auth/http";
import { refreshSession } from "@/modules/auth/session";

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request))
    return authResponse(403, { message: "Origen no permitido." });

  try {
    const token = request.cookies.get(refreshCookieName)?.value;
    const session = token ? await refreshSession(token) : null;
    if (!session)
      return authResponse(401, {
        message: "La sesión ya no se puede renovar.",
      });

    const response = authResponse(200, { message: "Sesión renovada." });
    setSessionCookies(response, session);
    return response;
  } catch (error) {
    console.error(
      "Error al renovar sesión",
      error instanceof Error ? error.name : "UnknownError",
    );
    return authResponse(500, { message: "No se pudo renovar la sesión." });
  }
}
