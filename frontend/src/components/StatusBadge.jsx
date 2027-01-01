import React from 'react';

const LABELS = {
  pending: 'Pending',
  assigned: 'Assigned',
  resolved: 'Resolved'
};

export default function StatusBadge({ status }) {
  return <span className={`stamp stamp-${status}`}>{LABELS[status] || status}</span>;
}
