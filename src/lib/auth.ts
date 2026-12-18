import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "./db";

const COOKIE = "cc_session";
const HOURS = 14;

export type User = { id: number; username: string; name: string; email: string; role: "reception" | "manager"; mustChange: boolean };

function key() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET non configurato (minimo 32 caratteri)");
  return new TextEncoder().encode(s);
}

export async function createSession(id: number, sv: number) {
  const token = await new SignJWT({ sv }).setProtectedHeader({ alg: "HS256" })
    .setSubject(String(id)).setIssuedAt().setExpirationTime(`${HOURS}h`).sign(key());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: HOURS * 3600,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

export const currentUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    const sql = await db();
    const [u] = await sql`select id, username, name, email, role, active, must_change, sv from users where id = ${Number(payload.sub)}`;
    // a password change/reset bumps sv and signs out every old session
    if (!u || !u.active || u.sv !== payload.sv) return null;
    return { id: u.id, username: u.username, name: u.name, email: u.email ?? "", role: u.role, mustChange: u.must_change };
  } catch {
    return null;
  }
});

/** Signed-in user who has already chosen a personal password. */
export async function requireUser(): Promise<User> {
  const u = await currentUser();
  if (!u) redirect("/login");
  if (u.mustChange) redirect("/primo-accesso");
  return u;
}

/** Signed-in manager; everyone else goes back to the board. */
export async function requireManager(): Promise<User> {
  const u = await requireUser();
  if (u.role !== "manager") redirect("/");
  return u;
}
