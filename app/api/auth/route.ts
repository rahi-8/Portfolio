import { NextRequest } from "next/server";
import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { Admin } from "@/models";
import { verifyPassword, signToken, setAuthCookie } from "@/lib/auth";

const LoginSchema = z.object({ email: z.string().email(), password: z.string().min(1) });
const attempts = new Map<string, { count: number; reset: number }>();
function rateLimited(key: string) {
  const now = Date.now(); const rec = attempts.get(key);
  if (!rec || rec.reset < now) { attempts.set(key, { count: 1, reset: now + 60_000 }); return false; }
  rec.count++; return rec.count > 5;
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  if (rateLimited(ip)) return Response.json({ error: "Too many attempts" }, { status: 429 });
  const body = await req.json().catch(() => null);
  const parsed = LoginSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: "Invalid credentials" }, { status: 400 });
  await dbConnect();
  const admin = await Admin.findOne({ email: parsed.data.email.toLowerCase() });
  if (!admin) return Response.json({ error: "Invalid credentials" }, { status: 401 });
  const ok = await verifyPassword(parsed.data.password, admin.passwordHash);
  if (!ok) return Response.json({ error: "Invalid credentials" }, { status: 401 });
  await setAuthCookie(signToken({ sub: admin._id.toString(), email: admin.email }));
  return Response.json({ ok: true });
}