"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MapPin, Star } from "lucide-react"
import Link from "next/link"
import type { Route } from "@/lib/route-data"
import { useFavorites } from "@/hooks/use-favorites"

interface Props {
  route: Route
  selectedStop: string | null
  onSelect: (stopId: string) => void
}

export function RouteDetails({ route, selectedStop, onSelect }: Props) {
  const { favorites, toggle } = useFavorites("routes")
  const favorite = favorites.includes(route.id)
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-primary font-bold">{route.id}</span>
            <span>{route.name}</span>
          </div>
          <Button size="sm" variant="outline" aria-pressed={favorite}
            aria-label="Favorite route" onClick={() => toggle(route.id)}>
            <Star className={favorite ? "fill-current text-yellow-500" : ""} />
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-muted-foreground">Frequency:</span>
            <div className="font-medium">{route.frequency} min</div>
          </div>
          <div>
            <span className="text-muted-foreground">Operating Hours:</span>
            <div className="font-medium">{route.operatingHours.start} - {route.operatingHours.end}</div>
          </div>
          <div>
            <span className="text-muted-foreground">Fare:</span>
            <div className="font-medium">₹{route.fare}</div>
          </div>
          <div>
            <span className="text-muted-foreground">Distance:</span>
            <div className="font-medium">{route.distance} km</div>
          </div>
        </div>

        <div>
          <h4 className="font-medium mb-3 flex items-center gap-2">
            <MapPin className="h-4 w-4 text-primary" />
            Bus Stops
          </h4>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {route.stops.map((stop, index) => (
              <button
                key={stop.id}
                type="button"
                aria-pressed={selectedStop === stop.id}
                onClick={() => onSelect(stop.id)}
                className="flex w-full items-center gap-3 text-left p-2 rounded-lg border hover:bg-muted aria-pressed:border-primary"
              >
                <Badge variant="outline">{index + 1}</Badge>
                <span className="font-medium text-sm">{stop.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-2">
          <Button className="flex-1" asChild>
            <Link href={`/live-tracking?route=${route.id}`}>Track Live</Link>
          </Button>
          <Button variant="outline" className="flex-1 bg-transparent" asChild>
            <Link href="/notifications">Alerts</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
