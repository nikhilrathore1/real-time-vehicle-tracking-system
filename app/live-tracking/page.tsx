"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { getRouteById } from "@/lib/route-data"
import { trackingApi } from "@/lib/real-time-api"
import { useBusTracking } from "@/hooks/use-bus-tracking"
import { Navbar } from "@/components/navbar"
import { LiveMap } from "@/components/live-map"
import { BusStatusPanel } from "@/components/bus-status-panel"
import { RealTimeETA } from "@/components/real-time-eta"
import { ServiceAlerts } from "@/components/service-alerts"
import { RealTimeUpdates } from "@/components/real-time-updates"

export default function LiveTrackingPage() {
  const params = useSearchParams()
  const route = getRouteById(params.get("route") ?? "")
  const { buses, loading, error, lastUpdated, refreshBuses } = useBusTracking(route?.id)

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-6">
        <div className="space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold text-foreground text-balance">Live Bus Tracking</h1>
            <p className="text-muted-foreground">
              {trackingApi ? "Tracking service" : "Demo • Simulated positions and arrival times"}
              {route && <> · Route {route.id} · <Link className="underline" href="/live-tracking">All buses</Link></>}
            </p>
          </div>

          <ServiceAlerts routeId={route?.id} />
          {trackingApi && process.env.NEXT_PUBLIC_TRACKING_WS_URL && (
            <RealTimeUpdates onBusUpdate={refreshBuses} onRouteDisruption={refreshBuses} />
          )}
          {error && <p role="alert">{error}</p>}
          <div className="text-sm text-muted-foreground">
            {loading ? "Updating positions…" : lastUpdated && `Updated ${new Date(lastUpdated).toLocaleTimeString()}`}
            <button disabled={loading} className="ml-3 underline" onClick={refreshBuses}>Refresh buses</button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <LiveMap key={route?.id ?? "all"} buses={buses} />
            </div>
            <div className="space-y-4">
              <BusStatusPanel buses={buses} />
              <RealTimeETA key={route?.id ?? "all"} stopId={route ? undefined : "stop_001"}
                routeId={route?.id} title={route ? `Arrivals • ${route.id}` : "City Center arrivals"} />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
