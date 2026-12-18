"use client"

import type { ComponentPropsWithoutRef, ReactNode } from "react"
import { useTranslations } from "next-intl"
import {
  analytics,
  buildLandingCtaClickedEvent,
  buildSignupStartedEvent,
  type CtaPosition,
} from "@/lib/analytics"
import { buildAppLoginUrl, buildAppSignupUrl } from "@/lib/urls"
import {getOfferSignupRelease} from "@/lib/pricing-release"

type CtaDestination = "signup" | "login"

export interface CtaButtonProps
  extends Omit<ComponentPropsWithoutRef<"a">, "href"> {
  variant?: "primary" | "secondary"
  destination?: CtaDestination
  niche?: string
  offer?: string
  landingPath?: string
  locale?: string
  /** A fixed page position, or null for links that must not emit analytics. */
  location: CtaPosition | null
  children?: ReactNode
}

/** The one UI module permitted to navigate from the landing to the app. */
export function CtaButton({
  variant: _variant,
  destination = "signup",
  niche,
  offer,
  landingPath: _landingPath,
  locale,
  location,
  children,
  onClick,
  ...anchorProps
}: CtaButtonProps) {
  const t = useTranslations("common")
  const href =
    destination === "signup"
      ? buildAppSignupUrl({
          niche,
          locale,
          offer,
          offerRelease: getOfferSignupRelease(),
        })
      : buildAppLoginUrl()

  return (
    <a
      {...anchorProps}
      href={href}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented || location === null) return

        analytics.track(
          buildLandingCtaClickedEvent({
            href,
            ctaPosition: location,
            ctaText: destination === "signup" ? "create_workspace" : "log_in",
            destination,
          }),
        )

        if (destination === "signup") {
          const signupStarted = buildSignupStartedEvent(href)
          if (signupStarted) analytics.track(signupStarted)
        }
      }}
    >
      {children ?? t(`cta.${destination}`)}
    </a>
  )
}
