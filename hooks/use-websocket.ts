"use client"

import { useEffect, useRef, useState } from "react"
import { getBusTrackingWebSocket } from "@/lib/websocket"

export function useWebSocket() {
  const [isConnected, setIsConnected] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const wsRef = useRef(getBusTrackingWebSocket())

  useEffect(() => {
    const ws = wsRef.current

    let active = true
    ws.on("connection", (connected: boolean) => {
      setIsConnected(connected)
      setError(connected ? null : "Connection lost. Retrying…")
    })
    ws.connect().catch(() => {
      if (active) setError("Live updates unavailable")
    })

    return () => {
      active = false
      ws.disconnect()
    }
  }, [])

  const subscribe = (event: string, callback: (data: any) => void) => {
    wsRef.current.on(event, callback)
    return () => wsRef.current.off(event, callback)
  }

  const send = (message: any) => {
    wsRef.current.send(message)
  }

  return {
    isConnected,
    error,
    subscribe,
    send,
    subscribeToRoute: (routeId: string) => wsRef.current.subscribeToRoute(routeId),
    subscribeToBus: (busId: string) => wsRef.current.subscribeToBus(busId),
    subscribeToStop: (stopId: string) => wsRef.current.subscribeToStop(stopId),
  }
}
