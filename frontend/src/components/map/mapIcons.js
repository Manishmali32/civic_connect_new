import L from 'leaflet'

// Inline SVG icons: no image files, so nothing breaks when Vite hashes assets.
const pinSvg = (fill) => `
<svg xmlns="http://www.w3.org/2000/svg" width="34" height="44" viewBox="0 0 34 44">
  <path d="M17 1C8.7 1 2 7.6 2 15.8 2 27 17 43 17 43s15-16 15-27.2C32 7.6 25.3 1 17 1z" fill="${fill}" stroke="#fff" stroke-width="2"/>
  <circle cx="17" cy="16" r="5.5" fill="#fff"/>
</svg>`

export const complaintPinIcon = L.divIcon({
  html: pinSvg('#2563eb'),
  className: 'cc-pin',
  iconSize: [34, 44],
  iconAnchor: [17, 43],
  popupAnchor: [0, -38],
})

/** Pulsing blue dot = "you are here" (GPS position). */
export const gpsDotIcon = L.divIcon({
  html: '<div style="width:18px;height:18px;border-radius:9999px;background:#0ea5e9;border:3px solid #fff;box-shadow:0 0 0 2px #0ea5e9,0 1px 4px rgba(0,0,0,.4)"></div>',
  className: 'cc-gps',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
})

export const STATUS_COLORS = {
  SUBMITTED: '#d97706',
  IN_PROGRESS: '#2563eb',
  RESOLVED: '#059669',
}
