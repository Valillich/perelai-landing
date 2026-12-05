import type { ReactNode } from "react"
import { cn } from "@/lib/cn"

/**
 * Illustrations for the Add to Home Screen steps on `/install`.
 *
 * Ported verbatim from the app's
 * `beauty-finance/apps/web/src/components/ui/InstallStepArt.tsx` so the
 * landing draws the same tap path the app's own install sheet draws. Only
 * the art moved: the app's `IosInstallPrompt` reads `window.location` for the
 * address and copy link, which on this site would point at the landing
 * instead of the app. Here every caller passes the app's address explicitly,
 * and nothing reads the browser, so the static HTML stays deterministic.
 * The one local change is the compact bar's address fallback, which no longer
 * exists: `addressLabel` is required.
 *
 * Deliberately HTML + Tailwind rather than a single flat SVG: the share-sheet
 * mock carries translated row labels, and `<text>` in SVG has no wrapping, so
 * longer languages would clip. Only the glyphs are SVG.
 */

const ICON_PROPS = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const

/** iOS share glyph: an open box with the arrow breaking through its top edge. */
export function IosShareGlyph({ className }: { className?: string }) {
  return (
    <svg {...ICON_PROPS} className={className} aria-hidden="true">
      <path d="M8.5 10.5H6.5A1.5 1.5 0 0 0 5 12v6.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V12a1.5 1.5 0 0 0-1.5-1.5h-2" />
      <path d="M12 3.5v11" />
      <path d="m8.5 7 3.5-3.5L15.5 7" />
    </svg>
  )
}

/** The "Add to Home Screen" row glyph: a rounded square with a plus. */
export function AddToHomeGlyph({ className }: { className?: string }) {
  return (
    <svg {...ICON_PROPS} className={className} aria-hidden="true">
      <rect x="4" y="4" width="16" height="16" rx="4.5" />
      <path d="M12 9v6M9 12h6" />
    </svg>
  )
}

function ChevronLeftGlyph({ className }: { className?: string }) {
  return (
    <svg {...ICON_PROPS} className={className} aria-hidden="true">
      <path d="m15 5-7 7 7 7" />
    </svg>
  )
}

function ChevronRightGlyph({ className }: { className?: string }) {
  return (
    <svg {...ICON_PROPS} className={className} aria-hidden="true">
      <path d="m9 5 7 7-7 7" />
    </svg>
  )
}

function BookGlyph({ className }: { className?: string }) {
  return (
    <svg {...ICON_PROPS} className={className} aria-hidden="true">
      <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H10a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H5.5A1.5 1.5 0 0 1 4 15.5z" />
      <path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H14a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h4.5a1.5 1.5 0 0 0 1.5-1.5z" />
    </svg>
  )
}

function TabsGlyph({ className }: { className?: string }) {
  return (
    <svg {...ICON_PROPS} className={className} aria-hidden="true">
      <rect x="3" y="7" width="12" height="12" rx="2.5" />
      <path d="M8 7V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-1" />
    </svg>
  )
}

function CopyGlyph({ className }: { className?: string }) {
  return (
    <svg {...ICON_PROPS} className={className} aria-hidden="true">
      <rect x="9" y="9" width="11" height="11" rx="2.5" />
      <path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5" />
    </svg>
  )
}

function BookmarkGlyph({ className }: { className?: string }) {
  return (
    <svg {...ICON_PROPS} className={className} aria-hidden="true">
      <path d="M6 4.5h12a1 1 0 0 1 1 1V20l-7-4-7 4V5.5a1 1 0 0 1 1-1z" />
    </svg>
  )
}

/** Reading List, so the collapsed share row matches what iOS actually shows. */
function GlassesGlyph({ className }: { className?: string }) {
  return (
    <svg {...ICON_PROPS} className={className} aria-hidden="true">
      <circle cx="6.5" cy="14" r="3.5" />
      <circle cx="17.5" cy="14" r="3.5" />
      <path d="M10 14h4" />
    </svg>
  )
}

function ChevronDownGlyph({ className }: { className?: string }) {
  return (
    <svg {...ICON_PROPS} className={className} aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

/** Safari's page-menu control at the leading edge of the compact capsule. */
function PageMenuGlyph({ className }: { className?: string }) {
  return (
    <svg {...ICON_PROPS} className={className} aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h10" />
    </svg>
  )
}

function ReloadGlyph({ className }: { className?: string }) {
  return (
    <svg {...ICON_PROPS} className={className} aria-hidden="true">
      <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" />
      <path d="M18 3v4.2h-4.2" />
    </svg>
  )
}

/** A soft pulsing ring drawing the eye to the control the step is about. */
function TargetRing({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 rounded-full ring-2 ring-primary",
        "animate-pulse motion-reduce:animate-none",
        className,
      )}
    />
  )
}

