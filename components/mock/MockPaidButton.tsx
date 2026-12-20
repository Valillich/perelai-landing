import { Banknote } from "lucide-react"
import type { MouseEventHandler, ReactNode, Ref } from "react"
import { cn } from "@/lib/cn"

interface MockPaidButtonProps {
  ref: Ref<HTMLButtonElement>
  onClick: MouseEventHandler<HTMLButtonElement>
  cue?: boolean
  ariaLabel?: string
  children: ReactNode
}

/** SwipeableGhostCard's outlined payment action with a 44px touch target. */
export function MockPaidButton({ ref, onClick, cue, ariaLabel, children }: MockPaidButtonProps) {
  return (
    <button
      type="button"
      ref={ref}
      onClick={onClick}
      aria-label={ariaLabel}
      className={cn(
        "relative ml-auto inline-flex min-h-[34px] min-w-[88px] shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-[10px] border border-emerald-600 bg-transparent px-3 py-1 text-[12px] font-semibold uppercase tracking-[0.01em] text-emerald-700 shadow-[0_2px_8px_rgba(var(--brand-600-rgb),0.15)]",
        "before:absolute before:-inset-y-[6px] before:inset-x-0 hover:bg-emerald-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 focus-visible:ring-offset-card dark:border-emerald-400 dark:text-emerald-300",
        "transition-[background-color,transform,box-shadow] duration-200 motion-safe:hover:-translate-y-px motion-safe:active:translate-y-0 motion-reduce:transition-none",
        cue && "demo-cue",
      )}
    >
      <Banknote className="size-[15px] shrink-0" aria-hidden="true" />
      {children}
    </button>
  )
}
