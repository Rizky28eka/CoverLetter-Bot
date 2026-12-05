import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { randomToken, sha256 } from "./crypto";
import { query, queryOne } from "./db";

const COOKIE = "sesi";
const MAX_AGE = 60 * 60 * 24 * 14;

export type User = { id: number; email: string; role: "admin" | "user" };

export async function createSession(userId: number): Promise<void> {
  const token = randomToken();
  await query("DELETE FROM sessions WHERE expires_at < now()");
  await query(
    "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, now() + make_interval(secs => $3))",
    [sha256(token), userId, MAX_AGE],
  );
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export const currentUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  return queryOne<User>(
    `SELECT u.id, u.email, u.role FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.expires_at > now() AND NOT u.disabled`,
    [sha256(token)],
  );
});

export async function requireUser(): Promise<User> {
  const user = await currentUser();
  if (!user) redirect("/masuk");
  return user;
}

export async function requireAdmin(): Promise<User> {
  const user = await requireUser();
  if (user.role !== "admin") redirect("/dasbor");
  return user;
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await query("DELETE FROM sessions WHERE token_hash = $1", [sha256(token)]);
  jar.delete(COOKIE);
}

export async function destroyOtherSessions(userId: number): Promise<void> {
  const token = (await cookies()).get(COOKIE)?.value ?? "";
  await query("DELETE FROM sessions WHERE user_id = $1 AND token_hash <> $2", [userId, sha256(token)]);
}
