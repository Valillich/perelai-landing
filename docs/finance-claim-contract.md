# Finance Claim Contract

**Phase:** FM1 — evidence and claim contract for the finance-first repositioning
**Verification date:** 2026-08-03
**Landing HEAD:** `32aa27e1a57aefc4a9d6fb348e8cbbe9b2f66ae9`
**App HEAD (`beauty-finance`):** `f081179fe5beba5f5eeb3bf0bdb7568ad61f032f` (worktree clean)

---

## 1. Why this contract exists

The category decision requires Perelai to be positioned as **financial tracking and analytics software for small service businesses**. Booking, Calendar, and CRM serve as the operational mechanism that collects financial context without manual entry.

This change shifts the load-bearing marketing claims to the finance surface. Every public finance claim, headline, card, FAQ item, and metadata string must be traceable to a `PASS` row in this contract and a matching entry in `.cursor/plans/reference/messaging-and-claims.md` §2 under the two-approval rule.

This document repairs and enforces the evidence boundaries established during the FM0 audit:
1. `earned` is conservatively **rejected** for public marketing copy (FC1).
2. "Outstanding" debt is explicitly **scoped** to open orders and overdue instalments (FC3).
3. "Brought in" is **rejected** for client revenue history to avoid cash/revenue confusion (FC5).
4. Recorded cash semantics are explicitly **distinguished** from settled revenue and non-cash package redemptions (FC7).
5. The UI metric label `Profit` is strictly **limited** to the product's calculation (`revenue - totalExpenses`) and forbidden from carrying accounting profit implications (FC9).

---

## 2. Test Evidence Executed on 2026-08-03

Unit tests were executed using repository commands against app HEAD `f081179fe5beba5f5eeb3bf0bdb7568ad61f032f`:

| Test Command / Path | Test Result | Scope & Coverage | Status |
|---|---|---|---|
| `./node_modules/.bin/jest --no-cache --config apps/api/jest.config.ts --runInBand apps/api/src/finance/finance.service.spec.ts apps/api/src/finance/finance.controller.spec.ts apps/api/src/orders/orders.service.spec.ts` | **71 passed** (3 suites) | `getSummary`, `getRevenueByCategory`, `getCostByCategory`, `getSummaryOverTime`, `getClientSummary`, `getClientRevenueByCategory`, `getClientCostByCategory`, `getClientSummaryOverTime`, `getDebtSummary`, order creation, payments, and instalment reconciliation | **PASS (unit)** |
| `./node_modules/.bin/jest --no-cache --config apps/api/jest.config.ts --runInBand apps/api/src/payment-accounts/payment-accounts.service.spec.ts` | **30 passed** (1 suite) | Account resolution, currency matching (PERF.8A), balance calculation, allocation handling, non-cash package redemption exclusion | **PASS (unit)** |
| `./node_modules/.bin/jest --no-cache --config apps/web/jest.config.ts --runInBand src/hooks/useGhostVisitUndo.spec.ts` | **15 passed** (1 suite) | Visit status `COMPLETED` with `paymentStatus: PENDING` (completed work ≠ revenue) | **PASS (unit)** |
| `./node_modules/.bin/jest --no-cache --config apps/api/jest.config.ts --runInBand --testPathIgnorePatterns='a^' --testPathPatterns='finance-audit.integration.spec\|finance-feed-v2.integration.spec'` | **Failed** (`TEST_DATABASE_URL` unset) | Integration database audit suites (`PERF.0`) | **HOLD (integration DB required)** |

> **Environment Note:** Source code inspection is `PASS` for all audited core finance methods. Integration suites requiring a live PostgreSQL test database are recorded as `HOLD (integration DB required)` per repository rules without blocking unit-verified source rows.

---

## 3. Financial State Model & Boundaries

The following state boundaries must be preserved across all marketing copy, component visuals, and localized strings:

