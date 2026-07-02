import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { getAllRootIds } from "@/lib/roots";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const rootIds = getAllRootIds();
  const rootUrls = rootIds.map((id) => ({
    url: `${SITE_URL}/roots/${id}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  return [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    ...rootUrls,
  ];
}
