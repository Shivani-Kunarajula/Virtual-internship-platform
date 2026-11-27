function sanitizeQuestionOptions(options) {
  if (!Array.isArray(options)) return [];

  return options
    .filter((option) => {
      if (!option) return false;
      const text = typeof option.text === 'string' ? option.text.trim() : option.text;
      return Boolean(text);
    })
    .map((option) => ({
      _id: option._id,
      text: String(option.text).trim(),
      correct: Boolean(option.correct),
    }));
}

module.exports = {
  sanitizeQuestionOptions,
};
