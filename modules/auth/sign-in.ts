import "server-only";
import { getDb } from "@/lib/db";
import { verifyPassword } from "./password";
import { createSession } from "./session";

export async function signIn(email: string, password: string) {
  const user = await getDb().user.findUnique({
    where: { email },
    select: { id: true, status: true, passwordHash: true },
  });
  const validPassword = await verifyPassword(password, user?.passwordHash);

  if (!user || user.status !== "ACTIVE" || !validPassword) return null;

  return createSession(user.id);
}
