import React, { useEffect, useState } from 'react';
import api from '../api/axios.js';
import StatusBadge from '../components/StatusBadge.jsx';

const STATUSES = ['pending', 'assigned', 'resolved'];

export default function AdminDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('');

  function load() {
    setLoading(true);
    const params = {};
    if (categoryFilter) params.category = categoryFilter;
    Promise.all([
      api.get('/complaints', { params }),
      api.get('/complaints/stats/summary')
    ])
      .then(([listRes, statsRes]) => {
        setComplaints(listRes.data);
        setStats(statsRes.data);
      })
      .finally(() => setLoading(false));
  }

  useEffect(load, [categoryFilter]);

  async function handleStatusChange(id, status) {
    setComplaints((prev) => prev.map((c) => (c._id === id ? { ...c, status } : c)));
    try {
      await api.patch(`/complaints/${id}/status`, { status, note: `Marked ${status} by admin` });
    } catch (err) {
      alert('Could not update status.');
      load();
    }
  }

  const statusCount = (name) => stats?.byStatus.find((s) => s._id === name)?.count || 0;

  return (
    <div className="container page">
      <div className="eyebrow">Authority dashboard</div>
      <h1 style={{ marginBottom: 24 }}>All reported problems</h1>

      {stats && (
        <div className="stat-grid">
          <div className="stat-card">
            <div className="stat-num">{stats.total}</div>
            <div className="stat-label">Total tickets</div>
          </div>
          <div className="stat-card">
            <div className="stat-num" style={{ color: 'var(--color-pending)' }}>{statusCount('pending')}</div>
            <div className="stat-label">Pending</div>
          </div>
          <div className="stat-card">
            <div className="stat-num" style={{ color: 'var(--color-assigned)' }}>{statusCount('assigned')}</div>
            <div className="stat-label">Assigned</div>
          </div>
          <div className="stat-card">
            <div className="stat-num" style={{ color: 'var(--color-resolved)' }}>{statusCount('resolved')}</div>
            <div className="stat-label">Resolved</div>
          </div>
        </div>
      )}

      <div className="filter-bar">
        <select className="select" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
          <option value="">All categories</option>
          {['Road', 'Garbage', 'Streetlight', 'Water', 'Drainage', 'Electricity', 'Other'].map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="empty-state">Loading tickets…</div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Ticket</th>
                <th>Category</th>
                <th>Reported by</th>
                <th>Votes</th>
                <th>Status</th>
                <th>Update</th>
              </tr>
            </thead>
            <tbody>
              {complaints.map((c) => (
                <tr key={c._id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{c.title}</div>
                    <div style={{ color: 'var(--color-ink-faint)', fontSize: '0.76rem' }}>
                      {c.location?.address || c.ward}
                    </div>
                  </td>
                  <td>{c.category}</td>
                  <td>{c.reportedBy?.name || '—'}</td>
                  <td>{c.votes?.length || 0}</td>
                  <td><StatusBadge status={c.status} /></td>
                  <td>
                    <select
                      value={c.status}
                      onChange={(e) => handleStatusChange(c._id, e.target.value)}
                    >
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {complaints.length === 0 && <div className="empty-state">No tickets match this filter.</div>}
        </div>
      )}
    </div>
  );
}
