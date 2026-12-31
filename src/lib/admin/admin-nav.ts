import type { AdminSubnavLink } from "@/components/admin/admin-subnav";

export const MIXES_SUBNAV: AdminSubnavLink[] = [
  { href: "/admin/mixes", label: "Submissions" },
  { href: "/admin/mixes/homepage", label: "Homepage embeds" },
];

export const VIDEOS_SUBNAV: AdminSubnavLink[] = [
  { href: "/admin/videos", label: "Library" },
  { href: "/admin/videos/new", label: "Add video" },
];

export const PHOTOS_SUBNAV: AdminSubnavLink[] = [
  { href: "/admin/photos", label: "Posts" },
  { href: "/admin/photos/new", label: "Add post" },
];

export const EVENTS_SUBNAV: AdminSubnavLink[] = [
  { href: "/admin/events", label: "Events" },
  { href: "/admin/events/new", label: "Add event" },
];

export const MERCH_SUBNAV: AdminSubnavLink[] = [
  { href: "/admin/merch", label: "Products" },
  { href: "/admin/merch/new", label: "Add product" },
  { href: "/admin/merch/orders", label: "Orders" },
];
