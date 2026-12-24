import {existsSync, readFileSync, writeFileSync} from "node:fs"
import {resolve, dirname} from "node:path"
import {fileURLToPath} from "node:url"
import {pathToFileURL} from "node:url"
import {isDeepStrictEqual} from "node:util"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const appRoot = resolve(root, process.env.PERELAI_APP_REPO ?? "../beauty-finance")
const target = process.env.VERIFY_COMMERCIAL_CATALOG_PATH ?? resolve(root, "data/commercial-offers.generated.json")
const sourcePath = resolve(appRoot, "libs/core/src/billing/public-offers.ts")
const source = existsSync(sourcePath) ? await import(pathToFileURL(sourcePath).href) : undefined
if (!source && process.argv.includes("--write")) throw new Error("App commercial source is required for generation")
const catalog = source ? source.getPublicOfferCatalog() : JSON.parse(readFileSync(target, "utf8"))
const serialized = `${JSON.stringify(catalog, null, 2)}\n`
const policy = readFileSync(resolve(root, "docs/commercial-policy.md"), "utf8")
// CF-17. The app owns the country prices; this file is its generated copy.
const regionalTarget = process.env.VERIFY_REGIONAL_PRICES_PATH ?? resolve(root, "data/regional-prices.v1.json")
const regionalPath = resolve(appRoot, "libs/core/src/billing/regional-prices.ts")
const regionalSource = existsSync(regionalPath) ? await import(pathToFileURL(regionalPath).href) : undefined
if (source && typeof regionalSource?.getRegionalPriceCatalog !== "function") {
  throw new Error(`App at ${appRoot} has no getRegionalPriceCatalog() in libs/core/src/billing/regional-prices.ts. ` +
    "Set PERELAI_APP_REPO to an app checkout with regional prices")
}
const schedule = regionalSource ? regionalSource.getRegionalPriceCatalog() : JSON.parse(readFileSync(regionalTarget, "utf8"))
const serializedSchedule = `${JSON.stringify(schedule, null, 2)}\n`
const sameKeys = (value, keys) => isDeepStrictEqual(Object.keys(value ?? {}).sort(), [...keys].sort())
if (!sameKeys(schedule, ["revision", "baseRevision", "markets"]) || !sameKeys(schedule.markets, ["US", "UA", "CA", "AU"])) throw new Error("Unsupported regional price schema")
if (schedule.baseRevision !== catalog.sourceRevision) throw new Error("Regional prices belong to another commercial revision")
if (/paddle|checkout|customer|subscription|https?:|(?:pri|pro|ctm)_[a-z0-9]/i.test(serializedSchedule)) throw new Error("Provider data in regional prices")
const regionalRow = policy.split("\n").find(line => line.startsWith("| CF-17 |"))
if (!regionalRow?.includes(`[${schedule.revision}]`)) throw new Error("Missing CF-17 price schedule")
for (const [country, market] of Object.entries(schedule.markets)) {
  if (!sameKeys(market, ["currency", "taxMode", "SOLO_MONTHLY", "STUDIO_MONTHLY"]) || !["ADDED", "INCLUDED"].includes(market.taxMode) ||
    ![market.SOLO_MONTHLY, market.STUDIO_MONTHLY].every(amount => Number.isInteger(amount) && amount > 0)) throw new Error(`Unsupported regional price schema: ${country}`)
  // The owner approves amounts in the CF-17 row, so a new app price needs a new row first.
  const approved = `${country} ${market.currency} ${market.SOLO_MONTHLY / 100} / ${market.STUDIO_MONTHLY / 100}`
  if (!regionalRow.split(/[·|]/).some(part => part.trim() === approved)) throw new Error(`Regional price is not approved in CF-17: ${approved}`)
}
if (catalog.offers.some(offer => schedule.markets.US.currency !== offer.baseCurrency || schedule.markets.US[offer.offerCode] !== offer.canonicalAmountMinor)) throw new Error("US regional price differs from the base offer")
if (catalog.schemaVersion !== 1 || catalog.sourceRevision !== "launch-20260906.1") throw new Error("Unsupported commercial revision")
if (Object.keys(catalog).some(key => !["schemaVersion", "sourceRevision", "offers"].includes(key))) throw new Error("Unsupported commercial schema")
if (/paddle|checkout|customer|subscription|https?:|(?:pri|pro|ctm)_[a-z0-9]/i.test(serialized)) throw new Error("Provider data in public catalog")
if (JSON.stringify(catalog.offers.map(offer => offer.offerCode)) !== JSON.stringify(["SOLO_MONTHLY", "STUDIO_MONTHLY"])) throw new Error("Unapproved public offers")
for (const [index, offer] of catalog.offers.entries()) {
  const expectedPlan = ["SOLO", "STUDIO"][index]
  const allowedKeys = ["offerCode", "planCode", "billingInterval", "canonicalAmountMinor", "baseCurrency", "automaticCurrencyConversion", "taxPresentationPolicy", "regionalPricingPolicy", "publicStatus", "audience", "approvedCopyKey", "performerLimit"]
  if (Object.keys(offer).some(key => !allowedKeys.includes(key)) || offer.planCode !== expectedPlan ||
    offer.approvedCopyKey !== `pricing.plans.${expectedPlan.toLowerCase()}`) throw new Error("Unsupported public offer schema")
  if (offer.canonicalAmountMinor !== [1900, 2900][index] || offer.performerLimit !== [1, 5][index] ||
    offer.billingInterval !== "MONTH" || offer.baseCurrency !== "USD" || offer.automaticCurrencyConversion !== true ||
    offer.taxPresentationPolicy !== "LOCATION_BASED" || offer.regionalPricingPolicy !== "NONE" ||
    offer.publicStatus !== "VISIBLE" || offer.audience !== "PUBLIC") throw new Error("Unapproved commercial facts")
  const approvalRow = policy.split("\n").find(line => line.startsWith(`| CF-0${index + 7} |`))
  if (!approvalRow?.includes("| APPROVED POLICY |")) throw new Error("Missing commercial approval")
}
for (const locale of ["en", "uk", "pl", "ru", "es", "fr", "de", "pt", "tr"]) {
  const messages = {pricing: JSON.parse(readFileSync(resolve(root, `messages/${locale}/pricing.json`), "utf8"))}
  for (const key of [...Object.keys(schedule.markets), "ADDED", "INCLUDED", "billingCountry"]) {
    if (!messages.pricing.market?.[key]?.trim()) throw new Error(`Missing market copy: ${locale}/${key}`)
  }
  for (const offer of catalog.offers) {
    const plan = messages.pricing?.plans?.[offer.planCode.toLowerCase()]
    if (!plan?.description || !plan.capacity?.includes("{limit}")) throw new Error(`Missing approved plan copy: ${locale}/${offer.planCode}`)
  }
  for (const key of ["currency", "availability", "monthly", "perMonth", "perBusiness"]) {
    if (!messages.pricing?.plans?.[key]) throw new Error(`Missing commercial copy: ${locale}/${key}`)
  }
  if (!messages.pricing?.trial?.body || !messages.pricing?.billing?.renewal || !messages.pricing?.faq?.a7) throw new Error(`Missing trial/legal copy: ${locale}`)
}
for (const [path, content, label] of [[target, serialized, "commercial catalog"], [regionalTarget, serializedSchedule, "regional prices"]]) {
  if (existsSync(path) && readFileSync(path, "utf8") === content) continue
  if (!process.argv.includes("--write")) throw new Error(`Stale ${label}; run pnpm generate:commercial`)
  writeFileSync(path, content)
}
if (!source) console.warn("App repo absent: approved pinned artifacts verified locally; run sibling comparison before release")
console.log(`Commercial catalog ${catalog.sourceRevision}, regional prices ${schedule.revision}: verified`)
