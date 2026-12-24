import type { LegalIdentity, LegalLanguage } from "./types"

/**
 * Public operator identity snapshot that the approved documents in
 * `content/legal/versions.json` were hashed against (fact register 01 §1).
 * The production `NEXT_PUBLIC_LEGAL_*` environment must resolve to exactly
 * these values; any difference changes the rendered hash and the canonical
 * /legal/* routes fail closed until a new version is approved.
 */
export const PRODUCTION_LEGAL_IDENTITY_ENV = {
  NEXT_PUBLIC_LEGAL_PROVIDER_FULL_NAME: "Valerii Illichov (ІЛЛІЧОВ ВАЛЕРІЙ ВАЛЕРІЙОВИЧ)",
  NEXT_PUBLIC_LEGAL_PROVIDER_FORM: "Individual Entrepreneur (FOP)",
  NEXT_PUBLIC_LEGAL_TRADING_NAME: "Perelai",
  NEXT_PUBLIC_LEGAL_COUNTRY_OF_REGISTRATION: "Ukraine",
  // EDR record of 24.04.2017 (extract of 28.09.2026). Kept for env validation only:
  // documents from 2026-11-01.2 do not render a registration number.
  NEXT_PUBLIC_LEGAL_REGISTRATION_NUMBER: "21010000000028235",
  NEXT_PUBLIC_LEGAL_TAX_NUMBER: "3278516853",
  NEXT_PUBLIC_LEGAL_BUSINESS_ADDRESS: "Zamarstynivska 170E, apartment 68, Lviv, 79068, Ukraine",
  NEXT_PUBLIC_LEGAL_SUPPORT_EMAIL: "support@perelai.app",
  NEXT_PUBLIC_LEGAL_PRIVACY_EMAIL: "support@perelai.app",
  NEXT_PUBLIC_LEGAL_NOTICES_EMAIL: "support@perelai.app",
  NEXT_PUBLIC_LEGAL_SECURITY_EMAIL: "support@perelai.app",
} as const

export const PRODUCTION_LEGAL_IDENTITY: LegalIdentity = {
  providerFullName: PRODUCTION_LEGAL_IDENTITY_ENV.NEXT_PUBLIC_LEGAL_PROVIDER_FULL_NAME,
  providerForm: PRODUCTION_LEGAL_IDENTITY_ENV.NEXT_PUBLIC_LEGAL_PROVIDER_FORM,
  tradingName: PRODUCTION_LEGAL_IDENTITY_ENV.NEXT_PUBLIC_LEGAL_TRADING_NAME,
  countryOfRegistration: PRODUCTION_LEGAL_IDENTITY_ENV.NEXT_PUBLIC_LEGAL_COUNTRY_OF_REGISTRATION,
  registrationNumber: PRODUCTION_LEGAL_IDENTITY_ENV.NEXT_PUBLIC_LEGAL_REGISTRATION_NUMBER,
  taxNumber: PRODUCTION_LEGAL_IDENTITY_ENV.NEXT_PUBLIC_LEGAL_TAX_NUMBER,
  businessAddress: PRODUCTION_LEGAL_IDENTITY_ENV.NEXT_PUBLIC_LEGAL_BUSINESS_ADDRESS,
  supportEmail: PRODUCTION_LEGAL_IDENTITY_ENV.NEXT_PUBLIC_LEGAL_SUPPORT_EMAIL,
  privacyEmail: PRODUCTION_LEGAL_IDENTITY_ENV.NEXT_PUBLIC_LEGAL_PRIVACY_EMAIL,
  legalNoticesEmail: PRODUCTION_LEGAL_IDENTITY_ENV.NEXT_PUBLIC_LEGAL_NOTICES_EMAIL,
  securityEmail: PRODUCTION_LEGAL_IDENTITY_ENV.NEXT_PUBLIC_LEGAL_SECURITY_EMAIL,
  euRep: null,
  ukRep: null,
  dpo: null,
}

/**
 * The same operator in Ukrainian, worded as in the approved Ukrainian business
 * notice of the app (`business-booking-UA-uk-v2`).
 */
const UKRAINIAN_IDENTITY = {
  providerFullName: "ІЛЛІЧОВ ВАЛЕРІЙ ВАЛЕРІЙОВИЧ",
  providerForm: "фізична особа-підприємець (ФОП)",
  countryOfRegistration: "Україна",
  businessAddress: "Україна, 79068, Львівська обл., місто Львів, вул. Замарстинівська, будинок 170Е, квартира 68",
} as const satisfies Partial<LegalIdentity>

/**
 * Identity values in the language of the document. A value is translated only while
 * it equals the snapshot above. After a change of, say, the address, the Ukrainian
 * text shows the new value, no longer matches its approved hash and stops the build,
 * instead of quietly keeping the old address.
 */
export function localizeLegalIdentity(identity: LegalIdentity, language: LegalLanguage): LegalIdentity {
  if (language !== "uk") return identity
  const localized = { ...identity }
  for (const key of Object.keys(UKRAINIAN_IDENTITY) as (keyof typeof UKRAINIAN_IDENTITY)[]) {
    if (identity[key] === PRODUCTION_LEGAL_IDENTITY[key]) localized[key] = UKRAINIAN_IDENTITY[key]
  }
  return localized
}
