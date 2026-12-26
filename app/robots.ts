import type { MetadataRoute } from "next"
import { toAbsoluteLandingUrl } from "@/lib/seo"

export default function robots(): MetadataRoute.Robots {
  return {
    // Cloudflare's managed robots.txt disallows AI training crawlers (GPTBot,
    // ClaudeBot, Google-Extended and others). An allow rule here would override
    // it for crawlers that follow the least restrictive rule.
    rules: [
      { userAgent: "*", allow: "/" },
      { userAgent: "PerplexityBot", allow: "/" },
      { userAgent: "ChatGPT-User", allow: "/" },
      { userAgent: "Bingbot", allow: "/" },
    ],
    sitemap: toAbsoluteLandingUrl("/sitemap.xml"),
  }
}
