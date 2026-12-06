# Commercial Policy

**Updated:** 2026-12-06 (later), DC5 — Ukraine included with a Ukrainian-market `uk` block (percent, dates, online place), the page says only that codes are limited (20 stays internal). Earlier 2026-12-06, DC5 — CF-15 reworked for individual codes issued by hand on request (eligibility, up to 20 issued codes, `uk` exclusion, 1:1 reply template); still not public. Previous: 2026-12-05, DC5 — CF-15 recorded as an owner-approved candidate with provisional parameters; 2026-10-05, PAR-P.
**Purpose:** record who accepted each commercial fact, its source and the separate evidence needed before public use.

**Rule:** business approval permits preparation of copy, not an assertion of live availability. Publish only when the applicable display, runtime, TEAM and legal gates are satisfied. Do not ask the owner to reapprove the already accepted 21-day STUDIO / USD 19 / USD 29 / 1 / 5 decisions.

## Sources and precedence

- **D06:** [owner decisions 2026-09-06](/Users/valery/Sites/beauty-finance/.cursor/plans/monetization/inventory/launch-decisions-20260906.md) — Valery, product owner: prices, independent workspace subscriptions, capacity, standard STUDIO, contact-only STUDIO+.
- **D16:** [policy 2026-09-16](/Users/valery/Sites/beauty-finance/.cursor/plans/monetization/inventory/launch-decisions-20260916.md) — owner direction plus explicitly identified planning recommendations: trial STUDIO, subscription/change policy. Exact legal publication is not approved by this document.
- **V1:** [trial conversion evidence/limitation](/Users/valery/Sites/beauty-finance/.cursor/plans/monetization/inventory/paddle-trial-conversion-evidence.v1.md) §2 — selected launch implementation does **not** support early payment setup. It narrows D16 C-07's target, not the trial clock.
- **CAT:** [commercial catalog](/Users/valery/Sites/beauty-finance/.cursor/plans/monetization/inventory/commercial-catalog.v1.md), [app catalog](/Users/valery/Sites/beauty-finance/libs/core/src/billing/catalog.ts).
- **MVP:** [launch definitions 2026-09-19](/Users/valery/Sites/beauty-finance/.cursor/plans/terminology/mvp/01-launch-definitions.md), especially §2.
- **BILL7:** [commercial/legal handoff plan](/Users/valery/Sites/beauty-finance/.cursor/plans/monetization/07_landing_handoff_commercial_legal_20260822.plan.md).

Historical POS0 source snapshot: app `6ba23125e08f05935f69d89c34a8d512fdefbf2f`, landing `4be46b0a2b5090877e51faf93c643aa26b1512f1`. PAR-P was verified at app `4b28c424e` and landing `564fefb` plus scoped working-tree changes, with no commit or deployment. Catalog still has public display definitions with `purchaseAvailability: DISABLED` and `checkoutEnabled: false`; these source defaults do not establish deployed availability. Evidence: [PAR-P handoff](/Users/valery/Sites/beauty-finance/inventory/par-p-commercial-handoff-20261005.md).

## Active launch registry

New IDs deliberately avoid reusing CF-01…04 for a different commercial promise.

