"use client"

import { useRef, type ReactNode } from "react"
import { cn } from "@/lib/cn"
import { useScrollEdges } from "@/lib/use-scroll-edges"

/**
 * A sideways scroller whose hidden edge fades out while, and only while, it
 * overflows. Server components can wrap content in it; `className` carries
 * the scroller's own layout (`overflow-x-auto` and the like).
 */
export function ScrollEdges({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useScrollEdges(ref)
  return (
    <div ref={ref} className={cn("scroll-edges", className)}>
      {children}
    </div>
  )
}