```text
1. Completed Work      = VisitStatus.COMPLETED or VisitStatus.NO_SHOW (operational record of work done)
2. Revenue             = positive settled transaction items and additional income under the current cash-basis policy.
                         A package sale is recognised once at sale; a later package redemption leaves
                         its visit line at zero and creates no additional revenue.
3. Cash Recorded       = PaymentAllocation where source NOT IN ('PACKAGE_REDEMPTION', 'TRANSFER')
                         (actual money allocated to payment accounts, including PACKAGE_SALE and ORDER_PAYMENT)
4. Expenses / Costs    = TransactionItem (amount < 0) + AdditionalFinance (amount < 0)
5. Open Order Debt     = Order where status = 'OPEN' (totalAmount - sum of instalment amountPaid)
6. Overdue Debt        = Instalment where status NOT IN ('PAID', 'CANCELLED') AND dueDate < startOfToday
7. Product Profit      = In-product metric calculation: revenue - totalExpenses
```

### Critical Financial Invariant (ADR-0001–0003)
`paymentStatus = PAID` means *financially settled*, which is **not proof that cash was received**. A prepaid package is recognised as revenue once at its `PACKAGE_SALE`; applying one of its credits settles the visit with a zero line item and creates **zero new cash allocation and zero new revenue**. Cash language ("what came in", "money received", "cash in hand") belongs exclusively to payment allocations and payment accounts (FC7), never to summary revenue.

---

## 4. Audited Claim Rows (FC1–FC10)

| ID | User-Facing Concept & Allowed Public Wording | Prohibited Wording | Implementation Path & Filters | Test Evidence | Status |
|---|---|---|---|---|---|
| **FC1** | **Period Financial Summary**<br>Allowed: *"Track completed work, expenses, payments and what remains for any period."* | **"earned"**, **"what you earned"**, "accounting", "bookkeeping", "tax", "P&L", "tax-ready", "financial advice" | `apps/api/src/finance/finance.service.ts` (`getSummary` lines 734–819): returns `income`, `tips`, `expenses`, `profit`, `revenue`, `additionalIncome`, `additionalExpenses`; periods: `day\|week\|month\|quarter\|year`. | `finance.service.spec.ts` (71-test batch passed) | **PASS (source & unit)**<br>*Note: `earned` is explicitly REJECTED.* |
| **FC2** | **Settlement and Revenue Boundary**<br>Allowed: *"PAID means a visit is settled; it does not prove cash was received."* | **"Revenue means cash in the bank"**, **"see the money that came in"** *(attached to summary total)*, "every completed visit becomes cash" | `apps/api/src/finance/finance.service.ts` (`REVENUE_FILTER` lines 44–47) scopes settled visits; ADR-0003 makes a redeemed visit line zero and recognises the package sale once. Excludes `COMPLETED` visits with `paymentStatus = PENDING`. | `useGhostVisitUndo.spec.ts` (15 passed); `finance.service.spec.ts` | **PASS (source & unit)** |
| **FC3** | **Open Order & Instalment Debt Scope**<br>Allowed: *"See what is still owed on open orders and instalments, and what is overdue."* | **Unscoped "outstanding balances"**, "debt collection", "we chase payments for you", "guaranteed payment", "all company debt", "accounts receivable" | `apps/api/src/orders/orders.service.ts` (`getDebtSummary` lines 1321–1367): returns `openOrdersCount`, `totalOutstanding`, `overdueInstalmentsCount`. Explicitly scoped to `Order` where `status = 'OPEN'`. | `orders.service.spec.ts` (71-test batch passed) | **PASS (order-scoped)** |
| **FC4** | **Service-Category Aggregation Boundary**<br>Allowed: *"See which service categories bring in the most revenue, and where expenses sit."* | **"revenue by service"**, **"per-service profitability"**, "service-level P&L" — aggregation is by **category**, not individual service | `apps/api/src/finance/finance.service.ts` (`getRevenueByCategory` lines 821–874, `getCostByCategory` lines 876–913): groups on `categoryId`. | `finance.service.spec.ts` (71-test batch passed) | **PASS (category granularity only)** |
| **FC5** | **Client Financial History**<br>Allowed: *"See client revenue history and category breakdowns over time."* | **"what each client has brought in"**, "lifetime value prediction", "client scoring", "churn prediction" | `apps/api/src/finance/finance.service.ts` (`getClientSummary` lines 962–1036, `getClientRevenueByCategory` lines 1038–1096, `getClientCostByCategory` lines 1098–1141): scoped to `clientId`. | `finance.service.spec.ts` (71-test batch passed) | **PASS (settled revenue source)** |
| **FC6** | **Period Comparisons**<br>Allowed: *"Compare periods and see how your result moves month to month."* | "Forecasting", "projections", "budgets", "what-if planning" | `apps/api/src/finance/finance.service.ts` (`getSummaryOverTime` lines 915–960): generates local time buckets (`generateLocalBuckets`). | `finance.service.spec.ts` (71-test batch passed) | **PASS (source & unit)** |
| **FC7** | **Recorded Cash Ledger**<br>Allowed: *"Money actually received is recorded as payment allocations."* | "Payment processing", "we handle payments", "get paid instantly", "banking", "bank sync" | `apps/api/src/payment-accounts/payment-accounts.service.ts` (`calculateBalances` lines 334–439): `PaymentAllocation` ledger (`source NOT IN ('PACKAGE_REDEMPTION', 'TRANSFER')`). This includes real `PACKAGE_SALE` and `ORDER_PAYMENT` allocations; redemption creates none. | `payment-accounts.service.spec.ts` (30 passed); `finance-audit.integration.spec.ts` (requires `TEST_DATABASE_URL`) | **PASS (source & unit)**<br>*HOLD on integration DB* |
| **FC8** | **Data Export**<br>Allowed: *None (public commercial promise unverified)* | **"Export"**, **"download your data"**, "export to CSV/Excel", "hand it to your accountant" | Historical FM1 wording said implementation was absent. Current code alone does not establish launch packaging, access, retention, or a public commercial promise; `docs/commercial-policy.md` keeps it out of scope. | Commercial-policy verification | **UNVERIFIED / OMIT FROM CLAIMS** |
| **FC9** | **Product Profit Metric Label**<br>Allowed: *"See your calculated profit (revenue minus expenses) for any period."* | **"Net profit"**, **"accounting profit"**, **"tax profit"**, "P&L", "margin analysis", "tax-ready profit" | `apps/api/src/finance/finance.service.ts` line 805: `const profit = revenue - totalExpenses`. App UI string catalog labels metric `Profit` across all niche templates. | Generated string catalog; unit tests | **PASS (UI label only; not accounting profit)** |
| **FC10** | **Refunds & Corrections**<br>Allowed: *None (not audited for public copy)* | "Refunds and corrections", "void and reverse", "audit trail" as public marketing copy | ADR-0002 §7 describes backend reversals, but public-facing behaviour and UI workflow were **not** audited for public copy. | Not audited for public copy | **NOT AUDITED / BLOCKED** |

