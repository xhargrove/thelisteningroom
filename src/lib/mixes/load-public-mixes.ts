import type { SupabaseClient } from "@supabase/supabase-js";

export type PublicEmbeddedMix = {
  id: string;
  title: string;
  dj_name: string | null;
  mix_url: string;
  platform: string | null;
  artwork_url: string | null;
};

const MIX_SELECT_WITH_ARTWORK = "id, title, dj_name, mix_url, platform, artwork_url";
const MIX_SELECT_BASE = "id, title, dj_name, mix_url, platform";

function missingArtworkColumn(message: string | undefined): boolean {
  return Boolean(message && /artwork_url/i.test(message));
}

/** Load published homepage mixes, including artwork when the column exists. */
export async function loadPublishedEmbeddedMixes(
  supabase: SupabaseClient,
  limit?: number,
): Promise<PublicEmbeddedMix[]> {
  let query = supabase
    .from("embedded_mixes")
    .select(MIX_SELECT_WITH_ARTWORK)
    .eq("published", true)
    .order("created_at", { ascending: false });

  if (typeof limit === "number") {
    query = query.limit(limit);
  }

  const withArtwork = await query;
  if (!withArtwork.error) {
    return (withArtwork.data ?? []).map((mix) => ({
      ...mix,
      artwork_url: mix.artwork_url ?? null,
    }));
  }

  if (!missingArtworkColumn(withArtwork.error.message)) {
    return [];
  }

  let fallbackQuery = supabase
    .from("embedded_mixes")
    .select(MIX_SELECT_BASE)
    .eq("published", true)
    .order("created_at", { ascending: false });

  if (typeof limit === "number") {
    fallbackQuery = fallbackQuery.limit(limit);
  }

  const fallback = await fallbackQuery;
  return (fallback.data ?? []).map((mix) => ({
    ...mix,
    artwork_url: null,
  }));
}
