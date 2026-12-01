import { NextRequest } from "next/server";
import { dbConnect } from "@/lib/db";
import { Media } from "@/models";
import { requireAdmin } from "@/lib/auth";
import { deleteAsset } from "@/lib/cloudinary";
import { Project, Profile } from "@/models";

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.res;
  await dbConnect();
  const { id } = await params;

  const media = await Media.findById(id);
  if (!media) return Response.json({ error: "Not found" }, { status: 404 });

  // Reference check: is this URL in use anywhere?
  const [project, profile] = await Promise.all([
    Project.findOne({
      $or: [
        { coverImageUrl: media.url },
        { "screenshots.url": media.url },
      ],
    }).lean(),
    Profile.findOne({
      $or: [{ avatarUrl: media.url }, { cvUrl: media.url }],
    }).lean(),
  ]);

  if (project || profile) {
    return Response.json({
      error: "Image is in use. Remove it from content before deleting.",
    }, { status: 409 });
  }

  try {
    await deleteAsset(media.publicId, media.resourceType);
  } catch (e) {
    const err = e as { message?: string };
    return Response.json({ error: `Cloudinary delete failed: ${err.message}` }, { status: 500 });
  }

  await Media.findByIdAndDelete(id);
  return Response.json({ ok: true });
}