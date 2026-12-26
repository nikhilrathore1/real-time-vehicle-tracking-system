"use client"

import { useEffect, useRef, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Map as MapIcon, Navigation } from "lucide-react"
import type { Map as LeafletMap, Marker } from "leaflet"
import type { Route } from "@/lib/route-data"

interface Props {
  route: Route
  selectedStop: string | null
  onSelect: (stopId: string) => void
}

export function RouteMap({ route, selectedStop, onSelect }: Props) {
  const mapRef = useRef<HTMLDivElement>(null)
  const [unavailable, setUnavailable] = useState(false)
  const markers = useRef(new Map<string, Marker>())
  const [map, setMap] = useState<LeafletMap | null>(null)

  useEffect(() => {
    const container = mapRef.current
    if (!container) return
    let disposed = false
    let instance: LeafletMap | undefined
    const stops = markers.current
    import("leaflet").then((L) => {
      if (disposed) return
      const mapInstance = L.map(container)
      instance = mapInstance

      // Add OpenStreetMap tiles
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap contributors",
      }).addTo(mapInstance)

      // Draw route line
      const routeLine = L.polyline(route.coordinates, {
        color: route.color,
        weight: 4,
        opacity: 0.8,
        smoothFactor: 1,
      }).addTo(mapInstance)

      // Fit map to route bounds
      mapInstance.fitBounds(routeLine.getBounds(), { padding: [20, 20] })

      // Add stop markers
      route.stops.forEach((stop, index) => {
        const isFirst = index === 0
        const isLast = index === route.stops.length - 1

        const stopIcon = L.divIcon({
          html: `<div class="stop-marker ${isFirst ? "first" : isLast ? "last" : "middle"}">
                   <div class="stop-number">${index + 1}</div>
                 </div>`,
          className: "stop-icon",
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        })

        const marker = L.marker([stop.lat, stop.lng], { icon: stopIcon })
          .addTo(mapInstance)
          .bindPopup(`
            <div class="stop-popup">
              <h3 class="font-semibold">${stop.name}</h3>
              <p class="text-sm">Stop ${index + 1} of ${route.stops.length}</p>
              <p class="text-sm">Route: ${route.id}</p>
            </div>
          `)

        stops.set(stop.id, marker)
        marker.on("click", () => onSelect(stop.id))
      })

      // Add direction arrows along the route
      const arrowIcon = L.divIcon({
        html: `<div class="route-arrow">→</div>`,
        className: "arrow-icon",
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      })

      // Add arrows at intervals along the route
      for (let i = 0; i < route.coordinates.length - 1; i++) {
        const start = route.coordinates[i]
        const end = route.coordinates[i + 1]
        const midLat = (start[0] + end[0]) / 2
        const midLng = (start[1] + end[1]) / 2

        L.marker([midLat, midLng], { icon: arrowIcon, interactive: false, keyboard: false }).addTo(mapInstance)
      }

      setMap(mapInstance)
    }).catch(() => {
      if (!disposed) setUnavailable(true)
    })

    return () => {
      disposed = true
      stops.clear()
      instance?.remove()
    }
  }, [route, onSelect])

  useEffect(() => {
    if (selectedStop && map) markers.current.get(selectedStop)?.openPopup()
  }, [selectedStop, map])

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapIcon className="h-5 w-5 text-primary" />
            Route Map
            <Badge variant="outline" className="text-xs">
              {route.id}
            </Badge>
          </div>
          <Button size="sm" variant="outline" disabled={!map} aria-label="Show whole route"
            onClick={() => map?.fitBounds(route.coordinates, { padding: [20, 20] })}>
            <Navigation className="h-4 w-4" />
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div id="route-map" className="relative isolate scroll-mt-20 h-[400px] rounded-lg overflow-hidden">
          {unavailable && (
            <p role="status" className="p-4">Map unavailable. You can still browse stops and schedules.</p>
          )}
          <div ref={mapRef} className="w-full h-full" />

          {/* Route info overlay */}
          <div className="absolute top-4 right-4 pointer-events-none bg-background/90 backdrop-blur-sm rounded-lg p-3 text-xs z-[1000]">
            <h4 className="font-medium mb-2">{route.name}</h4>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span>Starting point</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span>Bus stops</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span>End point</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-1" style={{ background: route.color }}></div>
                <span>Route path</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>

      <style jsx global>{`
        .stop-marker {
          background: white;
          border-radius: 50%;
          border: 3px solid #059669;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 8px rgba(0,0,0,0.2);
          font-weight: bold;
          font-size: 10px;
        }
        
        .stop-marker.first {
          background: #22c55e;
          color: white;
          border-color: #22c55e;
        }
        
        .stop-marker.last {
          background: #ef4444;
          color: white;
          border-color: #ef4444;
        }
        
        .stop-marker.middle {
          background: #3b82f6;
          color: white;
          border-color: #3b82f6;
        }
        
        .stop-number {
          font-size: 10px;
          font-weight: bold;
        }
        
        .route-arrow {
          color: #059669;
          font-size: 12px;
          font-weight: bold;
          background: rgba(255, 255, 255, 0.9);
          border-radius: 50%;
          width: 16px;
          height: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #059669;
        }
        
        .stop-popup {
          min-width: 150px;
        }
      `}</style>
    </Card>
  )
}
