import "server-only";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export type UploadResult = {
  url: string; publicId: string; format: string; bytes: number;
  resourceType: string; width?: number; height?: number; filename: string;
};

export async function uploadBuffer(buffer: Buffer, filename: string, folder = "portfolio"): Promise<UploadResult> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "auto", use_filename: true, unique_filename: true },
      (err, result) => {
        if (err || !result) return reject(err ?? new Error("Upload failed"));
        resolve({
          url: result.secure_url, publicId: result.public_id, format: result.format,
          bytes: result.bytes, resourceType: result.resource_type,
          width: result.width, height: result.height, filename,
        });
      }
    );
    stream.end(buffer);
  });
}

export async function deleteAsset(publicId: string, resourceType = "image") {
  await cloudinary.uploader.destroy(publicId, { resource_type: resourceType as never });
}