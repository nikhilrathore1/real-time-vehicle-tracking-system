"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Search, MapPin, Clock, Star } from "lucide-react"

import Link from "next/link"
import { useFavorites } from "@/hooks/use-favorites"
import { searchRoutes } from "@/lib/route-data"

export function RouteList() {
  const [searchTerm, setSearchTerm] = useState("")
  const [filter, setFilter] = useState<"all" | "favorites">("all")
  const { favorites, toggle } = useFavorites("routes")
  const filteredRoutes = searchRoutes(searchTerm).filter((route) => filter === "all" || favorites.includes(route.id))

  return (
    <Card>
      <CardHeader>
        <CardTitle>Available Routes</CardTitle>
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search routes, stops, or route numbers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2">
            <Button variant={filter === "all" ? "default" : "outline"} size="sm" onClick={() => setFilter("all")}>
              All Routes
            </Button>
            <Button
              variant={filter === "favorites" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter("favorites")}
            >
              <Star className="h-4 w-4 mr-1" />
              Favorites
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {filteredRoutes.length > 0 ? (
          filteredRoutes.map((route) => (
            <div key={route.id} className="p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-primary">{route.id}</span>
                    <Badge variant="outline">{route.type}</Badge>
                    <Button size="sm" variant="ghost" aria-label={`Favorite route ${route.id}`}
                      aria-pressed={favorites.includes(route.id)} onClick={() => toggle(route.id)}>
                      <Star className={favorites.includes(route.id) ? "text-yellow-500 fill-current" : ""} />
                    </Button>
                  </div>
                  <h3 className="font-medium text-sm mb-1">{route.name}</h3>
                  <div className="text-xs text-muted-foreground flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {route.stops[0].name} → {route.stops[route.stops.length - 1].name}
                  </div>
                </div>
                <div className="text-right space-y-1">
                  <div className="text-xs text-muted-foreground">Duration</div>
                  <div className="text-sm font-medium text-primary flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {route.estimatedDuration} min
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-muted-foreground">Every {route.frequency} minutes · ₹{route.fare}</span>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" asChild>
                    <Link href={`/routes?route=${route.id}#details`}>View Route</Link>
                  </Button>
                  <Button size="sm" asChild>
                    <Link href={`/live-tracking?route=${route.id}`}>Track Live</Link>
                  </Button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No routes found</p>
            <p className="text-xs">Try adjusting your search or filters</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
