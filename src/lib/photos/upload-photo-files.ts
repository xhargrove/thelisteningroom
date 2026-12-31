import { requestPhotoUploadSlot } from "@/app/actions/admin-dashboard";
import { uploadPhotoToSignedUrl } from "@/lib/photos/photo-upload";

/** Upload photo files and return their public storage URLs. */
export async function uploadPhotoFiles(files: File[]): Promise<string[]> {
  const publicUrls: string[] = [];

  for (const photoFile of files) {
    const uploadFd = new FormData();
    uploadFd.set("filename", photoFile.name);
    uploadFd.set("size", String(photoFile.size));
    uploadFd.set("mime", photoFile.type || "application/octet-stream");

    const slot = await requestPhotoUploadSlot(uploadFd);
    if (!slot.ok) {
      throw new Error(slot.message ?? "Could not upload photo.");
    }

    await uploadPhotoToSignedUrl({
      bucket: slot.bucket,
      path: slot.path,
      token: slot.token,
      file: photoFile,
      contentType: photoFile.type || "application/octet-stream",
      signedUploadUrl: slot.signedUrl,
    });

    publicUrls.push(slot.publicUrl);
  }

  return publicUrls;
}
