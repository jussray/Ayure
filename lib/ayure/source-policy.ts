/** Source-level directory only. This is not a feed, affiliate approval, or listing license. */
type DiscoverySource = Readonly<{
  name: string;
  publisher: string;
  category: "Property research" | "Hotels & stays";
  description: string;
  href: `https://${string}`;
  checkedOn: string;
  mode: "directory-link-only";
  inventory: false;
  booking: false;
  commission: false;
  ingestion: false;
}>;

const directoryOnly = {
  mode: "directory-link-only", checkedOn: "2026-12-29",
  inventory: false, booking: false, commission: false, ingestion: false,
} as const;

// Static exact destinations. Never accept URLs from searches or third-party inputs.
export const publicDiscoverySources = [
  {
    ...directoryOnly,
    name: "Federal property resources", publisher: "U.S. Department of Housing and Urban Development",
    category: "Property research", href: "https://www.hud.gov/helping-americans/homes-for-sale",
    description: "Official links to federal property-sale resources. Research directly with the original agency.",
  },
  {
    ...directoryOnly,
    name: "Housing market research", publisher: "U.S. Census Bureau",
    category: "Property research", href: "https://www.census.gov/programs-surveys/acs/data/data-via-api.html",
    description: "Official resources for aggregate housing research; not individual property records or current availability.",
  },
  {
    ...directoryOnly,
    name: "Pennsylvania places to stay", publisher: "Pennsylvania Tourism Office",
    category: "Hotels & stays", href: "https://www.visitpa.com/stay/",
    description: "Explore the state's tourism resources for lodging, hotels, resorts and other stays directly at the source.",
  },
] as const satisfies readonly DiscoverySource[];
