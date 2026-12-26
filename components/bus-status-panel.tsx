"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Bus, Users } from "lucide-react"

import { getRouteById } from "@/lib/route-data"
import type { BusPosition } from "@/lib/real-time-api"

export function BusStatusPanel({ buses }: { buses: BusPosition[] }) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "running":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      case "delayed":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"
      case "stopped":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300"
    }
  }

  const getOccupancyColor = (occupancy: string) => {
    switch (occupancy) {
      case "low":
        return "text-green-600"
      case "medium":
        return "text-yellow-600"
      case "high":
        return "text-red-600"
      default:
        return "text-gray-600"
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bus className="h-5 w-5 text-primary" />
          Active Buses
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {buses.map((bus) => (
          <div key={bus.busId} className="p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors">
            <div className="flex items-start justify-between mb-2">
              <div>
                <div className="font-medium text-sm">{bus.busId}</div>
                <div className="text-xs text-muted-foreground">Route {bus.routeId}</div>
              </div>
              <Badge className={getStatusColor(bus.status)}>{bus.status}</Badge>
            </div>

            <div className="space-y-1 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Next Stop:</span>
                <span className="font-medium">{getRouteById(bus.routeId)?.stops.find((stop) => stop.id === bus.nextStopId)?.name ?? bus.nextStopId}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Occupancy:</span>
                <div className="flex items-center gap-1">
                  <Users className={`h-3 w-3 ${getOccupancyColor(bus.occupancy)}`} />
                  <span className={getOccupancyColor(bus.occupancy)}>{bus.occupancy}</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Speed:</span>
                <span>{bus.speed} km/h</span>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