### 4.1 DC1 rows (FC11–FC12) — OWNER APPROVED 2026-12-05

Added 2026-12-05 for the dopamine-control DC1 wave (`.cursor/plans/dopamine-control-2026-12/01-positioning-and-how-it-works.md` §6). Source paths were checked read-only against `beauty-finance` `main` @ `f0ed77442` (worktree clean). Only source inspection was done in this pass; no app test suite was re-run. They were added as candidates and approved by the owner the same day.

**Owner approval · 2026-12-05:** the owner approved FC11 and FC12 and the matching rows in `messaging-and-claims.md` §2.6 in direct reply to the DC1a report («Approve, start DC1b»). Both approvals of the two-approval rule are now in place. Approval covers the wording and scope above; it is not release evidence for the deposit feature in a given market.

| ID | User-Facing Concept & Allowed Public Wording | Prohibited Wording | Implementation Path & Filters | Test Evidence | Status |
|---|---|---|---|---|---|
| **FC11** | **Visit prepayment and balance due**<br>Allowed: *"Record a prepayment for a visit and see how much is left to pay."* · RU *«Учитывайте аванс за визит и видите, сколько осталось доплатить.»* · Demo/how-it-works shape: *visit cost $250 · prepayment $50 · balance due $200*. Optional footnote: *"The prepayment and the final payment are recorded on your accounts on the dates the money arrived."* | "We take/accept prepayments", "Perelai collects deposits", "card payments", "guaranteed no-shows protection", "no more no-shows", "automatic refund", any refund/forfeit/retention wording (FC10), "the prepayment is revenue", deposit as a client balance, package or Perelai subscription. Cancellation windows (24/48 h) only with a supported-markets qualifier | `apps/api/src/transactions/visit-deposit-ledger.ts`: deposit is a `PaymentAllocation` with source `VISIT_DEPOSIT` (`ACTIVE_VISIT_DEPOSIT`, lines 39–48); final payment is `VISIT_CHECKOUT`; `buildVisitDepositSummary` (lines 1057–1100) returns `balanceDueMinor = max(0, visit total − active deposit − checkout)` and `0` for cancelled/no-show. Recording is gated server-side by `ENABLE_VISIT_DEPOSIT_FEATURE` (`isVisitDepositFeatureEnabled`, line 70; owner states it is on in production) and restricted to Owner/Supervisor (`canManageVisitDeposits`, line 130). UI: `apps/web/src/components/payments/QuickVisitPaymentSheet.tsx` (`visit-deposit-summary`, lines 684–715) labels `deposit.checkout_visit_cost` / `checkout_deposit_received` / `checkout_balance_due` (RU «Стоимость визита / Внесённый аванс / К доплате», EN "Visit cost / Deposit received / Balance due"). Money reaches the business's own account or external payment link; Perelai does not process the card payment (FC7). | `visit-deposit-ledger.spec.ts`, `QuickVisitPaymentSheet.spec.tsx` exist in app; not re-run in this pass | **PASS (source-inspected) · OWNER APPROVED 2026-12-05** |
| **FC12** | **"What's paid and what still needs closing" — Inbox visit scope**<br>Allowed: *"By the end of the day you can see which visits are paid and what is left to close."* · EN *"Finish your day knowing what's paid and what still needs attention."* The claim covers **visits in the Inbox** only: past `CANDIDATE` visits waiting to be completed (`msg_ready_*`) or waiting for payment (`paymentStatus = PENDING`, `msg_unpaid_*`). "Paid" means the visit is settled (`paymentStatus = PAID`), with the FC2 boundary: settled ≠ proof that cash arrived. | "All your debts", "everything you're owed", "all outstanding balances" (FC3 owns order/instalment debt), "we chase unpaid clients", "nothing slips through", "never miss a payment", "automatic", any daily revenue/profit total (finance summary has no Day tab on `/finance`; use week/month/period) | `apps/web/src/utils/inboxGhostGrouping.ts` (`groupInboxGhosts`, lines 37–107): only `tx.status === 'CANDIDATE'` rows (line 53) and not those with an open deposit request (line 54); `unpaidFollowUps` via `isPendingPaymentFollowUpCandidate` (`apps/web/src/utils/visitConfirmability.ts` lines 141–151: `CANDIDATE` + `paymentStatus = PENDING` + confirmable). `COMPLETED` visits are not in the Inbox. Closing action: pill `visit_detail.mark_as_paid` (RU «Оплачено», EN "Paid") in `apps/web/src/components/ui/SwipeableGhostCard.tsx` line 1932. Hints `inbox.msg_ready_*` / `msg_unpaid_*` in `apps/web/public/locales/*/beauty.json` | Source inspection; `useGhostVisitUndo.spec.ts` (FC2 batch) covers the `COMPLETED`+`PENDING` boundary | **PASS (source-inspected; Inbox-scoped) · OWNER APPROVED 2026-12-05** |

