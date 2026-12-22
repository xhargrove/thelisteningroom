/** Merch product image bucket (jpg/png/webp). */
export function getMerchBucketId(): string {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_MERCH_BUCKET?.trim() ||
    process.env.SUPABASE_MERCH_BUCKET?.trim() ||
    "merch-images"
  );
}
