import type { ReactNode } from "react"
import { useTranslations } from "next-intl"
import { CtaButton } from "@/components/cta-button"
import {
  AddToHomeGlyph,
  BrowserShareBarArt,
  CompactShareBarArt,
  ShareSheetArt,
  ShareSheetCollapsedArt,
} from "@/components/devices/install-step-art"
import { InstallTrouble } from "@/components/devices/install-trouble"
import { PerelaiHomeIcon } from "@/components/devices/phone-result"
import type { PublishedLocale } from "@/i18n/locales"

/**
 * The confirmation sheet iOS shows after "Add to Home Screen": the icon, the
 * name, the address, the "Open as Web App" switch in its default on state,
 * and Add. A DOM mock only — the switch is two spans, not an Apple asset.
 */
function ConfirmSheetArt({
  appName,
  addressLabel,
  webAppLabel,
  addLabel,
}: {
  appName: string
  addressLabel: string
  webAppLabel: string
  addLabel: string
}) {
  return (
    <div className="rounded-[20px] bg-muted/60 p-3">
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-2">
          <AddToHomeGlyph className="h-4 w-4 text-muted-foreground/60" />
          <span className="relative rounded-full bg-primary/10 px-3 py-1 text-[12px] font-bold text-primary">
            {addLabel}
            <span className="pointer-events-none absolute inset-0 animate-pulse rounded-full ring-2 ring-primary motion-reduce:animate-none" />
          </span>
        </div>
        <div className="flex items-center gap-3 px-3 py-3">
          <PerelaiHomeIcon className="size-10 rounded-[22%]" />
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold text-foreground">{appName}</p>
            <p className="truncate text-[11px] text-muted-foreground">{addressLabel}</p>
          </div>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-border bg-primary/5 px-3 py-2.5">
          <span className="min-w-0 text-[12px] font-semibold leading-snug text-foreground">{webAppLabel}</span>
          <span className="relative flex h-6 w-10 shrink-0 items-center rounded-full bg-brand-600 p-0.5">
            <span className="ml-auto block size-5 rounded-full bg-white shadow-sm" />
          </span>
        </div>
      </div>
    </div>
  )
}

function Step({
  index,
  title,
  body,
  art,
  children,
}: {
  index: number
  title: string
  body: ReactNode
  art: ReactNode
  children?: ReactNode
}) {
  return (
    <li className="flex min-w-0 flex-col rounded-[24px] border border-border bg-card p-4 sm:p-6">
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-600 text-[14px] font-bold text-primary-foreground dark:text-background"
        >
          {index}
        </span>
        <div className="min-w-0">
          <h3 className="text-[17px] font-semibold leading-snug tracking-tight text-foreground">{title}</h3>
          <div className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">{body}</div>
        </div>
      </div>
      {/* Phone-sized art: on a wide card the mock should not outgrow the screen it depicts. */}
      <div className="mx-auto mt-5 w-full max-w-[360px]" aria-hidden="true">
        {art}
      </div>
      {children}
    </li>
  )
}

interface InstallStepsProps {
  locale: PublishedLocale
  /** The app's host, e.g. `perelai.app`, passed in rather than read from the browser. */
  appHost: string
}

/**
 * The three iPhone Safari steps, all visible at once: opening the share
 * sheet covers this page, so everything has to be read beforehand.
 *
 * Safari 26's compact bar is the default and comes first; the classic bottom
 * toolbar sits behind a `<details>`. Nothing detects the browser — the page
 * is the same static HTML for every visitor.
 */
export function InstallSteps({ locale, appHost }: InstallStepsProps) {
  const t = useTranslations("devices.iphoneSteps")

  return (
    <div>
      <p className="text-[15px] leading-relaxed text-muted-foreground">{t("intro")}</p>
      <ol className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Step
          index={1}
          title={t("step1.title")}
          body={
            <>
              <p>{t("step1.body", { host: appHost })}</p>
              <CtaButton
                destination="login"
                landingPath="/install"
                locale={locale}
                location="install_steps_open_app"
                className="mt-3 inline-flex items-center justify-center rounded-full border border-border bg-background px-4 py-2 text-[14px] font-semibold text-foreground transition-colors hover:bg-secondary"
              >
                {t("step1.open", { host: appHost })}
              </CtaButton>
            </>
          }
          art={
            <CompactShareBarArt
              addressLabel={appHost}
              shareLabel={t("ios.share")}
              bookmarkLabel={t("ios.addBookmark")}
            />
          }
        >
          <InstallTrouble step="share" label={t("step1.troubleTitle")}>
            <p>{t("step1.troubleBody", { share: t("ios.share") })}</p>
            <div className="mx-auto w-full max-w-[360px]" aria-hidden="true">
              <BrowserShareBarArt placement="bottom" addressLabel={appHost} />
            </div>
          </InstallTrouble>
        </Step>

        <Step
          index={2}
          title={t("step2.title")}
          body={<p>{t("step2.body")}</p>}
          art={
            <ShareSheetArt
              copyLabel={t("ios.copy")}
              bookmarkLabel={t("ios.addBookmark")}
              addToHomeLabel={t("ios.addToHome")}
            />
          }
        >
          <InstallTrouble step="add" label={t("step2.troubleTitle")}>
            <p>{t("step2.troubleBody", { viewMore: t("ios.viewMore"), addToHome: t("ios.addToHome") })}</p>
            <div className="mx-auto w-full max-w-[360px]" aria-hidden="true">
              <ShareSheetCollapsedArt
                copyLabel={t("ios.copy")}
                bookmarkLabel={t("ios.bookmarks")}
                readingListLabel={t("ios.readingList")}
                viewMoreLabel={t("ios.viewMore")}
              />
            </div>
          </InstallTrouble>
        </Step>

        <Step
          index={3}
          title={t("step3.title")}
          body={
            <>
              <p>{t("step3.body")}</p>
              <p className="mt-2">{t("step3.after")}</p>
            </>
          }
          art={
            <ConfirmSheetArt
              appName="Perelai"
              addressLabel={appHost}
              webAppLabel={t("ios.openAsWebApp")}
              addLabel={t("ios.add")}
            />
          }
        />
      </ol>
    </div>
  )
}
