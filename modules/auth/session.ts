import "server-only";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { getDb } from "@/lib/db";
import { signAccessToken, verifyAccessToken } from "./tokens";

const sessionDurationMs = 7 * 24 * 60 * 60 * 1000;
const refreshTokenPattern = /^[A-Za-z0-9_-]{43}$/;

function hashRefreshToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(userId: string) {
  const id = randomUUID();
  const expiresAt = new Date(Date.now() + sessionDurationMs);
  const refreshToken = randomBytes(32).toString("base64url");
  const accessToken = await signAccessToken(userId, id);

  await getDb().session.create({
    data: {
      id,
      userId,
      expiresAt,
      refreshTokenHash: hashRefreshToken(refreshToken),
    },
  });

  return { accessToken, refreshToken, expiresAt };
}

export async function refreshSession(token: string) {
  if (!refreshTokenPattern.test(token)) return null;

  const db = getDb();
  const refreshTokenHash = hashRefreshToken(token);
  const session = await db.session.findUnique({
    where: { refreshTokenHash },
    select: { id: true, userId: true, expiresAt: true },
  });
  if (!session) return null;

  const refreshToken = randomBytes(32).toString("base64url");
  const accessToken = await signAccessToken(session.userId, session.id);

  const { count } = await db.session.updateMany({
    where: {
      id: session.id,
      refreshTokenHash,
      revokedAt: null,
      expiresAt: { gt: new Date() },
      user: { status: "ACTIVE" },
    },
    data: { refreshTokenHash: hashRefreshToken(refreshToken) },
  });
  if (count !== 1) return null;

  return { accessToken, refreshToken, expiresAt: session.expiresAt };
}

export async function revokeSession(
  refreshToken?: string,
  accessToken?: string,
) {
  const db = getDb();
  const now = new Date();

  if (accessToken) {
    const claims = await verifyAccessToken(accessToken);
    if (claims) {
      await db.session.updateMany({
        where: { id: claims.sessionId, userId: claims.userId, revokedAt: null },
        data: { revokedAt: now },
      });
      return;
    }
  }

  if (refreshToken && refreshTokenPattern.test(refreshToken)) {
    await db.session.updateMany({
      where: {
        refreshTokenHash: hashRefreshToken(refreshToken),
        revokedAt: null,
      },
      data: { revokedAt: now },
    });
  }
}
