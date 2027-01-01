export type HomePlatformStat = {
  label: string;
  value: string;
};

/** Homepage hero stats requested for public display. */
export const HOME_PLATFORM_STATS: HomePlatformStat[] = [
  { value: "100+", label: "Verified DJs" },
  { value: "1M+", label: "Views on YouTube" },
  { value: "500k", label: "on Instagram" },
];
