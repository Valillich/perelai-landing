#!/usr/bin/env node
/**
 * Generates data/niche-catalog.generated.json and data/app-ui-strings.generated.json
 * from the beauty-finance app repo. Prefer executing TypeScript exports via tsx.
 */
import { spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, "..")
const APP_REPO = path.resolve(ROOT, process.env.PERELAI_APP_REPO ?? "../beauty-finance")
const OUT_CATALOG = path.join(ROOT, "data/niche-catalog.generated.json")
const OUT_STRINGS = path.join(ROOT, "data/app-ui-strings.generated.json")

const LOCALES = ["en", "uk", "pl", "ru", "es", "fr", "de", "pt", "tr"]
const PROFILE_NS = {
  beauty: "beauty",
  aesthetic: "beauty",
  edu: "edu",
  coaching: "edu",
  fitness: "edu",
  freelance: "freelance",
  pro: "pro",
  rental: "rent",
  personal: "personal",
}

const FIXED_UI_KEYS = [
  "inbox.title",
  "inbox.ready_to_confirm",
  "chart_labels.revenue",
  "chart_labels.cost",
  "chart_labels.profit",
  "week",
  "month",
  "quarter",
  "year",
  "coworker.busy_block_title",

  // TEAM2 — Team collaboration section UI labels (workspace team & notes)
  "staff_management.header_title",
  "staff_management.status_active",
  "staff_management.working_hours",
  "staff_management.role_staff_title",
  "staff_management.role_supervisor_title",
  "notes.pinned_title",
  "notes.visit_note",

  // DVC2R — desktop navigation rail and bottom navigation.
  // Every one of these is rendered as visible text by the app's own
  // DesktopNavigationRail / BottomNavigation, so hand-typing "Calendar" into
  // landing JSX would silently drift the moment the app renames a destination.
  // The three primary destination labels sit in the terminology-profile
  // namespace (beauty.json et al.), the rest in common.json.
  "nav.calendar",
  "clients",
  "finance",
  "settings",
  "profile",
  "product_stage.badge",
  "desktop_navigation.primary",
  "desktop_navigation.profile_workspace",
  "desktop_navigation.workspace",
  "desktop_navigation.quick_settings",
  "desktop_navigation.contextual_staff",
  "desktop_navigation.contextual_services",
  "desktop_navigation.contextual_instalments",
  "desktop_navigation.contextual_payment_accounts",
  "desktop_navigation.contextual_memberships",
  "desktop_navigation.contextual_rental_resources",

  // DVC4 — the desktop contextual pane's passive empty state, as CalendarPage
  // renders it when nothing is selected. These are visible product strings, so
  // the same drift rule applies: generated, never hand-typed. They sit in the
  // terminology-profile namespace (beauty.json et al.), like `nav.calendar`.
  "calendar.desktop_create_title",
  "calendar.desktop_create_description",
  "calendar.fab_add_visit",

  // POS2 — Cash drawer session preview (common namespace)
  "cash_drawer.open",
  "cash_drawer.summary_opening",
  "cash_drawer.summary_receipts",
  "cash_drawer.summary_expected",
  "cash_drawer.close_preview_title",
  "cash_drawer.preview_expected",
  "cash_drawer.preview_counted",
  "cash_drawer.shortage",
  "cash_drawer.surplus",
  "cash_drawer.counts_match",

  // POS2 — Workspace access (administrator role in profile namespace)
  "staff_management.access_role",
  "staff_management.role_administrator_title",
  "staff_management.role_administrator_desc",
  "staff_management.service_provision_label",
  "staff_management.service_mode_none",
  "staff_management.service_mode_none_desc",

  // POS2 — Package checkout preview (profile namespace)
  "memberships.package_credit_applied",
  "memberships.package_credit_available",
  "memberships.apply_from_package",
  "calendar_create.checkout_pay_now",
  "calendar_create.checkout_total",

  // Hero Inbox demo: past visits can be marked paid individually or together. Inbox and
  // visit labels sit in the terminology profile; the prepayment breakdown
  // labels come from QuickVisitPaymentSheet's `deposit.*` keys in common.json.
  "inbox.unpaid_follow_ups",
  "inbox.mark_all_paid",
  "inbox.empty_caught_up",
  "visit_detail.mark_as_paid",
  "deposit.checkout_visit_cost",
  "deposit.checkout_deposit_received",
  "deposit.checkout_balance_due",

  // `/install` phone demo: the calendar header's Inbox button
  // (CalendarPage, `calendar.open_inbox` in the terminology profile) and the
  // Inbox sheet's close control (InboxSheet, `actions.close` in common.json).
  "calendar.open_inbox",
  "actions.close",
  // ...and its Clients tab, as ClientsPage renders it: the KPI row
  // (KpiCard titles, the "of total" trend label), the engagement status pill
  // and the LTV caption, all in the terminology profile (beauty.json et al.).
  "clients_page.kpi_total",
  "clients_page.kpi_active",
  "clients_page.kpi_of_total",
  "clients_page.kpi_at_risk",
  "clients_page.kpi_month_rev",
  "clients_page.status_active",
  "clients_page.ltv",
  // ...and its Settings tab with the one path it opens, as SettingsPage and
  // ServicesEditorPage render them: the "Work organization" section title
  // (common.json), its Team and Services & Expenses tiles, the services
  // editor's header, its Back control (`common:back`) and price caption
  // (terminology profile, except `back`).
  "settings_sections.work_organization",
  "settings_page.team",
  "settings_page.team_hint",
  "settings_page.services_expenses",
  "settings_page.services_expenses_hint",
  "services_editor.header_title",
  "services_editor.price",
  "back",

  // DC3 — #prepayments chapter (MockVisitPrepaymentFlow): the online-booking
  // prepayment rule (DepositRuleFields) and the waiver action
  // (VisitDepositRequestSheet), both read from `deposit_rules.*` in common.json.
  "deposit_rules.online_title",
  "deposit_rules.new",
  "deposit_rules.example",
  "deposit_rules.waive_confirm_btn",
]

