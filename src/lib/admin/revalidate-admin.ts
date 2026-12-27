import { revalidatePath } from "next/cache";

/** Refresh the admin overview plus any category pages affected by a save. */
export function revalidateAdmin(...paths: string[]) {
  revalidatePath("/admin");
  for (const path of paths) {
    revalidatePath(path);
  }
}