/** The same cue for a full-width list row, drawn inside its edges. */
function RowTargetRing({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 rounded-lg ring-2 ring-inset ring-primary",
        "animate-pulse motion-reduce:animate-none",
        className,
      )}
    />
  )
}

export type BrowserBarPlacement = "bottom" | "top"

/**
 * Step 1: the browser chrome with its share control ringed. `placement`
 * mirrors where the bar actually sits so the mock matches the user's screen.
 */
export function BrowserShareBarArt({
  placement = "bottom",
  addressLabel,
}: {
  placement?: BrowserBarPlacement
  addressLabel: string
}) {
  const bar = (
    <div className="flex items-center justify-between rounded-2xl border border-border bg-card px-4 py-2.5 shadow-sm">
      {placement === "bottom" ? (
        <>
          <ChevronLeftGlyph className="h-5 w-5 text-muted-foreground/50" />
          <ChevronRightGlyph className="h-5 w-5 text-muted-foreground/40" />
          <span className="relative flex h-9 w-9 items-center justify-center rounded-full">
            <IosShareGlyph className="h-[22px] w-[22px] text-primary" />
            <TargetRing />
          </span>
          <BookGlyph className="h-5 w-5 text-muted-foreground/50" />
          <TabsGlyph className="h-5 w-5 text-muted-foreground/50" />
        </>
      ) : (
        <>
          <span className="truncate text-[11px] font-medium text-muted-foreground">
            {addressLabel}
          </span>
          <span className="relative ml-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-full">
            <IosShareGlyph className="h-[22px] w-[22px] text-primary" />
            <TargetRing />
          </span>
        </>
      )}
    </div>
  )

  return (
    <div className="rounded-[20px] bg-muted/60 p-3">
      {placement === "top" ? (
        <div className="space-y-3">
          {bar}
          <div className="space-y-1.5 px-1 pb-1">
            <div className="h-1.5 w-4/5 rounded-full bg-border" />
            <div className="h-1.5 w-3/5 rounded-full bg-border" />
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="space-y-1.5 px-1 pt-1">
            <div className="h-1.5 w-4/5 rounded-full bg-border" />
            <div className="h-1.5 w-3/5 rounded-full bg-border" />
          </div>
          {bar}
        </div>
      )}
    </div>
  )
}

/**
 * Safari's compact bar (the iOS 26 default) together with the page menu it
 * opens. The toolbar art above matches nothing on that screen: Share sits
 * behind the menu control at the leading edge of the address capsule. Both
 * halves share one card so the whole tap path fits above the fold.
 */
export function CompactShareBarArt({
  addressLabel,
  shareLabel,
  bookmarkLabel,
}: {
  addressLabel: string
  shareLabel: string
  bookmarkLabel: string
}) {
  const roundButton =
    "flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-card shadow-sm"

  return (
    <div className="space-y-2 rounded-[20px] bg-muted/60 p-2.5">
      <div className="mx-11 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <PageMenuRow icon={<IosShareGlyph className="h-4 w-4" />} label={shareLabel} highlighted />
        <PageMenuRow icon={<BookmarkGlyph className="h-4 w-4" />} label={bookmarkLabel} />
      </div>

      <div className="flex items-center gap-2">
        <span className={roundButton}>
          <ChevronLeftGlyph className="h-4 w-4 text-muted-foreground/50" />
        </span>
        <div className="flex h-9 min-w-0 flex-1 items-center gap-1.5 rounded-full bg-card px-1 shadow-sm">
          <span className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10">
            <PageMenuGlyph className="h-[18px] w-[18px] text-primary" />
            <TargetRing />
          </span>
          <span className="min-w-0 flex-1 truncate text-center text-[11px] font-medium text-muted-foreground">
            {addressLabel}
          </span>
          <span className="flex h-7 w-7 shrink-0 items-center justify-center">
            <ReloadGlyph className="h-4 w-4 text-muted-foreground/50" />
          </span>
        </div>
        <span className={roundButton}>
          <TabsGlyph className="h-4 w-4 text-muted-foreground/50" />
        </span>
      </div>
    </div>
  )
}

