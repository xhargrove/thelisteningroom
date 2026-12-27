import { redirect } from "next/navigation";
import { isAdminUser } from "@/lib/auth/is-admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/service";

/** Redirects to login unless the current session is an admin. */
export async function requireAdminPageUser() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isAdminUser(user)) {
    redirect("/admin/login");
  }

  return user;
}

/** Admin session plus a service-role client for dashboard reads and writes. */
export async function requireAdminPageDb() {
  const user = await requireAdminPageUser();
  return { user, db: createSupabaseServiceRoleClient() };
}

export function isServiceRoleConfigured(): boolean {
  return Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY?.trim());
}
