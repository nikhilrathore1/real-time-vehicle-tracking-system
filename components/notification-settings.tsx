"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Settings, Smartphone, Volume2 } from "lucide-react"

import { useState, useEffect } from "react"
import { defaults, readPreferences, settingsKey, type Preferences } from "@/lib/notification-settings"

export function NotificationSettings() {
  const [preferences, setPreferences] = useState(defaults)
  const [status, setStatus] = useState("")
  useEffect(() => setPreferences(readPreferences()), [])

  function change(key: keyof Preferences, value: boolean) {
    setPreferences((prev) => ({ ...prev, [key]: value }))
    setStatus("")
  }

  function save() {
    try {
      localStorage.setItem(settingsKey, JSON.stringify(preferences))
      setStatus("Settings saved on this device.")
    } catch {
      setStatus("Unable to save settings in this browser.")
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-5 w-5 text-primary" />
          Notification Settings
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-sm font-medium">Bus Arrival Alerts</Label>
              <p className="text-xs text-muted-foreground">Get notified when your bus is approaching</p>
            </div>
            <Switch aria-label="Bus Arrival Alerts" checked={preferences.busArrivals} onCheckedChange={(value) => change("busArrivals", value)} />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-sm font-medium">Service Disruptions</Label>
              <p className="text-xs text-muted-foreground">Alerts for delays, cancellations, and route changes</p>
            </div>
            <Switch aria-label="Service Disruptions" checked={preferences.serviceAlerts} onCheckedChange={(value) => change("serviceAlerts", value)} />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-sm font-medium">Route Updates</Label>
              <p className="text-xs text-muted-foreground">New routes and schedule changes</p>
            </div>
            <Switch aria-label="Route Updates" checked={preferences.routeChanges} onCheckedChange={(value) => change("routeChanges", value)} />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="maintenance">Maintenance alerts</Label>
            <Switch id="maintenance" checked={preferences.maintenance}
              onCheckedChange={(value) => change("maintenance", value)} />
          </div>
        </div>

        <div className="border-t pt-4">
          <h4 className="font-medium mb-3">Notification Style</h4>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Volume2 className="h-4 w-4 text-muted-foreground" />
                <Label className="text-sm">Sound</Label>
              </div>
              <Switch aria-label="Sound" checked={preferences.sound} onCheckedChange={(value) => change("sound", value)} />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Smartphone className="h-4 w-4 text-muted-foreground" />
                <Label className="text-sm">Vibration when sound is on</Label>
              </div>
              <Switch aria-label="Vibration" checked={preferences.vibration} onCheckedChange={(value) => change("vibration", value)} />
            </div>
          </div>
        </div>

        <Button className="w-full" onClick={save}>Save Settings</Button>
        {status && <p role="status" className="text-sm">{status}</p>}
      </CardContent>
    </Card>
  )
}
