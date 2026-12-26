"use client"

import Link from "next/link"
import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Clock, Calendar, ArrowRight, Bell } from "lucide-react"
import { getDepartures, type Route, type RouteSchedule } from "@/lib/route-data"

interface RouteScheduleProps {
  route: Route
}

export function RouteScheduleComponent({ route }: RouteScheduleProps) {
  const [selectedDirection, setSelectedDirection] = useState<"forward" | "backward">("forward")

  const forwardSchedule = route.schedules.find((s) => s.direction === "forward")
  const backwardSchedule = route.schedules.find((s) => s.direction === "backward")

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-primary" />
          Schedule & Timings
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={selectedDirection} onValueChange={(value) => setSelectedDirection(value as any)}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="forward" className="flex items-center gap-2">
              <ArrowRight className="h-4 w-4" />
              Forward
            </TabsTrigger>
            <TabsTrigger value="backward" className="flex items-center gap-2">
              <ArrowRight className="h-4 w-4 rotate-180" />
              Return
            </TabsTrigger>
          </TabsList>

          <TabsContent value="forward" className="space-y-4">
            {forwardSchedule ? (
              <ScheduleContent
                schedule={forwardSchedule}
                route={route}
              />
            ) : (
              <div className="text-center py-6 text-muted-foreground">
                <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No forward schedule available</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="backward" className="space-y-4">
            {backwardSchedule ? (
              <ScheduleContent
                schedule={backwardSchedule}
                route={route}
              />
            ) : (
              <div className="text-center py-6 text-muted-foreground">
                <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No return schedule available</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}

function ScheduleContent({
  schedule,
  route,
}: {
  schedule: RouteSchedule
  route: Route
}) {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    setNow(new Date())
    const timer = setInterval(() => setNow(new Date()), 30000)
    return () => clearInterval(timer)
  }, [])

  const zone = { timeZone: "Asia/Kolkata" }
  const weekday = now?.toLocaleDateString("en-US", { ...zone, weekday: "long" }).toLowerCase()
  const currentTime = now?.toLocaleTimeString("en-GB", { ...zone, hour: "2-digit", minute: "2-digit" })
  const timeSlots = weekday && schedule.operatingDays.includes(weekday)
    ? getDepartures(schedule, route.operatingHours.end)
    : []
  const currentSlotIndex = timeSlots.findIndex((slot) => currentTime && slot >= currentTime)

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <span className="text-muted-foreground">First Bus:</span>
          <div className="font-medium">{schedule.departureTime}</div>
        </div>
        <div>
          <span className="text-muted-foreground">Last Bus:</span>
          <div className="font-medium">{route.operatingHours.end}</div>
        </div>
        <div>
          <span className="text-muted-foreground">Frequency:</span>
          <div className="font-medium">Every {schedule.frequency} minutes</div>
        </div>
        <div>
          <span className="text-muted-foreground">Duration:</span>
          <div className="font-medium">{route.estimatedDuration} minutes</div>
        </div>
      </div>

      <div>
        <h4 className="font-medium mb-3 flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          Operating Days
        </h4>
        <div className="flex flex-wrap gap-2">
          {schedule.operatingDays.map((day) => (
            <Badge key={day} variant="outline" className="text-xs capitalize">
              {day}
            </Badge>
          ))}
        </div>
      </div>

      <div>
        <h4 className="font-medium mb-3">Today’s departures (IST)</h4>
        {now && timeSlots.length === 0 && <p className="text-sm">No service today.</p>}
        {timeSlots.length > 0 && currentSlotIndex < 0 && <p className="text-sm">Service has ended for today.</p>}
        <div className="grid grid-cols-4 md:grid-cols-6 gap-2 max-h-48 overflow-y-auto">
          {timeSlots.map((time, index) => (
            <div
              key={index}
              className={`p-2 text-center text-xs rounded border ${
                index === currentSlotIndex
                  ? "bg-primary text-primary-foreground border-primary"
                  : currentSlotIndex < 0 || index < currentSlotIndex
                    ? "bg-muted text-muted-foreground border-muted"
                    : "bg-background border-border hover:bg-muted/50"
              }`}
            >
              {time}
            </div>
          ))}
        </div>

        {currentSlotIndex >= 0 && currentSlotIndex < timeSlots.length && (
          <div className="mt-3 p-3 bg-primary/10 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Next Departure</p>
                <p className="text-lg font-bold text-primary">{timeSlots[currentSlotIndex]}</p>
              </div>
              <Button size="sm" asChild>
                <Link href="/notifications"><Bell className="h-4 w-4 mr-1" />Alerts</Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
