"use client"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { RouteSearch } from "@/components/route-search"
import { RouteDetails } from "@/components/route-details"
import { RouteMap } from "@/components/route-map"
import { RouteScheduleComponent } from "@/components/route-schedule"
import { StopDetails } from "@/components/stop-details"
import { getRouteById, mockRoutes, type Route } from "@/lib/route-data"

export default function RoutesPage() {
  const params = useSearchParams()
  const route = getRouteById(params.get("route") ?? "") ?? mockRoutes[0]

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-6">
        <div className="space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold text-foreground text-balance">Bus Routes</h1>
            <p className="text-muted-foreground text-pretty">Explore routes, stops, and schedules</p>
          </div>

          <RouteSearch />

          <RouteOverview key={route.id} route={route} />
        </div>
      </main>
    </div>
  )
}

function RouteOverview({ route }: { route: Route }) {
  const [stopId, selectStop] = useState<string | null>(null)
  const stop = route.stops.find((item) => item.id === stopId)
  return (
    <div id="details" className="grid grid-cols-1 lg:grid-cols-2 gap-6 scroll-mt-20">
      <div className="space-y-6">
        <RouteDetails route={route} selectedStop={stopId} onSelect={selectStop} />
        <RouteScheduleComponent route={route} />
      </div>
      <div className="space-y-6">
        <RouteMap route={route} selectedStop={stopId} onSelect={selectStop} />
        {stop && <StopDetails key={stop.id} stop={stop} />}
      </div>
    </div>
  )
}
