import { NextRequest } from "next/server";
import { dbConnect } from "@/lib/db";
import { Media } from "@/models";
import { requireAdmin } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.res;
  await dbConnect();
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q");
  const filter = q ? { filename: { $regex: q, $options: "i" } } : {};
  const docs = await Media.find(filter).sort({ createdAt: -1 }).limit(200).lean();
  return Response.json(docs);
}