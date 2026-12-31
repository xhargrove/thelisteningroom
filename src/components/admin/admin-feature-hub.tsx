import Link from "next/link";
import type { AdminDashboardStats } from "@/lib/admin/load-dashboard";

const features: {
  href: string;
  title: string;
  description: string;
  stat?: (stats: AdminDashboardStats) => string;
}[] = [
  {
    href: "/admin/emails",
    title: "Emails",
    description: "Review the signup list and export addresses.",
    stat: (stats) => `${stats.totalEmails} collected`,
  },
  {
    href: "/admin/mixes/homepage",
    title: "Homepage mixes",
    description: "Embed Mixcloud, SoundCloud, and YouTube sets on the homepage.",
    stat: (stats) => `${stats.publishedEmbeds} published`,
  },
  {
    href: "/admin/mixes",
    title: "Mix submissions",
    description: "Review public DJ mix submissions.",
    stat: (stats) => `${stats.pendingMixes} pending`,
  },
  {
    href: "/admin/videos",
    title: "Videos",
    description: "Publish and edit clips on the public videos page.",
    stat: (stats) => `${stats.publishedVideos} published`,
  },
  {
    href: "/admin/videos/new",
    title: "Add video",
    description: "Upload a file or add a video by URL.",
  },
  {
    href: "/admin/photos",
    title: "Photo posts",
    description: "Edit gallery posts and upload a showcase photo for each link.",
    stat: (stats) => `${stats.publishedPhotos} published`,
  },
  {
    href: "/admin/photos/new",
    title: "Add photo post",
    description: "Create a new gallery post with a link and showcase photo.",
  },
  {
    href: "/admin/events",
    title: "Events",
    description: "Edit, reorder, and remove upcoming events.",
    stat: (stats) => `${stats.upcomingEvents} upcoming`,
  },
  {
    href: "/admin/events/new",
    title: "Add event",
    description: "Create a new event with date, flyer, and RSVP link.",
  },
  {
    href: "/admin/merch",
    title: "Store products",
    description: "Manage products, sizes, stock, and shop visibility.",
  },
  {
    href: "/admin/merch/new",
    title: "Add product",
    description: "Add a new TLX Store product.",
  },
  {
    href: "/admin/merch/orders",
    title: "Store orders",
    description: "Fulfill paid orders for shipping or event pickup.",
  },
  {
    href: "/admin/qr",
    title: "QR codes",
    description: "Make tagged signup QR codes for flyers and events.",
  },
  {
    href: "/admin/analyst",
    title: "Insights",
    description: "See traffic, growth, and download CSV or PDF reports.",
  },
];

export function AdminFeatureHub({ stats }: { stats: AdminDashboardStats }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {features.map((feature) => (
        <li key={feature.href}>
          <Link
            href={feature.href}
            className="panel-subtle flex h-full flex-col px-4 py-4 transition hover:border-white/25 hover:bg-white/[0.05]"
          >
            <span className="text-base font-semibold text-white">{feature.title}</span>
            <span className="mt-1 text-sm leading-relaxed text-zinc-400">{feature.description}</span>
            {feature.stat ? (
              <span className="mt-3 text-xs font-medium uppercase tracking-wide text-zinc-500">
                {feature.stat(stats)}
              </span>
            ) : null}
          </Link>
        </li>
      ))}
    </ul>
  );
}
