import { createClient } from "@supabase/supabase-js";
import { getSupabasePublicConfig } from "@/lib/supabase/env";
import { uploadVideoToSignedSlot } from "@/lib/videos/storage-upload";

/** Supabase recommends resumable uploads above 6MB. */
const PHOTO_RESUMABLE_MIN_BYTES = 6 * 1024 * 1024;

export type PhotoSignedUploadParams = {
  bucket: string;
  path: string;
  token: string;
  file: File;
  contentType: string;
  /** Required for resumable uploads of photos larger than 6MB. */
  signedUploadUrl?: string;
};

/** Upload a photo image (jpg/png/webp/gif/avif) using a signed upload token. */
export async function uploadPhotoToSignedUrl(params: PhotoSignedUploadParams): Promise<void> {
  const { bucket, path, token, file, contentType, signedUploadUrl } = params;

  if (file.size > PHOTO_RESUMABLE_MIN_BYTES) {
    if (!signedUploadUrl) {
      throw new Error("Could not start resumable photo upload.");
    }
    await uploadVideoToSignedSlot({
      signedUploadUrl,
      bucket,
      path,
      token,
      file,
      contentType,
    });
    return;
  }

  const { url, anonKey } = getSupabasePublicConfig();
  const supabase = createClient(url.replace(/\/$/, ""), anonKey);

  const { error } = await supabase.storage.from(bucket).uploadToSignedUrl(path, token, file, {
    contentType: contentType || "application/octet-stream",
  });
  if (error) {
    throw new Error(error.message);
  }
}
