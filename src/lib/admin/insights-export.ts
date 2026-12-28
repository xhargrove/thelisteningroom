import { formatMoney } from "@/lib/merch/format";
import type { AnalystInsightsPayload } from "@/lib/admin/load-analyst-insights";

export type InsightsExportRow = {
  section: string;
  metric: string;
  value: string;
};

export function insightsExportRows(data: AnalystInsightsPayload): InsightsExportRow[] {
  const rows: InsightsExportRow[] = [
    { section: "Report", metric: "Generated at", value: data.generatedAt },
    { section: "Traffic", metric: "Page views (7d)", value: String(data.traffic.views7d) },
    { section: "Traffic", metric: "Page views (30d)", value: String(data.traffic.views30d) },
    { section: "Traffic", metric: "Visitors (7d)", value: String(data.traffic.visitors7d) },
    { section: "Traffic", metric: "Visitors (30d)", value: String(data.traffic.visitors30d) },
    { section: "Activity", metric: "Emails (7d)", value: String(data.activity.emails7d) },
    { section: "Activity", metric: "Emails (30d)", value: String(data.activity.emails30d) },
    { section: "Activity", metric: "Mix submissions (7d)", value: String(data.activity.mixes7d) },
    { section: "Activity", metric: "Mix submissions (30d)", value: String(data.activity.mixes30d) },
    { section: "Activity", metric: "Videos added (7d)", value: String(data.activity.videos7d) },
    { section: "Activity", metric: "Videos added (30d)", value: String(data.activity.videos30d) },
    { section: "Activity", metric: "Photo posts (7d)", value: String(data.activity.photoPosts7d) },
    { section: "Activity", metric: "Photo posts (30d)", value: String(data.activity.photoPosts30d) },
    { section: "Activity", metric: "Events added (30d)", value: String(data.activity.eventsAdded30d) },
    { section: "Inventory", metric: "Emails (total)", value: String(data.inventory.totalEmails) },
    { section: "Inventory", metric: "Mixes (total)", value: String(data.inventory.totalMixes) },
    { section: "Inventory", metric: "Mixes pending", value: String(data.inventory.pendingMixes) },
    { section: "Inventory", metric: "Homepage mix embeds", value: String(data.inventory.featuredMixes) },
    { section: "Inventory", metric: "Videos published", value: String(data.inventory.publishedVideos) },
    { section: "Inventory", metric: "Videos draft", value: String(data.inventory.draftVideos) },
    { section: "Inventory", metric: "Photos published", value: String(data.inventory.publishedPhotos) },
    { section: "Inventory", metric: "Photos draft", value: String(data.inventory.draftPhotos) },
    { section: "Inventory", metric: "Events upcoming", value: String(data.inventory.upcomingEvents) },
    { section: "Inventory", metric: "Events past", value: String(data.inventory.pastEvents) },
    { section: "Signups", metric: "Signups with phone", value: String(data.signups.withPhone) },
    { section: "Signups", metric: "SMS opt-ins", value: String(data.signups.smsOptIns) },
    { section: "Store", metric: "Orders (7d)", value: String(data.merch.orders7d) },
    { section: "Store", metric: "Orders (30d)", value: String(data.merch.orders30d) },
    { section: "Store", metric: "Revenue (7d)", value: formatMoney(data.merch.revenue7dCents) },
    { section: "Store", metric: "Revenue (30d)", value: formatMoney(data.merch.revenue30dCents) },
    { section: "Store", metric: "Awaiting fulfillment", value: String(data.merch.openOrders) },
  ];

  for (const page of data.traffic.topPages) {
    rows.push({ section: "Top pages (30d)", metric: page.path, value: String(page.views) });
  }
  for (const referrer of data.traffic.topReferrers) {
    rows.push({
      section: "Top referrers (30d)",
      metric: referrer.referrer,
      value: String(referrer.views),
    });
  }
  for (const source of data.signups.bySource) {
    rows.push({
      section: "Signups by source",
      metric: source.source,
      value: `${source.last30d} last 30d / ${source.total} all time`,
    });
  }

  return rows;
}
