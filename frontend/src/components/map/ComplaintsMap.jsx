import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from 'react-leaflet'
import L from 'leaflet'
import { STATUS_COLORS } from './mapIcons.js'
import StatusBadge from '../ui/StatusBadge.jsx'

function FitBounds({ points }) {
  const map = useMap()
  useEffect(() => {
    if (points.length === 0) return
    if (points.length === 1) {
      map.setView([points[0].latitude, points[0].longitude], 15)
      return
    }
    map.fitBounds(L.latLngBounds(points.map((p) => [p.latitude, p.longitude])), { padding: [40, 40], maxZoom: 16 })
  }, [map, points])
  return null
}

/** Admin map: one marker per complaint, coloured by status, popup links to the complaint. */
export default function ComplaintsMap({ points, className = 'h-[26rem]' }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-line" data-testid="complaints-map">
      <MapContainer center={[20, 0]} zoom={2} scrollWheelZoom className={`${className} w-full`}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />
        <FitBounds points={points} />
        {points.map((p) => (
          <CircleMarker
            key={p.id}
            center={[p.latitude, p.longitude]}
            radius={9}
            pathOptions={{ color: '#fff', weight: 2, fillColor: STATUS_COLORS[p.status] || '#64748b', fillOpacity: 0.95 }}
          >
            <Popup>
              <div className="min-w-[12rem] space-y-1.5 text-sm">
                <p className="font-semibold text-ink">#{p.id} {p.title}</p>
                <p className="text-ink-muted">{p.categoryLabel}</p>
                <StatusBadge status={p.status} />
                {p.locationAddress && <p className="text-xs text-ink-muted">{p.locationAddress}</p>}
                <Link to={`/admin/complaints/${p.id}`} className="inline-block font-semibold text-brand-700 hover:underline">
                  View complaint →
                </Link>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
      <div className="pointer-events-none absolute bottom-3 left-3 z-[400] flex gap-3 rounded-lg bg-white/95 px-3 py-1.5 text-xs shadow">
        {[['SUBMITTED', 'Submitted'], ['IN_PROGRESS', 'In Progress'], ['RESOLVED', 'Resolved']].map(([k, label]) => (
          <span key={k} className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: STATUS_COLORS[k] }} />
            {label}
          </span>
        ))}
      </div>
    </div>
  )
}
