const mongoose = require('mongoose');

const InternshipSchema = new mongoose.Schema({
  company: String,
  role: String,
  title: String,
  level: { type: String, enum: ['Beginner','Intermediate','Advanced','All'], default: 'Beginner' },
  description: String,
  applyLink: String,
  contactEmail: String,
  skills: { type: [String], default: [] },
  stipend: String,
  duration: String,
  interestTags: { type: [String], default: [] },
  approved: { type: Boolean, default: false },
  approvalStatus: { type: String, enum: ['pending','approved','rejected'], default: 'pending' },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  reviewedByName: String,
  reviewedAt: Date,
  rejectionReason: String,
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  postedByName: String,
  applicants: [
    {
      user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      appliedAt: Date
    }
  ]

}, { timestamps: true });

module.exports = mongoose.model('Internship', InternshipSchema);