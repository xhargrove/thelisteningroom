import { requestPhotoUploadSlot } from "@/app/actions/admin-dashboard";
import { uploadPhotoToSignedUrl } from "@/lib/photos/photo-upload";

/** Upload a mix or video artwork image and return its public URL. */
export async function uploadArtworkFile(file: File): Promise<string> {
  const uploadFd = new FormData();
  uploadFd.set("filename", file.name);
  uploadFd.set("size", String(file.size));
  uploadFd.set("mime", file.type || "application/octet-stream");

  const slot = await requestPhotoUploadSlot(uploadFd);
  if (!slot.ok) {
    throw new Error(slot.message ?? "Could not upload artwork.");
  }

  await uploadPhotoToSignedUrl({
    bucket: slot.bucket,
    path: slot.path,
    token: slot.token,
    file,
    contentType: file.type || "application/octet-stream",
    signedUploadUrl: slot.signedUrl,
  });

  return slot.publicUrl;
}
