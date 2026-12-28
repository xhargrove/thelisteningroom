import { formatMoney } from "@/lib/merch/format";
import type { AnalystInsightsPayload } from "@/lib/admin/load-analyst-insights";

function StatCard({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="panel-subtle px-4 py-4 text-center sm:text-left">
      <p className="text-2xl font-bold tabular-nums text-zinc-100 sm:text-3xl">{value}</p>
      <p className="mt-1 text-xs leading-snug text-zinc-400">{label}</p>
    </div>
  );
}

function BoolRow({ label, ok }: { label: string; ok: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-white/10 py-2 text-sm last:border-0">
      <span className="text-zinc-400">{label}</span>
      <span className={ok ? "font-medium text-emerald-400" : "font-medium text-amber-300"}>
        {ok ? "Yes" : "No"}
      </span>
    </div>
  );
}

export function AnalystInsightsPanel({ data }: { data: AnalystInsightsPayload }) {
  const inv = data.inventory;
  const rt = data.runtime;

  return (
    <div className="space-y-10">
      <section>
        <h2 className="mb-4 text-lg font-semibold text-white">Downloads</h2>
        <p className="mb-4 text-sm text-zinc-500">
          Export the stats snapshot or the raw tables behind these numbers.
        </p>
        <div className="flex flex-wrap gap-2">
          <a href="/admin/export/insights" className="ui-btn-ghost px-3 py-1.5 text-sm">
            Stats CSV
          </a>
          <a href="/admin/export/insights.pdf" className="ui-btn-ghost px-3 py-1.5 text-sm">
            Stats PDF
          </a>
          <a href="/admin/export/page-views" className="ui-btn-ghost px-3 py-1.5 text-sm">
            Page views CSV
          </a>
          <a href="/admin/export/emails" className="ui-btn-ghost px-3 py-1.5 text-sm">
            Emails CSV
          </a>
          <a href="/admin/export/mixes" className="ui-btn-ghost px-3 py-1.5 text-sm">
            Mixes CSV
          </a>
          <a href="/admin/export/events" className="ui-btn-ghost px-3 py-1.5 text-sm">
            Events CSV
          </a>
          <a href="/admin/export/videos" className="ui-btn-ghost px-3 py-1.5 text-sm">
            Videos CSV
          </a>
          <a href="/admin/export/photos" className="ui-btn-ghost px-3 py-1.5 text-sm">
            Photos CSV
          </a>
          <a href="/admin/export/merch-orders" className="ui-btn-ghost px-3 py-1.5 text-sm">
            Store orders CSV
          </a>
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-white">Site traffic</h2>
        {data.traffic.available ? (
          <>
            <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <StatCard label="Page views (7d)" value={data.traffic.views7d} />
              <StatCard label="Page views (30d)" value={data.traffic.views30d} />
              <StatCard label="Visitors (7d)" value={data.traffic.visitors7d} />
              <StatCard label="Visitors (30d)" value={data.traffic.visitors30d} />
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="panel-subtle overflow-x-auto px-4 py-2">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-xs uppercase tracking-wide text-zinc-400">
                      <th className="py-2 pr-4 font-medium">Top pages (30d)</th>
                      <th className="py-2 text-right font-medium">Views</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {data.traffic.topPages.length === 0 ? (
                      <tr>
                        <td className="py-2 text-zinc-500" colSpan={2}>
                          No page views yet.
                        </td>
                      </tr>
                    ) : (
                      data.traffic.topPages.map((row) => (
                        <tr key={row.path} className="text-zinc-300">
                          <td className="py-2 pr-4 font-mono text-xs">{row.path}</td>
                          <td className="py-2 text-right tabular-nums">{row.views}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <div className="panel-subtle overflow-x-auto px-4 py-2">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-xs uppercase tracking-wide text-zinc-400">
                      <th className="py-2 pr-4 font-medium">Top referrers (30d)</th>
                      <th className="py-2 text-right font-medium">Views</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {data.traffic.topReferrers.length === 0 ? (
                      <tr>
                        <td className="py-2 text-zinc-500" colSpan={2}>
                          No referrers yet.
                        </td>
                      </tr>
                    ) : (
                      data.traffic.topReferrers.map((row) => (
                        <tr key={row.referrer} className="text-zinc-300">
                          <td className="py-2 pr-4 font-mono text-xs">{row.referrer}</td>
                          <td className="py-2 text-right tabular-nums">{row.views}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : (
          <p className="rounded-lg border border-amber-500/30 bg-amber-950/25 px-4 py-3 text-sm text-amber-100">
            Traffic stats need the <code>page_views</code> migration. Apply{" "}
            <code>20261228023000_page_views.sql</code> in Supabase to enable them.
          </p>
        )}
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-white">Rolling activity</h2>
        <p className="mb-4 text-sm text-zinc-500">
          New rows in your database by window (signup emails, submissions, catalog entries).
        </p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          <StatCard label="Emails (7d)" value={data.activity.emails7d} />
          <StatCard label="Emails (30d)" value={data.activity.emails30d} />
          <StatCard label="Mix submissions (7d)" value={data.activity.mixes7d} />
          <StatCard label="Mix submissions (30d)" value={data.activity.mixes30d} />
          <StatCard label="Videos added (7d)" value={data.activity.videos7d} />
          <StatCard label="Videos added (30d)" value={data.activity.videos30d} />
          <StatCard label="Photo posts created (7d)" value={data.activity.photoPosts7d} />
          <StatCard label="Photo posts created (30d)" value={data.activity.photoPosts30d} />
          <StatCard label="Events added (30d)" value={data.activity.eventsAdded30d} />
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-white">Content inventory</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          <StatCard label="Emails (total)" value={inv.totalEmails} />
          <StatCard label="Mixes (total)" value={inv.totalMixes} />
          <StatCard label="Mixes pending" value={inv.pendingMixes} />
          <StatCard label="Homepage mix embeds" value={inv.featuredMixes} />
          <StatCard label="Mixes other status" value={inv.otherMixes} />
          <StatCard label="Videos published" value={inv.publishedVideos} />
          <StatCard label="Videos draft" value={inv.draftVideos} />
          <StatCard label="Photos published" value={inv.publishedPhotos} />
          <StatCard label="Photos draft" value={inv.draftPhotos} />
          <StatCard label="Events upcoming" value={inv.upcomingEvents} />
          <StatCard label="Events past" value={inv.pastEvents} />
        </div>
      </section>

      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-lg font-semibold text-white">Signups by source</h2>
          <a href="/admin/qr" className="ui-btn-ghost px-3 py-1.5 text-xs">
            Make a QR code
          </a>
        </div>
        {data.signups.enrichmentAvailable ? (
          <>
            <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <StatCard label="Signups with phone" value={data.signups.withPhone} />
              <StatCard label="SMS opt-ins" value={data.signups.smsOptIns} />
              <StatCard label="Sources tracked" value={data.signups.bySource.length} />
            </div>
            {data.signups.bySource.length === 0 ? (
              <p className="text-sm text-zinc-500">No signups yet.</p>
            ) : (
              <div className="panel-subtle overflow-x-auto px-4 py-2">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-xs uppercase tracking-wide text-zinc-400">
                      <th className="py-2 pr-4 font-medium">Source</th>
                      <th className="py-2 pr-4 text-right font-medium">Last 30d</th>
                      <th className="py-2 text-right font-medium">All time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {data.signups.bySource.map((row) => (
                      <tr key={row.source} className="text-zinc-300">
                        <td className="py-2 pr-4 font-mono text-xs">{row.source}</td>
                        <td className="py-2 pr-4 text-right tabular-nums">{row.last30d}</td>
                        <td className="py-2 text-right tabular-nums">{row.total}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        ) : (
          <p className="rounded-lg border border-amber-500/30 bg-amber-950/25 px-4 py-3 text-sm text-amber-100">
            Source tracking needs the <code>emails</code> enrichment migration. Apply{" "}
            <code>20260501170000_emails_signup_enrichment.sql</code> in Supabase to enable it.
          </p>
        )}
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-white">TLX Store sales</h2>
        {data.merch.available ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            <StatCard label="Orders (7d)" value={data.merch.orders7d} />
            <StatCard label="Orders (30d)" value={data.merch.orders30d} />
            <StatCard label="Revenue (7d)" value={formatMoney(data.merch.revenue7dCents)} />
            <StatCard label="Revenue (30d)" value={formatMoney(data.merch.revenue30dCents)} />
            <StatCard label="Awaiting fulfillment" value={data.merch.openOrders} />
          </div>
        ) : (
          <p className="rounded-lg border border-amber-500/30 bg-amber-950/25 px-4 py-3 text-sm text-amber-100">
            Store stats need the store migration. Apply <code>20260501190000_merch_store.sql</code> in
            Supabase to enable them.
          </p>
        )}
      </section>

      <section className="grid gap-8 lg:grid-cols-2">
        <div>
          <h2 className="mb-3 text-lg font-semibold text-white">Deployment</h2>
          <div className="panel-subtle divide-y divide-white/10 px-4 py-2">
            <BoolRow label="Production build on Vercel" ok={Boolean(rt.gitSha)} />
            <div className="flex justify-between gap-4 py-2 text-sm">
              <span className="text-zinc-400">Environment</span>
              <span className="font-mono text-xs text-zinc-200">{rt.vercelEnv ?? "—"}</span>
            </div>
            <div className="flex justify-between gap-4 py-2 text-sm">
              <span className="text-zinc-400">Git commit</span>
              <span className="font-mono text-xs text-zinc-200">{rt.gitSha?.slice(0, 7) ?? "—"}</span>
            </div>
            <div className="flex justify-between gap-4 py-2 text-sm">
              <span className="text-zinc-400">Host</span>
              <span className="truncate font-mono text-xs text-zinc-300">{rt.deploymentHost ?? "—"}</span>
            </div>
            <div className="flex justify-between gap-4 py-2 text-sm">
              <span className="text-zinc-400">Node</span>
              <span className="font-mono text-xs text-zinc-300">{rt.nodeEnv}</span>
            </div>
          </div>
        </div>

        <div>
          <h2 className="mb-3 text-lg font-semibold text-white">Integrations</h2>
          <div className="panel-subtle px-4 py-2">
            <BoolRow label="Public Supabase URL + anon key" ok={data.integrations.supabasePublicConfigured} />
            <BoolRow label="Service role (admin writes)" ok={data.integrations.serviceRoleConfigured} />
            <BoolRow label="Mux (optional uploads)" ok={data.integrations.muxConfigured} />
          </div>
          <p className="mt-3 text-xs leading-relaxed text-zinc-500">
            Public page views are counted on this site and shown in Site traffic above. Admin pages
            are not included.
          </p>
        </div>
      </section>

      <p className="text-xs text-zinc-600">
        Snapshot generated {new Date(data.generatedAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
        .
      </p>
    </div>
  );
}
