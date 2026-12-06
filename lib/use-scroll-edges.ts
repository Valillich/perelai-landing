"use client"

import { useEffect, type RefObject } from "react"

/** Below this many pixels of hidden content an edge counts as reached. */
const EDGE_SLACK_PX = 2

/**
 * Which inline edges of a sideways scroller hide content right now. Pure, so
 * the rule "never mask a box that fits" is testable without a browser.
 */
export function scrollEdges({
  scrollLeft,
  scrollWidth,
  clientWidth,
}: {
  scrollLeft: number
  scrollWidth: number
  clientWidth: number
}): { start: boolean; end: boolean } {
  const hidden = scrollWidth - clientWidth
  if (hidden <= EDGE_SLACK_PX) return { start: false, end: false }
  // All published locales are left-to-right; `abs` keeps RTL scrollLeft sane.
  const offset = Math.abs(scrollLeft)
  return {
    start: offset > EDGE_SLACK_PX,
    end: offset < hidden - EDGE_SLACK_PX,
  }
}

/**
 * Sets `data-scroll-start` / `data-scroll-end` on a sideways scroller while
 * that edge hides content, for the `.scroll-edges` fade in globals.css. The
 * attributes are written straight to the element (no re-render) on scroll and
 * resize, and removed on cleanup, so the content is unmasked without JS.
 */
export function useScrollEdges(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = ref.current
    if (!element) return

    // Scroll events and ResizeObserver callbacks already arrive at most once
    // per frame, and toggling an attribute to its current state is a no-op.
    const update = () => {
      const { start, end } = scrollEdges(element)
      element.toggleAttribute("data-scroll-start", start)
      element.toggleAttribute("data-scroll-end", end)
    }

    update()
    element.addEventListener("scroll", update, { passive: true })
    const observer = new ResizeObserver(update)
    observer.observe(element)
    // The content can change width without the box itself resizing.
    for (const child of Array.from(element.children)) observer.observe(child)

    return () => {
      element.removeEventListener("scroll", update)
      observer.disconnect()
      element.removeAttribute("data-scroll-start")
      element.removeAttribute("data-scroll-end")
    }
  }, [ref])
}