### 4.2 DC3 extension of FC11 (FC11a) — OWNER APPROVED 2026-12-05

Added 2026-12-05 for the `#prepayments` chapter (DC3); narrowed the same day after review. **Owner approved 2026-12-05**, together with the `#prepayments` / FAQ / `/pricing` copy in all 9 published locales and the Turkish Hero wording «ön ödeme» (reply to the DC3+DC4 review-fix report). Mirror: F29 in `.cursor/plans/reference/messaging-and-claims.md` §2.7.

**Scope.** The universal part is FC11 itself: record a prepayment on the visit and see the balance due. Online-booking prepayment rules are an add-on that the app lets an owner turn on only when **all** hold (`apps/api/src/companies/companies.service.ts`, depositRule/depositAutomationEnabled update, `DEPOSIT_RULE_PUBLICATION_REQUIRED`): booking mode `APPOINTMENT` with online booking on; published booking terms with a prepayment (`bookingLegalSetup.path = CUSTOM`, `customMoneyArrangement = DEPOSIT`, a `visitDepositDisclosure` in the public legal projection); `ENABLE_VISIT_DEPOSIT_FEATURE` on; `isVisitDepositMarketScopeAdmitted` (reviewed templates in `apps/api/src/public-booking/visit-deposit-policy-template.ts`: US, UA/uk, CA, AU, plus `VISIT_DEPOSIT_WINDOW_V1_TEMPLATES`). Every mention of rules, the waiver or showing terms to the client therefore carries a supported-markets qualifier.

