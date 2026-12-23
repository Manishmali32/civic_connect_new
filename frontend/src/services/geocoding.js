/**
 * Nominatim (OpenStreetMap) client that respects the public usage policy:
 *  - at most ONE request per second (a serial queue spaces requests 1.1s apart),
 *  - results are cached so the same place is never requested twice,
 *  - search runs only when the user explicitly submits (never on every keystroke),
 *  - reverse lookups are triggered by the caller after a pin drop, not while dragging.
 * The browser sends the Referer header automatically, which identifies this app.
 * For heavy production traffic point VITE_NOMINATIM_URL at your own Nominatim
 * instance or a commercial geocoder.
 */
const BASE = (import.meta.env.VITE_NOMINATIM_URL || 'https://nominatim.openstreetmap.org').replace(/\/$/, '')
const CONTACT_EMAIL = import.meta.env.VITE_NOMINATIM_EMAIL
const MIN_GAP_MS = 1100

const cache = new Map()
let queue = Promise.resolve()
let lastRequestAt = 0

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function schedule(task) {
  const run = queue.then(async () => {
    const wait = lastRequestAt + MIN_GAP_MS - Date.now()
    if (wait > 0) await sleep(wait)
    lastRequestAt = Date.now()
    return task()
  })
  queue = run.catch(() => {})
  return run
}

async function request(path, params, signal) {
  const url = new URL(`${BASE}${path}`)
  Object.entries({ format: 'jsonv2', ...params }).forEach(([k, v]) => url.searchParams.set(k, v))
  if (CONTACT_EMAIL) url.searchParams.set('email', CONTACT_EMAIL)

  let response
  try {
    response = await fetch(url, { signal, headers: { Accept: 'application/json' } })
  } catch (err) {
    if (err.name === 'AbortError') throw err
    throw new Error('Could not reach the address service. You can still type the address yourself.')
  }
  if (response.status === 429) throw new Error('The address service is busy. Please wait a moment and try again.')
  if (!response.ok) throw new Error('The address service is unavailable right now. You can type the address yourself.')
  return response.json()
}

/** Returns a human readable address for the coordinates, or '' if none is known. */
export async function reverseGeocode(latitude, longitude, { signal } = {}) {
  const key = `${latitude.toFixed(5)},${longitude.toFixed(5)}`
  if (cache.has(key)) return cache.get(key)
  const data = await schedule(() =>
    request('/reverse', { lat: latitude, lon: longitude, zoom: 18, addressdetails: 0 }, signal),
  )
  const address = data && !data.error && data.display_name ? data.display_name : ''
  cache.set(key, address)
  return address
}

/** Returns up to 5 places: [{ id, label, latitude, longitude }]. */
export async function searchPlaces(query, { signal } = {}) {
  const q = query.trim()
  if (q.length < 3) return []
  const key = `q:${q.toLowerCase()}`
  if (cache.has(key)) return cache.get(key)
  const data = await schedule(() => request('/search', { q, limit: 5 }, signal))
  const places = (Array.isArray(data) ? data : []).map((p) => ({
    id: `${p.osm_type}-${p.osm_id}`,
    label: p.display_name,
    latitude: Number(p.lat),
    longitude: Number(p.lon),
  }))
  cache.set(key, places)
  return places
}
