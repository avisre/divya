import type { MetadataRoute } from "next";
import { SITE_URL } from "../lib/env";
import { AI_CRAWLER_AGENTS } from "../lib/aiCrawlers";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/learn", "/plans", "/prayers", "/temple", "/pujas", "/contact-us", "/privacy", "/terms", "/sitemap"],
        disallow: [
          "/login",
          "/register",
          "/forgot-password",
          "/reset-password",
          "/onboarding",
          "/home",
          "/bookings",
          "/profile",
          "/contact",
          "/shared-prayer",
          "/sessions",
          "/videos"
        ]
      },
      {
        userAgent: AI_CRAWLER_AGENTS,
        disallow: "/"
      }
    ],
    sitemap: `${SITE_URL}/sitemap.xml`
  };
}
