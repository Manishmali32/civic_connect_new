import { useCallback, useEffect, useRef, useState } from 'react'
import { Circle, MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import { LoaderCircle, LocateFixed, MapPin, Search } from 'lucide-react'
import Button from '../ui/Button.jsx'
import Alert from '../ui/Alert.jsx'
import { TextField } from '../ui/Form.jsx'
import { complaintPinIcon, gpsDotIcon } from './mapIcons.js'
import { reverseGeocode, searchPlaces } from '../../services/geocoding.js'

const WORLD_CENTER = [20, 0] // neutral world view only; never a guess about the user
const WORLD_ZOOM = 2
const PLACE_ZOOM = 17

/** Pans/zooms the map whenever `target` changes. */
function FlyTo({ target }) {
  const map = useMap()
  useEffect(() => {
    if (target) map.flyTo([target.latitude, target.longitude], target.zoom ?? PLACE_ZOOM, { duration: 0.8 })
  }, [map, target])
  return null
}

function ClickToPlace({ onPick }) {
  useMapEvents({ click: (e) => onPick(e.latlng.lat, e.latlng.lng) })
  return null
}

function geolocationErrorMessage(error) {
  switch (error.code) {
    case 1:
      return 'Location permission was denied. You can still search for a place or click the map to choose the location manually.'
    case 2:
      return 'Your device could not determine its location (GPS or network unavailable). Search for a place or click the map instead.'
    case 3:
      return 'Finding your location took too long. Try again, or search for a place or click the map instead.'
    default:
      return 'Could not get your location. Search for a place or click the map instead.'
  }
}

/**
 * Location chooser for the complaint form.
 *
 * value:    { latitude, longitude, address }
 * onChange: receives a PARTIAL update ({ latitude, longitude, address }), merge it in the parent.
 *
 * Ways to choose: "Use My Current Location" (browser Geolocation, only after a click),
 * search a place, click the map, or drag the pin. Every change updates the
 * coordinates and the address (reverse geocoding, debounced and rate limited).
 */
export default function LocationPicker({ value, onChange, onResolvingChange, error }) {
  const hasPoint = value.latitude != null && value.longitude != null
  const [flyTarget, setFlyTarget] = useState(null)
  const [gps, setGps] = useState(null) // { latitude, longitude, accuracy }
  const [locating, setLocating] = useState(false)
  const [notice, setNotice] = useState(null) // { type, text }
  const [query, setQuery] = useState('')
  const [searching, setSearching] = useState(false)
  const [results, setResults] = useState(null)
  const [resolving, setResolving] = useState(false)

  const lookupTimer = useRef(null)
  const lookupAbort = useRef(null)
  const lookupId = useRef(0)

  useEffect(
    () => () => {
      clearTimeout(lookupTimer.current)
      lookupAbort.current?.abort()
    },
    [],
  )

  // Tell the parent while an address lookup is pending so it can hold the Submit button.
  const setBusy = useCallback(
    (busy) => {
      setResolving(busy)
      onResolvingChange?.(busy)
    },
    [onResolvingChange],
  )

  /** Reverse geocode after the pin settles; stale lookups are cancelled. */
  const resolveAddress = useCallback(
    (latitude, longitude) => {
      clearTimeout(lookupTimer.current)
      lookupAbort.current?.abort()
      const id = ++lookupId.current
      setBusy(true)
      lookupTimer.current = setTimeout(async () => {
        const controller = new AbortController()
        lookupAbort.current = controller
        try {
          const address = await reverseGeocode(latitude, longitude, { signal: controller.signal })
          if (id !== lookupId.current) return
          onChange({ address })
          if (!address) setNotice({ type: 'info', text: 'No address was found for this spot. You can type one below.' })
        } catch (err) {
          if (err.name === 'AbortError' || id !== lookupId.current) return
          setNotice({ type: 'warning', text: err.message })
        } finally {
          if (id === lookupId.current) setBusy(false)
        }
      }, 500)
    },
    [onChange, setBusy],
  )

  const choose = useCallback(
    (latitude, longitude, { fly = false } = {}) => {
      const lat = Number(latitude.toFixed(6))
      const lng = Number(longitude.toFixed(6))
      setNotice(null)
      onChange({ latitude: lat, longitude: lng, address: '' })
      if (fly) setFlyTarget({ latitude: lat, longitude: lng, zoom: PLACE_ZOOM, id: Date.now() })
      resolveAddress(lat, lng)
    },
    [onChange, resolveAddress],
  )

  function useMyLocation() {
    setNotice(null)
    if (!('geolocation' in navigator)) {
      setNotice({ type: 'error', text: 'Your browser does not support location services. Search for a place or click the map instead.' })
      return
    }
    if (!window.isSecureContext) {
      setNotice({ type: 'error', text: 'Location access needs a secure (HTTPS) connection. Search for a place or click the map instead.' })
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false)
        const { latitude, longitude, accuracy } = pos.coords
        setGps({ latitude, longitude, accuracy })
        choose(latitude, longitude, { fly: true })
      },
      (err) => {
        setLocating(false)
        setNotice({ type: 'error', text: geolocationErrorMessage(err) })
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    )
  }

  async function runSearch(e) {
    e.preventDefault()
    if (query.trim().length < 3) {
      setNotice({ type: 'info', text: 'Type at least 3 characters to search.' })
      return
    }
    setNotice(null)
    setSearching(true)
    setResults(null)
    try {
      setResults(await searchPlaces(query))
    } catch (err) {
      setNotice({ type: 'warning', text: err.message })
    } finally {
      setSearching(false)
    }
  }

  function pickResult(place) {
    setResults(null)
    setQuery(place.label)
    choose(place.latitude, place.longitude, { fly: true })
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Button onClick={useMyLocation} loading={locating} variant="secondary">
          {!locating && <LocateFixed className="h-4 w-4" aria-hidden="true" />}
          Use My Current Location
        </Button>
        <div className="flex min-w-[14rem] flex-1 gap-2" role="search">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              // Enter searches; it must not submit the surrounding complaint form.
              if (e.key === 'Enter') runSearch(e)
            }}
            placeholder="Search a street, landmark or area…"
            aria-label="Search for a location"
            className="block h-10 w-full rounded-lg border border-line bg-white px-3 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
          />
          <Button onClick={runSearch} loading={searching} aria-label="Search location">
            {!searching && <Search className="h-4 w-4" aria-hidden="true" />}
            <span className="hidden sm:inline">Search</span>
          </Button>
        </div>
      </div>

      {notice && <Alert type={notice.type}>{notice.text}</Alert>}

      {results && (
        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-white text-sm shadow-sm" aria-label="Search results">
          {results.length === 0 && <li className="px-4 py-3 text-ink-muted">No places found. Try a different search or click the map.</li>}
          {results.map((p) => (
            <li key={p.id}>
              <button type="button" onClick={() => pickResult(p)} className="flex w-full items-start gap-2 px-4 py-2.5 text-left hover:bg-brand-50">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                <span>{p.label}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <div
        className={`relative overflow-hidden rounded-2xl border ${error ? 'border-red-400' : 'border-line'}`}
        data-testid="location-map"
      >
        <MapContainer
          center={hasPoint ? [value.latitude, value.longitude] : WORLD_CENTER}
          zoom={hasPoint ? PLACE_ZOOM : WORLD_ZOOM}
          scrollWheelZoom
          className="h-[22rem] w-full sm:h-[26rem]"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={19}
          />
          <FlyTo target={flyTarget} />
          <ClickToPlace onPick={(lat, lng) => choose(lat, lng)} />
          {gps && (
            <>
              <Circle center={[gps.latitude, gps.longitude]} radius={Math.min(gps.accuracy || 0, 2000)} pathOptions={{ color: '#0ea5e9', weight: 1, fillOpacity: 0.12 }} />
              <Marker position={[gps.latitude, gps.longitude]} icon={gpsDotIcon} interactive={false} keyboard={false} />
            </>
          )}
          {hasPoint && (
            <Marker
              position={[value.latitude, value.longitude]}
              icon={complaintPinIcon}
              draggable
              eventHandlers={{
                dragend: (e) => {
                  const { lat, lng } = e.target.getLatLng()
                  choose(lat, lng)
                },
              }}
            />
          )}
        </MapContainer>
        {!hasPoint && (
          <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center px-3">
            <span className="rounded-full bg-white/95 px-3 py-1.5 text-xs font-medium text-ink shadow">
              Use your location, search, or click the map to place the pin
            </span>
          </div>
        )}
      </div>
      {error && <p className="text-xs font-medium text-red-600" role="alert">{error}</p>}
      <p className="text-xs text-ink-muted">Drag the pin or click the map to fine-tune the exact spot.</p>

      <div className="grid gap-3 sm:grid-cols-2">
        <TextField label="Latitude" value={value.latitude ?? ''} readOnly placeholder="Select on map" />
        <TextField label="Longitude" value={value.longitude ?? ''} readOnly placeholder="Select on map" />
      </div>
      <div className="relative">
        <TextField
          label="Location / address"
          value={value.address}
          onChange={(e) => onChange({ address: e.target.value })}
          placeholder={resolving ? 'Finding address…' : 'Filled automatically from the map — you can edit it'}
          maxLength={255}
          hint="Add a landmark or house number if it helps the team find the spot."
        />
        {resolving && <LoaderCircle className="absolute right-3 top-9 h-4 w-4 animate-spin text-brand-600" aria-label="Finding address" />}
      </div>
    </div>
  )
}
