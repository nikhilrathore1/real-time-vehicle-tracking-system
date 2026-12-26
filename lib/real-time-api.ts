"use client"

import { z } from "zod"
import { mockRoutes } from "./route-data"

export const trackingApi = process.env.NEXT_PUBLIC_TRACKING_API_URL?.trim().replace(/\/$/, "")

const occupancy = z.enum(["low", "medium", "high"])
const instant = z.union([z.string(), z.number()]).pipe(z.coerce.date())
const arrival = z.object({
  stopId: z.string(),
  stopName: z.string(),
  routeId: z.string(),
  busId: z.string(),
  estimatedArrival: instant,
  confidence: z.enum(["high", "medium", "low"]),
  delay: z.number(),
  occupancy,
  isRealTime: z.boolean(),
})

const serviceAlert = z.object({
  id: z.string(),
  type: z.enum(["delay", "cancellation", "route_change", "disruption", "maintenance"]),
  severity: z.enum(["low", "medium", "high", "critical"]),
  title: z.string(),
  description: z.string(),
  affectedRoutes: z.array(z.string()),
  affectedStops: z.array(z.string()),
  startTime: instant,
  endTime: instant.nullish(),
  isActive: z.boolean(),
  createdAt: instant,
})

const position = z.object({
  busId: z.string(),
  routeId: z.string(),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  heading: z.number(),
  speed: z.number(),
  timestamp: instant,
  nextStopId: z.string(),
  distanceToNextStop: z.number(),
  occupancy,
  status: z.enum(["running", "delayed", "stopped", "off_route"]),
})

export type ETAPrediction = z.infer<typeof arrival>
export type ServiceAlert = z.infer<typeof serviceAlert>
export type BusPosition = z.infer<typeof position>

class RealTimeAPI {
  private cache = new Map<string, { data: unknown; timestamp: number; ttl: number }>()

  private async fetchWithCache<T>(
    endpoint: string,
    schema: z.ZodType<T, z.ZodTypeDef, unknown>,
    ttl = 30000,
  ): Promise<T> {
    const cacheKey = endpoint
    const cached = this.cache.get(cacheKey)

    if (cached && Date.now() - cached.timestamp < cached.ttl) {
      return cached.data as T
    }

    // Never turn a real feed outage into fictitious vehicle positions.
    if (!trackingApi) return this.getMockData(endpoint) as T
    const response = await fetch(trackingApi + endpoint, { cache: "no-store" })
    if (!response.ok) throw new Error(`Tracking service returned HTTP ${response.status}`)
    const parsed = schema.safeParse(await response.json())
    if (!parsed.success) throw new Error("The tracking service sent invalid data")
    const data = parsed.data
    this.cache.set(cacheKey, { data, timestamp: Date.now(), ttl })
    return data
  }

  private getMockData(endpoint: string) {
    if (endpoint === "/alerts") return this.generateMockAlerts()
    const [, resource, filter, id] = endpoint.split("/")
    const buses = this.generateMockPositions().filter((bus) => filter !== "route" || bus.routeId === id)
    if (resource === "positions") {
      return filter === "bus" ? buses.find((bus) => bus.busId === id) ?? null : buses
    }
    return buses.flatMap((bus) => {
      const route = mockRoutes.find((entry) => entry.id === bus.routeId)!
      const first = route.stops.findIndex((stop) => stop.id === bus.nextStopId)
      return route.stops.map((stop, index): ETAPrediction => ({
        stopId: stop.id,
        stopName: stop.name,
        routeId: route.id,
        busId: bus.busId,
        estimatedArrival: new Date(Date.now() + 60000 * (2 + ((index - first + route.stops.length) % route.stops.length) * 5)),
        confidence: "medium",
        delay: bus.status === "delayed" ? 8 : 0,
        occupancy: bus.occupancy,
        isRealTime: false,
      })).filter((entry) => filter !== "stop" || entry.stopId === id)
    })
  }

  private generateMockAlerts(): ServiceAlert[] {
    return [{
      id: "demo-12B",
      type: "delay",
      severity: "medium",
      title: "Sample delay on route 12B",
      description: "The simulated bus is running eight minutes late.",
      affectedRoutes: ["12B"],
      affectedStops: ["stop_007"],
      startTime: new Date(),
      createdAt: new Date(),
      isActive: true,
    }]
  }

  private generateMockPositions(): BusPosition[] {
    const now = Date.now()
    return mockRoutes.map((route, index) => {
      // Advance along the sample polyline. Keep the same vehicle ID across refreshes.
      const progress = (now / 60000 + index) % (route.stops.length - 1)
      const current = Math.floor(progress)
      const from = route.stops[current]
      const to = route.stops[current + 1]
      const fraction = progress - current
      return {
        busId: ["MH12AB1234", "MH12CD5678", "MH12EF9012"][index] ?? route.id,
        routeId: route.id,
        lat: from.lat + (to.lat - from.lat) * fraction,
        lng: from.lng + (to.lng - from.lng) * fraction,
        heading: 45,
        speed: route.id === "12B" ? 15 : 35,
        timestamp: new Date(now),
        nextStopId: to.id,
        distanceToNextStop: Math.round((1 - fraction) * 400),
        occupancy: route.id === "12B" ? "high" : "medium",
        status: route.id === "12B" ? "delayed" : "running",
      }
    })
  }

  async getETAForStop(stopId: string): Promise<ETAPrediction[]> {
    return this.fetchWithCache<ETAPrediction[]>(`/eta/stop/${stopId}`, z.array(arrival), 15000) // 15 seconds cache
  }

  async getETAForRoute(routeId: string): Promise<ETAPrediction[]> {
    return this.fetchWithCache<ETAPrediction[]>(`/eta/route/${routeId}`, z.array(arrival), 15000)
  }

  async getServiceAlerts(): Promise<ServiceAlert[]> {
    return this.fetchWithCache<ServiceAlert[]>("/alerts", z.array(serviceAlert), 60000) // 1 minute cache
  }

  async getActiveServiceAlerts(): Promise<ServiceAlert[]> {
    const alerts = await this.getServiceAlerts()
    return alerts.filter((alert) => alert.isActive)
  }

  async getBusPositions(routeId?: string): Promise<BusPosition[]> {
    const endpoint = routeId ? `/positions/route/${routeId}` : "/positions"
    return this.fetchWithCache<BusPosition[]>(endpoint, z.array(position), 5000) // 5 seconds cache
  }

  async getBusPosition(busId: string): Promise<BusPosition | null> {
    try {
      return await this.fetchWithCache<BusPosition>(`/positions/bus/${busId}`, position, 5000)
    } catch {
      return null
    }
  }

  clearCache(): void {
    this.cache.clear()
  }
}

export const realTimeAPI = new RealTimeAPI()
