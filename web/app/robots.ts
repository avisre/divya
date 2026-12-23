import type { MetadataRoute } from "next";
import { AI_CRAWLER_AGENTS } from "../lib/aiCrawlers";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", disallow: "/" },
      { userAgent: AI_CRAWLER_AGENTS, disallow: "/" }
    ]
  };
}
