import type React from "react"
import type { Metadata, Viewport } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import { Suspense } from "react"
import { AuthProvider } from "@/hooks/use-auth"
import { PWAInstallPrompt } from "@/components/pwa-install-prompt"
import { OfflineIndicator } from "@/components/offline-indicator"
import { PWAInitializer } from "@/components/pwa-initializer"
import "leaflet/dist/leaflet.css"
import "./globals.css"

export const viewport: Viewport = {
  themeColor: "#059669",
  width: "device-width",
  initialScale: 1,
}

export const metadata: Metadata = {
  title: "Real Time Vehicle Tracking System", // Updated app title
  description: "Track vehicles in real-time, get ETA predictions, and stay updated with your city's public transport",
  generator: "Real Time Vehicle Tracking System", // Updated generator name
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Real Time Vehicle Tracking System", // Updated Apple Web App title
  },
  icons: {
    icon: "/icon-192x192.jpg",
    apple: "/icon-192x192.jpg",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <AuthProvider>
          <PWAInitializer />
          <OfflineIndicator />
          <Suspense fallback={null}>{children}</Suspense>
          <PWAInstallPrompt />
        </AuthProvider>
        <Analytics />
      </body>
    </html>
  )
}
