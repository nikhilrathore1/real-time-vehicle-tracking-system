"use client"

export class BusTrackingWebSocket {
  private ws: WebSocket | null = null
  private reconnectAttempts = 0
  private maxReconnectAttempts = 5
  private reconnectDelay = 1000
  private listeners: Map<string, Set<(data: any) => void>> = new Map()

  private reconnectTimer?: ReturnType<typeof setTimeout>

  constructor(private url = process.env.NEXT_PUBLIC_TRACKING_WS_URL) {}

  connect(): Promise<void> {
    const url = this.url
    if (!url) return Promise.reject(new Error("No tracking socket configured"))
    clearTimeout(this.reconnectTimer)
    return new Promise((resolve, reject) => {
      try {
        const socket = new WebSocket(url)
        this.ws = socket

        socket.onopen = () => {
          if (socket !== this.ws) return
          this.emit("connection", true)
          console.log("WebSocket connected")
          this.reconnectAttempts = 0
          resolve()
        }

        socket.onmessage = (event) => {
          if (socket !== this.ws) return
          try {
            const data = JSON.parse(event.data)
            this.handleMessage(data)
          } catch (error) {
            console.error("Failed to parse WebSocket message:", error)
          }
        }

        socket.onclose = () => {
          if (socket !== this.ws) return
          this.ws = null
          this.emit("connection", false)
          reject(new Error("Socket closed"))

          this.handleReconnect()
        }

        socket.onerror = (error) => {
          if (socket !== this.ws) return
          console.error("WebSocket error:", error)
          reject(error)
        }
      } catch (error) {
        reject(error)
      }
    })
  }

  private handleMessage(data: any) {
    const { type, payload } = data

    switch (type) {
      case "bus_location_update":
        this.emit("busLocationUpdate", payload)
        break
      case "bus_status_change":
        this.emit("busStatusChange", payload)
        break
      case "route_disruption":
        this.emit("routeDisruption", payload)
        break
      case "eta_update":
        this.emit("etaUpdate", payload)
        break
      default:
        console.log("Unknown message type:", type)
    }
  }

  private handleReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++
      const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1)

      console.log(`Attempting to reconnect in ${delay}ms (attempt ${this.reconnectAttempts})`)

      this.reconnectTimer = setTimeout(() => {
        this.connect().catch(console.error)
      }, delay)
    } else {
      console.error("Max reconnection attempts reached")
    }
  }

  on(event: string, callback: (data: any) => void) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set())
    }
    this.listeners.get(event)!.add(callback)
  }

  off(event: string, callback: (data: any) => void) {
    const eventListeners = this.listeners.get(event)
    if (eventListeners) {
      eventListeners.delete(callback)
    }
  }

  private emit(event: string, data: any) {
    const eventListeners = this.listeners.get(event)
    if (eventListeners) {
      eventListeners.forEach((callback) => callback(data))
    }
  }

  send(message: any) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message))
    } else {
      console.warn("WebSocket is not connected")
    }
  }

  disconnect() {
    clearTimeout(this.reconnectTimer)
    this.reconnectAttempts = 0
    if (this.ws) {
      this.ws.close()
      this.ws = null
    }
    this.listeners.clear()
  }

  // Subscribe to specific route updates
  subscribeToRoute(routeId: string) {
    this.send({
      type: "subscribe_route",
      payload: { routeId },
    })
  }

  // Subscribe to specific bus updates
  subscribeToBus(busId: string) {
    this.send({
      type: "subscribe_bus",
      payload: { busId },
    })
  }

  // Subscribe to stop updates
  subscribeToStop(stopId: string) {
    this.send({
      type: "subscribe_stop",
      payload: { stopId },
    })
  }
}

// Singleton instance
let wsInstance: BusTrackingWebSocket | null = null

export function getBusTrackingWebSocket(): BusTrackingWebSocket {
  if (!wsInstance) {
    wsInstance = new BusTrackingWebSocket()
  }
  return wsInstance
}
