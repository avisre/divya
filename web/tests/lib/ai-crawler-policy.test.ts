import { describe, expect, it } from "vitest";
import robots from "../../app/robots";
import { AI_CRAWLER_AGENTS } from "../../lib/aiCrawlers";
// @ts-expect-error -- plain JS backend module, no type declarations
import { AI_CRAWLER_AGENTS as SERVER_AGENTS, isAiCrawler } from "../../../backend/src/middleware/aiCrawlerBlock.js";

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

  it("refuses training crawlers and scrapers", () => {
    for (const ua of [
      "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.4; +https://openai.com/gptbot)",
      "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +claudebot@anthropic.com)",
      "meta-externalagent/1.1 (+https://developers.facebook.com/docs/sharing/webmasters/crawler)",
      "CCBot/2.0 (https://commoncrawl.org/faq/)",
      "Mozilla/5.0 (compatible; Bytespider; spider-feedback@bytedance.com)",
      "Scrapy/2.11 (+https://scrapy.org)"
    ]) {
      expect(isAiCrawler(ua)).toBe(true);
    }
  });

  it("lets browsers, search engines, AI search and the app's own server calls through", () => {
    for (const ua of [
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36",
      "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
      "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)",
      "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot)",
      "Mozilla/5.0 (compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)",
      "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ChatGPT-User/1.0; +https://openai.com/bot)",
      "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
      "node",
      ""
    ]) {
      expect(isAiCrawler(ua)).toBe(false);
    }
  });
});
