const express = require('express'); 
const router = express.Router();
const Internship = require('../models/Internship');
const User = require('../models/User');
const { auth, recruiterOrAdmin } = require('../middleware/auth');
const { sendMail } = require('../utils/mailer');
const { recommendInternships } = require('../utils/aiRecommend');
const path = require('path');

const INTEREST_OPTIONS = [
  'Web Development',
  'Full-Stack Engineering',
  'Data Science & Analytics',
  'AI / Machine Learning',
  'Cybersecurity',
  'Cloud & DevOps',
  'Product & No-Code'
];

// Create internship (Recruiter or admin)
router.post('/', auth, recruiterOrAdmin, async (req,res)=>{
  const payload = { ...req.body };
  if(typeof payload.skills === 'string'){
    payload.skills = payload.skills.split(',').map(s=>s.trim()).filter(Boolean);
  }
  if(typeof payload.interestTags === 'string'){
    payload.interestTags = payload.interestTags.split(',').map(s=>s.trim()).filter(Boolean);
  }
  if(payload.role && !payload.title){
    payload.title = payload.role;
  }
  if(req.user.accountType === 'recruiter'){
    payload.company = payload.company || req.user.company || payload.company;
    payload.postedBy = req.user._id;
    payload.postedByName = req.user.fullName || req.user.username;
    payload.approved = true;
    payload.approvalStatus = 'approved';
    payload.reviewedBy = req.user._id;
    payload.reviewedByName = req.user.fullName || req.user.username;
    payload.reviewedAt = new Date();
    payload.rejectionReason = undefined;
  } else if(req.user.isAdmin){
    payload.approved = true;
    payload.approvalStatus = 'approved';
    payload.reviewedBy = req.user._id;
    payload.reviewedByName = req.user.fullName || req.user.username;
    payload.reviewedAt = new Date();
  }
  const i = new Internship(payload);
  await i.save();
  res.json(i);
});

// List internships
router.get('/', async (req,res)=>{
  const q = { approved: true };
  if(req.query.level) q.level = req.query.level;
  if(req.query.interest){
    q.interestTags = { $in: [req.query.interest] };
  }
  const items = await Internship.find(q).sort({createdAt:-1});
  res.json(items);
});

router.get('/interests', (req,res)=>{
  res.json(INTEREST_OPTIONS);
});

// Recruiter/admin: view internships posted by this recruiter
router.get('/recruiter', auth, recruiterOrAdmin, async (req,res)=>{
  const filter = req.user.isAdmin ? {} : { postedBy: req.user._id };
  const items = await Internship.find(filter)
    .sort({createdAt:-1})
    .populate('applicants.user', 'username email')
    .lean();
  res.json(items);
});

// Admin: view pending internship approvals
router.get('/pending', auth, async (req,res)=>{
  if(!req.user.isAdmin) return res.status(403).json({ msg:'Admin only' });
  const items = await Internship.find({ approvalStatus: 'pending' })
    .sort({createdAt:-1})
    .populate('postedBy', 'username email fullName company')
    .lean();
  res.json(items);
});

router.post('/:id/approve', auth, async (req, res) => {
  if(!req.user.isAdmin) return res.status(403).json({ msg: 'Admin only' });
  const internship = await Internship.findById(req.params.id);
  if(!internship) return res.status(404).json({ msg:'Internship not found' });
  internship.approved = true;
  internship.approvalStatus = 'approved';
  internship.reviewedBy = req.user._id;
  internship.reviewedByName = req.user.fullName || req.user.username;
  internship.reviewedAt = new Date();
  internship.rejectionReason = undefined;
  await internship.save();
  res.json(internship);
});

router.post('/:id/reject', auth, async (req, res) => {
  if(!req.user.isAdmin) return res.status(403).json({ msg: 'Admin only' });
  const internship = await Internship.findById(req.params.id);
  if(!internship) return res.status(404).json({ msg:'Internship not found' });
  internship.approved = false;
  internship.approvalStatus = 'rejected';
  internship.reviewedBy = req.user._id;
  internship.reviewedByName = req.user.fullName || req.user.username;
  internship.reviewedAt = new Date();
  internship.rejectionReason = req.body.reason ? String(req.body.reason).trim() : undefined;
  await internship.save();
  res.json(internship);
});

router.put('/:id', auth, recruiterOrAdmin, async (req, res) => {
  const internship = await Internship.findById(req.params.id);
  if(!internship) return res.status(404).json({ msg:'Internship not found' });
  if(!req.user.isAdmin && String(internship.postedBy) !== String(req.user._id)){
    return res.status(403).json({ msg:'Not authorized to update this internship' });
  }

  const payload = { ...req.body };
  if(typeof payload.skills === 'string'){
    payload.skills = payload.skills.split(',').map(s=>s.trim()).filter(Boolean);
  }
  if(typeof payload.interestTags === 'string'){
    payload.interestTags = payload.interestTags.split(',').map(s=>s.trim()).filter(Boolean);
  }
  if(payload.role && !payload.title){
    payload.title = payload.role;
  }
  if(req.user.accountType === 'recruiter'){
    payload.company = payload.company || req.user.company || payload.company;
    payload.approved = true;
    payload.approvalStatus = 'approved';
    payload.reviewedBy = req.user._id;
    payload.reviewedByName = req.user.fullName || req.user.username;
    payload.reviewedAt = new Date();
    payload.rejectionReason = undefined;
  }
  Object.assign(internship, payload);
  await internship.save();
  res.json(internship);
});

