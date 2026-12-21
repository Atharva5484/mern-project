const mongoose = require('mongoose');

const STATUSES = ['Wishlist', 'Applied', 'Interview', 'Offer', 'Rejected'];

const applicationSchema = new mongoose.Schema(
  {
    company: { type: String, required: [true, 'Company is required'], trim: true, maxlength: 80 },
    role: { type: String, required: [true, 'Role is required'], trim: true, maxlength: 80 },
    status: { type: String, enum: { values: STATUSES, message: 'Invalid status' }, default: 'Applied' },
    location: { type: String, trim: true, maxlength: 80, default: '' },
    link: {
      type: String, trim: true, default: '',
      validate: { validator: (v) => !v || /^https?:\/\/\S+$/i.test(v), message: 'Link must start with http:// or https://' },
    },
    appliedDate: { type: Date, default: Date.now },
    notes: { type: String, trim: true, maxlength: 500, default: '' },
  },
  { timestamps: true }
);

applicationSchema.index({ status: 1, appliedDate: -1 });

module.exports = mongoose.model('Application', applicationSchema);
module.exports.STATUSES = STATUSES;
