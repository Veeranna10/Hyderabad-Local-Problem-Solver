import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios.js';
import ComplaintCard from '../components/ComplaintCard.jsx';

export default function MyComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/complaints', { params: { mine: true } })
      .then((res) => setComplaints(res.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container page">
      <div className="section-head">
        <div>
          <div className="eyebrow">Your tickets</div>
          <h2>Reports you've filed</h2>
        </div>
        <Link to="/report" className="btn btn-accent">Report another problem</Link>
      </div>

      {loading && <div className="empty-state">Loading your reports…</div>}

      {!loading && complaints.length === 0 && (
        <div className="empty-state">
          You haven't reported anything yet. <Link to="/report">File your first ticket</Link>.
        </div>
      )}

      {!loading && complaints.length > 0 && (
        <div className="complaint-grid">
          {complaints.map((c) => <ComplaintCard key={c._id} complaint={c} />)}
        </div>
      )}
    </div>
  );
}
