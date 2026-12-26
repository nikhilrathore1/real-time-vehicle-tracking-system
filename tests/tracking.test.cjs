const test = require("node:test")
const assert = require("node:assert/strict")
const { mockRoutes, getDepartures, searchRoutes, findRoutesBetweenStops, getRoutesByStop } = require("../.test-build/route-data")

function api(base = "") {
  process.env.NEXT_PUBLIC_TRACKING_API_URL = base
  delete require.cache[require.resolve("../.test-build/real-time-api")]
  return require("../.test-build/real-time-api").realTimeAPI
}

test("route search trims whitespace and includes intermediate stops", () => {
  assert.deepEqual(searchRoutes(" MARKET square  ").map((r) => r.id), ["12B"])
  for (const route of mockRoutes) {
    for (const stop of route.stops) {
      assert.deepEqual(stop.routes, getRoutesByStop(stop.id).map((entry) => entry.id))
    }
  }
})

test("direct trips require different stops in a served direction", () => {
  assert.deepEqual(findRoutesBetweenStops("  railway station ", "IT PARK").map((r) => r.id), ["12B"])
  for (const [from, to] of [["IT Park", "Railway Station"], ["Hospital", "Hospital"], [" ", "Hospital"]]) {
    assert.deepEqual(findRoutesBetweenStops(from, to), [])
  }
})

test("departure times include the final slot and reject invalid intervals", () => {
  const schedule = mockRoutes[0].schedules[0]
  assert.deepEqual(getDepartures(schedule, "05:30"), ["05:00", "05:15", "05:30"])
  for (const frequency of [0, -1, NaN]) {
    assert.deepEqual(getDepartures({ ...schedule, frequency }, "23:00"), [])
  }
})

test("simulated bus IDs, stops and arrival records agree", async () => {
  const client = api()
  for (const route of mockRoutes) {
    const arrivals = await client.getETAForRoute(route.id)
    const [bus] = await client.getBusPositions(route.id)
    assert.equal((await client.getBusPosition(bus.busId)).routeId, route.id)
    assert.deepEqual(arrivals.map((item) => item.stopId), route.stops.map((item) => item.id))
    assert.ok(arrivals.every((a) => a.busId === bus.busId && !a.isRealTime))
  }
  assert.equal(await client.getBusPosition("missing"), null)
  assert.deepEqual((await client.getETAForStop("stop_009")).map((a) => a.routeId), ["12B", "78C"])
})

test("configured feeds restore JSON dates and reject invalid responses without simulated fallback", async (t) => {
  const sample = await api().getETAForRoute("12B")
  const client = api("https://example.invalid/api/")
  const original = global.fetch
  t.after(() => { global.fetch = original })
  global.fetch = async (url) => {
    assert.equal(url, "https://example.invalid/api/eta/route/12B")
    return new Response(JSON.stringify(sample))
  }
  const arrivals = await client.getETAForRoute("12B")
  assert.ok(arrivals[0].estimatedArrival instanceof Date)
  client.clearCache()
  global.fetch = async () => new Response('[{"estimatedArrival":null}]')
  await assert.rejects(client.getETAForRoute("12B"), /invalid data/)
  global.fetch = async () => new Response("", { status: 503 })
  await assert.rejects(client.getBusPositions(), /503/)
})
