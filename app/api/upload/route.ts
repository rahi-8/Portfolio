import { NextRequest } from "next/server";
import { dbConnect } from "@/lib/db";
import { Media } from "@/models";
import { requireAdmin } from "@/lib/auth";
import { uploadBuffer } from "@/lib/cloudinary";

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED = ["image/png", "image/jpeg", "image/webp", "image/gif", "application/pdf"];

export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.res;

  const form = await req.formData().catch(() => null);
  if (!form) return Response.json({ error: "Expected multipart form" }, { status: 400 });

  const file = form.get("file");
  if (!(file instanceof File)) return Response.json({ error: "Missing 'file'" }, { status: 400 });

  if (file.size > MAX_BYTES) return Response.json({ error: "File too large (max 10MB)" }, { status: 413 });
  if (!ALLOWED.includes(file.type)) return Response.json({ error: `Unsupported type: ${file.type}` }, { status: 415 });

  const buffer = Buffer.from(await file.arrayBuffer());
  try {
    const result = await uploadBuffer(buffer, file.name);
    await dbConnect();
    const media = await Media.create({
      url: result.url,
      publicId: result.publicId,
      filename: file.name,
      format: result.format,
      bytes: result.bytes,
      resourceType: result.resourceType,
      width: result.width,
      height: result.height,
    });
    return Response.json({
      url: media.url,
      publicId: media.publicId,
      _id: media._id,
    }, { status: 201 });
  } catch (e) {
    const err = e as { message?: string };
    return Response.json({ error: err.message ?? "Upload failed" }, { status: 500 });
  }
}