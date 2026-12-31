import { revalidatePath } from "next/cache";

const RELATED_ADMIN_PATHS: Record<string, string[]> = {
  "/admin/photos": ["/admin/photos", "/admin/photos/new"],
  "/admin/mixes": ["/admin/mixes", "/admin/mixes/homepage"],
  "/admin/videos": ["/admin/videos", "/admin/videos/new"],
  "/admin/events": ["/admin/events", "/admin/events/new"],
  "/admin/merch": ["/admin/merch", "/admin/merch/new", "/admin/merch/orders"],
};

/** Refresh the admin overview plus any category pages affected by a save. */
export function revalidateAdmin(...paths: string[]) {
  revalidatePath("/admin");
  const seen = new Set<string>();
  for (const path of paths) {
    for (const related of RELATED_ADMIN_PATHS[path] ?? [path]) {
      if (seen.has(related)) continue;
      seen.add(related);
      revalidatePath(related);
    }
  }
}
