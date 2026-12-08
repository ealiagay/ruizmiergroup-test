import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { getDb } from "@/lib/db";
import { accessCookieName } from "./cookies";
import { verifyAccessToken } from "./tokens";

export const getAuthenticatedUser = cache(async () => {
  const token = (await cookies()).get(accessCookieName)?.value;
  if (!token) return null;

  const claims = await verifyAccessToken(token);
  if (!claims) return null;

  const session = await getDb().session.findFirst({
    where: {
      id: claims.sessionId,
      userId: claims.userId,
      revokedAt: null,
      expiresAt: { gt: new Date() },
      user: { status: "ACTIVE" },
    },
    select: {
      user: {
        select: {
          id: true,
          name: true,
          lastName: true,
          email: true,
          role: {
            select: {
              code: true,
              permissions: {
                select: { permission: { select: { code: true } } },
              },
            },
          },
        },
      },
    },
  });
  if (!session) return null;

  const { role, ...user } = session.user;
  return {
    ...user,
    role: role.code,
    permissions: role.permissions.map(({ permission }) => permission.code),
  };
});
