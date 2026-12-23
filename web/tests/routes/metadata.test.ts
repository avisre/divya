import { describe, expect, it } from "vitest";
import robots from "../../app/robots";
import sitemap from "../../app/sitemap";

describe("route metadata", () => {
  it("disallows crawling on the entire website and omits the sitemap link", () => {
    const result = robots();
    const rules = Array.isArray(result.rules) ? result.rules : [result.rules];
    expect(rules[0]).toEqual({ userAgent: "*", disallow: "/" });
    expect(result.sitemap).toBeUndefined();
  });

  it("does not expose an XML directory of crawlable pages", () => {
    expect(sitemap()).toEqual([]);
  });
});