router.delete('/:id', auth, recruiterOrAdmin, async (req, res) => {
  const internship = await Internship.findById(req.params.id);
  if(!internship) return res.status(404).json({ msg:'Internship not found' });
  if(!req.user.isAdmin && String(internship.postedBy) !== String(req.user._id)){
    return res.status(403).json({ msg:'Not authorized to delete this internship' });
  }
  await internship.remove();
  res.json({ msg:'Internship deleted' });
});

router.post('/preferences', auth, async (req,res)=>{
  // Require completed Skill Intelligence assessment before setting interests
  if(!req.user.classification || req.user.classification === 'Unclassified' || !req.user.score){
    return res.status(403).json({ msg: 'Complete the Skill Intelligence assessment before selecting interests.' });
  }
  const interests = Array.isArray(req.body.interests) ? req.body.interests.filter(Boolean) : [];
  req.user.interests = interests;
  await req.user.save();
  res.json({ interests: req.user.interests });
});

router.get('/preferences', auth, (req,res)=>{
  // If exam not completed yet, do not expose saved interests (flow is exam -> interests -> internships)
  if(!req.user.classification || req.user.classification === 'Unclassified' || !req.user.score){
    return res.status(403).json({ msg: 'Complete the Skill Intelligence assessment before viewing interests.' });
  }
  res.json({ interests: req.user.interests || [] });
});

// AI-powered recommended internships for user
router.get('/recommended', auth, async (req,res)=>{
  if(!req.user.classification || req.user.classification === 'Unclassified' || !req.user.score){
    return res.status(403).json({ msg: 'Complete the Skill Intelligence assessment to unlock personalized internships.' });
  }

  const level = req.user.classification || 'Beginner';
  const baseFilter = { $or: [{ level }, { level: 'All' }] };

  const [internships, appliedInternships] = await Promise.all([
    Internship.find(baseFilter).sort({ createdAt: -1 }).lean(),
    Internship.find({ 'applicants.user': req.user._id }).lean(),
  ]);

  const recommendations = await recommendInternships(
    req.user,
    internships,
    appliedInternships,
    { limit: 15 }
  );

  res.json({
    recommendations,
    aiSummary: recommendations[0]?.aiSummary || null,
    meta: {
      engine: process.env.OPENAI_API_KEY ? 'hybrid-ai' : 'skillintel-ai',
      basedOn: ['skills', 'resume', 'previous applications', 'interests'],
      profileSignals: {
        skills: (req.user.skills || []).length,
        hasResume: Boolean(req.user.resume && req.user.resume.trim()),
        interests: (req.user.interests || []).length,
        previousApplications: appliedInternships.length,
      },
    },
  });
});


// APPLY to an internship
router.post('/:id/apply', auth, async (req, res) => {
  try {
    // Block applications until the user has completed the Skill Intelligence assessment
    if(!req.user.classification || req.user.classification === 'Unclassified' || !req.user.score){
      return res.status(403).json({ message: "Please complete the Skill Intelligence assessment before applying to internships." });
    }

    const internship = await Internship.findById(req.params.id);
    if (!internship) {
      return res.status(404).json({ message: "Internship not found" });
    }

    if (!internship.applicants) internship.applicants = [];
    const alreadyApplied = internship.applicants.find(a=>String(a.user)===String(req.user._id));
    if(!alreadyApplied){
    internship.applicants.push({
      user: req.user._id,
      appliedAt: new Date()
    });
    }

    await internship.save();
    const role = internship.role || internship.title || 'Internship';
    const applicantName = req.user.username;
    const applicantEmail = req.user.email;

    // Send email to internship contact, if configured
    if (internship.contactEmail) {
      try {
        const subject = `New application for ${role}`;
        const textBody = `
A new candidate has applied for the internship:

Company: ${internship.company || '-'}
Role: ${role}

Candidate username: ${applicantName}
Candidate email: ${applicantEmail || '-'}
Applied at: ${new Date().toISOString()}
`;
        await sendMail({
          to: internship.contactEmail,
          subject,
          text: textBody,
          attachments: req.user.resume
            ? [
                {
                  filename: path.basename(req.user.resume),
                  path: path.join(__dirname, '..', 'uploads', 'resumes', path.basename(req.user.resume)),
                },
              ]
            : undefined,
        });
      } catch (err) {
        console.error('Error sending internship contact email', err);
      }
    }

    // Send confirmation to all applicants of this internship, so every candidate is kept in the loop.
    const applicantIds = Array.from(new Set([...(internship.applicants || []).map((a) => String(a.user)), String(req.user._id)]));
    const applicantUsers = await User.find({ _id: { $in: applicantIds } }).select('email username');
    const recipientEmails = [...new Set(applicantUsers.filter((u) => u.email).map((u) => u.email))];

    if (recipientEmails.length) {
      try {
        const subject = `Application update for ${role} at ${internship.company}`;
        const textBody = `
Hi applicant,

A new application has been submitted for the ${role} internship at ${internship.company}.

The application record is now active on the SkillIntel platform and all applicants for this role have been notified.

Best of luck!
SkillIntel — AI Virtual Internship Platform
`;
        await sendMail({
          to: recipientEmails,
          subject,
          text: textBody,
        });
      } catch (err) {
        console.error('Error sending applicant notification email', err);
      }
    }

    if (applicantEmail) {
      try {
        await sendMail({
          to: applicantEmail,
          subject: `Application submitted for ${role} at ${internship.company}`,
          text: `Hi ${applicantName},\n\nYour application for ${role} at ${internship.company} has been submitted successfully.\n\nWe have also notified the internship team.\n\nSkillIntel — AI Virtual Internship Platform`,
        });
      } catch (err) {
        console.error('Error sending applicant confirmation email', err);
      }
    }

    res.json({ message: "Application submitted successfully! A confirmation has been sent to your email (if configured)." });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
