'use strict';

// Language for the page text. English is built in; other languages load /lang-<code>.js, which fills in `dict`
// (keyed by the English text). {name}-style placeholders are filled from the values passed to t().
(() => {
  // Add a language here once i18n/<code>.json exists and i18n/build.js has made public/lang-<code>.js.
  const LANGS = { en: 'English', hi: 'हिन्दी', es: 'Español', pt: 'Português', fr: 'Français', id: 'Indonesia', tr: 'Türkçe', ja: '日本語', ko: '한국어' };
  let lang = '';
  try { lang = localStorage.getItem('whimsi_lang') || ''; } catch { /* storage blocked */ }
  if (!LANGS[lang]) {
    const nav = (navigator.language || 'en').slice(0, 2).toLowerCase();
    lang = LANGS[nav] ? nav : 'en';
  }
  document.documentElement.lang = lang;

  const api = {
    LANGS,
    lang,
    dict: {},
    t(s, vars) {
      let out = Object.prototype.hasOwnProperty.call(api.dict, s) ? api.dict[s] : s;
      if (vars) out = out.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
      return out;
    },
    set(code) {
      try { localStorage.setItem('whimsi_lang', code); } catch { /* storage blocked */ }
      location.reload();
    },
  };
  api.ready = lang === 'en'
    ? Promise.resolve()
    : new Promise((resolve) => {
        const s = document.createElement('script');
        s.src = `/lang-${lang}.js`;
        s.onload = s.onerror = resolve; // a missing file just means English
        document.head.append(s);
      });
  window.WhimsiI18n = api;
})();
