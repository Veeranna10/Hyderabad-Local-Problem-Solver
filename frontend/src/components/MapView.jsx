import React, { useState } from 'react';
import { GoogleMap, InfoWindow, Marker, useJsApiLoader } from '@react-google-maps/api';
import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge.jsx';

const HYDERABAD_CENTER = { lat: 17.385, lng: 78.4867 };
const containerStyle = { width: '100%', height: '520px' };
const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

const PIN_COLOR = {
  pending: '#D98F2B',
  assigned: '#2E6F9E',
  resolved: '#3F8F5F'
};

export default function MapView({ complaints }) {
  const { isLoaded } = useJsApiLoader({ googleMapsApiKey: API_KEY || '', id: 'hyderabad-fixit-map' });
  const [active, setActive] = useState(null);

  if (!API_KEY) {
    return (
      <div className="map-shell">
        <div className="map-fallback">
          <strong>Google Maps API key not configured</strong>
          <span>Add VITE_GOOGLE_MAPS_API_KEY to frontend/.env to see complaints plotted on a live map.</span>
        </div>
      </div>
    );
  }

  if (!isLoaded) {
    return <div className="map-shell"><div className="map-fallback">Loading map…</div></div>;
  }

  return (
    <div className="map-shell">
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={HYDERABAD_CENTER}
        zoom={11.5}
        options={{ streetViewControl: false, mapTypeControl: false, fullscreenControl: false }}
      >
        {complaints.map((c) => (
          <Marker
            key={c._id}
            position={{ lat: c.location.coordinates[1], lng: c.location.coordinates[0] }}
            icon={{
              path: window.google.maps.SymbolPath.CIRCLE,
              scale: 8,
              fillColor: PIN_COLOR[c.status],
              fillOpacity: 1,
              strokeColor: '#fff',
              strokeWeight: 2
            }}
            onClick={() => setActive(c)}
          />
        ))}

        {active && (
          <InfoWindow
            position={{ lat: active.location.coordinates[1], lng: active.location.coordinates[0] }}
            onCloseClick={() => setActive(null)}
          >
            <div style={{ maxWidth: 220 }}>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{active.title}</div>
              <div style={{ marginBottom: 6 }}><StatusBadge status={active.status} /></div>
              <Link to={`/complaints/${active._id}`}>View details →</Link>
            </div>
          </InfoWindow>
        )}
      </GoogleMap>
    </div>
  );
}