/**
 * Keys the app reads from the `common` namespace rather than from the
 * company's terminology profile. `desktop_navigation.*` is a prefix because the
 * rail resolves every contextual destination label out of `common`.
 */
const COMMON_NS_KEYS = new Set([
  "week",
  "month",
  "quarter",
  "year",
  "coworker.busy_block_title",
  "profile",
  "product_stage.badge",
  "notes.pinned_title",
  "notes.visit_note",
  "actions.close",
  "settings_sections.work_organization",
  "back",
])
const COMMON_NS_PREFIXES = ["templates.", "desktop_navigation.", "cash_drawer.", "deposit.", "deposit_rules."]

function fail(message) {
  console.error(`generate-niche-catalog: ${message}`)
  process.exit(1)
}

function stableStringify(value) {
  return `${JSON.stringify(value, null, 2)}\n`
}

function writeIfChanged(filePath, contents) {
  mkdirSync(path.dirname(filePath), { recursive: true })
  if (existsSync(filePath) && readFileSync(filePath, "utf8") === contents) {
    return false
  }
  const tmp = `${filePath}.${createHash("sha1").update(contents).digest("hex").slice(0, 8)}.tmp`
  writeFileSync(tmp, contents, "utf8")
  renameSync(tmp, filePath)
  return true
}

function getSourceCommitMeta(appRepo) {
  const status = spawnSync("git", ["-C", appRepo, "status", "--porcelain"], {
    encoding: "utf8",
  })
  if (status.status !== 0) fail(`cannot read git status from ${appRepo}`)
  if (status.stdout.trim().length > 0 && !process.env.ALLOW_DIRTY_SOURCE) {
    fail(
      `app repo at ${appRepo} has uncommitted changes. Clean or stash them in ${appRepo} so generated files strictly reproduce HEAD commit.`,
    )
  }

  const rev = spawnSync("git", ["-C", appRepo, "rev-parse", "HEAD"], {
    encoding: "utf8",
  })
  if (rev.status !== 0) fail(`cannot read source commit from ${appRepo}`)
  const sourceCommit = rev.stdout.trim()
  const stamp = spawnSync(
    "git",
    ["-C", appRepo, "show", "-s", "--format=%cI", sourceCommit],
    { encoding: "utf8" },
  )
  if (stamp.status !== 0) fail(`cannot read commit timestamp for ${sourceCommit}`)
  return { sourceCommit, generatedAt: stamp.stdout.trim() }
}

