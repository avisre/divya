import { describe, expect, it, vi } from "vitest";
import robots from "../../app/robots";
import { AI_CRAWLER_AGENTS } from "../../lib/aiCrawlers";
// @ts-expect-error -- plain JS backend module, no type declarations
import { AI_CRAWLER_AGENTS as SERVER_AGENTS, isAiCrawler, blockAiCrawlers, requirePrayerAudioPlayer } from "../../../backend/src/middleware/aiCrawlerBlock.js";

describe("AI crawler policy", () => {
  it("robots.txt and the server 403 list name the same agents", () => {
    expect(AI_CRAWLER_AGENTS).toEqual(SERVER_AGENTS);
  });

  it("robots.txt disallows every listed agent", () => {
    const rules = [robots().rules].flat();
    const deny = rules.find((rule) => Array.isArray(rule.userAgent));
    expect(deny?.userAgent).toEqual(AI_CRAWLER_AGENTS);
    expect(deny?.disallow).toBe("/");
  });

  it("refuses training, search, assistant and generic crawlers", () => {
    for (const ua of [
      "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.4; +https://openai.com/gptbot)",
      "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +claudebot@anthropic.com)",
      "meta-externalagent/1.1 (+https://developers.facebook.com/docs/sharing/webmasters/crawler)",
      "CCBot/2.0 (https://commoncrawl.org/faq/)",
      "Mozilla/5.0 (compatible; Bytespider; spider-feedback@bytedance.com)",
      "Scrapy/2.11 (+https://scrapy.org)",
      "Mozilla/5.0 (compatible; Googlebot/2.1)",
      "Mozilla/5.0 (compatible; bingbot/2.0)",
      "Mozilla/5.0 (compatible; meta-webindexer/1.1)",
      "Mozilla/5.0 (compatible; OAI-SearchBot/1.4)",
      "ChatGPT-User/1.0",
      "Claude-User",
      "PerplexityBot",
      "UnknownCrawler",
      "HeadlessChrome/131.0",
      "",
      "curl/8.0"
    ]) {
      expect(isAiCrawler(ua)).toBe(true);
    }
  });

  it("lets browsers and the app's own server and Android API calls through", () => {
    for (const ua of [
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36",
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile Safari/604.1",
      "node",
      "okhttp/4.12.0",
      "Stripe/1.0"
    ]) {
      expect(isAiCrawler(ua)).toBe(false);
    }
  });
  it("blocks identified bots before rendering while leaving robots and health available", () => {
    for (const [path, agent, permitted] of [
      ["/", "meta-webindexer/1.1", false],
      ["/api/prayer-audio/gayatri_mantra", "OAI-SearchBot/1.4", false],
      ["/_next/static/example.js", "Googlebot", false],
      ["/login", "", false],
      ["/robots.txt", "Googlebot", true],
      ["/health/live", "", true],
      ["/api/prayers", "node", true],
      ["/api/auth/me", "okhttp/4.12.0", true],
      ["/", "node", false]
    ] as const) {
      const next = vi.fn();
      const res = { setHeader: vi.fn(), status: vi.fn().mockReturnThis(), type: vi.fn().mockReturnThis(), send: vi.fn() };
      blockAiCrawlers({ path, headers: { "user-agent": agent } }, res, next);
      expect(res.setHeader).toHaveBeenCalledWith("X-Robots-Tag", expect.stringContaining("noindex"));
      if (permitted) expect(next).toHaveBeenCalledOnce();
      else expect(res.status).toHaveBeenCalledWith(403);
    }
  });

  it("allows same-origin audio playback and denies direct or cross-site downloads", () => {
    for (const [headers, permitted] of [
      [{ "sec-fetch-site": "same-origin", "sec-fetch-dest": "audio" }, true],
      [{ host: "www.praarthana.com", referer: "https://www.praarthana.com/prayers/gayatri-mantra" }, true],
      [{}, false],
      [{ "sec-fetch-site": "cross-site", "sec-fetch-dest": "audio" }, false],
      [{ "sec-fetch-site": "same-origin", "sec-fetch-dest": "document" }, false],
      [{ host: "www.praarthana.com", referer: "https://unrelated.example/prayers/gayatri-mantra" }, false]
    ] as const) {
      const next = vi.fn();
      const res = { setHeader: vi.fn(), status: vi.fn().mockReturnThis(), type: vi.fn().mockReturnThis(), send: vi.fn() };
      requirePrayerAudioPlayer({ headers }, res, next);
      if (permitted) expect(next).toHaveBeenCalledOnce();
      else expect(res.status).toHaveBeenCalledWith(403);
    }
  });
});
