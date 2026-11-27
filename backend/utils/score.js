const Question = require('../models/Question');
async function grade(answers){
  let total = 0;
  const details = [];
  const questionIds = answers.map(a=>a.question);
  const questionDocs = await Question.find({ _id: { $in: questionIds } }).lean();
  const questionMap = new Map(questionDocs.map(q=>[String(q._id), q]));
  const sectionTotals = {};
  const sectionEarned = {};

  for(const a of answers){
    const q = questionMap.get(String(a.question));
    if(!q){
      details.push({ question:a.question, points:0, correct:false });
      continue;
    }
    const sectionKey = q.section || 'technical_core';
    if(!sectionTotals[sectionKey]) sectionTotals[sectionKey] = 0;
    sectionTotals[sectionKey] += q.points || 0;

    // MCQ-only grading
    let awarded = 0; let correct = false;
    const chosen = a.answer;
    if(typeof chosen === 'number' && Array.isArray(q.options) && q.options[chosen] && q.options[chosen].correct) correct = true;
    if(typeof chosen === 'string' && Array.isArray(q.options)){
      const opt = q.options.find(o=>o.text===chosen);
      if(opt && opt.correct) correct = true;
    }
    if(correct) awarded = q.points || 0;
    sectionEarned[sectionKey] = (sectionEarned[sectionKey] || 0) + awarded;
    total += awarded;
    details.push({ question: q._id, points: awarded, correct, section: sectionKey });
  }
  return { total, details, sectionTotals, sectionEarned };
}
module.exports = { grade };
