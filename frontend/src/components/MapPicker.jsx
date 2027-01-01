import React, { useCallback, useState } from 'react';
import { GoogleMap, Marker, useJsApiLoader } from '@react-google-maps/api';

const HYDERABAD_CENTER = { lat: 17.385, lng: 78.4867 };
const containerStyle = { width: '100%', height: '320px' };
const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

export default function MapPicker({ value, onChange }) {
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: API_KEY || '',
    id: 'hyderabad-fixit-map'
  });

  const [marker, setMarker] = useState(value || HYDERABAD_CENTER);

  const handleClick = useCallback(
    (e) => {
      const point = { lat: e.latLng.lat(), lng: e.latLng.lng() };
      setMarker(point);
      onChange?.(point);
    },
    [onChange]
  );

  function useMyLocation() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      const point = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      setMarker(point);
      onChange?.(point);
    });
  }

  if (!API_KEY) {
    return (
      <div className="map-shell">
        <div className="map-fallback">
          <strong>Google Maps API key not configured</strong>
          <span>
            Add VITE_GOOGLE_MAPS_API_KEY to frontend/.env to enable the interactive map picker.
            For now, enter coordinates manually below.
          </span>
          <div className="field-row" style={{ marginTop: 10, width: '100%' }}>
            <div className="field" style={{ marginBottom: 0 }}>
              <label>Latitude</label>
              <input
                type="number"
                step="0.0001"
                value={marker.lat}
                onChange={(e) => {
                  const point = { ...marker, lat: parseFloat(e.target.value) };
                  setMarker(point);
                  onChange?.(point);
                }}
              />
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label>Longitude</label>
              <input
                type="number"
                step="0.0001"
                value={marker.lng}
                onChange={(e) => {
                  const point = { ...marker, lng: parseFloat(e.target.value) };
                  setMarker(point);
                  onChange?.(point);
                }}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (loadError) {
    return <div className="map-shell"><div className="map-fallback">Could not load Google Maps.</div></div>;
  }

  if (!isLoaded) {
    return <div className="map-shell"><div className="map-fallback">Loading map…</div></div>;
  }

  return (
    <div className="map-shell">
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={marker}
        zoom={13}
        onClick={handleClick}
        options={{ streetViewControl: false, mapTypeControl: false, fullscreenControl: false }}
      >
        <Marker position={marker} draggable onDragEnd={handleClick} />
      </GoogleMap>
      <div style={{ padding: '10px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--color-surface-raised)' }}>
        <span className="hint">Click the map or drag the pin to set the exact spot.</span>
        <button type="button" className="btn btn-ghost btn-sm" onClick={useMyLocation}>Use my location</button>
      </div>
    </div>
  );
}
