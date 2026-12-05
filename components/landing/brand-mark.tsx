import Image from "next/image"
import { BRAND_MARK_SRC } from "@/components/landing/brand-mark-src"

export function BrandMark() {
  return (
    <span className="block size-8 shrink-0 overflow-hidden rounded-[6.3px] bg-brand-600 shadow-[0_4px_12px_rgba(106,76,255,0.32)]">
      <Image src={BRAND_MARK_SRC} alt="" width={32} height={32} unoptimized decoding="sync" />
    </span>
  )
}
