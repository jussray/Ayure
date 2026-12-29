import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: "https://www.ayure.us" }, { url: "https://www.ayure.us/join" }];
}
