import createNextIntlPlugin from "next-intl/plugin"

/** @type {import('next').NextConfig} */
/**
 * One reference instant per build for every product mock: noon UTC on the
 * 15th of the build month (`lib/mock-reference.ts`). Inlined into server and
 * client bundles so hydration matches; set PERELAI_MOCK_REFERENCE to pin it.
 */
const now = process.env.PERELAI_MOCK_REFERENCE ? new Date(process.env.PERELAI_MOCK_REFERENCE) : new Date()
if (Number.isNaN(now.getTime())) throw new Error(`Invalid PERELAI_MOCK_REFERENCE: ${process.env.PERELAI_MOCK_REFERENCE}`)
const mockReference = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 15, 12)).toISOString()

const nextConfig = {
  env: { PERELAI_MOCK_REFERENCE: mockReference },
  output: "standalone",
  trailingSlash: false,
  // Static routes must not gain a random Next build identifier: DVC7 compares
  // the emitted `/install` HTML across consecutive production builds.
  generateBuildId: async () => "perelai-landing-static",
  async redirects() {
    const aliases = ["for-hair-colorists", "for-colorists"]
    // English is the unprefixed "" route.
    const prefixes = ["", "/uk", "/pl", "/ru", "/es", "/fr", "/de", "/pt", "/tr"]

    const nicheRedirects = prefixes.flatMap((prefix) =>
      aliases.map((alias) => ({
        source: `${prefix}/${alias}`,
        destination: `${prefix}/for-independent-colorists`,
        permanent: true,
      })),
    )

    // Legal compatibility aliases per 00_README_execution_plan.md §1
    const legalRedirectMappings = [
      { source: "terms", destination: "legal/terms" },
      { source: "privacy", destination: "legal/privacy" },
      { source: "refund-policy", destination: "legal/billing" },
      { source: "legal/refund-policy", destination: "legal/billing" },
    ]

    const legalRedirects = prefixes.flatMap((prefix) =>
      legalRedirectMappings.map((mapping) => ({
        source: `${prefix}/${mapping.source}`,
        destination: `${prefix}/${mapping.destination}`,
        permanent: true,
      })),
    )

    return [...nicheRedirects, ...legalRedirects]
  },
}

const withNextIntl = createNextIntlPlugin()

export default withNextIntl(nextConfig)
