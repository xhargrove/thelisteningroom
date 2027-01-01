/** Public discovery links. Admin stays off this list and remains at /admin. */
export const PUBLIC_NAV = [
  { href: "/", label: "Home" },
  { href: "/events", label: "Events" },
  { href: "/mixes", label: "Mixes" },
  { href: "/videos", label: "Videos" },
  { href: "/photos", label: "Photos" },
  { href: "/merch", label: "Store" },
] as const;

export function isPublicNavActive(pathname: string, href: string): boolean {
  return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
}
