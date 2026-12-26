"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Plus, Search, MapPin, Clock, Users, Edit } from "lucide-react"

export interface RouteData {
  description?: string
  id: string
  name: string
  code: string
  stops: number
  distance: string
  duration: string
  frequency: string
  activeBuses: number
  status: "active" | "suspended" | "maintenance"
}

export const mockRoutes: RouteData[] = [
  {
    id: "1",
    name: "City Center - Airport",
    code: "15A",
    stops: 12,
    distance: "18.5 km",
    duration: "45 min",
    frequency: "Every 10 min",
    activeBuses: 8,
    status: "active",
  },
  {
    id: "2",
    name: "Railway Station - IT Park",
    code: "22B",
    stops: 15,
    distance: "22.3 km",
    duration: "55 min",
    frequency: "Every 15 min",
    activeBuses: 6,
    status: "active",
  },
  {
    id: "3",
    name: "Hospital - University",
    code: "8C",
    stops: 8,
    distance: "12.1 km",
    duration: "30 min",
    frequency: "Every 20 min",
    activeBuses: 4,
    status: "maintenance",
  },
]

export function RouteManagement({ routes, setRoutes }: {
  routes: RouteData[]
  setRoutes: (next: RouteData[]) => void
}) {
  const [editing, setEditing] = useState<RouteData | null>(null)
  const [error, setError] = useState("")

  function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const code = String(data.get("routeCode")).trim().toUpperCase()
    const name = String(data.get("routeName")).trim()
    if (!code || !name) return setError("Enter a route name and code.")
    if (routes.some((route) => route.code === code && route.id !== editing?.id)) {
      return setError("This route code already exists.")
    }
    const row: RouteData = {
      id: editing?.id ?? crypto.randomUUID(),
      code, name,
      description: String(data.get("routeDescription")).trim(),
      distance: `${data.get("distance")} km`,
      duration: `${data.get("duration")} min`,
      frequency: `Every ${data.get("frequency")} min`,
      stops: editing?.stops ?? 0,
      activeBuses: editing?.activeBuses ?? 0,
      status: editing?.status ?? "active",
    }
    setRoutes(editing ? routes.map((route) => route.id === row.id ? row : route) : [row, ...routes])
    setIsAddDialogOpen(false)
    setEditing(null)
    setSearchTerm("")
  }
  const [searchTerm, setSearchTerm] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)

  const filteredRoutes = routes.filter(
    (route) =>
      route.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      route.code.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800"
      case "suspended":
        return "bg-red-100 text-red-800"
      case "maintenance":
        return "bg-yellow-100 text-yellow-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Route Management</h2>
          <p className="text-muted-foreground">Manage bus routes and schedules</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={(open) => { setError(""); setEditing(null); setIsAddDialogOpen(open) }}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Add Route
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editing ? "Edit Route" : "Add New Route"}</DialogTitle>
            </DialogHeader>
            <form className="space-y-4" onSubmit={save}>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="routeName">Route Name</Label>
                  <Input id="routeName" name="routeName" required defaultValue={editing?.name} placeholder="City Center - Airport" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="routeCode">Route Code</Label>
                  <Input id="routeCode" name="routeCode" required readOnly={!!editing} defaultValue={editing?.code} placeholder="15A" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="routeDescription">Description</Label>
                <Textarea id="routeDescription" name="routeDescription" defaultValue={editing?.description} placeholder="Route description and key landmarks" />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="distance">Distance (km)</Label>
                  <Input id="distance" name="distance" min="0.1" step="0.1" required defaultValue={editing?.distance.split(" ")[0]} type="number" placeholder="18.5" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="duration">Duration (min)</Label>
                  <Input id="duration" name="duration" min="1" required defaultValue={editing?.duration.split(" ")[0]} type="number" placeholder="45" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="frequency">Frequency (min)</Label>
                  <Input id="frequency" name="frequency" min="1" required defaultValue={editing?.frequency.split(" ")[1]} type="number" placeholder="10" />
                </div>
              </div>
              {error && <p role="alert">{error}</p>}
              <Button type="submit" className="w-full">{editing ? "Save Route" : "Create Route"}</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search routes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Route</TableHead>
                <TableHead>Code</TableHead>
                <TableHead>Stops</TableHead>
                <TableHead>Distance</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Frequency</TableHead>
                <TableHead>Active Buses</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRoutes.map((route) => (
                <TableRow key={route.id}>
                  <TableCell className="font-medium">{route.name}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{route.code}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {route.stops}
                    </div>
                  </TableCell>
                  <TableCell>{route.distance}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {route.duration}
                    </div>
                  </TableCell>
                  <TableCell>{route.frequency}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {route.activeBuses}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(route.status)}>{route.status}</Badge>
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm" aria-label={`Edit route ${route.code}`}
                      onClick={() => { setEditing(route); setError(""); setIsAddDialogOpen(true) }}>
                      <Edit className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
