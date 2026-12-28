import type { SupabaseClient } from "@supabase/supabase-js";

function isoDaysAgo(days: number): string {
  return new Date(Date.now() - days * 864e5).toISOString();
}

export type AnalystInsightsPayload = {
  loadError: string | null;
  generatedAt: string;
  runtime: {
    vercelEnv: string | null;
    gitSha: string | null;
    deploymentHost: string | null;
    nodeEnv: string;
  };
  integrations: {
    supabasePublicConfigured: boolean;
    serviceRoleConfigured: boolean;
    muxConfigured: boolean;
  };
  /** Rolling-window submission / creation counts */
  activity: {
    emails7d: number;
    emails30d: number;
    mixes7d: number;
    mixes30d: number;
    videos7d: number;
    videos30d: number;
    photoPosts7d: number;
    photoPosts30d: number;
    eventsAdded30d: number;
  };
  inventory: {
    totalEmails: number;
    totalMixes: number;
    pendingMixes: number;
    featuredMixes: number;
    /** Mixes neither pending nor featured (custom statuses, etc.) */
    otherMixes: number;
    publishedVideos: number;
    draftVideos: number;
    publishedPhotos: number;
    draftPhotos: number;
    upcomingEvents: number;
    pastEvents: number;
  };
  /** Mailing-list attribution (needs the emails enrichment migration; empty until applied). */
  signups: {
    bySource: { source: string; total: number; last30d: number }[];
    withPhone: number;
    smsOptIns: number;
    /** False when the enrichment columns are not in the database yet. */
    enrichmentAvailable: boolean;
  };
  /** Merch store sales (needs the merch migration; unavailable until applied). */
  merch: {
    available: boolean;
    orders7d: number;
    orders30d: number;
    revenue7dCents: number;
    revenue30dCents: number;
    openOrders: number;
  };
  /** Public page-view traffic (needs the page_views migration). */
  traffic: {
    available: boolean;
    views7d: number;
    views30d: number;
    visitors7d: number;
    visitors30d: number;
    topPages: { path: string; views: number }[];
    topReferrers: { referrer: string; views: number }[];
  };
};

const EMPTY_SIGNUPS: AnalystInsightsPayload["signups"] = {
  bySource: [],
  withPhone: 0,
  smsOptIns: 0,
  enrichmentAvailable: false,
};

const EMPTY_MERCH: AnalystInsightsPayload["merch"] = {
  available: false,
  orders7d: 0,
  orders30d: 0,
  revenue7dCents: 0,
  revenue30dCents: 0,
  openOrders: 0,
};

const EMPTY_TRAFFIC: AnalystInsightsPayload["traffic"] = {
  available: false,
  views7d: 0,
  views30d: 0,
  visitors7d: 0,
  visitors30d: 0,
  topPages: [],
  topReferrers: [],
};

async function loadMerchStats(
  supabase: SupabaseClient,
  d7: string,
  d30: string,
): Promise<AnalystInsightsPayload["merch"]> {
  const { data, error } = await supabase
    .from("orders")
    .select("amount_total, status, created_at")
    .gte("created_at", d30);
  const open = await supabase
    .from("orders")
    .select("*", { count: "exact", head: true })
    .eq("status", "paid");
  if (error || !data) return EMPTY_MERCH;

  let orders7d = 0;
  let revenue7dCents = 0;
  let revenue30dCents = 0;
  let orders30d = 0;
  for (const row of data as { amount_total: number; status: string; created_at: string }[]) {
    if (row.status === "refunded") continue;
    orders30d += 1;
    revenue30dCents += row.amount_total;
    if (row.created_at >= d7) {
      orders7d += 1;
      revenue7dCents += row.amount_total;
    }
  }
  return {
    available: true,
    orders7d,
    orders30d,
    revenue7dCents,
    revenue30dCents,
    openOrders: open.count ?? 0,
  };
}

async function loadSignupBreakdown(
  supabase: SupabaseClient,
  d30: string,
): Promise<AnalystInsightsPayload["signups"]> {
  const { data, error } = await supabase
    .from("emails")
    .select("source, phone, sms_opt_in, created_at")
    .order("created_at", { ascending: false })
    .limit(10000);

  if (error || !data) {
    return EMPTY_SIGNUPS;
  }

  const bySource = new Map<string, { total: number; last30d: number }>();
  let withPhone = 0;
  let smsOptIns = 0;

  for (const row of data as {
    source: string | null;
    phone: string | null;
    sms_opt_in: boolean | null;
    created_at: string;
  }[]) {
    const key = row.source?.trim() || "unknown";
    const entry = bySource.get(key) ?? { total: 0, last30d: 0 };
    entry.total += 1;
    if (row.created_at >= d30) entry.last30d += 1;
    bySource.set(key, entry);
    if (row.phone) withPhone += 1;
    if (row.sms_opt_in) smsOptIns += 1;
  }

  return {
    bySource: Array.from(bySource, ([source, v]) => ({ source, ...v })).sort(
      (a, b) => b.total - a.total,
    ),
    withPhone,
    smsOptIns,
    enrichmentAvailable: true,
  };
}

