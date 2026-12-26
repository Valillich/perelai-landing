import { buildPricingMarkdown } from "@/lib/machine-readable"

export const dynamic = "force-static"

export function GET() {
  return new Response(buildPricingMarkdown(), {
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      // For agents. Search results should lead to /pricing.
      "x-robots-tag": "noindex",
      "cache-control": "public, max-age=0, s-maxage=3600",
    },
  })
}
