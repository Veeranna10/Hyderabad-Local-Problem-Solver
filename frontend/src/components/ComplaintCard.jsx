import React from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge.jsx';
import VoteButton from './VoteButton.jsx';
import { useAuth } from '../context/AuthContext.jsx';

function ticketNumber(id) {
  return `HYD-${id.slice(-6).toUpperCase()}`;
}

function timeAgo(dateStr) {
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `${mins || 1}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function ComplaintCard({ complaint }) {
  const { user } = useAuth();
  const alreadyVoted = user ? complaint.votes?.some((v) => (v._id || v) === user.id) : false;

  return (
    <Link to={`/complaints/${complaint._id}`} className="ticket" style={{ textDecoration: 'none', color: 'inherit' }}>
      <div
        className="ticket-photo"
        style={complaint.photoUrl ? { backgroundImage: `url(${complaint.photoUrl})` } : {}}
      >
        <span className="ticket-category">{complaint.category}</span>
        {!complaint.photoUrl && <div className="ticket-photo-empty">No photo attached</div>}
      </div>

      <div className="ticket-body">
        <span className="ticket-id">{ticketNumber(complaint._id)} · {timeAgo(complaint.createdAt)}</span>
        <h3 className="ticket-title">{complaint.title}</h3>
        <p className="ticket-desc">{complaint.description}</p>
        <div className="ticket-meta">
          📍 {complaint.location?.address || complaint.ward || 'Hyderabad'}
        </div>
      </div>

      <div className="ticket-perf" />

      <div className="ticket-footer">
        <StatusBadge status={complaint.status} />
        <VoteButton
          complaintId={complaint._id}
          initialCount={complaint.votes?.length || 0}
          initialVoted={alreadyVoted}
        />
      </div>
    </Link>
  );
}