/** A page-menu row: unlike the share sheet, the icon leads the label. */
function PageMenuRow({
  icon,
  label,
  highlighted = false,
}: {
  icon: ReactNode
  label: string
  highlighted?: boolean
}) {
  return (
    <div
      className={cn(
        "relative flex items-center gap-2.5 px-3 py-1.5",
        highlighted && "bg-primary/10",
      )}
    >
      <span className={cn("shrink-0", highlighted ? "text-primary" : "text-muted-foreground/60")}>
        {icon}
      </span>
      <span
        className={cn(
          "truncate text-[12px]",
          highlighted ? "font-bold text-primary" : "font-medium text-muted-foreground",
        )}
      >
        {label}
      </span>
      {highlighted && <RowTargetRing className="rounded-t-2xl" />}
    </div>
  )
}

/**
 * The share sheet as it *first* opens: a row of round actions ending in
 * "View More". "Add to Home Screen" is not in this view at all — it only
 * appears once that circle is tapped, which is the single most common place
 * the flow dies.
 */
export function ShareSheetCollapsedArt({
  copyLabel,
  bookmarkLabel,
  readingListLabel,
  viewMoreLabel,
}: {
  copyLabel: string
  bookmarkLabel: string
  readingListLabel: string
  viewMoreLabel: string
}) {
  const actions = [
    { label: copyLabel, icon: <CopyGlyph className="h-5 w-5" />, target: false },
    {
      label: bookmarkLabel,
      icon: <BookmarkGlyph className="h-5 w-5" />,
      target: false,
    },
    {
      label: readingListLabel,
      icon: <GlassesGlyph className="h-5 w-5" />,
      target: false,
    },
    {
      label: viewMoreLabel,
      icon: <ChevronDownGlyph className="h-5 w-5" />,
      target: true,
    },
  ]

  return (
    <div className="rounded-[20px] bg-muted/60 p-3">
      <div className="rounded-2xl border border-border bg-card px-2 py-3">
        <div className="flex items-start justify-between gap-1">
          {actions.map((action) => (
            <div key={action.label} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
              <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                <span className={action.target ? "text-primary" : "text-muted-foreground/70"}>
                  {action.icon}
                </span>
                {action.target && <TargetRing />}
              </span>
              <span
                className={cn(
                  "text-center text-[9px] leading-tight",
                  action.target ? "font-bold text-primary" : "font-medium text-muted-foreground",
                )}
              >
                {action.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/**
 * Step 2: the share sheet as the user meets it — already scrolled past the
 * app row, with the target row ringed. The faded top edge is the point: it
 * says "this list scrolls", which is exactly what people miss.
 */
export function ShareSheetArt({
  copyLabel,
  bookmarkLabel,
  addToHomeLabel,
}: {
  copyLabel: string
  bookmarkLabel: string
  addToHomeLabel: string
}) {
  return (
    <div className="overflow-hidden rounded-[20px] bg-muted/60 p-3">
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        {/* The app row, deliberately clipped: users stop scrolling here and
            never reach the list below. Showing it half-cut says "keep going". */}
        <div className="relative h-7 overflow-hidden px-3">
          <div className="flex -translate-y-4 gap-2.5">
            {[0, 1, 2, 3, 4].map((index) => (
              <div key={index} className="h-9 w-9 rounded-[10px] bg-muted" />
            ))}
          </div>
          <div className="pointer-events-none absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-card via-card/80 to-transparent" />
        </div>

        <div className="mt-2 divide-y divide-border">
          <ShareSheetRow icon={<CopyGlyph className="h-[18px] w-[18px]" />} label={copyLabel} />
          <ShareSheetRow
            icon={<BookmarkGlyph className="h-[18px] w-[18px]" />}
            label={bookmarkLabel}
          />
          <ShareSheetRow
            icon={<AddToHomeGlyph className="h-[18px] w-[18px]" />}
            label={addToHomeLabel}
            highlighted
          />
        </div>
      </div>
    </div>
  )
}

function ShareSheetRow({
  icon,
  label,
  highlighted = false,
}: {
  icon: ReactNode
  label: string
  highlighted?: boolean
}) {
  return (
    <div
      className={cn(
        "relative flex items-center justify-between gap-3 py-2.5",
        // The target row is an inset pill, so its ring sits fully inside the
        // sheet's rounded, clipped edge instead of being cut by it. Margin plus
        // padding keep its label and icon in line with the other rows.
        highlighted ? "m-1.5 rounded-xl bg-primary/10 px-1.5" : "px-3",
      )}
    >
      <span
        className={cn(
          "truncate text-[12px]",
          highlighted ? "font-bold text-primary" : "font-medium text-muted-foreground",
        )}
      >
        {label}
      </span>
      <span className={cn("shrink-0", highlighted ? "text-primary" : "text-muted-foreground/60")}>
        {icon}
      </span>
      {highlighted && <RowTargetRing className="rounded-xl" />}
    </div>
  )
}
