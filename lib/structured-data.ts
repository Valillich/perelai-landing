import { PUBLISHED_LOCALES, type PublishedLocale } from "@/i18n/locales"
import { toAbsoluteLandingUrl } from "@/lib/seo"

type JsonLdNode = Record<string, unknown>

const ORGANIZATION_ID = `${toAbsoluteLandingUrl("/")}#organization`
const WEBSITE_ID = `${toAbsoluteLandingUrl("/")}#website`

export function toJsonLdDocument(nodes: JsonLdNode[]): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@graph": nodes,
  }
}

export function getOrganizationJsonLd(): JsonLdNode {
  return {
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: "Perelai",
    url: toAbsoluteLandingUrl("/"),
    logo: toAbsoluteLandingUrl("/brand/perelai-icon-512.png"),
  }
}

/** One node for the whole site, so its languages do not change from page to page. */
export function getWebSiteJsonLd(): JsonLdNode {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: "Perelai",
    url: toAbsoluteLandingUrl("/"),
    inLanguage: [...PUBLISHED_LOCALES],
    publisher: { "@id": ORGANIZATION_ID },
  }
}

export function getWebPageJsonLd({
  locale,
  url,
  name,
  description,
}: {
  locale: PublishedLocale
  url: string
  name: string
  description: string
}): JsonLdNode {
  return {
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name,
    description,
    inLanguage: locale,
    isPartOf: { "@id": WEBSITE_ID },
    publisher: { "@id": ORGANIZATION_ID },
  }
}

export function getSoftwareApplicationJsonLd({
  locale,
  url,
  description,
  featureList,
}: {
  locale: PublishedLocale
  url: string
  description: string
  featureList?: string[]
}): JsonLdNode {
  const node: JsonLdNode = {
    "@type": "SoftwareApplication",
    name: "Perelai",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    url,
    inLanguage: locale,
    description,
  }

  if (featureList && featureList.length > 0) {
    node.featureList = featureList
  }

  return node
}

export function getBreadcrumbListJsonLd(
  items: Array<{ name: string; url: string }>,
): JsonLdNode {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  }
}

export function getFaqPageJsonLd(
  faqs: Array<{ question: string; answer: string }>,
): JsonLdNode {
  return {
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  }
}

