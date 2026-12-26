"use client"

import { Play, RotateCcw, X } from "lucide-react"
import { useRef, useState } from "react"

const clip = { src: "/product/demo/en/inbox-v1.mp4", duration: "0:20" }

// Mount the native player only after a click. Closing also cancels a slow download.
function attachVideo(video: HTMLVideoElement | null) {
  if (!video) return
  video.src = clip.src
  return () => {
    video.pause()
    video.removeAttribute("src")
    video.load()
  }
}

function DemoContent() {
  const [failed, setFailed] = useState(false)
  return (
    <>
      {failed ? (
        <div className="flex min-h-48 flex-col items-center justify-center gap-4 bg-secondary px-5 text-center">
          <p role="alert">The video couldn’t load. You can also read the steps below.</p>
          <button
            type="button"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-card px-5 text-sm font-semibold hover:bg-background"
            onClick={() => setFailed(false)}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Try again
          </button>
        </div>
      ) : (
        <video
          ref={attachVideo}
          className="aspect-[3/4] w-full bg-black object-contain"
          aria-label="Recording a payment after a deposit. Silent video with on-screen text."
          controls
          playsInline
          muted
          autoPlay
          onError={() => setFailed(true)}
        />
      )}
      <details className="px-5 text-sm">
        <summary className="py-4 font-semibold">Read the steps</summary>
        <ol className="list-decimal space-y-2 pb-5 pl-4 leading-relaxed text-muted-foreground">
          <li>Open Ana’s $250 balayage appointment in Calendar. You’ve already recorded her $50 deposit.</li>
          <li>Check Balance due. You still need to collect $200.</li>
          <li>Once you receive the $200, tap Paid on Ana’s visit in Inbox. This records the payment without charging her.</li>
          <li>Mia’s $120 consultation is the only visit still awaiting payment.</li>
        </ol>
      </details>
    </>
  )
}

export function HeroDemo() {
  const trigger = useRef<HTMLButtonElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-haspopup="dialog"
        className="relative inline-flex min-h-9 items-center gap-1.5 rounded-full bg-brand-600/10 px-3 text-[13px] font-semibold text-brand-700 transition-colors after:absolute after:-inset-y-1 after:inset-x-0 hover:bg-brand-600/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 dark:text-accent-purple-text"
        onClick={() => {
          dialog.current?.showModal()
          setOpen(true)
        }}
      >
        <Play className="size-3.5 fill-current" aria-hidden="true" />
        Watch demo · {clip.duration}
      </button>
      <dialog
        ref={dialog}
        data-hero-demo
        aria-label="Inbox demo"
        className="m-auto max-h-[94dvh] w-[min(94vw,32rem,max(18rem,calc(70dvh_-_5.5rem)))] max-w-none overflow-y-auto overscroll-contain rounded-3xl bg-card text-foreground shadow-2xl backdrop:bg-slate-950/65"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close()
        }}
        onClose={() => {
          setOpen(false)
          trigger.current?.focus({ preventScroll: true })
        }}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-2 bg-card py-1.5 pl-5 pr-2">
          <h2 className="text-base font-semibold tracking-tight">Inbox demo</h2>
          <button
            className="grid size-11 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
            type="button"
            aria-label="Close demo"
            onClick={() => dialog.current?.close()}
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        {open && <DemoContent />}
      </dialog>
    </>
  )
}
