import { fileURLToPath, URL } from "node:url"
import { defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    env: {
      NEXT_PUBLIC_APP_URL: "https://app.perelai.com",
      NEXT_PUBLIC_BOOKING_URL: "https://booking.perelai.com",
      NEXT_PUBLIC_LANDING_URL: "https://perelai.com",
      NEXT_PUBLIC_DEFAULT_CAMPAIGN: "landing",
      // Pins every product mock to December 2026, whatever month the tests run in.
      PERELAI_MOCK_REFERENCE: "2026-12-15T12:00:00.000Z",
    },
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./", import.meta.url)),
    },
  },
})
