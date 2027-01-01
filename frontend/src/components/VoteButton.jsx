import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function VoteButton({ complaintId, initialCount, initialVoted, onChange }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [count, setCount] = useState(initialCount || 0);
  const [voted, setVoted] = useState(!!initialVoted);
  const [busy, setBusy] = useState(false);

  async function handleClick(e) {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate('/login');
      return;
    }
    setBusy(true);
    try {
      const res = await api.post(`/complaints/${complaintId}/vote`);
      setCount(res.data.voteCount);
      setVoted(res.data.voted);
      onChange?.(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button className={`vote-btn${voted ? ' voted' : ''}`} onClick={handleClick} disabled={busy}>
      ▲ {count} urgent
    </button>
  );
}
