import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios.js';
import MapPicker from '../components/MapPicker.jsx';

const CATEGORIES = ['Road', 'Garbage', 'Streetlight', 'Water', 'Drainage', 'Electricity', 'Other'];

export default function ReportProblem() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Road',
    address: '',
    ward: ''
  });
  const [point, setPoint] = useState({ lat: 17.385, lng: 78.4867 });
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function handlePhoto(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhoto(file);
    setPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!form.title.trim() || !form.description.trim()) {
      setError('Please add a title and description.');
      return;
    }

    setSubmitting(true);
    try {
      const data = new FormData();
      data.append('title', form.title);
      data.append('description', form.description);
      data.append('category', form.category);
      data.append('address', form.address);
      data.append('ward', form.ward);
      data.append('lat', point.lat);
      data.append('lng', point.lng);
      if (photo) data.append('photo', photo);

      const res = await api.post('/complaints', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      navigate(`/complaints/${res.data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not submit complaint. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container page" style={{ maxWidth: 760 }}>
      <div className="eyebrow">New ticket</div>
      <h1 style={{ marginBottom: 6 }}>Report a problem</h1>
      <p style={{ marginBottom: 26 }}>
        Give enough detail that the assigned team can find and fix it on the first visit.
      </p>

      <form className="form-card" onSubmit={handleSubmit}>
        {error && <div className="banner banner-error">{error}</div>}

        <div className="field">
          <label htmlFor="title">Title</label>
          <input
            id="title"
            type="text"
            placeholder="e.g. Deep pothole outside Ameerpet metro pillar 12"
            value={form.title}
            onChange={(e) => update('title', e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            placeholder="What's wrong, how bad is it, and who does it affect?"
            value={form.description}
            onChange={(e) => update('description', e.target.value)}
          />
        </div>

        <div className="field-row">
          <div className="field">
            <label htmlFor="category">Category</label>
            <select id="category" value={form.category} onChange={(e) => update('category', e.target.value)}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="ward">Ward / area (optional)</label>
            <input id="ward" type="text" placeholder="e.g. Ameerpet" value={form.ward} onChange={(e) => update('ward', e.target.value)} />
          </div>
        </div>

        <div className="field">
          <label htmlFor="address">Landmark or address</label>
          <input
            id="address"
            type="text"
            placeholder="e.g. Near Ameerpet metro station, pillar 12"
            value={form.address}
            onChange={(e) => update('address', e.target.value)}
          />
        </div>

        <div className="field">
          <label>Pin the exact location</label>
          <MapPicker value={point} onChange={setPoint} />
        </div>

        <div className="field">
          <label htmlFor="photo">Photo evidence</label>
          <label className="photo-drop" htmlFor="photo">
            {preview ? <img src={preview} alt="Preview of the reported problem" /> : 'Click to upload a photo (jpg, png, webp — max 5MB)'}
          </label>
          <input id="photo" type="file" accept="image/*" onChange={handlePhoto} style={{ display: 'none' }} />
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? <span className="spinner" /> : null}
          {submitting ? 'Submitting…' : 'Submit ticket'}
        </button>
      </form>
    </div>
  );
}
