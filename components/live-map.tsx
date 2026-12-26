"use client"

import { useEffect, useRef, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MapPin, ZoomIn, ZoomOut, Locate, Navigation } from "lucide-react"
import type { Map as LeafletMap, CircleMarker } from "leaflet"
import type { BusPosition } from "@/lib/real-time-api"
import { MapCluster } from "./map-cluster"

export function LiveMap({ buses }: { buses: BusPosition[] }) {
  const mapRef = useRef<HTMLDivElement>(null)
  const [map, setMap] = useState<LeafletMap | null>(null)
  const [message, setMessage] = useState("")
  const userMarker = useRef<CircleMarker | null>(null)
  const centered = useRef(false)

  useEffect(() => {
    const container = mapRef.current
    if (!container) return
    let instance: LeafletMap | undefined
    let disposed = false
    import("leaflet").then((L) => {
      if (disposed) return
      instance = L.map(container, { zoomControl: false }).setView([18.5204, 73.8567], 13)
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap contributors",
      }).addTo(instance)
      setMap(instance)
    }).catch(() => { if (!disposed) setMessage("Map unavailable.") })
    return () => {
      disposed = true
      instance?.remove()
    }
  }, [])

  const showBuses = () => map?.fitBounds(buses.map((bus): [number, number] => [bus.lat, bus.lng]),
    { padding: [40, 40], maxZoom: 15 })

  useEffect(() => {
    if (map && buses.length && !centered.current) {
      centered.current = true
      showBuses()
    }
  }, [map, buses])

  const centerOnUser = () => {
    if (!map || !navigator.geolocation) return setMessage("Location unavailable.")
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      const L = await import("leaflet")
      if (!mapRef.current) return
      setMessage("")
      userMarker.current?.remove()
      const point: [number, number] = [coords.latitude, coords.longitude]
      userMarker.current = L.circleMarker(point, { radius: 8, fillOpacity: 1 }).addTo(map).bindPopup("Your location")
      map.setView(point, 15)
    }, () => setMessage("Unable to get your location."), { timeout: 10000 })
  }

  return (
    <Card className="h-[500px]">
      <CardHeader className="pb-3">
        <CardTitle className="flex flex-wrap gap-2 items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-primary" />
            Live Bus Map
            <Badge variant="secondary" className="text-xs">
              {buses.length} active
            </Badge>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" aria-label="Find my location" disabled={!map} onClick={centerOnUser}>
              <Locate className="h-4 w-4" />
            </Button>
            <Button size="sm" variant="outline" aria-label="Show all buses" disabled={!map || !buses.length} onClick={showBuses}>
              <Navigation className="h-4 w-4" />
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {message && <p role="status">{message}</p>}
        <div className="relative isolate h-[400px] rounded-lg overflow-hidden">
          <div ref={mapRef} className="w-full h-full" />
          {map && <MapCluster map={map} buses={buses} />}

          {/* Map controls */}
          <div className="absolute top-4 right-4 flex flex-col gap-2 z-[1000]">
            <Button size="sm" variant="secondary" aria-label="Zoom in" onClick={() => map?.zoomIn()}>
              <ZoomIn className="h-4 w-4" />
            </Button>
            <Button size="sm" variant="secondary" aria-label="Zoom out" onClick={() => map?.zoomOut()}>
              <ZoomOut className="h-4 w-4" />
            </Button>
          </div>

          {/* Legend */}
          <div className="absolute bottom-4 left-4 bg-background/90 backdrop-blur-sm rounded-lg p-3 text-xs z-[1000]">
            <h4 className="font-medium mb-2">Bus Status</h4>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span>Running on time</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                <span>Delayed</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span>Stopped</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
                <span>Your location</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>

      <style jsx global>{`
        .bus-marker {
          color: #059669;
          background: white;
          border-radius: 50%;
          border: 2px solid #059669;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 8px rgba(0,0,0,0.2);
        }
        
        .bus-marker.delayed {
          color: #eab308;
          border-color: #eab308;
        }
        
        .bus-marker.stopped {
          color: #ef4444;
          border-color: #ef4444;
        }
        
        .bus-popup {
          min-width: 150px;
        }
        
        .leaflet-popup-content-wrapper {
          border-radius: 8px;
        }
        
        .leaflet-popup-tip {
          background: white;
        }
      `}</style>
    </Card>
  )
}
