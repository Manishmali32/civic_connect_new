// CivicConnect — Leaflet.js map integration (OpenStreetMap tiles)

/**
 * Initializes an interactive map that lets the user click to drop a marker
 * and stores the resulting latitude/longitude into the given input fields.
 */
function initComplaintMap(mapElementId, latInputId, lngInputId, addressInputId) {
  const mapEl = document.getElementById(mapElementId);
  if (!mapEl) return;

  const defaultLat = 20.5937; // Center of India as a sensible default
  const defaultLng = 78.9629;

  const map = L.map(mapElementId).setView([defaultLat, defaultLng], 5);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19
  }).addTo(map);

  let marker = null;
  const latInput = document.getElementById(latInputId);
  const lngInput = document.getElementById(lngInputId);
  const addressInput = document.getElementById(addressInputId);

  function setMarker(lat, lng) {
    if (marker) {
      marker.setLatLng([lat, lng]);
    } else {
      marker = L.marker([lat, lng], { draggable: true }).addTo(map);
      marker.on('dragend', function () {
        const pos = marker.getLatLng();
        updateFields(pos.lat, pos.lng);
      });
    }
  }

  function updateFields(lat, lng) {
    if (latInput) latInput.value = lat.toFixed(6);
    if (lngInput) lngInput.value = lng.toFixed(6);
    reverseGeocode(lat, lng);
  }

  function reverseGeocode(lat, lng) {
    if (!addressInput) return;
    fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`)
      .then((res) => res.json())
      .then((data) => {
        if (data && data.display_name) {
          addressInput.value = data.display_name;
        }
      })
      .catch(() => {
        // Silently ignore geocoding failures; lat/lng are still saved.
      });
  }

  map.on('click', function (e) {
    const { lat, lng } = e.latlng;
    setMarker(lat, lng);
    updateFields(lat, lng);
  });

  // Try to center on the user's current location if available
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(function (position) {
      const { latitude, longitude } = position.coords;
      map.setView([latitude, longitude], 14);
    });
  }

  return map;
}

/**
 * Renders a read-only map showing a single, already-selected location.
 */
function initViewOnlyMap(mapElementId, lat, lng, popupText) {
  const mapEl = document.getElementById(mapElementId);
  if (!mapEl || lat == null || lng == null) return;

  const map = L.map(mapElementId, { scrollWheelZoom: false }).setView([lat, lng], 15);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19
  }).addTo(map);

  const marker = L.marker([lat, lng]).addTo(map);
  if (popupText) {
    marker.bindPopup(popupText).openPopup();
  }

  return map;
}
