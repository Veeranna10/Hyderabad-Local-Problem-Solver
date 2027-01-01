import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios.js';
import ComplaintCard from '../components/ComplaintCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const CATEGORIES = ['Road', 'Garbage', 'Streetlight', 'Water', 'Drainage', 'Electricity', 'Other'];
const STATUSES = ['pending', 'assigned', 'resolved'];

export default function Home() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState('recent');

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (category) params.category = category;
    if (status) params.status = status;
    if (sort === 'votes') params.sort = 'votes';

    api
      .get('/complaints', { params })
      .then((res) => setComplaints(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [category, status, sort]);

  const stats = useMemo(() => {
    const total = complaints.length;
    const resolved = complaints.filter((c) => c.status === 'resolved').length;
    return { total, resolved };
  }, [complaints]);

  return (
    <>
      <section className="hero">
        <div className="hero-inner">
          <div>
            <div className="hero-eyebrow">Civic reporting for Hyderabad</div>
            <h1>Spot a problem on your street? File the work order.</h1>
            <p className="lead">
              Report potholes, overflowing garbage, dead streetlights and water leaks with a photo
              and pinned location. Vote up the issues hurting your neighbourhood most, and track
              every ticket from pending to resolved.
            </p>
            <div className="hero-actions">
              <Link to={user ? '/report' : '/register'} className="btn btn-accent">
                Report a problem
              </Link>
              <Link to="/map" className="btn btn-ghost">View the city map</Link>
            </div>
            <div className="hero-stats">
              <div>
                <div className="hero-stat-num">{stats.total}</div>
                <div className="hero-stat-label">Open tickets shown</div>
              </div>
              <div>
                <div className="hero-stat-num">{stats.resolved}</div>
                <div className="hero-stat-label">Marked resolved</div>
              </div>
              <div>
                <div className="hero-stat-num">7</div>
                <div className="hero-stat-label">GHMC categories</div>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div style={{ padding: 4 }}>
              <div className="ticket-id" style={{ marginBottom: 8 }}>SAMPLE TICKET · HYD-A93F2C</div>
              <h3 style={{ marginBottom: 6, fontSize: '1.05rem' }}>Streetlight out on Tank Bund walkway</h3>
              <p style={{ fontSize: '0.86rem', marginBottom: 14 }}>
                Three consecutive poles are dark, unsafe for evening walkers and joggers.
              </p>
              <div className="ticket-perf" style={{ margin: '0 0 14px' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="stamp stamp-assigned">Assigned</span>
                <span className="vote-btn">▲ 42 urgent</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container page">
        <div className="section-head">
          <div>
            <div className="eyebrow">Community feed</div>
            <h2>Reported problems near you</h2>
          </div>
        </div>

        <div className="filter-bar">
          <button className={`chip${category === '' ? ' active' : ''}`} onClick={() => setCategory('')}>All categories</button>
          {CATEGORIES.map((c) => (
            <button key={c} className={`chip${category === c ? ' active' : ''}`} onClick={() => setCategory(c)}>{c}</button>
          ))}
          <select className="select" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Any status</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select className="select" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="recent">Most recent</option>
            <option value="votes">Most urgent (votes)</option>
          </select>
        </div>

        {loading && <div className="empty-state">Loading tickets…</div>}

        {!loading && complaints.length === 0 && (
          <div className="empty-state">
            No complaints match these filters yet. Be the first to report one.
          </div>
        )}

        {!loading && complaints.length > 0 && (
          <div className="complaint-grid">
            {complaints.map((c) => <ComplaintCard key={c._id} complaint={c} />)}
          </div>
        )}
      </div>
    </>
  );
}
