const mongoose = require('mongoose');

const CATEGORIES = ['Road', 'Garbage', 'Streetlight', 'Water', 'Drainage', 'Electricity', 'Other'];
const STATUSES = ['pending', 'assigned', 'resolved'];

const complaintSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 1000 },
    category: { type: String, enum: CATEGORIES, required: true },
    status: { type: String, enum: STATUSES, default: 'pending' },

    photoUrl: { type: String, default: '' },

    // GeoJSON point so we can do geo queries (e.g. "issues near me") with a 2dsphere index
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: {
        // [longitude, latitude] - GeoJSON order
        type: [Number],
        required: true
      },
      address: { type: String, default: '' }
    },

    ward: { type: String, default: '' },

    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },

    votes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],

    statusHistory: [
      {
        status: { type: String, enum: STATUSES },
        note: { type: String, default: '' },
        changedAt: { type: Date, default: Date.now }
      }
    ]
  },
  { timestamps: true }
);

complaintSchema.index({ location: '2dsphere' });
complaintSchema.virtual('voteCount').get(function voteCount() {
  return this.votes.length;
});
complaintSchema.set('toJSON', { virtuals: true });
complaintSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Complaint', complaintSchema);
module.exports.CATEGORIES = CATEGORIES;
module.exports.STATUSES = STATUSES;
