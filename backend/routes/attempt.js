const express = require('express');
const router = express.Router();
const Attempt = require('../models/Attempt');
const Question = require('../models/Question');
const { auth } = require('../middleware/auth');
const { grade } = require('../utils/score');
const { SECTION_CONFIG } = require('../utils/examConfig');
const User = require('../models/User');

router.post('/start', auth, async (req,res)=>{
  try {
  let questionIds = req.body.questionIds;
  if(!questionIds || questionIds.length===0){
    const sample = await Question.aggregate([{ $sample: { size: 20 } }]);
    questionIds = sample.map(s=>s._id);
  }
    if(!questionIds || questionIds.length === 0){
      return res.status(400).json({msg:'No questions available'});
    }
  const answers = questionIds.map(qid => ({ question: qid, answer: null }));
  const att = new Attempt({ user: req.user._id, answers });
  await att.save();
  res.json(att);
  } catch(err){
    console.error('Error starting attempt:', err);
    res.status(500).json({msg:'Server error while starting attempt'});
  }
});

router.post('/submit', auth, async (req,res)=>{
  try {
  const { attemptId, answers } = req.body;
    if(!attemptId || !answers) return res.status(400).json({msg:'Missing attemptId or answers'});
  const att = await Attempt.findById(attemptId);
    if(!att) return res.status(404).json({msg:'Attempt not found'});
  if(String(att.user) !== String(req.user._id)) return res.status(403).json({msg:'Not your attempt'});
    if(att.submittedAt) return res.status(400).json({msg:'Attempt already submitted'});
    
  const { total, details, sectionTotals, sectionEarned } = await grade(answers);
  att.answers = details.map(d => {
    const fromClient = answers.find(a=>String(a.question)===String(d.question)) || {};
    return { question: d.question, answer: fromClient.answer || null, correct: d.correct, pointsAwarded: d.points || 0 };
  });
  att.submittedAt = new Date();
  att.totalScore = total;
  const totalPossible = Object.values(sectionTotals || {}).reduce((sum, val)=>sum + val, 0) || 30;
  const breakdown = SECTION_CONFIG.map(cfg=>{
    const possible = (sectionTotals && sectionTotals[cfg.key]) || 0;
    const earned = (sectionEarned && sectionEarned[cfg.key]) || 0;
    const percent = possible ? Math.round((earned/possible)*100) : 0;
    return { section: cfg.key, possible, earned, percent, title: cfg.title };
  });
  att.sectionBreakdown = breakdown;
  const percent = Math.round((total / totalPossible) * 100);
  let classification = 'Beginner';
  if(percent <= 40) classification = 'Beginner';
  else if(percent <= 70) classification = 'Intermediate';
  else classification = 'Advanced';
  att.classification = classification;
  await att.save();
  req.user.score = percent;
  req.user.classification = classification;
  if(classification === 'Advanced' && !req.user.badges.includes('Advanced')) req.user.badges.push('Advanced');
  await req.user.save();
  res.json({ attempt: att, rawScore: total, maxScore: totalPossible, percentScore: percent, classification, breakdown });
  } catch(err){
    console.error('Error submitting attempt:', err);
    res.status(500).json({msg:'Server error while submitting attempt'});
  }
});

router.get('/me', auth, async (req,res)=>{
  const items = await Attempt.find({ user: req.user._id }).populate('answers.question');
  res.json(items);
});

router.get('/leaderboard', async (req,res)=>{
  const users = await User.find().sort({ score: -1 }).limit(10).select('username score classification');
  res.json(users);
});

module.exports = router;
