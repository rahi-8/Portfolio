import { NextRequest } from "next/server";
import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { SiteSetting } from "@/models";
import { requireAdmin } from "@/lib/auth";

const SiteSchema = z.object({
  key: z.literal("site"),
  value: z.object({
    title: z.string().max(200).default("Portfolio"),
    description: z.string().max(500).default(""),
    logoUrl: z.string().url().optional().or(z.literal("")),
    faviconUrl: z.string().url().optional().or(z.literal("")),
  }),
});

const ThemeSchema = z.object({
  key: z.literal("theme"),
  value: z.object({
    preset: z.enum(["ivory", "midnight", "aurora", "sunset"]).default("ivory"),
    mode: z.enum(["light", "dark", "system"]).default("system"),
    overrides: z.record(z.string(), z.string()).default({}),
  }),
});

const Body = z.discriminatedUnion("key", [SiteSchema, ThemeSchema]);

export async function GET(req: NextRequest) {
  await dbConnect();
  const { searchParams } = new URL(req.url);
  const key = searchParams.get("key");
  if (key) {
    const doc = await SiteSetting.findOne({ key }).lean();
    return Response.json(doc?.value ?? null);
  }
  const docs = await SiteSetting.find().lean();
  const map: Record<string, unknown> = {};
  docs.forEach((d) => { map[d.key] = d.value; });
  return Response.json(map);
}

export async function PUT(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.res;
  await dbConnect();
  const body = await req.json().catch(() => null);
  const parsed = Body.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 422 });
  }
  const doc = await SiteSetting.findOneAndUpdate(
    { key: parsed.data.key },
    { $set: { value: parsed.data.value } },
    { upsert: true, new: true, runValidators: true }
  );
  return Response.json(doc.value);
}