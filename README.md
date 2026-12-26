# 🚌 Real-Time Vehicle Tracking System

A Next.js demo of bus tracking, route search and schedule planning with TypeScript and Leaflet. The default fleet uses simulated Pune data. No backend is required for the demo.

<p align="left">
  <img src="https://img.shields.io/badge/Next.js-14-000000?style=flat&logo=nextdotjs&logoColor=white" alt="Next.js">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Leaflet-199900?style=flat&logo=leaflet&logoColor=white" alt="Leaflet">
  <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white" alt="Tailwind CSS">
  <img src="https://img.shields.io/badge/PWA-5A0FC8?style=flat&logo=pwa&logoColor=white" alt="PWA">
  <img src="https://img.shields.io/badge/license-MIT-green?style=flat" alt="License">
</p>

> **🔗 Live Demo:** **[v0-citybuslivemain1.vercel.app](https://v0-citybuslivemain1.vercel.app)**

---

## ✨ Features

- Browse three sample routes, search stops, plan direct trips in the scheduled direction and check departures in Indian Standard Time.
- Open a specific route or use the live map to see the simulated fleet. Route and stop favorites stay in this browser.
- Try the admin dashboard with the example credentials on the login screen. Changes are in memory and reset when you leave. The dashboard uses separate example records.
- In production builds the service worker caches the home page, routes and offline fallback. Open the site online once before going offline. Map tiles and live feeds need a connection.
- Notification preferences are local. The sample subscription list and history reset on leaving the page. Web Push requires configuration.

**Demo limits**
The client-side admin login is for sample data only. Use server-side authentication, authorization and persistence before connecting operational or personal data. A push delivery server is not included.

## 🛠️ Tech Stack

| Area | Technologies |
|------|--------------|
| Framework | Next.js 14 (App Router), React 18 |
| Language | TypeScript |
| Maps | Leaflet, Leaflet.markercluster |
| UI | Tailwind CSS, Radix UI, lucide-react |
| Charts | Recharts |
| Forms & Validation | react-hook-form, Zod |
| PWA | Service Worker, Web Push, Web App Manifest |
| Analytics | Vercel Analytics |

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18 or newer
- [pnpm](https://pnpm.io/) (recommended) — or npm / yarn

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/nikhilrathore1/real-time-vehicle-tracking-system.git
cd real-time-vehicle-tracking-system

# 2. Install dependencies
pnpm install        # or: npm install

# 3. Set up environment variables
cp .env.example .env.local
#   then open .env.local and fill in the values

# 4. Run the development server
pnpm dev            # or: npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

### Available Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start the development server |
| `pnpm build` | Build for production |
| `pnpm start` | Run the production build |
| `pnpm typecheck` | Check TypeScript without emitting files |
| `pnpm test` | Test route planning, schedules, sample positions and API responses |

## 🔐 Environment Variables

Copy `.env.example` to `.env.local` if using an external feed. Public variables are bundled into the browser. Never include private keys.

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | Optional | Public VAPID key used for Web Push notifications. Leave blank to disable push. |
| `NEXT_PUBLIC_TRACKING_API_URL` | Optional | Public API base URL ending in `/api`. Leave blank to simulate positions, alerts and ETAs. |
| `NEXT_PUBLIC_TRACKING_WS_URL` | Optional | WebSocket URL for position refresh events when an API is configured. |

The client expects arrays at `/positions`, `/positions/route/{id}`, `/eta/stop/{id}`, `/eta/route/{id}` and `/alerts`. The single-bus path `/positions/bus/{id}` returns one object. See `lib/real-time-api.ts` for data shapes. Invalid or unavailable feeds produce errors instead of switching to simulated data.

## ☁️ Deployment

Run `pnpm test`, `pnpm typecheck` and `pnpm build` before deployment. Run `pnpm start` to check the production build locally. Service workers require HTTPS or localhost.

## 📁 Project Structure

```
.
├── app/              # Next.js App Router pages (home, live-tracking, routes, admin, notifications, offline)
├── components/       # React components (maps, panels, dashboards, UI)
├── hooks/            # Custom React hooks (geolocation, websocket, ETA, auth, PWA)
├── lib/              # Core logic (real-time API, route data, map & PWA utilities, push)
├── public/           # Static assets, icons, manifest, service worker
└── styles/           # Global styles
```

## 🤝 Contributing

Contributions are welcome. Open an issue to discuss a change, or fork the repo and submit a pull request.

## 📄 License

Released under the [MIT License](LICENSE).

---

Built by [Nikhil Rathore](https://github.com/nikhilrathore1).
