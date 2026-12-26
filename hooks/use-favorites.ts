"use client"

import { useEffect, useState } from "react"

export function useFavorites(kind: "routes" | "stops") {
  const key = `vehicle-tracker-favorites-${kind}`
  const [favorites, setFavorites] = useState<string[]>([])

  useEffect(() => {
    function read() {
      try {
        const saved = JSON.parse(localStorage.getItem(key) ?? "[]")
        if (Array.isArray(saved)) setFavorites(saved.filter((id) => typeof id === "string"))
      } catch {
        // Leave in-memory favorites usable when storage is unavailable.
      }
    }
    read()
    window.addEventListener("storage", read)
    window.addEventListener(key, read)
    return () => {
      window.removeEventListener("storage", read)
      window.removeEventListener(key, read)
    }
  }, [key])

  function toggle(id: string) {
    const next = favorites.includes(id) ? favorites.filter((value) => value !== id) : [...favorites, id]
    setFavorites(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
      window.dispatchEvent(new Event(key))
    } catch {
      // Keep the current selection for this view.
    }
  }

  return { favorites, toggle }
}