async function loadTrafficStats(
  supabase: SupabaseClient,
  d7: string,
  d30: string,
): Promise<AnalystInsightsPayload["traffic"]> {
  const { data, error } = await supabase
    .from("page_views")
    .select("path, referrer, visitor_id, created_at")
    .gte("created_at", d30)
    .order("created_at", { ascending: false })
    .limit(20000);

  if (error || !data) {
    return EMPTY_TRAFFIC;
  }

  const visitors7d = new Set<string>();
  const visitors30d = new Set<string>();
  const pages = new Map<string, number>();
  const referrers = new Map<string, number>();
  let views7d = 0;

  for (const row of data as {
    path: string;
    referrer: string | null;
    visitor_id: string;
    created_at: string;
  }[]) {
    visitors30d.add(row.visitor_id);
    pages.set(row.path, (pages.get(row.path) ?? 0) + 1);
    const referrer = row.referrer?.trim() || "Direct";
    referrers.set(referrer, (referrers.get(referrer) ?? 0) + 1);
    if (row.created_at >= d7) {
      views7d += 1;
      visitors7d.add(row.visitor_id);
    }
  }

  const rank = (entries: Map<string, number>) =>
    Array.from(entries, ([key, views]) => ({ key, views }))
      .sort((a, b) => b.views - a.views || a.key.localeCompare(b.key))
      .slice(0, 8);

  return {
    available: true,
    views7d,
    views30d: data.length,
    visitors7d: visitors7d.size,
    visitors30d: visitors30d.size,
    topPages: rank(pages).map(({ key, views }) => ({ path: key, views })),
    topReferrers: rank(referrers).map(({ key, views }) => ({ referrer: key, views })),
  };
}

function emptyPayload(message: string): AnalystInsightsPayload {
  const now = new Date().toISOString();
  return {
    loadError: message,
    generatedAt: now,
    runtime: {
      vercelEnv: process.env.VERCEL_ENV ?? null,
      gitSha: process.env.VERCEL_GIT_COMMIT_SHA ?? null,
      deploymentHost: process.env.VERCEL_URL ?? null,
      nodeEnv: process.env.NODE_ENV ?? "development",
    },
    integrations: {
      supabasePublicConfigured: Boolean(
        process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim(),
      ),
      serviceRoleConfigured: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()),
      muxConfigured: Boolean(
        process.env.MUX_TOKEN_ID?.trim() && process.env.MUX_TOKEN_SECRET?.trim(),
      ),
    },
    activity: {
      emails7d: 0,
      emails30d: 0,
      mixes7d: 0,
      mixes30d: 0,
      videos7d: 0,
      videos30d: 0,
      photoPosts7d: 0,
      photoPosts30d: 0,
      eventsAdded30d: 0,
    },
    inventory: {
      totalEmails: 0,
      totalMixes: 0,
      pendingMixes: 0,
      featuredMixes: 0,
      otherMixes: 0,
      publishedVideos: 0,
      draftVideos: 0,
      publishedPhotos: 0,
      draftPhotos: 0,
      upcomingEvents: 0,
      pastEvents: 0,
    },
    signups: EMPTY_SIGNUPS,
    merch: EMPTY_MERCH,
    traffic: EMPTY_TRAFFIC,
  };
}

