// Praarthana refuses automated crawling across its website and API.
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
  "Panscient",
  "Googlebot",
  "GoogleOther",
  "Bingbot",
  "BingPreview",
  "Applebot",
  "DuckDuckBot",
  "YandexBot",
  "Baiduspider",
  "Yahoo! Slurp",
  "Qwantbot",
  "MojeekBot",
  "PetalBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "OpenAI",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "meta-webindexer",
  "meta-externalfetcher",
  "meta-externalads",
  "facebookexternalhit",
  "Facebot",
  "HatchFeed",
  "ExaSearchBot",
  "ShapBot",
  "AhrefsBot",
  "SemrushBot",
  "MJ12bot",
  "DotBot",
  "DataForSeoBot",
  "HeadlessChrome",
  "Playwright",
  "Puppeteer",
  "Selenium",
  "python-requests",
  "python-httpx",
  "curl/",
  "Wget/",
  "Go-http-client",
  "Codex",
  "MCPRadarBot",
  "Glama"
];

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const AI_CRAWLER_RE = new RegExp(AI_CRAWLER_AGENTS.map(escapeRegExp).join("|"), "i");

// Catch newly named bots and common automation libraries as well.
const AUTOMATION_RE = /bot|crawler|spider|scraper|headless|phantomjs|lighthouse|python[- ]|httpx|aiohttp|libwww-perl/i;

export function isAiCrawler(userAgent) {
  const agent = String(userAgent || "").trim();
  return !agent || AI_CRAWLER_RE.test(agent) || AUTOMATION_RE.test(agent);
}

export function blockAiCrawlers(req, res, next) {
  res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive, nosnippet, noimageindex");
  const path = req.path.toLowerCase();
  // The small robots response and operational health probes must stay available.
  if (path === "/robots.txt" || ["/health", "/health/live", "/health/ready"].includes(path)) {
    return next();
  }

  const agent = String(req.headers["user-agent"] || "");
  // Node is used by our own Next server to call the backend API.
  const nonBrowserPageClient = /^(?:node|undici|okhttp(?:\/.*)?)$/i.test(agent)
    && !path.startsWith("/api/");

  if (isAiCrawler(agent) || nonBrowserPageClient) {
    res.setHeader("Cache-Control", "private, no-store");
    return res.status(403).type("text/plain").send("Automated access is not permitted.");
  }

  return next();
}

// Only accept bundled audio as a same-origin media request from our player.
// Older browsers may omit Fetch Metadata, so use the prayer page referrer.
export function requirePrayerAudioPlayer(req, res, next) {
  const site = req.headers["sec-fetch-site"];
  const destination = req.headers["sec-fetch-dest"];
  let allowed = site === "same-origin" && destination === "audio";
  if (!site && !destination) {
    try {
      const referrer = new URL(req.headers.referer || "");
      allowed = referrer.host.toLowerCase() === String(req.headers.host || "").toLowerCase()
        && referrer.pathname.startsWith("/prayers/");
    } catch {
      allowed = false;
    }
  }
  if (!allowed) {
    res.setHeader("Cache-Control", "private, no-store");
    return res.status(403).type("text/plain").send("Play prayer audio from the prayer page.");
  }
  return next();
}
