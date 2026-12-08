'use strict';

// Starter question translations, by language then bank id. See questions.js for the English originals
// and i18n/build.js for the file format. Each file is required by name so the Vercel bundle includes it.
const load = (file) => {
  const out = {};
  for (const [id, [ask, text, options]] of Object.entries(file.q)) out[id] = { ask, text, options };
  return out;
};

module.exports = {
  hi: load(require('./i18n/hi.json')),
};