| ID | User-Facing Concept & Allowed Public Wording | Prohibited Wording | Implementation Path & Filters | Test Evidence | Status |
|---|---|---|---|---|---|
| **FC11a** | **Online-booking prepayment rule and waiver (supported markets only)**<br>Allowed EN: *"Record a prepayment for a visit and see the balance due right away. In supported markets, you can also set a fixed or percentage prepayment for online booking once you publish your prepayment terms."* · *"Where online-booking rules are available, let regular clients skip the prepayment or confirm a booking without one."* · *"Got a prepayment in a chat? Record it on the visit yourself."* · *"The money goes straight to you. Perelai doesn't process your clients' card payments."* · FAQ *"Does Perelai take card prepayments from my clients?" → "No. … Perelai helps you record the prepayment on the visit and takes it off the total when you settle it. In supported markets, online booking can also show the client your prepayment terms."* · Mock: *Prepayment {amount} received · booking confirmed*; separate row *Regular client? → Confirm without prepayment*; note *Online-booking prepayment rules are available in supported markets.* · /pricing capability: *Visit prepayments — recording the prepayment and working out the balance due* (no rules). RU body: «Учитывайте аванс за визит и сразу видите остаток к доплате. На поддерживаемых рынках для онлайн-записи можно задать фиксированный аванс или процент после публикации условий предоплаты.» Other locales: `messages/*/home.json` (`prepayments.*`, `faq.q9/a9`), `messages/*/pricing.json` (`capabilities.prepayments`, `faq.q9/a9`) | Everything FC11 prohibits, plus: online-booking rules, the waiver or client-facing prepayment terms **without** a supported-markets qualifier; rules on /pricing; cancellation windows (24/48 h) anywhere in the chapter; refund/retain/forfeit of a prepayment (FC10); "no-show protection"; "Perelai collects/accepts prepayments" | Rule fields: `apps/web/src/components/visits/DepositRuleFields.tsx` (`deposit_rules.online_title`, audience `NEW_CLIENTS` → `deposit_rules.new` / all → `deposit_rules.all`, `deposit_rules.example`, fixed amount or `% of total`). Waiver: `apps/web/src/components/visits/VisitDepositRequestSheet.tsx` line 827 (`deposit_rules.waive_confirm_btn`); per-client opt-out `deposit_rules.client_toggle`. Manual recording: `deposit.record_direct_title`. Gate: see Scope above | Labels verified by `pnpm verify:niches` (`VISIT_PREPAYMENT_UI_KEYS`); `tests/visit-prepayments.test.tsx` guards FC10/FC11 wording, the market note and the universal /pricing line in 9 locales; app specs `DepositRuleFields.spec.tsx`, `visit-deposit-rules.integration.spec.ts` exist, not re-run here | **PASS (source-inspected) · OWNER APPROVED 2026-12-05** |

---

## 5. Marketing Terminology Table

Every term in this table has been audited against product code and claim rows. Copywriters and localized translators must adhere strictly to these classifications:

