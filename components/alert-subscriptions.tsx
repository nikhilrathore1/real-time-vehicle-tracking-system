"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Bell, MapPin, Trash2, Plus } from "lucide-react"

import { useState } from "react"
import { mockRoutes } from "@/lib/route-data"

const samples = [
  {
    id: 1,
    type: "stop",
    name: "City Center - Route 45A",
    description: "Notify 5 minutes before arrival",
    active: true,
  },
  {
    id: 2,
    type: "route",
    name: "Route 12B Disruptions",
    description: "All delays and cancellations",
    active: true,
  },
  {
    id: 3,
    type: "stop",
    name: "University Gate - Route 78C",
    description: "Notify 3 minutes before arrival",
    active: false,
  },
]

export function AlertSubscriptions() {
  const [subscriptions, setSubscriptions] = useState(samples)
  const [adding, setAdding] = useState(false)
  const [routeId, setRouteId] = useState(mockRoutes[0].id)

  function add() {
    const name = `Route ${routeId} Disruptions`
    if (!subscriptions.some((item) => item.name === name)) {
      setSubscriptions([...subscriptions, { id: Date.now(), name, type: "route",
        description: "All delays and cancellations", active: true }])
    }
    setAdding(false)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" />
            Alert Subscriptions
          </div>
          <Button size="sm" aria-expanded={adding} onClick={() => setAdding(!adding)}>
            <Plus className="h-4 w-4 mr-1" />
            Add Alert
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {adding && (
          <div className="flex gap-2 items-center">
            <select className="border bg-background rounded p-1" aria-label="Route for alerts"
              value={routeId} onChange={(e) => setRouteId(e.target.value)}>
              {mockRoutes.map((route) => <option key={route.id} value={route.id}>{route.id}</option>)}
            </select>
            <Button size="sm" onClick={add} disabled={subscriptions.some((item) => item.name === `Route ${routeId} Disruptions`)}>
              Add delay alerts
            </Button>
          </div>
        )}
        {subscriptions.map((subscription) => (
          <div
            key={subscription.id}
            className="p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors"
          >
            <div className="flex flex-wrap gap-2 items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <div>
                  <h4 className="font-medium text-sm">{subscription.name}</h4>
                  <p className="text-xs text-muted-foreground">{subscription.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={subscription.active ? "default" : "secondary"}>
                  {subscription.active ? "Active" : "Paused"}
                </Badge>
                <Button size="sm" variant="ghost" aria-label={`Remove ${subscription.name}`}
                  onClick={() => setSubscriptions(subscriptions.filter((item) => item.id !== subscription.id))}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>
          </div>
        ))}

        {subscriptions.length === 0 && (
          <div className="text-center py-6 text-muted-foreground">
            <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No alert subscriptions</p>
            <p className="text-xs">Add alerts for your favorite stops and routes</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
