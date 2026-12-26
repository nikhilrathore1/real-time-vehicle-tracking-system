"use client"

import { useEffect } from "react"
import { registerServiceWorker } from "@/lib/pwa-utils"

export function PWAInitializer() {
  useEffect(() => {
    // Only the explicit Enable button should request notification permission.
    if (process.env.NODE_ENV === "production") void registerServiceWorker()
  }, [])

  return null
}
