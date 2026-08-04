const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

export const isCloudinaryConfigured = Boolean(CLOUD_NAME && UPLOAD_PRESET);

/** Uploads an image file directly from the browser to Cloudinary using an
 *  unsigned upload preset \u2014 no server, no secret key exposed client-side,
 *  no Firebase Blaze/billing plan required. Returns a public HTTPS URL. */
export async function uploadToCloudinary(file) {
  if (!isCloudinaryConfigured) {
    // eslint-disable-next-line no-console
    console.warn(
      "[Rasta] Cloudinary isn't configured \u2014 the report will save without a photo. " +
        "Add VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET to .env."
    );
    return null;
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", UPLOAD_PRESET);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Cloudinary upload failed: ${errText}`);
  }

  const data = await res.json();
  return data.secure_url;
}
