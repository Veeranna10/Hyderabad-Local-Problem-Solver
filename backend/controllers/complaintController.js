const Complaint = require('../models/Complaint');

function buildPhotoUrl(req, filename) {
  if (!filename) return '';
  return `${req.protocol}://${req.get('host')}/uploads/${filename}`;
}

// POST /api/complaints
async function createComplaint(req, res) {
  try {
    const { title, description, category, lat, lng, address, ward } = req.body;

    if (!title || !description || !category || !lat || !lng) {
      return res
        .status(400)
        .json({ message: 'title, description, category, lat and lng are required' });
    }

    const complaint = await Complaint.create({
      title,
      description,
      category,
      ward,
      photoUrl: req.file ? buildPhotoUrl(req, req.file.filename) : '',
      location: {
        type: 'Point',
        coordinates: [parseFloat(lng), parseFloat(lat)],
        address: address || ''
      },
      reportedBy: req.user._id,
      statusHistory: [{ status: 'pending', note: 'Complaint submitted' }]
    });

    res.status(201).json(complaint);
  } catch (err) {
    res.status(500).json({ message: 'Failed to create complaint', error: err.message });
  }
}

// GET /api/complaints?category=&status=&ward=&sort=&mine=
async function getComplaints(req, res) {
  try {
    const { category, status, ward, sort, mine } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (status) filter.status = status;
    if (ward) filter.ward = ward;
    if (mine === 'true' && req.user) filter.reportedBy = req.user._id;

    let query = Complaint.find(filter)
      .populate('reportedBy', 'name ward')
      .populate('assignedTo', 'name');

    const complaints = await query.lean({ virtuals: true });

    let sorted = complaints;
    if (sort === 'votes') {
      sorted = complaints.sort((a, b) => (b.votes?.length || 0) - (a.votes?.length || 0));
    } else {
      sorted = complaints.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    res.json(sorted);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch complaints', error: err.message });
  }
}

// GET /api/complaints/:id
async function getComplaintById(req, res) {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('reportedBy', 'name ward')
      .populate('assignedTo', 'name');
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
    res.json(complaint);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch complaint', error: err.message });
  }
}

// PATCH /api/complaints/:id/status  (admin only)
async function updateStatus(req, res) {
  try {
    const { status, note } = req.body;
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    complaint.status = status;
    if (status === 'assigned' && req.body.assignedTo) {
      complaint.assignedTo = req.body.assignedTo;
    }
    complaint.statusHistory.push({ status, note: note || '' });
    await complaint.save();

    res.json(complaint);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update status', error: err.message });
  }
}

// POST /api/complaints/:id/vote  (toggle upvote)
async function toggleVote(req, res) {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    const userId = req.user._id.toString();
    const already = complaint.votes.some((v) => v.toString() === userId);

    if (already) {
      complaint.votes = complaint.votes.filter((v) => v.toString() !== userId);
    } else {
      complaint.votes.push(req.user._id);
    }

    await complaint.save();
    res.json({ voteCount: complaint.votes.length, voted: !already });
  } catch (err) {
    res.status(500).json({ message: 'Failed to register vote', error: err.message });
  }
}

// DELETE /api/complaints/:id (owner or admin)
async function deleteComplaint(req, res) {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    const isOwner = complaint.reportedBy.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this complaint' });
    }

    await complaint.deleteOne();
    res.json({ message: 'Complaint deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete complaint', error: err.message });
  }
}

// GET /api/complaints/stats/summary (admin dashboard widgets)
async function getStats(req, res) {
  try {
    const [byStatus, byCategory, total] = await Promise.all([
      Complaint.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Complaint.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
      Complaint.countDocuments()
    ]);
    res.json({ total, byStatus, byCategory });
  } catch (err) {
    res.status(500).json({ message: 'Failed to compute stats', error: err.message });
  }
}

module.exports = {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateStatus,
  toggleVote,
  deleteComplaint,
  getStats
};
