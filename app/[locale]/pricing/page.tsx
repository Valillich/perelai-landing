import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { PricingPage } from "@/components/pricing/pricing-page"
import { JsonLd } from "@/components/seo/json-ld"
import { isPublishedLocale, PUBLISHED_LOCALES } from "@/i18n/locales"
import { localizePath } from "@/i18n/paths"
import { buildLocalizedPageMetadata, toAbsoluteLandingUrl } from "@/lib/seo"
import { getWebPageJsonLd, toJsonLdDocument } from "@/lib/structured-data"

type PageProps = { params: Promise<{ locale: string }> }

export function generateStaticParams() {
  return PUBLISHED_LOCALES.map((locale) => ({ locale }))
}

export const dynamicParams = false

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params
  if (!isPublishedLocale(locale)) return {}

  const t = await getTranslations({ locale, namespace: "pricing.meta" })
  return buildLocalizedPageMetadata({
    locale,
    pathname: "/pricing",
    title: t("title"),
    description: t("description"),
  })
}

export default async function PricingPageRoute({ params }: PageProps) {
  const { locale } = await params
  if (!isPublishedLocale(locale)) notFound()

  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: "pricing.meta" })
  const schema = toJsonLdDocument([
    getWebPageJsonLd({
      locale,
      url: toAbsoluteLandingUrl(localizePath(locale, "/pricing")),
      name: t("title"),
      description: t("description"),
    }),
  ])

  return (
    <>
      <PricingPage locale={locale} />
      <JsonLd data={schema} />
    </>
  )
}
