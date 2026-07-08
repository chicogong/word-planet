import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { getAllRootIds, getDuplicateDerivativeGroups } from "@/lib/roots";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const rootIds = getAllRootIds();
  const derivativeGroups = getDuplicateDerivativeGroups();
  const rootUrls = rootIds.map((id) => ({
    url: `${SITE_URL}/roots/${id}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));
  const derivativeUrls = derivativeGroups.map((group) => ({
    url: `${SITE_URL}/derivatives/${group.word}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.65,
  }));

  return [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/derivatives`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.75,
    },
    ...rootUrls,
    ...derivativeUrls,
  ];
}
