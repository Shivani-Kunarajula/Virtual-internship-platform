/**
 * AI-style internship recommender using skills, resume, interests,
 * and previous application history. Works offline; optional OpenAI
 * enhancement when OPENAI_API_KEY is set.
 */

function normalize(text) {
  return (text || '').toLowerCase().replace(/[^a-z0-9\s+#./-]/g, ' ').trim();
}

function tokenize(text) {
  return normalize(text).split(/\s+/).filter((t) => t.length > 1);
}

function overlapScore(listA, listB) {
  const a = (listA || []).map((x) => normalize(x)).filter(Boolean);
  const b = (listB || []).map((x) => normalize(x)).filter(Boolean);
  if (!a.length || !b.length) return 0;

  let matches = 0;
  for (const item of a) {
    if (b.includes(item)) {
      matches += 1;
      continue;
    }
    if (b.some((other) => item.includes(other) || other.includes(item))) {
      matches += 0.6;
    }
  }
  return Math.min(1, matches / Math.max(a.length, 1));
}

function resumeMatchScore(resume, internship) {
  const resumeText = normalize(resume);
  if (!resumeText) return 0;

  const corpus = [
    internship.description,
    internship.role,
    internship.title,
    ...(internship.skills || []),
    ...(internship.interestTags || []),
  ].join(' ');

  const resumeTokens = new Set(tokenize(resume));
  const corpusTokens = [...new Set(tokenize(corpus))];
  if (!corpusTokens.length) return 0;

  let hits = 0;
  for (const token of corpusTokens) {
    if (resumeTokens.has(token)) hits += 1;
  }

  // Also check multi-word skill phrases from resume appearing in corpus
  const phrases = (resume || '')
    .split(/[,;\n]/)
    .map((p) => normalize(p))
    .filter((p) => p.length > 2);
  for (const phrase of phrases) {
    if (normalize(corpus).includes(phrase)) hits += 2;
  }

  return Math.min(1, hits / Math.max(corpusTokens.length * 0.2, 2));
}

function historyScore(appliedInternships, internship) {
  if (!appliedInternships.length) return 0;

  const appliedSkills = [];
  const appliedTags = [];
  appliedInternships.forEach((item) => {
    appliedSkills.push(...(item.skills || []));
    appliedTags.push(...(item.interestTags || []));
  });

  const skillScore = overlapScore(internship.skills || [], appliedSkills);
  const tagScore = overlapScore(internship.interestTags || [], appliedTags);
  return (skillScore + tagScore) / 2;
}

function levelScore(userLevel, internshipLevel) {
  if (internshipLevel === 'All') return 1;
  if (userLevel === internshipLevel) return 1;

  const rank = { Beginner: 0, Intermediate: 1, Advanced: 2 };
  const diff = Math.abs((rank[userLevel] ?? 0) - (rank[internshipLevel] ?? 0));
  if (diff === 1) return 0.55;
  return 0.25;
}

function buildMatchReason(scores) {
  const parts = [];
  if (scores.interests >= 0.45) parts.push('matches your interests');
  if (scores.skills >= 0.35) parts.push('aligns with your skills');
  if (scores.resume >= 0.25) parts.push('fits your resume profile');
  if (scores.history >= 0.35) parts.push('similar to past applications');
  if (scores.level >= 0.8) parts.push('suited to your exam level');
  if (!parts.length) parts.push('recommended for your classification tier');
  return parts.join(' · ');
}

function scoreInternship(user, internship, appliedInternships) {
  const interests = overlapScore(user.interests || [], internship.interestTags || []);
  const skills = overlapScore(user.skills || [], internship.skills || []);
  const resume = resumeMatchScore(user.resume || '', internship);
  const history = historyScore(appliedInternships, internship);
  const level = levelScore(user.classification, internship.level);

  const matchScore = Math.round(
    (interests * 0.28 +
      skills * 0.28 +
      resume * 0.22 +
      history * 0.14 +
      level * 0.08) *
      100
  );

  const alreadyApplied = appliedInternships.some(
    (item) => String(item._id) === String(internship._id)
  );

  return {
    ...internship,
    matchScore,
    matchReason: buildMatchReason({ interests, skills, resume, history, level }),
    matchBreakdown: {
      interests: Math.round(interests * 100),
      skills: Math.round(skills * 100),
      resume: Math.round(resume * 100),
      history: Math.round(history * 100),
      level: Math.round(level * 100),
    },
    alreadyApplied,
  };
}

async function enhanceWithOpenAI(user, topItems) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || !topItems.length) return topItems;

  try {
    const prompt = `You are an internship advisor. Given this student profile and top internship matches, write ONE short sentence (max 20 words) summarizing why the #1 match is best.

Student skills: ${(user.skills || []).join(', ') || 'none'}
Interests: ${(user.interests || []).join(', ') || 'none'}
Classification: ${user.classification}
Top match: ${topItems[0].role || topItems[0].title} at ${topItems[0].company}`;

    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 60,
        temperature: 0.4,
      }),
    });

    if (!res.ok) return topItems;
    const data = await res.json();
    const summary = data.choices?.[0]?.message?.content?.trim();
    if (summary) topItems[0].aiSummary = summary;
    return topItems;
  } catch (err) {
    console.error('OpenAI recommendation enhancement skipped:', err.message);
    return topItems;
  }
}

async function recommendInternships(user, internships, appliedInternships, { limit = 15 } = {}) {
  const scored = internships
    .map((internship) => scoreInternship(user, internship, appliedInternships))
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, limit);

  await enhanceWithOpenAI(user, scored);
  return scored;
}

module.exports = {
  recommendInternships,
  scoreInternship,
};
