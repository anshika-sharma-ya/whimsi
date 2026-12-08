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
  es: load(require('./i18n/es.json')),
  pt: load(require('./i18n/pt.json')),
  fr: load(require('./i18n/fr.json')),
  id: load(require('./i18n/id.json')),
  tr: load(require('./i18n/tr.json')),
  ja: load(require('./i18n/ja.json')),
  ko: load(require('./i18n/ko.json')),
};
