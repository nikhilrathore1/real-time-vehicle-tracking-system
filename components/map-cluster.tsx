"use client"

import { useEffect, useRef, useState } from "react"
import type { Map as LeafletMap, Marker, LayerGroup } from "leaflet"
import type { BusPosition } from "@/lib/real-time-api"
import "leaflet.markercluster/dist/MarkerCluster.css"
import "leaflet.markercluster/dist/MarkerCluster.Default.css"

export function MapCluster({ map, buses }: { map: LeafletMap; buses: BusPosition[] }) {
  const [layers, setLayers] = useState<{ L: typeof import("leaflet"); group: LayerGroup } | null>(null)
  const markers = useRef(new Map<string, Marker>())

  useEffect(() => {
    let disposed = false
    let group: LayerGroup | undefined
    const current = markers.current
    async function init() {
      const L = await import("leaflet")
      const clustering = await import("leaflet.markercluster").catch(() => null)
      if (disposed) return
      group = clustering && typeof L.markerClusterGroup === "function"
        ? L.markerClusterGroup({ maxClusterRadius: 50, showCoverageOnHover: false })
        : L.layerGroup()
      group.addTo(map)
      setLayers({ L, group })
    }
    void init()
    return () => {
      disposed = true
      if (group && map.hasLayer(group)) map.removeLayer(group)
      current.clear()
    }
  }, [map])

  useEffect(() => {
    if (!layers) return
    const { L, group } = layers
    const ids = new Set(buses.map((bus) => bus.busId))
    for (const [id, marker] of markers.current) {
      if (!ids.has(id)) {
        group.removeLayer(marker)
        markers.current.delete(id)
      }
    }
    for (const bus of buses) {
      const point: [number, number] = [bus.lat, bus.lng]
      const label = document.createElement("div")
      label.className = "bus-marker " + bus.status
      label.textContent = bus.routeId
      const icon = L.divIcon({ html: label, className: "bus-icon", iconSize: [36, 28] })
      const info = document.createElement("div")
      info.className = "bus-popup"
      info.textContent = `${bus.busId} · Route ${bus.routeId} · ${bus.status} · ${bus.speed} km/h · ${bus.occupancy} occupancy`
      const existing = markers.current.get(bus.busId)
      if (existing) {
        existing.setLatLng(point).setIcon(icon).setPopupContent(info)
      } else {
        const marker = L.marker(point, { icon, title: bus.busId }).bindPopup(info)
        group.addLayer(marker)
        markers.current.set(bus.busId, marker)
      }
    }
  }, [buses, layers])

  return null
}
