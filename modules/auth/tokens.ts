import "server-only";
import { SignJWT, jwtVerify } from "jose";

const issuer = "ruizmiergroup";
const audience = "ruizmiergroup-web";
export const accessTokenSeconds = 15 * 60;

function signingKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error("AUTH_SECRET debe tener al menos 32 bytes");
  }

  return new TextEncoder().encode(secret);
}

export function signAccessToken(userId: string, sessionId: string) {
  return new SignJWT({ sid: sessionId })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(userId)
    .setIssuer(issuer)
    .setAudience(audience)
    .setIssuedAt()
    .setExpirationTime(Math.floor(Date.now() / 1000) + accessTokenSeconds)
    .sign(signingKey());
}

export async function verifyAccessToken(token: string) {
  const key = signingKey();

  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: ["HS256"],
      issuer,
      audience,
      requiredClaims: ["exp", "iat", "sub", "sid"],
    });

    if (typeof payload.sub !== "string" || typeof payload.sid !== "string") {
      return null;
    }

    return { userId: payload.sub, sessionId: payload.sid };
  } catch {
    return null;
  }
}