| ID | Accepted fact / safe boundary | Authority / date | Preparation state | Before publication |
|---|---|---|---|---|
| CF-05 | One 21-day STUDIO trial without a card per payer; first eligible completed setup starts the clock; another workspace does not reset it | Valery, D16 C-19, 2026-09-16; MVP | APPROVED POLICY | G6: actual BILL1/3/4 trial/admission/expiry, TEAM and BILL8 evidence |
| CF-06 | V1 subscription purchase is available after trial expiry; without explicit purchase there is no automatic trial-end charge | V1 selected limitation, 2026-09-16; MVP | DOCUMENTED V1 BOUNDARY | Actual post-expiry conversion/recovery; do not publish early-setup or “charged on day 22” promises |
| CF-07 | SOLO USD 19/month per workspace; one active performer; no additional team access | Valery, D06 §§1–3, 2026-09-06; CAT/MVP | APPROVED POLICY | G7/BILL7 display artifact and common commercial release |
| CF-08 | STUDIO USD 29/month per workspace; up to five active performers; team access | Valery, D06 §§2–4, 2026-09-06; CAT/MVP | APPROVED POLICY | G3/G7, TEAM-RELEASE and BILL release |
| CF-09 | Working owner counts; active performer may count without login; non-performing administrator does not occupy a performer place, but requires STUDIO access | Valery, D06 §2; D16/MVP | APPROVED COUNTING RULE | Actual BILL3/TEAM capacity/access evidence; never “unlimited users” |
| CF-10 | Each workspace has its own independent subscription; public copy says “one business in Perelai”, meaning a business created separately in the app, not the whole account | Valery, D06 §1, 2026-09-06; owner wording update 2026-10-04 | APPROVED POLICY | G7 / app selection and billing flow agree |
| CF-11 | Larger teams may contact us; the plan is unavailable. Keep STUDIO+ as an internal name, with no public price, custom terms, checkout or promised access | Valery, D06 §5, 2026-09-06; owner display update 2026-10-03 | APPROVED DISPLAY SCOPE | Compact contact block after the trial CTA; count service professionals, not all members; verified contact destination |
| CF-12 | Without another valid source, expiry restricts work; data are not deleted solely because trial ended | D16 §2; MVP §2 | DOCUMENTED POLICY | Actual restriction/recovery; retention, restricted export and deletion terms are separate |
| CF-13 | Paid subscriptions renew monthly after explicit purchase; base USD price, final currency/applicable taxes confirmed at checkout | D16 C-11 §5 + CAT; 2026-09-16, partial legal policy | POLICY BASIS; FINAL LEGAL COPY PENDING | BILL/legal seller/markets/terms, actual checkout amounts; no landing FX/VAT or unconditional cancellation/refund promise |
| CF-14 | Trial → SOLO requires one performer, no extra active access and no pending team invitations | D16 C-05 §3; MVP | DOCUMENTED POLICY | BILL3/4 readiness/remediation; never automatic staff deletion or keeping trial team on SOLO |
| CF-15 | Pilot bonus — individual promotional codes issued by hand on request: 25% off **one** billing period, the first paid month of SOLO or STUDIO after the 21-day trial. First month USD 14.25 (SOLO) / USD 21.75 (STUDIO), derived from CF-07/CF-08; then automatic monthly renewal at the standard USD 19 / USD 29 base price plus applicable tax shown in Paddle Checkout, until cancelled. **Who:** a new business in Perelai, in a country where the subscription can be purchased (Ukraine included), that requests a code before its first subscription payment — stated in the block before the request link; no other condition (no call; telling us what you do or which phone you work from is voluntary). **Cap:** we issue **at most 20 individual codes** during the pilot, counted in our issue log; requests close when they run out. The page says only that **the number of pilot codes is limited** (the exact 20 stays internal; never “20 participants/places”, no public counter). Each code is created by hand in Paddle with `usage_limit = 1`: one code, one subscription, one business in Perelai; entered in Paddle Checkout before the purchase is confirmed; not technically bound to an email; not retroactive; no cash value; not combinable. No public code on any page; `/pricing` keeps only the standard USD 19 / USD 29, never crossed out, no discount mention and no “lowest price” claim. **Email:** the requester's address is used only for a one-off reply with the code and is **not consent to marketing emails** (short line next to the request link). **Ukraine (owner decision 2026-12-06):** included. Eligibility follows the **business's country**, never the page language. The `uk` block is the Ukrainian-market form (Law of Ukraine “On Advertising”, art. 8): the discount as a percent of the regular price of the first paid month, no money amounts (Paddle Checkout shows the first payment, the renewal and taxes before payment), the request window **1 January – 31 March 2027 inclusive** or until codes run out, use in Paddle Checkout **until 30 April 2027 inclusive**, and the place: online on `perelai.com/uk/install`, applied in Paddle Checkout. Dates are provisional until the owner confirms them; they appear only in the `uk` block (`PILOT_BONUS.ukraineWindow`), other locales carry no deadline. Reply: [1:1 template](#cf-15-reply-template). Single source: `content/pilot-bonus.ts` | Valery, owner parameters 2026-12-05 (percent, period count and cap provisional until the Sandbox test); manual issue on request, eligibility and issued-code cap — owner brief 2026-12-06; Ukraine included, “codes are limited” wording and dates only in `uk` — owner decision 2026-12-06 (the earlier `uk` exclusion is withdrawn); legal: [promo-code legal spec](/Users/valery/Sites/beauty-finance/docs/legal/paddle-promo-codes-legal-spec-2026-12-05.md) §4, `owner-paddle-promo-codes-20261205`. Terms/Billing `2026-12-05.1` (Billing §4 and §6) already cover this mechanism — no new legal version | APPROVED BY OWNER (parameters provisional) — CANDIDATE; manual-issue copy in 9 locales (Ukrainian-market form on `uk`), the Ukraine dates and the 1:1 reply templates await two approvals | (1) Terms/Billing 2026-12-05.1 live together on landing, API+worker and rebuilt Web — until then no codes, not even 1:1. Before that production deploy, move `effectiveDate` (and `lastReviewedDate`) of both documents to the actual rollout day and re-run `pnpm legal:manifest`; (2) Paddle Sandbox purchase with a test individual code (`usage_limit = 1`): field enabled, order summary shows the discounted amount due now and the standard recurring amount with tax, a second use of the same code is refused; parameters confirmed; (3) issue log ready (code, issue date, business, country; stop at 20 and close requests); for Ukrainian businesses Paddle `expires_at` = 30 April 2027; (4) after 31 March 2027 rebuild without the `uk` request window or turn the flag off; (5) build with `NEXT_PUBLIC_PILOT_BONUS_LIVE=true` and `NEXT_PUBLIC_PAID_SUBSCRIPTIONS_LIVE=true` |

### CF-15 reply template

One reply per request, sent by hand from the support address after the gates above. Every disclosure stays in **one paragraph with the code**; replace only `{CODE}` (the individual Paddle code, `usage_limit = 1`). Numbers come from CF-15 and `content/pilot-bonus.ts`; if a parameter changes, change this template in the same commit. Do not add the requester to any list; the reply is not a newsletter. If the request comes after a subscription payment, or the codes have run out, reply without a code: the offer does not cover it. For a business in Ukraine use the **UK** template (percent only, no money amounts, dates); eligibility follows the business's country, not the language of the request.

**RU** — тема: «Ваш код пилота Perelai»

> Здравствуйте!
>
> Спасибо за запрос. Ваш индивидуальный код пилота: **{CODE}**. Он даёт скидку 25% только на первый платный месяц после 21-дневного пробного периода: базовая цена этого месяца — $14.25 на SOLO или $21.75 на STUDIO. Затем подписка автоматически продлевается каждый месяц по стандартной цене $19 или $29 USD соответственно плюс применимый налог, который покажет Paddle Checkout, — пока вы её не отмените. Код предназначен для одного нового бизнеса в Perelai в стране, где доступна покупка подписки, если подписка ещё не оплачивалась: он действует для одной подписки, вводится в Paddle Checkout до подтверждения покупки и задним числом не применяется. Код нельзя обменять на деньги или совместить с другим кодом. Количество кодов для пилота ограничено.
>
> Правила промокодов и возвратов — в Условиях возврата: https://perelai.com/ru/legal/billing
>
> Ваш адрес мы используем только для этого ответа: это не согласие на рекламную рассылку, и без вашего письма мы больше не напишем. Если понадобится помощь с телефоном или настройкой, просто ответьте на это письмо.
>
> Команда Perelai

**EN** — subject: “Your Perelai pilot code”

> Hi,
>
> Thanks for your request. Your individual pilot code is **{CODE}**. It gives 25% off only the first paid month after the 21-day trial: the base price of that month is $14.25 on SOLO or $21.75 on STUDIO. After that, the subscription renews automatically every month at the standard $19 or $29 USD respectively, plus applicable tax shown in Paddle Checkout, until you cancel. The code is for one new business in Perelai, in a country where the subscription can be purchased, that has not paid for a subscription yet: it covers one subscription, must be entered in Paddle Checkout before you confirm the purchase and is not applied retroactively. It has no cash value and cannot be combined with another code. The number of pilot codes is limited.
>
> Promotional code and refund rules are in the Refund Policy: https://perelai.com/legal/billing
>
> We use your email address only for this reply: it is not consent to marketing emails, and we will not write again unless you do. If you need help with your phone or setup, just reply to this email.
>
> The Perelai team

**UK** — тема: «Ваш код пілоту Perelai» (бізнес в Україні; без грошових сум — їх показує Paddle Checkout)

> Вітаю!
>
> Дякуємо за запит. Ваш індивідуальний код пілоту: **{CODE}**. Знижка становить 25% від звичайної ціни першого платного місяця SOLO або STUDIO після 21-денного пробного періоду. З другого платного місяця підписка автоматично поновлюється за звичайною ціною обраного плану, доки ви її не скасуєте. Суму першого платежу, суму поновлення та застосовні податки ви побачите в Paddle Checkout до оплати. Код можна використати онлайн у Paddle Checkout під час оформлення підписки Perelai до 30 квітня 2027 року включно. Код призначений для одного нового бізнесу в Perelai, який ще не оплачував підписку: він діє для однієї підписки, вводиться в Paddle Checkout до підтвердження покупки й заднім числом не застосовується. Код не можна обміняти на гроші чи поєднати з іншим кодом. Кількість кодів для пілоту обмежена.
>
> Правила промокодів і повернень — у Політиці повернення коштів: https://perelai.com/uk/legal/billing
>
> Вашу адресу ми використовуємо лише для цієї відповіді: це не згода на рекламну розсилку, і без вашого листа ми більше не напишемо. Якщо знадобиться допомога з телефоном чи налаштуванням, просто дайте відповідь на цей лист.
>
> Команда Perelai

**Current publication status:** preparation allowed; public trial/paid-launch readiness **not established by POS0**. Detailed claim ledger: [launch checklist](launch-positioning-checklist.md), G3/G6/G7. Drawer implementation is confirmed and its preview is in POS2 scope. The remaining discrepancy with DR7 concerns public acceptance/enablement, not whether to build the landing component. It does not block the rest of the product; STUDIO still needs its own TEAM/BILL gates.

## Copy and implementation rules

- Copy and scoped approvals are in one [launch checklist](launch-positioning-checklist.md). On 2026-09-19 the owner approved six exact RU hero strings, including the primary CTA and trial helper. Other copy and translation review remain pending; this is separate from accepted prices/terms and live availability.
- Frozen RU: **Попробовать 21 день**, with **21 день STUDIO без карты. После пробного периода оформите подписку.** EN candidates remain **Start 21-day trial** and **21 days of STUDIO, no card required. Subscribe when your trial ends.** Show the next price near the principal CTA once the real flow is ready; do not rewrite the approved RU helper or interpret its approval as a release PASS.
- Preserve the verification-email helper; a click does not bypass registration/setup or start the clock by itself.
- CF-15 pilot-bonus copy (`devices.pilotBonus`) uses the same placeholders plus `{soloFirstMonth}`, `{studioFirstMonth}`, `{discount}` and `{trialDays}`, and in `uk` only `{requestFrom}`, `{requestUntil}` and `{applyUntil}`; first-month prices are computed from the catalog in `content/pilot-bonus.ts`, never typed into locales. No code is ever printed on the site: the block ends in a `mailto:` request to the support address, with no analytics event. It renders on `/install` only when both `NEXT_PUBLIC_PILOT_BONUS_LIVE` and `NEXT_PUBLIC_PAID_SUBSCRIPTIONS_LIVE` are `true`, and its copy stays out of client messages (`clientMessages()` in `i18n/messages.ts`). `uk` is the Ukrainian-market form: no money placeholders, the discount as a percent, the request/use dates and the online place. No locale prints the exact code cap; they say the number of codes is limited.
- Marketing translation templates use `{soloPrice}`, `{studioPrice}` and capacity values from BILL7's provider-free display artifact. USD19/29 here are approved reference values, not permission to duplicate literals in all locales.
- The app alone owns checkout. Generic signup needs no `offer` or `niche`. PAR-P preserves only allowlisted functional plan intent for released plan CTAs; STUDIO additionally requires TEAM-RELEASE. No provider identifiers in landing URLs. Intent is recorded only on the Company created by signup and grants no eligibility.
- Standard STUDIO is not Founding Beta. Truthful app stage badges are a separate release decision; do not hide them in a mock to imply maturity.
- Client payment records, packages and Cash Drawer are not payment for Perelai. Do not infer card acquiring from the SaaS checkout integration.

## Still not approved — omit

- No commission / no per-booking fees: CF-02/03 remain unapproved. Absence of code is not policy.
- Free forever, a free SOLO tier, Founding deadline/cap/price lock, crossed-out prices, annual plans/savings.
- Introductory discounts, promo codes and “first month” prices other than CF-15. CF-15 lifts the old introductory-discount ban only for its individual codes issued on request, with its percent, single billing period, issued-code cap and same-paragraph renewal disclosure; it never permits a public code, a discount on `/pricing`, crossed-out or “was/now” prices, “lowest price” claims, annual plans, a Founding price, a lifetime price lock, deadlines, “N places left” or other urgency.
- STUDIO+ USD49, ten performers, unlimited performers/users, or a purchase route.
- Full trial access to every function regardless of role/flag; Drawer before DR7 release.
- Refund guarantees, unconditional “cancel anytime”, grace duration, indefinite storage, restricted-state export, migration of historical beta users, jurisdiction/tax assertions not cleared by BILL/legal.
- Claims that “export does not exist”: code exists, but the public access promise remains unresolved.

## Historical CF registry — not active launch authority

| Old ID | Historical fact / status | Why it cannot justify current copy |
|---|---|---|
| CF-01 | “No card is collected today” — PENDING, no named approval; source was “no billing module”, 2026-07-25 | Obsolete source. CF-05 now grounds cardless **trial**, not blanket absence of billing |
| CF-02 | “No commission on bookings” — PENDING | Not accepted by the newer launch decisions; omit |
| CF-03 | “No per-booking fee” — PENDING | Same; no inference from subscription prices |
| CF-04 | “Free to use today” — PENDING, no named approval; source was “no billing”, 2026-07-25 | Superseded by limited trial + explicit paid subscription; not free forever |

The August neutral CTA remains a historical safe-copy decision, not a permanent ban on approved trial/price facts. The old USD19/29/49 Founding/Solo/Team ladder is not the current SOLO19/STUDIO29 catalog.
