import { MapContainer, Marker, TileLayer } from 'react-leaflet'
import { complaintPinIcon } from './mapIcons.js'

/** Read-only map with a single pin (tracking page, admin detail page). */
export default function StaticLocationMap({ latitude, longitude, className = 'h-64' }) {
  return (
    <div className="overflow-hidden rounded-xl border border-line" data-testid="static-map">
      <MapContainer center={[latitude, longitude]} zoom={16} scrollWheelZoom={false} className={`${className} w-full`}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />
        <Marker position={[latitude, longitude]} icon={complaintPinIcon} />
      </MapContainer>
    </div>
  )
}
