// Refuses AI training crawlers and bulk scrapers with a 403 before any page is
// rendered or any API route runs. robots.txt (web/app/robots.ts) names the same
// agents, but it is only a request a crawler can ignore. On 2026-12-17 GPTBot
// crawled ~1,000 pages in 18 minutes (~100 MB of Render bandwidth in one hour).
//
// AI search indexers (OAI-SearchBot, PerplexityBot, Claude-SearchBot) and
// assistants fetching a page for a user (ChatGPT-User, Claude-User) are NOT
// listed, so AI answers can still find and cite the site. Neither are search
// engines or link-preview fetchers (Googlebot, Bingbot, facebookexternalhit).
//
// web/tests/ai-crawler-policy.test.ts keeps this list and robots.ts in sync.
export const AI_CRAWLER_AGENTS = [
  "GPTBot",
  "ClaudeBot",
  "anthropic-ai",
  "Claude-Web",
  "CCBot",
  "Google-Extended",
  "Applebot-Extended",
  "meta-externalagent",
  "FacebookBot",
  "Bytespider",
  "Amazonbot",
  "cohere-ai",
  "cohere-training-data-crawler",
  "AI2Bot",
  "Ai2Bot-Dolma",
  "Diffbot",
  "omgili",
  "omgilibot",
  "Webzio-Extended",
  "Timpibot",
  "ImagesiftBot",
  "img2dataset",
  "LAIONDownloader",
  "laion-huggingface-processor",
  "DeepSeekBot",
  "MistralAI-Training",
  "xAI-Grok",
  "GrokBot",
  "QwenBot",
  "TongyiBot",
  "ERNIEBot",
  "ChatGLM-Spider",
  "Hunyuan",
  "DoubaoBot",
  "KimiBot",
  "MoonshotBot",
  "PanguBot",
  "YiyanBot",
  "Kangaroo Bot",
  "ICC-Crawler",
  "Cotoyogi",
  "SBIntuitionsBot",
  "Brightbot",
  "VelenPublicWebCrawler",
  "FriendlyCrawler",
  "YandexAdditional",
  "YandexAdditionalBot",
  "TikTokSpider",
  "Scrapy",
  "FirecrawlAgent",
  "Crawl4AI",
  "ApifyBot",
  "ApifyWebsiteContentCrawler",
  "MyCentralAIScraperBot",
  "Crawlspace",
  "Panscient"
];

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const AI_CRAWLER_RE = new RegExp(AI_CRAWLER_AGENTS.map(escapeRegExp).join("|"), "i");

export function isAiCrawler(userAgent) {
  return AI_CRAWLER_RE.test(String(userAgent || ""));
}

export function blockAiCrawlers(req, res, next) {
  // robots.txt stays readable so a crawler can see that it is refused.
  if (req.path === "/robots.txt" || !isAiCrawler(req.headers["user-agent"])) {
    return next();
  }
  res.setHeader("Cache-Control", "no-store");
  return res.status(403).type("text/plain").send("Automated access by AI crawlers is not permitted.");
}
