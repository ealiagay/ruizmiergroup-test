import "server-only";
import { scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const deriveKey = promisify(scrypt);
const hashPattern = /^scrypt:([0-9a-f]{32}):([0-9a-f]{128})$/;

export async function verifyPassword(password: string, storedHash?: string) {
  const match = hashPattern.exec(storedHash ?? "");
  const salt = match?.[1] ?? "0".repeat(32);
  const expected = Buffer.from(match?.[2] ?? "0".repeat(128), "hex");
  const actual = (await deriveKey(password, salt, expected.length)) as Buffer;

  const equal = timingSafeEqual(actual, expected);
  return match !== null && equal;
}
