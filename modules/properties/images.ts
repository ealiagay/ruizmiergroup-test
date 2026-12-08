import "server-only";
import { v2 as cloudinary } from "cloudinary";

function getCloudinary() {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } =
    process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    throw new Error("Cloudinary no está configurado");
  }
  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
    secure: true,
  });
  return cloudinary;
}

export async function uploadImage(file: File) {
  const client = getCloudinary();
  const bytes = Buffer.from(await file.arrayBuffer());
  return new Promise<{ imageUrl: string; imagePublicId: string }>(
    (resolve, reject) => {
      const stream = client.uploader.upload_stream(
        {
          folder: "ruizmiergroup/properties",
          resource_type: "image",
          allowed_formats: ["jpg", "jpeg", "png", "webp"],
          timeout: 15000,
        },
        (error, result) => {
          if (error || !result)
            reject(error ?? new Error("La subida no devolvió una imagen"));
          else
            resolve({
              imageUrl: result.secure_url,
              imagePublicId: result.public_id,
            });
        },
      );
      stream.on("error", reject);
      stream.end(bytes);
    },
  );
}

export async function removeImage(publicId: string) {
  try {
    await getCloudinary().uploader.destroy(publicId, {
      resource_type: "image",
      invalidate: true,
    });
  } catch {
    console.error("No se pudo eliminar una imagen de Cloudinary");
  }
}
