import type { RefObject } from "react"
import { cn } from "@/lib/cn"
import { formatDayTotal, type AppScreenDataset } from "@/lib/app-screen-mock"

export interface DaySelection {
  onSelect: (day: number) => void
  todayRef: RefObject<HTMLButtonElement | null>
}

interface MockCalendarGridProps {
  selection?: DaySelection
  dataset: AppScreenDataset
  compact?: boolean
  /** Added to the selected day's paid total, e.g. once the Hero demo visit is paid. */
  selectedDayExtra?: number
  className?: string
}

const GRID_COLUMNS = "grid grid-cols-[repeat(7,minmax(0,1fr))]"

/**
 * The month grid from the in-app Calendar screen: glass-framed card, Mon-first
 * weekday row, and day cells carrying either a settled day total or the count
 * of records still awaiting a decision.
 *
 * Shared by the hero showcase and the niche pages so there is one grid to keep
 * faithful to the app, not two that drift.
 */
export function MockCalendarGrid({ dataset, compact = false, selectedDayExtra = 0, selection, className }: MockCalendarGridProps) {
  const dates = selection && new Intl.DateTimeFormat(dataset.locale, { dateStyle: "full", timeZone: "UTC" })
  return (
    <div className={cn("mock-glass-frame", className)} aria-hidden={selection ? undefined : "true"}>
      <div className={cn("mock-card-elevated", compact && "py-2!", selection && "px-1! py-2!")}>
        {/* minmax(0,1fr), not grid-cols-7: `1fr` is `minmax(auto,1fr)`, so a
            wide day total would widen its own column and squeeze the rest —
            visible as truncated weekday names in narrow columns. */}
        <div aria-hidden="true" className={cn(GRID_COLUMNS, "gap-1 pb-1")}>
          {dataset.weekdayLabels.map((label, index) => (
            <div
              key={`${label}-${index}`}
              className={cn(
                "truncate py-1 text-center font-medium",
                compact ? "text-[9px]" : "text-[11px]",
                index >= 5 ? "text-muted-foreground/50" : "text-muted-foreground",
              )}
            >
              {label}
            </div>
          ))}
        </div>

        <div className={cn(GRID_COLUMNS, selection ? "gap-y-0.5" : "gap-1")}>
          {dataset.calendarCells.map((cell) => {
            const active = selection && cell.inCurrentMonth
            const style = cn(
              "relative flex flex-col items-center justify-center overflow-hidden rounded-xl",
              compact ? "h-[34px]" : selection && dataset.calendarCells.length > 35 ? "h-10" : "h-11",
              cell.isSelected && "border mock-selected-day",
              active && "transition-colors hover:bg-brand-600/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-600",
              active && cell.isSelected && "ring-1 ring-inset ring-brand-600/50",
            )
            const content = (
              <>
                <span
                  className={cn(
                    "mock-money leading-none",
                    compact ? "text-[11px]" : "text-[13px]",
                    cell.inCurrentMonth ? "text-foreground" : "text-muted-foreground/60",
                    cell.isToday ? "font-bold mock-today-text" : "font-normal",
                  )}
                >
                  {cell.day}
                  {active && cell.hasUnread && cell.total != null && (
                    <span className="mock-attention-dot absolute right-0.5 top-1 size-1.5 rounded-full" />
                  )}
                </span>

                <span className="mt-1 flex h-[15px] w-full items-center justify-center">
                  {cell.total != null ? (
                    <span className={cn(
                      "mock-money font-semibold leading-none text-success",
                      compact ? "text-[8px]" : "text-[10.5px]",
                    )}>
                      {formatDayTotal(cell.isSelected ? cell.total + selectedDayExtra : cell.total)}
                    </span>
                  ) : cell.attentionCount != null ? (
                    <span className="relative flex items-center justify-center">
                      <span className={cn(
                        "mock-money mock-brand-tint flex items-center justify-center rounded-full px-1 font-bold leading-none text-brand-600",
                        compact ? "h-[14px] min-w-[14px] text-[8px]" : "h-[17px] min-w-[17px] text-[10px]",
                      )}>
                        {cell.attentionCount}
                      </span>
                      {cell.hasUnread ? (
                        <span className="mock-attention-dot absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full border-[1.5px] border-card" />
                      ) : null}
                    </span>
                  ) : null}
                </span>
              </>
            )
            if (!selection || !active) return <div key={cell.key} className={style} aria-hidden="true">{content}</div>
            return (
              <button
                key={cell.key}
                type="button"
                ref={cell.isToday ? selection.todayRef : undefined}
                className={style}
                data-day={cell.day}
                aria-label={dates?.format(new Date(cell.key))}
                aria-current={cell.isToday ? "date" : undefined}
                aria-pressed={cell.isSelected}
                tabIndex={cell.isSelected ? 0 : -1}
                onClick={() => selection.onSelect(cell.day)}
                onKeyDown={(event) => {
                  const offsets: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }
                  const offset = offsets[event.key]
                  if (!offset) return
                  event.preventDefault()
                  const day = cell.day + offset
                  const target = event.currentTarget.parentElement?.querySelector<HTMLButtonElement>(`[data-day="${day}"]`)
                  if (target) {
                    target.focus()
                    selection.onSelect(day)
                  }
                }}
              >
                {content}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
