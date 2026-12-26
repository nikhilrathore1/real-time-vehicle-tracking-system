"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Bell, BellOff, Smartphone, AlertTriangle, CheckCircle } from "lucide-react"
import { pushNotificationManager } from "@/lib/push-notifications"
import { readPreferences } from "@/lib/notification-settings"

export function NotificationSetup() {
  const pushConfigured = Boolean(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim())
  const [permission, setPermission] = useState<NotificationPermission>("default")
  const [isSubscribed, setIsSubscribed] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [testStatus, setTestStatus] = useState("")

  useEffect(() => {
    checkNotificationStatus().catch(() => setIsSubscribed(false))
  }, [])

  const checkNotificationStatus = async () => {
    if ("Notification" in window) {
      setPermission(Notification.permission)

      const subscription = await pushNotificationManager.getSubscription()
      setIsSubscribed(!!subscription)
    }
  }

  const handleEnableNotifications = async () => {
    setIsLoading(true)

    try {
      const initialized = await pushNotificationManager.initialize()
      if (!initialized) {
        throw new Error("Failed to initialize service worker")
      }

      const subscription = await pushNotificationManager.subscribe()
      if (!subscription) {
        throw new Error("Failed to create push subscription")
      }

      const preferences = readPreferences()
      const saved = await pushNotificationManager.saveSubscriptionToServer(subscription, {
        routeIds: ["45A", "12B"], // Demo routes
        stopIds: ["stop_001", "stop_002"], // Demo stops
        alertTypes: Object.entries(preferences)
          .filter(([name, enabled]) => enabled && name !== "sound" && name !== "vibration")
          .map(([type, _]) => type),
      })

      if (!saved) throw new Error("Could not save notification settings")
      setIsSubscribed(true)
      setPermission("granted")
    } catch (error) {
      console.error("Failed to enable notifications:", error)
      alert("Failed to enable notifications. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleDisableNotifications = async () => {
    setIsLoading(true)

    try {
      if (!(await pushNotificationManager.unsubscribe())) throw new Error("Subscription is still active")
      await pushNotificationManager.removeSubscriptionFromServer()
      setIsSubscribed(false)
    } catch (error) {
      console.error("Failed to disable notifications:", error)
    } finally {
      setIsLoading(false)
    }
  }

  async function testNotification() {
    const settings = readPreferences()
    const samples = [
      { enabled: settings.busArrivals, title: "Arrival", body: "Bus 45A is approaching City Center." },
      { enabled: settings.serviceAlerts, title: "Delay", body: "Bus 12B is delayed by eight minutes." },
      { enabled: settings.routeChanges, title: "Route update", body: "Route 78C has a timetable update." },
      { enabled: settings.maintenance, title: "Maintenance", body: "Example maintenance notice." },
    ].filter((item) => item.enabled)
    try {
      for (const sample of samples) {
        await pushNotificationManager.showLocalNotification({ title: "Demo • " + sample.title, body: sample.body })
      }
      setTestStatus(samples.length ? "Test notifications sent." : "Choose an alert type and save your settings first.")
    } catch {
      setTestStatus("Your browser could not show the test notifications.")
    }
  }

  const getPermissionStatus = () => {
    switch (permission) {
      case "granted":
        return { icon: CheckCircle, color: "text-green-600", text: isSubscribed ? "Enabled" : "Allowed" }
      case "denied":
        return { icon: BellOff, color: "text-red-600", text: "Blocked" }
      default:
        return { icon: Bell, color: "text-yellow-600", text: "Not Set" }
    }
  }

  const status = getPermissionStatus()
  const StatusIcon = status.icon

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" />
            Push Notifications
          </div>
          <Badge variant={permission === "granted" ? "default" : "secondary"} className="text-xs">
            <StatusIcon className="h-3 w-3 mr-1" />
            {status.text}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {permission === "denied" && (
          <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20">
            <div className="flex items-center gap-2 text-destructive mb-1">
              <AlertTriangle className="h-4 w-4" />
              <span className="font-medium text-sm">Notifications Blocked</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Please enable notifications in your browser settings to receive bus alerts.
            </p>
          </div>
        )}

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium">Enable Push Notifications</Label>
              <p className="text-xs text-muted-foreground">{pushConfigured ? "Try local example alerts on this device" : "Web Push is not configured for this demo."}</p>
            </div>
            {!isSubscribed ? (
              <Button onClick={handleEnableNotifications} disabled={!pushConfigured || isLoading || permission === "denied"} size="sm">
                {isLoading ? "Enabling..." : "Enable"}
              </Button>
            ) : (
              <Button onClick={handleDisableNotifications} disabled={isLoading} variant="outline" size="sm">
                {isLoading ? "Disabling..." : "Disable"}
              </Button>
            )}
          </div>

          {isSubscribed && (
            <>
              <div className="border-t pt-4">
                <Button onClick={testNotification} variant="outline" size="sm" className="w-full bg-transparent">
                  <Smartphone className="h-4 w-4 mr-2" />
                  Test Notifications
                </Button>
                {testStatus && <p role="status">{testStatus}</p>}
              </div>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
