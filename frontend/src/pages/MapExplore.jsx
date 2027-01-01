import React, { useEffect, useState } from 'react';
import api from '../api/axios.js';
import MapView from '../components/MapView.jsx';

export default function MapExplore() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/complaints').then((res) => setComplaints(res.data)).finally(() => setLoading(false));
  }, []);

  return (
    <div className="container page">
      <div className="section-head">
        <div>
          <div className="eyebrow">City map</div>
          <h2>Every reported problem, plotted</h2>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 16, marginBottom: 16, fontSize: '0.82rem', color: 'var(--color-ink-soft)' }}>
        <span>🟠 Pending</span>
        <span>🔵 Assigned</span>
        <span>🟢 Resolved</span>
      </div>
      {loading ? <div className="empty-state">Loading map…</div> : <MapView complaints={complaints} />}
    </div>
  );
}
