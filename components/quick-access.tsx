"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Star, MapPin, Bell } from "lucide-react"

import Link from "next/link"
import { useFavorites } from "@/hooks/use-favorites"
import { mockRoutes } from "@/lib/route-data"

export function QuickAccess() {
  const { favorites } = useFavorites("routes")
  const favoriteRoutes = mockRoutes.filter((route) => favorites.includes(route.id))
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Star className="h-5 w-5 text-primary" />
          Quick Access
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {favoriteRoutes.length > 0 ? (
          favoriteRoutes.map((route) => (
            <div
              key={route.id}
              className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors"
            >
              <div className="flex-1">
                <Link className="font-medium text-sm hover:underline" href={`/routes?route=${route.id}#details`}>
                  Route {route.id}
                </Link>
                <div className="text-xs text-muted-foreground flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {route.stops[0].name} → {route.stops[route.stops.length - 1].name}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="ghost" asChild>
                  <Link href="/notifications" aria-label="Notification settings"><Bell className="h-4 w-4" /></Link>
                </Button>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-6 text-muted-foreground">
            <Star className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No favorite routes yet</p>
            <p className="text-xs">Add routes to see them here</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
