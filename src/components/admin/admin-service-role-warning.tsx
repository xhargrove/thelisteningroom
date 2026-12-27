export function AdminServiceRoleWarning() {
  return (
    <p className="mt-6 rounded-lg border border-red-500/35 bg-red-950/30 px-4 py-3 text-sm text-red-100">
      <span className="font-semibold text-white">Dashboard saves are disabled.</span> This server
      is missing <code className="rounded bg-black/30 px-1 py-0.5 text-red-50">SUPABASE_SERVICE_ROLE_KEY</code>{" "}
      (Vercel → Project → Settings → Environment Variables → Production). Add the service role
      key from Supabase → Project Settings → API, then redeploy. Without it, video/photo/event/mix
      updates cannot run.
    </p>
  );
}
