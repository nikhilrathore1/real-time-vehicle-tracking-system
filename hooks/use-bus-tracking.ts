"use client"

import { useCallback, useEffect, useState } from "react"
import { realTimeAPI, type BusPosition } from "@/lib/real-time-api"

export function useBusTracking(routeId?: string) {
  const [buses, setBuses] = useState<BusPosition[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<number | null>(null)
  const [revision, setRevision] = useState(0)
  const refreshBuses = useCallback(() => {
    realTimeAPI.clearCache()
    setRevision((value) => value + 1)
  }, [])

  useEffect(() => {
    let cancelled = false
    let timer: ReturnType<typeof setTimeout>
    async function poll() {
      setLoading(true)
      try {
        const positions = await realTimeAPI.getBusPositions(routeId)
        if (cancelled) return
        setBuses(positions.filter((bus) => Number.isFinite(bus.lat) && Number.isFinite(bus.lng)))
        setLastUpdated(Date.now())
        setError(null)
      } catch {
        if (!cancelled) {
          setBuses([])
          setError("Bus positions are unavailable. Please try again.")
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
          timer = setTimeout(poll, 10000)
        }
      }
    }
    void poll()
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [routeId, revision])

  return { buses: routeId ? buses.filter((bus) => bus.routeId === routeId) : buses,
    loading, error, lastUpdated, refreshBuses }
}
