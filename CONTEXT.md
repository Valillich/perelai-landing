# Perelai Landing — Context

> **Production context · 2026-12-16.** The owner confirmed live production Billing. [Pricing](https://perelai.com/pricing) lists the 21-day cardless STUDIO trial and monthly SOLO USD 19 / STUDIO USD 29 for each business. The app decides eligibility and purchase timing. Preserve [release checks](lib/pricing-release.ts), the generated catalog and existing signup routes.
>
> Follow [Product Marketing Context](.agents/product-marketing.md), including the owner's December 5 hero update, [messaging rails](.cursor/plans/reference/messaging-and-claims.md) and [commercial policy](docs/commercial-policy.md). Earlier beta, single-page and pre-submission plans are historical.

> Landing-specific context for LLM agents.
> For the shared product context, see the root
> `/Users/valery/Sites/perelai-workspace/CONTEXT.md`.
> For the app context, see
> `/Users/valery/Sites/beauty-finance/CONTEXT.md`.

---

## 1. Repository overview

| Field | Value |
|-------|-------|
| **Path** | `/Users/valery/Sites/perelai-landing` |
| **Framework** | Next.js 16.2 (App Router) |
| **Language** | TypeScript 5, React 19 |
| **Styling** | Tailwind CSS v4 (`@tailwindcss/postcss`), `tw-animate-css` |
| **Animations** | Framer Motion 12 |
| **Icons** | Lucide React |
| **Package manager** | pnpm |
| **Target domain** | `perelai.com` |

### Project structure

```
perelai-landing/
├── app/
│   ├── [locale]/         # Localized layout, home, pricing, install, niche and legal pages
│   ├── globals.css
│   ├── robots.ts
│   └── sitemap.ts
├── components/           # homepage, mock, pricing, niche, legal and shared UI
├── config/niche-pages.ts # Page catalog
├── data/                 # Generated niche, commercial and app UI data
├── i18n/                 # Supported locales and routing
├── lib/                  # URLs, environment, pricing release, demo fixtures
└── public/               # Brand and product media
```

### Scripts

```bash
pnpm dev          # next dev
pnpm build        # next build
pnpm start        # next start
pnpm lint         # eslint .
```

---

## 2. Current state

Public pages are localized under `app/[locale]`. Pricing, Install, legal and
`[nichePage]` routes have their own pages. The [hero](components/homepage/hero-showcase.tsx)
already includes an [interactive Inbox](components/mock/MockInboxSettleDemo.tsx),
Calendar and Finance. Reuse [the prepayment fixture](lib/launch-demo-fixture.ts)
and existing payment/replay behavior for mobile layout work.

### Brand assets (added 2026-07-25)

The real Perelai mark — violet rounded tile with the white `P` monogram, copied from
`beauty-finance/apps/web/public/` so both products ship the same icon:

| File | Purpose |
|---|---|
| `app/favicon.ico` | 32×32 — App Router auto-detected favicon |
| `app/icon.png` | 192×192 — App Router auto-detected icon |
| `app/apple-icon.png` | 180×180 — App Router auto-detected Apple touch icon |
| `public/brand/perelai-icon-1024.png` | master, for OG images and future exports |
| `public/brand/perelai-icon-512.png`, `-192.png` | manifest / PWA sizes |
| `public/brand/perelai-mark-64.png` | header and footer logo mark |

> ✅ The v0 template icons (`public/icon.svg`, `public/apple-icon.png`,
> `public/icon-{light,dark}-32x32.png`) were deleted 2026-08-10. `public/apple-icon.png` was not
> merely unreferenced — a `public/` file shadows the App Router metadata route of the same name, so
> `/apple-icon.png` was serving the black `v0` tile and Google picked it up as the search-result
> favicon. Never re-add a `public/` file whose name collides with an `app/` metadata convention
> (`favicon.ico`, `icon.*`, `apple-icon.*`, `opengraph-image.*`, `twitter-image.*`).

### Verification

Run `pnpm test` for the affected scenarios. `pnpm verify:niches` and
`pnpm verify:commercial` check generated inputs before production builds.

---

## 3. Design tokens

Defined in `app/globals.css`:

```css
:root {
  --background: #ffffff;
  --foreground: #0f1724;
  --primary: #6a4cff;          /* Brand violet */
  --primary-foreground: #ffffff;
  --secondary: #f1f3f5;
  --secondary-foreground: #0f1724;
  --muted: #f1f3f5;
  --muted-foreground: #4b5563;
  --border: #f1f3f5;
}
```

**Font:** Inter (system-ui fallback)

**Gradient palette (used in components):**
- Primary buttons: `from-[#7d5bff] to-[#5a3bff]`
- Glow overlays: `rgba(106,76,255,0.22–0.25)` radial gradients

### Design principles for landing

- More emotional and expressive than the app
- Stronger dark/gradient effects
- Larger screenshots and mockups
- Marketing storytelling hierarchy
- Premium minimalism, not generic or cluttered

---

## 4. Landing responsibility boundaries

### Landing MUST

- Explain the product value proposition
- Position for the target niche
- Forward only the permitted niche, language and released offer hints
- Use the shared signup URL builder in `lib/urls.ts`
- Present pricing transparently
- Handle SEO, trust, and social proof

### Landing must NOT

- Duplicate the app's business-template catalog
- Pass `templateId`, `profile`, or `bookingMode` as trusted values
- Create categories or services
- Decide booking mode
- Store onboarding state
- Perform company setup
- Treat niche as fully determining the user's identity

**Landing communicates marketing intent. The app makes the final decision.**

---

## 5. CTA strategy

Reuse [buildAppSignupUrl and buildAppLoginUrl](lib/urls.ts). The signup helper
accepts a validated niche, locale (`lng` in the URL) and, where released, an
offer from [getOfferSignupRelease](lib/pricing-release.ts). Generic trial signup
remains available without those hints. Preserve the current localized copy and
keep UTM, campaign and landing-path forwarding disabled.

---

## 6. Niche landing pages plan

The first target niche page is `/for-independent-colorists` with slug
`premium-colorist`, resolving to template `independent_colorist` in the app.

Each niche page must adapt — not just swap the headline:
- Pain points specific to the niche
- Screenshots showing relevant workflows
- Terminology matching the business type
- Use cases and testimonials
- CTA copy
- FAQ content

Do not create many pages before validating the first niche.

### Execution documents

The full plan lives in `.cursor/plans/`:

| Document | Purpose |
|---|---|
| [`00_architecture_review_20260725.md`](.cursor/plans/00_architecture_review_20260725.md) | Landing ↔ app ↔ core review, defect list, cross-repo follow-ups |
| [`niche_landing_i18n_product_relaunch_20260725.plan.md`](.cursor/plans/niche_landing_i18n_product_relaunch_20260725.plan.md) | Phases LP0–LP12 with gates (APPOINTMENT waves) |
| [`legal_pages_and_cross_domain_handoff_20260725.md`](.cursor/plans/legal_pages_and_cross_domain_handoff_20260725.md) | `/terms` + `/privacy` on the landing and the app's `AuthLegalLinks` handoff |
| [`wave3_request_order_rental_niches_20260725.md`](.cursor/plans/wave3_request_order_rental_niches_20260725.md) | Non-appointment niches — execute **after** the APPOINTMENT waves |
| [`reference/niche-catalog.md`](.cursor/plans/reference/niche-catalog.md) | Code-verified slug ↔ template ↔ mode ↔ wave matrix |
| [`reference/messaging-and-claims.md`](.cursor/plans/reference/messaging-and-claims.md) | Allowed claims, banned claims, copy rails |
| [`reference/llm-prompts.md`](.cursor/plans/reference/llm-prompts.md) | Copy/paste prompts per phase |

---

## 7. SEO status

See [sitemap](app/sitemap.ts), [robots](app/robots.ts), localized metadata
and `components/seo`. Check the actual route and locale before scheduling SEO work.

---

## 8. Analytics

[The analytics interface](lib/analytics.ts) defaults to a no-op adapter.
[PostHog bootstrap](components/analytics/posthog-provider.tsx) is retained for
future review. Launch v1 does not enable it. Preserve this boundary during UX work.

### Privacy rules

Never send client PII. The landing doesn't handle user data, but analytics
implementation must not capture form inputs, URL fragments with sensitive data,
or any identifying information beyond marketing parameters.

---

## 9. Messaging guidelines

### Homepage hero

Use the localized December 5 copy in [Product Marketing Context](.agents/product-marketing.md).
Show how to record a remaining payment and close the day. The demo operates on sample data.

### Product blocks

1. Connect or build your schedule
2. Act from one Inbox
3. Keep every client's history together
4. Separate completed work from received payment
5. Understand revenue without spreadsheets

### Do NOT use as main hero

- "All-in-one business platform"
- "AI-powered ERP"
- "Personal CFO for every business"
- "Full accounting"
- "Replace every tool"
- "HIPAA-ready"

---

## 10. Environment configuration

[lib/env.ts](lib/env.ts) validates `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_BOOKING_URL`
and `NEXT_PUBLIC_LANDING_URL` at build time. Use the target deployment configuration.

---

## 11. Relationship to the app

### Template catalog awareness

Landing may reference niche slugs for URL building but must **not** hand-maintain its
own copy of the template catalog. The canonical catalog lives in:

```
beauty-finance/libs/core/src/templates/business-templates-catalog.ts
```

Valid slugs for the first niche (`independent_colorist`), verified 2026-07-25:
`premium-colorist`, `independent-colorist`, `hair-colorist`

> ⚠️ **`colorist` is NOT a valid slug.** It was listed here previously and does not exist in the
> catalog — `resolveNicheOnboardingContext()` returns `null` for it, which silently drops the
> template recommendation and the acquisition attribution.

The historical niche inventory is in
[`.cursor/plans/reference/niche-catalog.md`](.cursor/plans/reference/niche-catalog.md).
Use `data/niche-catalog.generated.json` and `pnpm verify:niches` for current values.

### Pricing alignment

Landing pricing uses `data/commercial-offers.generated.json`, generated from the app's
`libs/core/src/billing/public-offers.ts`. `pnpm verify:commercial` validates approved
facts, locale copy and sibling source freshness; it runs before the production build.
Current approved monthly display facts (source revision `launch-20260906.1`):

| Plan | Monthly | Yearly |
|------|---------|--------|
| SOLO — 1 active service performer | USD 19/mo | — |
| STUDIO — up to 5 active service performers | USD 29/mo | — |

Larger teams use the contact block, without a priced third plan. Display does not
prove checkout availability. Plan-specific signup requires
`NEXT_PUBLIC_PAID_SUBSCRIPTIONS_LIVE=true`; STUDIO additionally requires
`NEXT_PUBLIC_TEAM_RELEASED=true` backed by TEAM-RELEASE evidence. These are build-time
controls. Inspect the build configuration for a specific release. Generic signup works
independently. Launch analytics stays disabled.

### Cross-domain handoff

```
perelai.com (landing)
  → perelai.app/register?offer=SOLO_MONTHLY&niche=...&lng=...
```

The app allowlists the offer separately from niche and captures it only on the
Company created by owner signup, through password registration or signed, expiring,
cookie-bound Google state. Staff signup ignores it. Existing/later Companies never
inherit it. This acquisition intent grants no access, trial or purchase eligibility.
Marketing attribution parameters are not collected for Launch v1.
