const CACHE_NAME = "vehicle-tracker-public-v2"
const PAGES = ["/", "/routes", "/offline"]
const ASSETS = ["/manifest.json", "/icon-192x192.jpg", "/icon-512x512.jpg"]

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME)
    await cache.addAll([...PAGES, ...ASSETS])
    // The app shell needs its hashed Next.js scripts and styles even on the first offline visit.
    const resources = new Set()
    for (const page of PAGES) {
      const html = await (await cache.match(page)).text()
      for (const [, path] of html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+\.(?:js|css))"/g)) {
        resources.add(path)
      }
    }
    await cache.addAll([...resources])
    await self.skipWaiting()
  })())
})

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    await Promise.all(names.filter((name) => /^vehicle-tracker-(?:public|static|dynamic)-v\d+$/.test(name) && name !== CACHE_NAME)
      .map((name) => caches.delete(name)))
    await self.clients.claim()
  })())
})

async function servePage(request, path) {
  try {
    const response = await fetch(request)
    if (response.ok && PAGES.includes(path) && response.headers.get("content-type")?.includes("text/html")) {
      const copy = response.clone()
      await caches.open(CACHE_NAME).then((cache) => cache.put(path, copy)).catch(() => {})
    }
    return response
  } catch {
    const cache = await caches.open(CACHE_NAME)
    const cached = PAGES.includes(path) && await cache.match(path)
    return cached || await cache.match("/offline") || await cache.match("/") ||
      new Response("Offline. Reconnect and reload this page.", { status: 503 })
  }
}

async function serveAsset(request) {
  const cache = await caches.open(CACHE_NAME)
  const cached = await cache.match(request)
  if (cached) return cached
  const response = await fetch(request)
  if (response.status === 200) await cache.put(request, response.clone()).catch(() => {})
  return response
}

self.addEventListener("fetch", (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== "GET" || url.origin !== self.location.origin) return
  if (request.mode === "navigate") {
    event.respondWith(servePage(request, url.pathname))
  } else if (url.pathname.startsWith("/_next/static/") || ASSETS.includes(url.pathname)) {
    event.respondWith(serveAsset(request))
  }
})

// Push notification handler
self.addEventListener("push", (event) => {
  console.log("[SW] Push notification received")

  const options = {
    body: event.data ? event.data.text() : "New vehicle update available",
    icon: "/icon-192x192.jpg",
    badge: "/icon-192x192.jpg",
    vibrate: [200, 100, 200],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1,
    },
    actions: [
      {
        action: "explore",
        title: "View Details",
        icon: "/icon-192x192.jpg",
      },
      {
        action: "close",
        title: "Close",
        icon: "/icon-192x192.jpg",
      },
    ],
  }

  event.waitUntil(self.registration.showNotification("Real Time Vehicle Tracking", options))
})

// Notification click handler
self.addEventListener("notificationclick", (event) => {
  console.log("[SW] Notification clicked:", event.action)

  event.notification.close()

  if (!event.action || event.action === "explore" || event.action === "view") {
    event.waitUntil(clients.openWindow("/live-tracking"))
  }
})