| Concept | Allowed Phrase | Careful Phrase | Banned Phrase | Source Row | Reason |
|---|---|---|---|---|---|
| **Summary Period Tracking** | "Track completed work, expenses, payments and what remains for any period." | "Track completed visits and expenses" | "Track what you earned", "accounting", "bookkeeping", "tax-ready", "P&L" | FC1 | `earned` is ambiguous recognized revenue; Perelai is operational finance software, not an accounting suite. |
| **Settlement and Revenue Boundary** | "PAID means a visit is settled; it does not prove cash was received." | "A package sale is recognised once; its later redemption adds no revenue." | "Revenue means cash in the bank", "every completed visit becomes cash" | FC2 | A package redemption is a zero-amount visit line under the current cash-basis policy. Cash actually received is tracked separately. |
| **Debt Scope** | "See what is still owed on open orders and instalments, and what is overdue." | "See open order balances" | "Debt collection", "chase payments for you", "accounts receivable", "all client debt" | FC3 | `getDebtSummary` is strictly scoped to open orders and overdue instalments, not all company receivables. |
| **Service Granularity** | "See which service categories bring in the most revenue, and where expenses sit." | "Category breakdown" | "Revenue by service", "per-service profitability", "individual service P&L" | FC4 | Database aggregation is grouped by `categoryId`, not individual service IDs. |
| **Client Financial History** | "See client revenue history and category breakdowns over time." | "Client revenue over time" | "See what each client has brought in", "lifetime value prediction", "client scoring" | FC5 | "Brought in" implies cash received, whereas client summary calculates settled revenue. |
| **Trend & Comparison** | "Compare periods and see how your result moves month to month." | "Period-over-period comparison" | "Forecasting", "projections", "budgets", "what-if planning" | FC6 | Historical trend comparison only; no forecasting or budgeting capability exists in code. |
| **Cash Ledger** | "Money actually received is recorded as payment allocations." | "Recorded cash allocations" | "Payment processing", "we handle payments", "get paid instantly", "bank sync" | FC7 | Perelai records allocations; it does not process payments or sync bank accounts. Package redemptions create zero allocation, while package sales and order payments are real money movements. |
| **Data Export** | *None* | *None* | "Export", "download your data", "export to CSV", "hand it to your accountant" | FC8 | Historical “not implemented” language is superseded. Code alone does not verify public packaging, access, retention, or a commercial promise. |
| **Profit Metric** | "See your calculated profit (revenue minus expenses) for any period." | "In-app profit calculation" | "Net profit", "accounting profit", "tax profit", "P&L", "tax-ready profit" | FC9 | Metric is simple subtraction (`revenue - totalExpenses`); must not imply formal accounting profit. |
| **Refunds & Corrections** | *None* | *None* | "Refunds and corrections", "void and reverse", "audit trail" | FC10 | Public behavior and workflow not audited for public copy in this pass. |
| **Visit Prepayment** | "Record a prepayment for a visit and see how much is left to pay." | "Visit cost $250 · prepayment $50 · balance due $200" | "We accept prepayments", "no-show protection guaranteed", "automatic refund", "prepayment counts as revenue" | FC11 | Deposit is a recorded `VISIT_DEPOSIT` allocation paid to the business's own account; balance due is derived per visit. Owner approved 2026-12-05. |
| **Inbox Closing Scope** | "By the end of the day you can see which visits are paid and what is left to close." | "See what is left to collect for this visit in your Inbox." | "All your debts", "everything you're owed", "never miss a payment", daily revenue/profit totals | FC12 | Inbox groups `CANDIDATE` visits only; order/instalment debt stays under FC3. Owner approved 2026-12-05. |

---

## 6. Revalidation Triggers & Freshness Date

- **Freshness Date:** 2026-08-03
- **Landing HEAD:** `32aa27e1a57aefc4a9d6fb348e8cbbe9b2f66ae9`
- **App HEAD:** `f081179fe5beba5f5eeb3bf0bdb7568ad61f032f`
- **Revalidation Trigger:** This contract must be revalidated if any of the following occur:
  1. Modification to `REVENUE_FILTER` or `getSummary` in `apps/api/src/finance/finance.service.ts`.
  2. Changes to `PaymentAllocationSource` or allocation queries in `apps/api/src/payment-accounts/payment-accounts.service.ts`.
  3. Changes to `getDebtSummary` or order status calculation in `apps/api/src/orders/orders.service.ts`.
  4. Implementation of export features (FC8) or public refund/correction workflows (FC10).
  5. Changes to commercial policy regarding export or payments in `docs/commercial-policy.md`.
  6. *(FC11–FC12)* Changes to `buildVisitDepositSummary` / `VISIT_DEPOSIT_SOURCES` in `apps/api/src/transactions/visit-deposit-ledger.ts`, to `groupInboxGhosts` in `apps/web/src/utils/inboxGhostGrouping.ts`, to `isPendingPaymentFollowUpCandidate`, or turning `ENABLE_VISIT_DEPOSIT_FEATURE` off in production.
