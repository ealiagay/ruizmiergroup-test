import type { NextRequest } from "next/server";
import { loginSchema } from "@/modules/auth/login-schema";
import { setSessionCookies } from "@/modules/auth/cookies";
import { authResponse, isSameOrigin } from "@/modules/auth/http";
import { signIn } from "@/modules/auth/sign-in";

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request))
    return authResponse(403, { message: "Origen no permitido." });

  const body: unknown = await request.json().catch(() => null);
  const input = loginSchema.safeParse(body);
  if (!input.success)
    return authResponse(400, {
      message: "Ingresa un correo y una contraseña válidos.",
    });

  try {
    const session = await signIn(input.data.email, input.data.password);
    if (!session)
      return authResponse(401, { message: "Correo o contraseña incorrectos." });

    const response = authResponse(200, { message: "Sesión iniciada." });
    setSessionCookies(response, session);
    return response;
  } catch (error) {
    console.error(
      "Error al iniciar sesión",
      error instanceof Error ? error.name : "UnknownError",
    );
    return authResponse(500, { message: "No se pudo iniciar sesión." });
  }
}
