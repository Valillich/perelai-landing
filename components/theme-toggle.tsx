"use client"

import { useEffect, useState } from "react"
import { Moon, Sun } from "lucide-react"
import { IconSwap } from "@/components/icon-swap"

export function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark">("light")
  const [mounted, setMounted] = useState(false)
  // The theme restored on mount swaps the icon instantly; only a press animates.
  const [pressed, setPressed] = useState(false)

  useEffect(() => {
    setMounted(true)
    const isDarkClass = document.documentElement.classList.contains("dark")
    setTheme(isDarkClass ? "dark" : "light")
  }, [])

  function toggleTheme() {
    const nextTheme = theme === "dark" ? "light" : "dark"
    setTheme(nextTheme)
    setPressed(true)
    localStorage.setItem("perelai-theme", nextTheme)

    if (nextTheme === "dark") {
      document.documentElement.classList.add("dark")
    } else {
      document.documentElement.classList.remove("dark")
    }
  }

  const isDark = theme === "dark"
  const label = isDark ? "Switch to light theme" : "Switch to dark theme"

  // 36px to the eye; the `::after` inset (5px past the 1px border) makes a 44px hit area.
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      aria-pressed={isDark}
      className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary after:absolute after:-inset-[5px] after:content-['']"
    >
      <IconSwap
        swapped={mounted && isDark}
        instant={!pressed}
        first={<Moon className="h-4 w-4 text-muted-foreground" aria-hidden="true" />}
        second={<Sun className="h-4 w-4 text-brand-500" aria-hidden="true" />}
      />
      <span className="sr-only">{label}</span>
    </button>
  )
}
