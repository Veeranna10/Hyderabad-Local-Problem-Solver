const express = require('express');
const {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateStatus,
  toggleVote,
  deleteComplaint,
  getStats
} = require('../controllers/complaintController');
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.get('/stats/summary', protect, adminOnly, getStats);

router.route('/')
  .get(getComplaints)
  .post(protect, upload.single('photo'), createComplaint);

router.route('/:id')
  .get(getComplaintById)
  .delete(protect, deleteComplaint);

router.patch('/:id/status', protect, adminOnly, updateStatus);
router.post('/:id/vote', protect, toggleVote);

module.exports = router;
