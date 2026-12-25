import type { LegalDocumentSlug, LegalLanguage } from "./types"

interface LegalPageCopy {
  documents: Record<LegalDocumentSlug, { title: string; shortTitle: string; description: string }>
  nav: string
  centre: string
  version: string
  effective: string
  existingCustomers: string
  existingCustomersFrom: (date: string) => string
  existingCustomersNote: string
  lastReviewed: string
  priorVersions: string
  priorVersionsNote: string
  priorNotice: string
  priorNoticeLink: string
  print: string
  /** Links back to the app that `messages/{locale}/legal.json` does not cover. */
  returnTo: Record<
    "onboarding" | "settings" | "billing" | "data-transfer" | "home" | "closeTab" | "closeHint",
    string
  >
}

/**
 * Page copy around a legal document, in the language of the document itself:
 * a locale without its own approved text shows the English document and this
 * English copy.
 */
export const LEGAL_COPY: Record<LegalLanguage, LegalPageCopy> = {
  en: {
    documents: {
      terms: {
        title: "Terms of Service",
        shortTitle: "Terms",
        description: "Terms of Service and legal conditions for using Perelai.",
      },
      privacy: {
        title: "Privacy Notice",
        shortTitle: "Privacy",
        description: "Privacy Notice explaining how personal data is handled by Perelai.",
      },
      dpa: {
        title: "Data Processing Addendum",
        shortTitle: "DPA",
        description: "Data Processing Addendum (DPA) governing Customer Personal Data processing.",
      },
      "booking-terms": {
        title: "Public Booking Terms",
        shortTitle: "Booking Terms",
        description: "Public Booking Terms for end clients booking through Perelai pages.",
      },
      cookies: {
        title: "Cookie Policy",
        shortTitle: "Cookies",
        description: "Policy covering cookies, local storage, and similar technologies on Perelai surfaces.",
      },
      subprocessors: {
        title: "Subprocessor List",
        shortTitle: "Subprocessors",
        description: "Approved third-party subprocessors handling data for Perelai.",
      },
      billing: {
        title: "Refund & Cancellation Policy",
        shortTitle: "Refund Policy",
        description: "SaaS subscription billing, cancellation, and refund policy for Perelai.",
      },
    },
    nav: "Legal documents",
    centre: "Legal Centre",
    version: "Version:",
    effective: "Effective:",
    existingCustomers: "For existing customers:",
    existingCustomersFrom: (date) => `from ${date}`,
    existingCustomersNote:
      "If you accepted an earlier version of our Terms of Service, the previous version of this document applies to you until this date. Your own date may be later: see our email or your Perelai profile.",
    lastReviewed: "Last reviewed:",
    priorVersions: "Prior versions:",
    priorVersionsNote: "Prior versions are archived and available on request from support@perelai.app.",
    priorNotice: "This is a previous version. A newer one has been published.",
    priorNoticeLink: "Read the current version",
    print: "Print / Save PDF",
    returnTo: {
      onboarding: "Return to onboarding →",
      settings: "Return to settings →",
      billing: "Return to billing →",
      "data-transfer": "Return to data transfer →",
      home: "Back to Perelai →",
      closeTab: "Close this tab to return to Perelai.",
      closeHint: "(or close this tab to return to Perelai)",
    },
  },
  uk: {
    documents: {
      terms: {
        title: "Умови користування",
        shortTitle: "Умови користування",
        description: "Умови користування Perelai: підписка, права й обов’язки сторін.",
      },
      privacy: {
        title: "Повідомлення про конфіденційність",
        shortTitle: "Конфіденційність",
        description: "Як Perelai збирає, використовує та захищає персональні дані.",
      },
      dpa: {
        title: "Додаток про обробку даних",
        shortTitle: "Обробка даних",
        description: "Додаток про обробку персональних даних, яку Perelai здійснює за дорученням бізнесу.",
      },
      "booking-terms": {
        title: "Умови публічного запису",
        shortTitle: "Умови запису",
        description: "Умови для клієнтів, які записуються до бізнесу через сторінки Perelai.",
      },
      cookies: {
        title: "Політика щодо файлів cookie",
        shortTitle: "Файли cookie",
        description: "Файли cookie, локальне сховище та подібні технології на сайтах і в застосунку Perelai.",
      },
      subprocessors: {
        title: "Перелік субобробників",
        shortTitle: "Субобробники",
        description: "Сторонні компанії, які обробляють дані для Perelai.",
      },
      billing: {
        title: "Політика повернення коштів і скасування підписки",
        shortTitle: "Повернення коштів",
        description: "Оплата, скасування підписки на Perelai та повернення коштів.",
      },
    },
    nav: "Юридичні документи",
    centre: "Юридичні документи",
    version: "Версія:",
    effective: "Діє з:",
    existingCustomers: "Для тих, хто вже користується Perelai:",
    existingCustomersFrom: (date) => `з ${date}`,
    existingCustomersNote:
      "Якщо ви приймали попередню версію Умов користування, до цієї дати для вас діє попередня версія цього документа. Ваша власна дата може бути пізнішою: вона вказана в нашому листі та у вашому профілі Perelai.",
    lastReviewed: "Остання перевірка:",
    priorVersions: "Попередні версії:",
    priorVersionsNote: "Зберігаються в архіві. Щоб отримати їх, напишіть на support@perelai.app.",
    priorNotice: "Це попередня версія. Уже опубліковано новішу.",
    priorNoticeLink: "Читати чинну версію",
    print: "Друк / Зберегти PDF",
    returnTo: {
      onboarding: "Повернутися до налаштування бізнесу →",
      settings: "Повернутися до налаштувань →",
      billing: "Повернутися до оплати →",
      "data-transfer": "Повернутися до перенесення даних →",
      home: "Повернутися до Perelai →",
      closeTab: "Щоб повернутися до Perelai, закрийте цю вкладку.",
      closeHint: "(або закрийте цю вкладку, щоб повернутися до Perelai)",
    },
  },
}
