import "server-only";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

const JWT_SECRET = process.env.JWT_SECRET;
const COOKIE = "admin_token";
const MAX_AGE = 60 * 60 * 24 * 7;

if (!JWT_SECRET) throw new Error("JWT_SECRET missing");

export type AdminPayload = { sub: string; email: string };

export async function hashPassword(pw: string) { return bcrypt.hash(pw, 12); }
export async function verifyPassword(pw: string, hash: string) { return bcrypt.compare(pw, hash); }

export function signToken(payload: AdminPayload) {
  return jwt.sign(payload, JWT_SECRET!, { expiresIn: MAX_AGE });
}
export function verifyToken(token: string): AdminPayload | null {
  try { return jwt.verify(token, JWT_SECRET!) as AdminPayload; } catch { return null; }
}

export async function setAuthCookie(token: string) {
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production",
    sameSite: "lax", path: "/", maxAge: MAX_AGE,
  });
}
export async function clearAuthCookie() { (await cookies()).delete(COOKIE); }

export async function getSession(): Promise<AdminPayload | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  return token ? verifyToken(token) : null;
}

export async function requireAdmin(req: NextRequest) {
  const token = req.cookies.get(COOKIE)?.value;
  const session = token ? verifyToken(token) : null;
  if (!session) return { ok: false as const, res: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  return { ok: true as const, session };
}