export async function loadAnalystInsights(
  supabase: SupabaseClient,
): Promise<AnalystInsightsPayload> {
  const nowIso = new Date().toISOString();
  const d7 = isoDaysAgo(7);
  const d30 = isoDaysAgo(30);

  const [
    emailsRes,
    emails7Res,
    emails30Res,
    mixesRes,
    mixes7Res,
    mixes30Res,
    pendingRes,
    featuredRes,
    videosPubRes,
    videosDraftRes,
    videos7Res,
    videos30Res,
    photosPubRes,
    photosDraftRes,
    photos7Res,
    photos30Res,
    upcomingEvRes,
    pastEvRes,
    eventsCreated30Res,
    signups,
    merch,
    traffic,
  ] = await Promise.all([
    supabase.from("emails").select("*", { count: "exact", head: true }),
    supabase.from("emails").select("*", { count: "exact", head: true }).gte("created_at", d7),
    supabase.from("emails").select("*", { count: "exact", head: true }).gte("created_at", d30),
    supabase.from("dj_mixes").select("*", { count: "exact", head: true }),
    supabase.from("dj_mixes").select("*", { count: "exact", head: true }).gte("created_at", d7),
    supabase.from("dj_mixes").select("*", { count: "exact", head: true }).gte("created_at", d30),
    supabase.from("dj_mixes").select("*", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("dj_mixes").select("*", { count: "exact", head: true }).eq("status", "featured"),
    supabase.from("videos").select("*", { count: "exact", head: true }).eq("published", true),
    supabase.from("videos").select("*", { count: "exact", head: true }).eq("published", false),
    supabase.from("videos").select("*", { count: "exact", head: true }).gte("created_at", d7),
    supabase.from("videos").select("*", { count: "exact", head: true }).gte("created_at", d30),
    supabase.from("photos").select("*", { count: "exact", head: true }).eq("published", true),
    supabase.from("photos").select("*", { count: "exact", head: true }).eq("published", false),
    supabase.from("photos").select("*", { count: "exact", head: true }).gte("created_at", d7),
    supabase.from("photos").select("*", { count: "exact", head: true }).gte("created_at", d30),
    supabase.from("events").select("*", { count: "exact", head: true }).gte("event_date", nowIso),
    supabase.from("events").select("*", { count: "exact", head: true }).lt("event_date", nowIso),
    supabase.from("events").select("*", { count: "exact", head: true }).gte("created_at", d30),
    loadSignupBreakdown(supabase, d30),
    loadMerchStats(supabase, d7, d30),
    loadTrafficStats(supabase, d7, d30),
  ]);

  const errs = [
    emailsRes.error,
    emails7Res.error,
    emails30Res.error,
    mixesRes.error,
    mixes7Res.error,
    mixes30Res.error,
    pendingRes.error,
    featuredRes.error,
    videosPubRes.error,
    videosDraftRes.error,
    videos7Res.error,
    videos30Res.error,
    photosPubRes.error,
    photosDraftRes.error,
    photos7Res.error,
    photos30Res.error,
    upcomingEvRes.error,
    pastEvRes.error,
    eventsCreated30Res.error,
  ].filter(Boolean);

  if (errs.length > 0) {
    return emptyPayload(
      errs[0]?.message ??
        "Could not load analyst metrics. Check Supabase connection and RLS policies.",
    );
  }

  const totalMixes = mixesRes.count ?? 0;
  const pendingMixes = pendingRes.count ?? 0;
  const featuredMixes = featuredRes.count ?? 0;

  return {
    loadError: null,
    generatedAt: nowIso,
    runtime: {
      vercelEnv: process.env.VERCEL_ENV ?? null,
      gitSha: process.env.VERCEL_GIT_COMMIT_SHA ?? null,
      deploymentHost: process.env.VERCEL_URL ?? null,
      nodeEnv: process.env.NODE_ENV ?? "development",
    },
    integrations: {
      supabasePublicConfigured: Boolean(
        process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim(),
      ),
      serviceRoleConfigured: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()),
      muxConfigured: Boolean(
        process.env.MUX_TOKEN_ID?.trim() && process.env.MUX_TOKEN_SECRET?.trim(),
      ),
    },
    activity: {
      emails7d: emails7Res.count ?? 0,
      emails30d: emails30Res.count ?? 0,
      mixes7d: mixes7Res.count ?? 0,
      mixes30d: mixes30Res.count ?? 0,
      videos7d: videos7Res.count ?? 0,
      videos30d: videos30Res.count ?? 0,
      photoPosts7d: photos7Res.count ?? 0,
      photoPosts30d: photos30Res.count ?? 0,
      eventsAdded30d: eventsCreated30Res.count ?? 0,
    },
    inventory: {
      totalEmails: emailsRes.count ?? 0,
      totalMixes,
      pendingMixes,
      featuredMixes,
      otherMixes: Math.max(0, totalMixes - pendingMixes - featuredMixes),
      publishedVideos: videosPubRes.count ?? 0,
      draftVideos: videosDraftRes.count ?? 0,
      publishedPhotos: photosPubRes.count ?? 0,
      draftPhotos: photosDraftRes.count ?? 0,
      upcomingEvents: upcomingEvRes.count ?? 0,
      pastEvents: pastEvRes.count ?? 0,
    },
    signups,
    merch,
    traffic,
  };
}