function dumpCatalogViaTsx(appRepo) {
  const tsxBin = path.join(appRepo, "node_modules/.bin/tsx")
  if (!existsSync(tsxBin)) {
    fail(`tsx not found at ${tsxBin}; install deps in the app repo or set PERELAI_APP_REPO`)
  }

  const dumpScript = `
import { evaluateBusinessTemplateAdmission } from ${JSON.stringify(
    path.join(appRepo, "libs/core/src/templates/business-templates.ts"),
  )};
import { BUSINESS_TEMPLATES_CATALOG } from ${JSON.stringify(
    path.join(appRepo, "libs/core/src/templates/business-templates-catalog.ts"),
  )};
import { BUSINESS_GROUPS } from ${JSON.stringify(
    path.join(appRepo, "libs/core/src/templates/business-groups.ts"),
  )};
import { SUPPORTED_MARKETS } from ${JSON.stringify(
    path.join(appRepo, "libs/core/src/templates/supported-markets.ts"),
  )};
import { I18N_SUPPORTED_LANGUAGE_CODES } from ${JSON.stringify(
    path.join(appRepo, "apps/web/src/config/localization.ts"),
  )};

const templates = BUSINESS_TEMPLATES_CATALOG.map((t) => ({
  id: t.id,
  selectionAvailable: evaluateBusinessTemplateAdmission(t.id, 'selection').allowed,
  selectionHoldReason: evaluateBusinessTemplateAdmission(t.id, 'selection').reason,
  groupId: t.groupId,
  terminologyProfile: t.terminologyProfile,
  marketingPriority: t.marketingPriority,
  visibility: t.visibility,
  nicheSlugs: [...t.nicheSlugs],
  bookingConfig: {
    mode: t.bookingConfig.mode,
    enabled: t.bookingConfig.enabled,
    requiresStaff: t.bookingConfig.requiresStaff,
    allowAddons: t.bookingConfig.allowAddons,
    regulated: Boolean(t.bookingConfig.regulated),
  },
  services: t.services.map((s) => ({ id: s.id, nameKey: s.nameKey })),
  addons: t.addons.map((a) => ({ id: a.id, nameKey: a.nameKey })),
  expenses: t.expenses.map((e) => ({ id: e.id, nameKey: e.nameKey })),
}));

const groups = BUSINESS_GROUPS.map((g) => ({
  id: g.id,
  labelKey: g.labelKey,
  label: g.label,
}));

const markets = SUPPORTED_MARKETS.map((m) => ({
  countryCode: m.countryCode,
  currency: m.currency,
  localeHint: m.localeHint,
  name: m.name,
}));

process.stdout.write(JSON.stringify({
  supportedLocales: [...I18N_SUPPORTED_LANGUAGE_CODES],
  templates,
  groups,
  markets,
}));
`

  const result = spawnSync(tsxBin, ["--eval", dumpScript], {
    encoding: "utf8",
    cwd: appRepo,
    maxBuffer: 20 * 1024 * 1024,
  })

  if (result.status !== 0) {
    fail(`tsx dump failed:\n${result.stderr || result.stdout}`)
  }

  try {
    return JSON.parse(result.stdout)
  } catch (error) {
    fail(`tsx dump returned invalid JSON: ${error.message}`)
  }
}

const jsonHeadCache = new Map()
function readJsonFromHead(appRepo, relPath) {
  const cacheKey = `${appRepo}:${relPath}`
  if (jsonHeadCache.has(cacheKey)) return jsonHeadCache.get(cacheKey)
  const res = spawnSync("git", ["-C", appRepo, "show", `HEAD:${relPath}`], {
    encoding: "utf8",
    maxBuffer: 20 * 1024 * 1024,
  })
  if (res.status !== 0) fail(`cannot read git HEAD:${relPath} from ${appRepo}`)
  const parsed = JSON.parse(res.stdout)
  jsonHeadCache.set(cacheKey, parsed)
  return parsed
}

function lookupPath(obj, dotted) {
  if (obj == null) return undefined
  if (Object.prototype.hasOwnProperty.call(obj, dotted)) return obj[dotted]
  const parts = dotted.split(".")
  let cur = obj
  for (const part of parts) {
    if (cur == null || typeof cur !== "object") return undefined
    cur = cur[part]
  }
  return typeof cur === "string" ? cur : undefined
}

