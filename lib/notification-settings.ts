export const defaults = {
  busArrivals: true,
  serviceAlerts: true,
  routeChanges: false,
  maintenance: false,
  sound: true,
  vibration: true,
}

export type Preferences = typeof defaults
export const settingsKey = "vehicle-tracker-notifications"

export function readPreferences(): Preferences {
  const result = { ...defaults }
  try {
    const saved = JSON.parse(localStorage.getItem(settingsKey) ?? "{}")
    for (const key of Object.keys(result) as (keyof Preferences)[]) {
      if (typeof saved?.[key] === "boolean") result[key] = saved[key]
    }
  } catch {
    // The defaults also work when local storage is disabled.
  }
  return result
}
