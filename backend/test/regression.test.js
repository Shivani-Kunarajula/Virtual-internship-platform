const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { sanitizeQuestionOptions } = require('../utils/questionUtils');

const root = path.join(__dirname, '..', '..');

function read(file) {
  return fs.readFileSync(path.join(root, file), 'utf8');
}

test('admin question form exposes four options', () => {
  const adminHtml = read('frontend/public/admin.html');
  assert.match(adminHtml, /id="opt4"/);
});

test('login page exposes forgot password flow', () => {
  const loginHtml = read('frontend/public/login.html');
  assert.match(loginHtml, /Forgot password/i);
});

test('internships page no longer asks for resume summary text', () => {
  const internshipHtml = read('frontend/public/internships.html');
  assert.doesNotMatch(internshipHtml, /Resume summary/i);
});

test('question option sanitization removes blank choices', () => {
  const sanitized = sanitizeQuestionOptions([
    { text: 'A' },
    { text: '   ' },
    { text: '' },
    { text: 'D' },
  ]);

  assert.deepStrictEqual(
    sanitized.map((option) => option.text),
    ['A', 'D']
  );
});
