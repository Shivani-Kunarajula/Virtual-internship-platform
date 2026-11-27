const express = require('express');
const router = express.Router();
const Internship = require('../models/Internship');
const { auth } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer for resume uploads
const resumesPath = path.join(__dirname, '..', 'uploads', 'resumes');
try { fs.mkdirSync(resumesPath, { recursive: true }); } catch (e) {}
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, resumesPath);
  },
  filename: function (req, file, cb) {
    const safe = Date.now() + '-' + file.originalname.replace(/[^a-zA-Z0-9.\-\_]/g, '_');
    cb(null, safe);
  },
});

// Server-side validation: allow only PDF, DOC, DOCX and limit size to 5MB
const ALLOWED_MIMES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: function (req, file, cb) {
    if (!ALLOWED_MIMES.includes(file.mimetype)) {
      const err = new Error('Invalid file type');
      err.code = 'INVALID_FILE_TYPE';
      return cb(err);
    }
    cb(null, true);
  },
});

router.get('/', auth, async (req, res) => {
  const applied = await Internship.find({ 'applicants.user': req.user._id })
    .select('company role title skills interestTags appliedAt')
    .lean();

  res.json({
    username: req.user.username,
    fullName: req.user.fullName || '',
    email: req.user.email || '',
    company: req.user.company || '',
    accountType: req.user.accountType || 'student',
    skills: req.user.skills || [],
    resume: req.user.resume || '',
    interests: req.user.interests || [],
    classification: req.user.classification,
    score: req.user.score,
    previousApplications: applied.map((item) => ({
      company: item.company,
      role: item.role || item.title,
      skills: item.skills || [],
      interestTags: item.interestTags || [],
    })),
  });
});

router.put('/', auth, async (req, res) => {
  const { skills, resume } = req.body;

  if (Array.isArray(skills)) {
    req.user.skills = skills.map((s) => String(s).trim()).filter(Boolean);
  } else if (typeof skills === 'string') {
    req.user.skills = skills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }

  if (typeof resume === 'string') {
    req.user.resume = resume.slice(0, 12000);
  }

  await req.user.save();
  res.json({
    skills: req.user.skills,
    resume: req.user.resume,
    message: 'Profile updated. AI recommendations will use your skills and resume.',
  });
});

// Upload resume file (multipart/form-data, field name: "resume")
router.post('/resume', auth, (req, res, next) => {
  // Use multer middleware but handle errors here to send friendly messages
  upload.single('resume')(req, res, function (err) {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ message: 'File too large. Maximum 5MB allowed.' });
      }
      if (err.code === 'INVALID_FILE_TYPE') {
        return res.status(400).json({ message: 'Invalid file type. Only PDF/DOC/DOCX allowed.' });
      }
      return res.status(400).json({ message: 'Upload error' });
    }

    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    try {
      // Save public URL to user record
      const publicUrl = `/uploads/resumes/${req.file.filename}`;
      req.user.resume = req.file.filename; // store filename for server-side lookup
      req.user.save().then(() => {
        res.json({ message: 'Resume uploaded', url: publicUrl });
      }).catch((saveErr) => {
        console.error('Error saving user resume:', saveErr);
        res.status(500).json({ message: 'Unable to save resume' });
      });
    } catch (e) {
      console.error('Resume upload error', e);
      res.status(500).json({ message: 'Server error' });
    }
  });
});

module.exports = router;
