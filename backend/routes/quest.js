const express = require('express');
const router = express.Router();
const Question = require('../models/Question');
const { SECTION_CONFIG } = require('../utils/examConfig');
const { sanitizeQuestionOptions } = require('../utils/questionUtils');
const { auth, adminOnly } = require('../middleware/auth');

function sanitizeQuestion(q){
  const safe = { ...q };
  if (safe.options) {
    safe.options = sanitizeQuestionOptions(safe.options);
  }
  return safe;
}

router.post('/', auth, adminOnly, async (req,res)=>{
  const payload = {
    ...req.body,
    options: sanitizeQuestionOptions(req.body.options),
  };
  const q = new Question(payload);
  await q.save();
  res.json(q);
});

router.get('/exam/structured', async (req,res)=>{
  try{
    const sections = [];
    for(const section of SECTION_CONFIG){
      const pipeline = [
        // Only pick questions that actually have options (to avoid empty-option questions)
        { $match: { section: section.key, 'options.0': { $exists: true } } },
        { $sample: { size: section.limit } }
      ];
      let qs = await Question.aggregate(pipeline);
      if(!qs.length){
        qs = await Question.find({ section: section.key }).limit(section.limit).lean();
      }
      qs = qs.filter(q => sanitizeQuestionOptions(q.options).length > 0);
      sections.push({
        ...section,
        questions: qs.map(q=>sanitizeQuestion(q))
      });
    }
    res.json({ sections });
  }catch(err){
    console.error('exam structured error', err);
    res.status(500).json({ msg:'Failed to fetch exam' });
  }
});

router.get('/exam/:n', async (req,res)=>{
  const n = parseInt(req.params.n) || 20;
  const qs = await Question.aggregate([{ $sample: { size: Math.min(30, n) } }]);
  const safe = qs
    .filter(q => sanitizeQuestionOptions(q.options).length > 0)
    .map(q=>sanitizeQuestion(q));
  res.json(safe);
});

router.get('/', async (req,res)=> {
  const qs = await Question.find().lean();
  res.json(qs);
});

module.exports = router;