function resolveUiString(appRepo, locale, terminologyProfile, key) {
  const commonRel = `apps/web/public/locales/${locale}/common.json`
  const common = readJsonFromHead(appRepo, commonRel)
  if (
    COMMON_NS_KEYS.has(key) ||
    COMMON_NS_PREFIXES.some((prefix) => key.startsWith(prefix))
  ) {
    return lookupPath(common, key)
  }

  const ns = PROFILE_NS[terminologyProfile] ?? "beauty"
  const profileRel = `apps/web/public/locales/${locale}/${ns}.json`
  const profile = readJsonFromHead(appRepo, profileRel)
  return lookupPath(profile, key)
}

function buildAllowlistedKeys(templates) {
  const keys = new Set(FIXED_UI_KEYS)
  for (const template of templates) {
    for (const item of [...template.services, ...template.addons, ...template.expenses]) {
      keys.add(item.nameKey)
    }
  }
  return [...keys].sort()
}

function extractUiStrings(appRepo, templates) {
  const allowlist = buildAllowlistedKeys(templates)
  const byLocale = {}

  for (const locale of LOCALES) {
    const localeStrings = {}
    for (const key of allowlist) {
      // Prefer beauty profile for shared inbox/chart keys; fall back across profiles.
      let value = resolveUiString(appRepo, locale, "beauty", key)
      if (value == null && key.startsWith("inbox.")) {
        for (const profile of ["edu", "pro", "freelance", "rental", "personal"]) {
          value = resolveUiString(appRepo, locale, profile, key)
          if (value != null) break
        }
      }
      if (value == null && key.startsWith("chart_labels.")) {
        for (const profile of ["edu", "pro", "freelance", "rental", "personal"]) {
          value = resolveUiString(appRepo, locale, profile, key)
          if (value != null) break
        }
      }
      if (value == null) {
        fail(`allowlisted key missing for locale=${locale}: ${key}`)
      }
      localeStrings[key] = value
    }
    byLocale[locale] = localeStrings
  }

  // Enabled non-beauty mocks use their own app terminology profiles.
  const profileKeys = allowlist.filter((key) =>
    ["inbox.", "chart_labels.", "coworker."].some((prefix) => key.startsWith(prefix)),
  )
  const profiles = {}
  for (const profile of ["edu", "pro", "coaching"]) {
    const locales = {}
    for (const locale of LOCALES) {
      locales[locale] = Object.fromEntries(profileKeys.map((key) => {
        const value = resolveUiString(appRepo, locale, profile, key)
        if (value == null) fail(`${profile} mock key missing for locale=${locale}: ${key}`)
        return [key, value]
      }))
    }
    profiles[profile] = { allowlist: profileKeys, locales }
  }

  return { allowlist, locales: byLocale, profiles }

}

function main() {
  if (!existsSync(APP_REPO)) {
    fail(`app repo not found at ${APP_REPO}. Set PERELAI_APP_REPO or place beauty-finance as a sibling.`)
  }

  const { sourceCommit, generatedAt } = getSourceCommitMeta(APP_REPO)
  const dumped = dumpCatalogViaTsx(APP_REPO)

  const sortedDumped = [...(dumped.supportedLocales ?? [])].sort().join(",")
  const sortedExpected = [...LOCALES].sort().join(",")
  if (sortedDumped !== sortedExpected) {
    fail(
      `supported locales drifted: expected set ${LOCALES.join(",")} got ${(dumped.supportedLocales ?? []).join(",")}`,
    )
  }

  const catalog = {
    sourceCommit,
    generatedAt,
    supportedLocales: LOCALES,
    markets: dumped.markets,
    groups: dumped.groups,
    templates: dumped.templates,
  }

  const uiStrings = {
    sourceCommit,
    generatedAt,
    ...extractUiStrings(APP_REPO, dumped.templates),
  }

  const catalogWritten = writeIfChanged(OUT_CATALOG, stableStringify(catalog))
  const stringsWritten = writeIfChanged(OUT_STRINGS, stableStringify(uiStrings))

  console.log(
    `generate-niche-catalog: source=${sourceCommit.slice(0, 7)} catalog=${catalogWritten ? "updated" : "unchanged"} ui-strings=${stringsWritten ? "updated" : "unchanged"}`,
  )
}

main()
