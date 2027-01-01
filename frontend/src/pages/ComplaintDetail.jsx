import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios.js';
import StatusBadge from '../components/StatusBadge.jsx';
import VoteButton from '../components/VoteButton.jsx';
import { useAuth } from '../context/AuthContext.jsx';

function ticketNumber(id) {
  return `HYD-${id.slice(-6).toUpperCase()}`;
}

export default function ComplaintDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/complaints/${id}`)
      .then((res) => setComplaint(res.data))
      .catch(() => setError('This ticket could not be found.'))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleDelete() {
    if (!window.confirm('Delete this complaint permanently?')) return;
    try {
      await api.delete(`/complaints/${id}`);
      navigate('/');
    } catch (err) {
      alert(err.response?.data?.message || 'Could not delete this complaint.');
    }
  }

  if (loading) return <div className="container page">Loading ticket…</div>;
  if (error || !complaint) return <div className="container page">{error || 'Not found.'}</div>;

  const isOwner = user && (complaint.reportedBy?._id === user.id || complaint.reportedBy === user.id);
  const alreadyVoted = user ? complaint.votes?.some((v) => (v._id || v) === user.id) : false;

  return (
    <div className="container page" style={{ maxWidth: 820 }}>
      <div className="ticket-id" style={{ marginBottom: 10 }}>{ticketNumber(complaint._id)}</div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ marginBottom: 8 }}>{complaint.title}</h1>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 4 }}>
            <StatusBadge status={complaint.status} />
            <span className="ticket-category" style={{ position: 'static' }}>{complaint.category}</span>
          </div>
        </div>
        <VoteButton
          complaintId={complaint._id}
          initialCount={complaint.votes?.length || 0}
          initialVoted={alreadyVoted}
        />
      </div>

      {complaint.photoUrl && (
        <img
          src={complaint.photoUrl}
          alt={complaint.title}
          style={{ width: '100%', maxHeight: 380, objectFit: 'cover', borderRadius: 14, margin: '22px 0', border: '1px solid var(--color-border)' }}
        />
      )}

      <p style={{ fontSize: '1rem', color: 'var(--color-ink)', marginTop: 18 }}>{complaint.description}</p>

      <div className="form-card" style={{ marginTop: 24 }}>
        <div className="field-row">
          <div>
            <div className="eyebrow">Location</div>
            <p style={{ marginBottom: 0 }}>{complaint.location?.address || 'No landmark given'}</p>
          </div>
          <div>
            <div className="eyebrow">Ward / area</div>
            <p style={{ marginBottom: 0 }}>{complaint.ward || '—'}</p>
          </div>
        </div>
        <div className="field-row">
          <div>
            <div className="eyebrow">Reported by</div>
            <p style={{ marginBottom: 0 }}>{complaint.reportedBy?.name || 'A resident'}</p>
          </div>
          <div>
            <div className="eyebrow">Assigned to</div>
            <p style={{ marginBottom: 0 }}>{complaint.assignedTo?.name || 'Not yet assigned'}</p>
          </div>
        </div>
      </div>

      {complaint.statusHistory?.length > 0 && (
        <div style={{ marginTop: 26 }}>
          <div className="eyebrow" style={{ marginBottom: 10 }}>Status history</div>
          {complaint.statusHistory.slice().reverse().map((h, i) => (
            <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'baseline', padding: '8px 0', borderBottom: '1px solid var(--color-border)' }}>
              <StatusBadge status={h.status} />
              <span style={{ fontSize: '0.84rem', color: 'var(--color-ink-soft)' }}>{h.note}</span>
              <span style={{ marginLeft: 'auto', fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--color-ink-faint)' }}>
                {new Date(h.changedAt).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      )}

      {isOwner && (
        <button className="btn btn-danger" style={{ marginTop: 24 }} onClick={handleDelete}>
          Delete this ticket
        </button>
      )}
    </div>
  );
}
