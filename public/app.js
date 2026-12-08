'use strict';

// Whimsi single-page app. All user-supplied text goes in with textContent only.
// No emoji anywhere: decoration comes from the drawn stickers in stickers.js.

const app = document.getElementById('app');
const tr = window.WhimsiI18n.t;
const LANG = window.WhimsiI18n.lang;
// A translated heading where *stars* mark the part shown in italics; values are filled in after splitting.
const emph = (key, vars) => tr(key).split(/\*([^*]+)\*/).map((part, i) => {
  const text = vars ? part.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : part;
  return i % 2 ? h('em', {}, text) : text;
});
// Server-built sentences come with an English template and values: translate the template and any values that are UI words.
const trVars = (tpl, vars, english) => {
  if (LANG === 'en' || !tpl) return english;
  const v = {};
  for (const [k, x] of Object.entries(vars || {})) v[k] = typeof x === 'string' ? tr(x) : x;
  return tr(tpl, v);
};

// Vercel Web Analytics (cookieless page counts). Share, result and dashboard links carry secrets,
// so every URL is cut down to a pattern before it leaves the browser, and query strings are dropped.
window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
function analyticsPath(pathname) {
  return pathname
    .replace(/^\/t\/[^/]+/, '/t/[test]')
    .replace(/^\/r\/[^/]+/, '/r/[result]')
    .replace(/^\/d\/[^/]+/, '/d/[dashboard]');
}
window.va('beforeSend', (event) => {
  const u = new URL(event.url);
  return { ...event, url: u.origin + analyticsPath(u.pathname) };
});
const { sticker } = window.WhimsiStickers;

// ---------- tiny helpers ----------

function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v === false || v == null) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'value') el.value = v;
    else if (k === 'style') el.style.cssText = v; // CSSOM is allowed by the CSP; inline style attributes are not
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, v);
  }
  const add = (kid) => {
    if (Array.isArray(kid)) kid.forEach(add);
    else if (kid != null && kid !== false) el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  };
  kids.forEach(add);
  return el;
}

// A drawn sticker inline (size: '', 'sm', 'lg') or as absolutely-placed decoration.
const stk = (name, size, extra) => h('span', { class: 'sticker-inline' + (size ? ' ' + size : '') + (extra ? ' ' + extra : ''), 'aria-hidden': 'true' }, sticker(name));
// Buy Me a Coffee username. Empty hides every support link.
const BMC_USERNAME = 'ansyy';
const supportLink = (label) => BMC_USERNAME
  ? h('a', { class: 'btn support', href: 'https://buymeacoffee.com/' + encodeURIComponent(BMC_USERNAME), target: '_blank', rel: 'noopener' }, stk('heart'), tr(label))
  : null;
const deco = (name, pos) => h('span', { class: 'deco ' + pos, 'aria-hidden': 'true' }, sticker(name));

function bar(percent, tone, label) {
  const fill = h('div');
  fill.style.width = Math.max(0, Math.min(100, percent)) + '%';
  return h('div', { class: 'bar' + (tone ? ' ' + tone : ''), role: 'img', 'aria-label': label || `${percent}%` }, fill);
}

function toast(msg, isError) {
  const box = document.getElementById('toasts');
  const t = h('div', { class: 'toast' + (isError ? ' err' : '') }, tr(msg));
  box.append(t);
  setTimeout(() => t.remove(), 4200);
}

async function api(path, opts) {
  let res;
  try {
    res = await fetch(path, {
      method: opts && opts.body ? 'POST' : 'GET',
      headers: opts && opts.body ? { 'Content-Type': 'application/json' } : undefined,
      body: opts && opts.body ? JSON.stringify(opts.body) : undefined,
    });
  } catch {
    throw new Error(tr("Can't reach the server. Check your connection."));
  }
  let data = {};
  try { data = await res.json(); } catch { /* ignore */ }
  if (!res.ok) throw new Error(data.error || tr('Something went wrong.'));
  return data;
}

const store = {
  get(key, fallback) {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage blocked */ }
  },
};

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast('Copied');
  } catch {
    toast('Copy failed. Select the text and copy it manually.', true);
  }
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const origin = () => location.origin;
const modeName = (m) => tr(m === 'couple' ? 'couple' : 'friendship');

function loading(text) {
  app.replaceChildren(h('div', { class: 'loading' }, stk('sparkle', 'lg'), text ? tr(text) : tr('loading something cute...')));
}

function focusMain() {
  app.focus({ preventScroll: true });
}

// ---------- routing ----------

function navigate(path) {
  history.pushState({}, '', path);
  render();
}

document.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-link]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
  e.preventDefault();
  navigate(a.getAttribute('href'));
});
window.addEventListener('popstate', render);

async function render() {
  const { pathname, searchParams } = new URL(location.href);
  window.scrollTo(0, 0);
  let m;
  try {
    if (pathname === '/') return renderHome();
    if (pathname === '/create') return await renderCreate(searchParams.get('mode'), searchParams.get('versus'));
    if (pathname === '/privacy') return await renderPrivacy();
    if ((m = pathname.match(/^\/t\/([a-z0-9]{8})\/?$/))) return await renderPlay(m[1]);
    if ((m = pathname.match(/^\/r\/([\w-]+)\/?$/))) return await renderResult(m[1]);
    if ((m = pathname.match(/^\/d\/([\w-]+)\/round2\/?$/))) return await renderRound2(m[1]);
    if ((m = pathname.match(/^\/d\/([\w-]+)\/?$/))) return await renderDashboard(m[1]);
    renderMessage('Page not found', tr('That link went on an adventure and never came back.'));
  } catch (err) {
    renderMessage('Oops', err.message);
  }
}

function renderMessage(title, text) {
  app.replaceChildren(
    h('section', { class: 'section center' },
      stk('cloud', 'lg'),
      h('h2', {}, tr(title)),
      h('p', { class: 'muted' }, tr(text)),
      h('a', { class: 'btn primary', href: '/', 'data-link': true }, tr('Back home')))
  );
  focusMain();
}

// brand sparkle
document.getElementById('brand').append(stk('sparkle', 'sm'));

// ---------- home ----------

function renderHome() {
  const words = ['take the test', 'share the link', 'see who wins', 'play round 2'].map((w) => tr(w));
  const strip = [];
  for (let i = 0; i < 12; i++) words.forEach((t) => strip.push(h('span', {}, t), stk('star', 'sm')));
  const saved = store.get('whimsi_tests', []);
  const lab = h('section', { class: 'section', hidden: true }); // filled in only when there is enough anonymous data

  const hero = h('section', { class: 'hero' },
      deco('envelope', 'd1'), deco('phone', 'd2'), deco('strawberry', 'd3'), deco('star', 'd4'), deco('flower', 'd5'), deco('heart', 'd6'),
      h('p', { class: 'hand' }, tr('the little game for your favourite people')),
      h('h1', {}, emph('how well do you *really* know me?')),
      h('p', { class: 'lede' }, tr('Answer a few questions about yourself, send the link, and watch your friend or partner take their best guess.')),
      h('div', { class: 'row center' },
        h('a', { class: 'btn primary', href: '/create?mode=friend', 'data-link': true }, tr('Friendship test')),
        h('a', { class: 'btn sun', href: '/create?mode=couple', 'data-link': true }, tr('Couple test')))
  );
  liven(hero);

  app.replaceChildren(
    hero,
    h('div', { class: 'marquee', 'aria-hidden': 'true' }, h('div', { class: 'marquee-track' }, strip)),

    tryOne(),

    h('section', { class: 'section' },
      h('h2', { class: 'center' }, tr('four steps, zero sign-ups')),
      h('div', { class: 'grid four' },
        stepCard('1', tr('Answer about you'), tr('Pick from the starter questions or write your own. About ten is perfect.'), 'smiley', 'teal'),
        stepCard('2', tr('Share your link'), tr('Send it on WhatsApp, Instagram, anywhere. No accounts on either side.'), 'envelope', 'pink'),
        stepCard('3', tr('See who wins'), tr('Get a score tier, a breakdown, and a private leaderboard of everyone who tried.'), 'crown', 'lav'),
        stepCard('4', tr('Play round 2'), tr('Whimsi reads how your guessers did and writes sharper questions for another go.'), 'sparkle', 'sun'))
    ),

    lab,

    h('section', { class: 'section' },
      h('h2', { class: 'center' }, tr('pick your test')),
      h('div', { class: 'grid two' },
        modeCard('friend', 'smiley', tr('Friendship test'), tr('For besties, roommates and the group chat. Who really pays attention?'), 'teal'),
        modeCard('couple', 'heart', tr('Couple test'), tr('For partners and crushes. Does your person know your love language?'), 'pink'))),

    saved.length
      ? h('section', { class: 'section' },
          h('h2', {}, tr('your tests')),
          h('div', { class: 'grid three' },
            saved.slice(0, 6).map((t) =>
              h('a', { class: 'card pink', href: '/d/' + t.token, 'data-link': true },
                h('span', { class: 'pill pink' }, modeName(t.mode)),
                t.round > 1 ? h('span', { class: 'pill sun' }, tr('round {n}', { n: t.round })) : null,
                h('h3', { class: 'overflow-safe' }, t.title || tr('My test')),
                h('p', { class: 'muted' }, tr('Open dashboard'))))))
      : '' // replaceChildren would print null as text
  );
  focusMain();
  loadLab(lab);
}

// Hero stickers drift with the pointer and pop (with a little sparkle burst) when tapped. Purely decorative.
function liven(hero) {
  const decos = [...hero.querySelectorAll('.deco')];
  decos.forEach((d, i) => d.style.setProperty('--enter-delay', i * 90 + 'ms'));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    decos.forEach((d, i) => {
      const depth = 10 + (i % 3) * 8; // px of drift, so stickers sit at different "distances"
      d.style.setProperty('--px', (-x * depth).toFixed(1) + 'px');
      d.style.setProperty('--py', (-y * depth).toFixed(1) + 'px');
    });
  });
  hero.addEventListener('pointerleave', () => decos.forEach((d) => { d.style.setProperty('--px', '0px'); d.style.setProperty('--py', '0px'); }));
  decos.forEach((d) => d.addEventListener('click', () => {
    d.classList.remove('boop');
    void d.offsetWidth; // restart the animation on repeat taps
    d.classList.add('boop');
    for (let k = 0; k < 6; k++) {
      const bit = h('span', { class: 'burst', 'aria-hidden': 'true' }, sticker(k % 2 ? 'sparkle' : 'star'));
      const angle = (k / 6) * Math.PI * 2 + Math.random() * 0.6;
      bit.style.setProperty('--bx', Math.cos(angle) * 60 + 'px');
      bit.style.setProperty('--by', Math.sin(angle) * 60 + 'px');
      bit.style.left = d.offsetLeft + d.offsetWidth / 2 + 'px';
      bit.style.top = d.offsetTop + d.offsetHeight / 2 + 'px';
      bit.addEventListener('animationend', () => bit.remove());
      hero.append(bit);
    }
  }));
}

// "Whimsi lab": anonymous totals about the starter questions, shown only once enough people have played.
async function loadLab(el) {
  try {
    const s = await api('/api/stats/questions');
    if (!s.trickiest.length || location.pathname !== '/') return;
    const row = (x) => h('li', {}, h('strong', {}, x.rightPercent + '%'), ' ', x.ask, h('span', { class: 'muted' }, ' ' + tr('({n} guesses)', { n: x.guesses })));
    el.append(
      h('h2', { class: 'center' }, tr('what people cannot guess about each other')),
      h('div', { class: 'grid two' },
        h('div', { class: 'card pink' }, h('span', { class: 'pill pink' }, tr('trickiest')), h('ol', { class: 'lab-list' }, s.trickiest.map(row))),
        h('div', { class: 'card teal' }, h('span', { class: 'pill' }, tr('easiest')), h('ol', { class: 'lab-list' }, s.easiest.map(row)))),
      h('p', { class: 'hint center' }, tr('Anonymous totals from every Whimsi test. No names, ever.')));
    el.hidden = false;
  } catch { /* the lab is optional */ }
}

// A playable sample question, so visitors get the idea before making their own.
const SAMPLES = [
  { ask: "What's Mira's go-to comfort food?", options: ['Pizza', 'Biryani', 'Noodles', 'Desserts'], answer: 'Biryani' },
  { ask: 'Is Mira a morning person or a night owl?', options: ['Morning person', 'Night owl'], answer: 'Night owl' },
  { ask: 'What is Mira most likely doing at 2am?', options: ['Scrolling reels', 'Raiding the fridge', 'Overthinking', 'Sleeping'], answer: 'Overthinking' },
];
function tryOne() {
  let i = 0;
  const body = h('div', { class: 'try-body' });
  const show = () => {
    const q = SAMPLES[i];
    const result = h('p', { class: 'try-result', role: 'status' });
    const chips = q.options.map((opt) => h('button', { type: 'button', class: 'chip', 'aria-pressed': 'false', onclick: () => {
      chips.forEach((c, k) => { c.disabled = true; if (q.options[k] === q.answer) c.classList.add('right'); });
      const ok = opt === q.answer;
      if (!ok) chips[q.options.indexOf(opt)].classList.add('wrong');
      result.replaceChildren(stk(ok ? 'crown' : 'cloud', 'sm'),
        ' ' + (ok ? tr('Nailed it. Now imagine ten of these about you.') : tr('So close. Mira picked {pick}. That is the fun part.', { pick: tr(q.answer) })));
      next.hidden = false;
    } }, tr(opt)));
    const next = h('button', { type: 'button', class: 'btn small', hidden: true, onclick: () => { i = (i + 1) % SAMPLES.length; show(); } }, tr('Another one'));
    body.replaceChildren(
      h('h3', {}, tr(q.ask)),
      h('div', { class: 'chips', role: 'group', 'aria-label': tr('Your guess') }, chips),
      result,
      h('div', { class: 'row' }, next, h('a', { class: 'btn primary small', href: '/create?mode=friend', 'data-link': true }, tr('Make mine'))));
  };
  show();
  return h('section', { class: 'section try-one' },
    h('div', { class: 'card sun' },
      h('div', { class: 'try-top' }, h('span', { class: 'pill pink' }, tr('try one')), stk('magnifier', 'sm')),
      body));
}

function stepCard(n, title, text, stickerName, tone) {
  return h('div', { class: 'card ' + tone },
    h('div', { class: 'step-top' }, h('span', { class: 'step-num' }, n), stk(stickerName)),
    h('h3', {}, title),
    h('p', { class: 'muted' }, text));
}

// ---------- answer widgets (shared by creator and guesser) ----------

// Calls onChange(value) whenever the answer changes (null means unanswered).
function answerWidget(q, initial, onChange) {
  let value = initial == null ? null : initial;

  if (q.type === 'slider') {
    if (value == null) value = 5;
    const out = h('span', { class: 'range-val' }, String(value));
    const input = h('input', { type: 'range', min: '1', max: '10', step: '1', value: String(value), 'aria-label': tr('Choose a number from 1 to 10') });
    input.addEventListener('input', () => {
      value = Number(input.value);
      out.textContent = String(value);
      onChange(value);
    });
    queueMicrotask(() => onChange(value));
    return h('div', {},
      h('div', { class: 'range-wrap' }, input, out),
      h('div', { class: 'range-ends' }, h('span', {}, '1'), h('span', {}, '10')));
  }

  if (q.type === 'text') {
    const input = h('input', { type: 'text', maxlength: '60', placeholder: tr('Type a short answer'), value: value || '', autocomplete: 'off', 'aria-label': tr('Short answer') });
    input.addEventListener('input', () => { value = input.value.trim() ? input.value : null; onChange(value); });
    return h('div', {}, input, h('p', { class: 'hint' }, tr('Keep it short. Close matches count; otherwise the creator decides.')));
  }

  const options = q.options || [];
  const chips = options.map((opt) => {
    const btn = h('button', { type: 'button', class: 'chip', 'aria-pressed': String(value === opt) }, q.type === 'tf' ? tr(opt) : opt);
    btn.addEventListener('click', () => {
      value = opt;
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c === btn)));
      onChange(value);
    });
    return btn;
  });
  const many = options.length > 3;
  return h('div', { class: 'chips' + (many ? ' stacked cols' : ''), role: 'group' }, chips);
}

const TYPE_LABEL = { mc: 'multiple choice', tot: 'this or that', tf: 'true or false', slider: 'scale 1 to 10', text: 'short answer' };

// ---------- create flow ----------

// The server suggests a default set that favours well-balanced questions; fall back to a random ten.
function defaultItems(questions, defaults) {
  const byId = new Map(questions.map((b) => [b.id, b]));
  const picked = (defaults || []).map((id) => byId.get(id)).filter(Boolean);
  return (picked.length ? picked : shuffle(questions).slice(0, 10)).map((b) => ({ ...b, answer: null }));
}

async function renderCreate(modeParam, versusToken) {
  // Two-way mode: replying to a test you just took.
  if (versusToken) {
    loading();
    const r = await api('/api/r/' + versusToken);
    const { questions, defaults } = await api('/api/bank?mode=' + r.mode + '&lang=' + LANG);
    openBuilder({
      mode: r.mode,
      bank: questions,
      name: r.guesserName,
      nameLocked: true,
      items: defaultItems(questions, defaults),
      parentToken: null,
      versusToken,
      round: 1,
      note: tr('Head to head with {name}: answer these about yourself, then send them the link. When {name} takes your test, Whimsi shows who knows whom better.', { name: r.creatorName }),
      allowStarter: true,
      regenerate: null,
    });
    return;
  }
  const mode = modeParam === 'couple' || modeParam === 'friend' ? modeParam : null;
  if (!mode) {
    app.replaceChildren(
      h('section', { class: 'section center' },
        h('p', { class: 'hand' }, tr('step one')),
        h('h2', {}, tr('what kind of test?')),
        h('div', { class: 'grid two' },
          modeCard('friend', 'smiley', tr('Friendship test'), tr('How well do your friends know you?'), 'teal'),
          modeCard('couple', 'heart', tr('Couple test'), tr('Does your person know your love language?'), 'pink')))
    );
    focusMain();
    return;
  }
  loading();
  const { questions, defaults } = await api('/api/bank?mode=' + mode + '&lang=' + LANG);
  openBuilder({
    mode,
    bank: questions,
    name: store.get('whimsi_name', ''),
    nameLocked: false,
    items: defaultItems(questions, defaults),
    parentToken: null,
    round: 1,
    note: null,
    allowStarter: true,
    regenerate: null,
  });
}

function modeCard(mode, stickerName, title, text, tone) {
  return h('a', { class: 'card mode-card ' + tone, href: '/create?mode=' + mode, 'data-link': true },
    stk(stickerName, 'lg'), h('h3', {}, title), h('p', { class: 'muted' }, text));
}

// cfg: {mode, bank, name, nameLocked, items, parentToken, round, note, allowStarter, regenerate}
function openBuilder(cfg) {
  const s = cfg;
  const isRound2 = !!s.parentToken;

  // Custom questions may contain {name}; show the creator's name as they type it.
  const shown = (it) => it.ask.replace(/\{name\}/g, (s.name || '').trim() || tr('you'));
  const nameInput = h('input', { type: 'text', maxlength: '24', placeholder: tr('Your first name'), value: s.name, autocomplete: 'given-name', id: 'creator-name', readonly: s.nameLocked });
  nameInput.addEventListener('input', () => {
    s.name = nameInput.value;
    list.querySelectorAll('.qcard-title').forEach((t, i) => { if (s.items[i]) t.textContent = `${i + 1}. ${shown(s.items[i])}`; });
  });

  const list = h('div', { id: 'qlist' });
  const counter = h('span', { class: 'muted' });
  const errBox = h('div', { class: 'error', role: 'alert' });

  const updateCounter = () => {
    const answered = s.items.filter((i) => i.answer != null).length;
    counter.textContent = tr('{a} of {n} answered', { a: answered, n: s.items.length });
  };
  const refresh = () => {
    list.replaceChildren(...s.items.map((it, i) => questionCard(it, i)));
    updateCounter();
  };

  function questionCard(it, i) {
    const card = h('div', { class: 'card qcard' + (it.answer != null ? ' done' : '') });
    const tools = h('div', { class: 'qcard-tools' });
    if (s.allowStarter && !it.custom) {
      tools.append(h('button', { class: 'btn small ghost', type: 'button', onclick: () => swap(i) }, tr('Swap')));
    }
    tools.append(h('button', { class: 'icon-btn', type: 'button', onclick: () => remove(i), 'aria-label': tr('Remove question {n}', { n: i + 1 }), title: tr('Remove this question') }, sticker('close')));
    card.append(
      h('div', { class: 'qcard-top' },
        h('div', {},
          h('span', { class: 'pill ' + (it.suggested ? 'lav' : it.custom ? 'sun' : '') }, tr(it.suggested ? 'suggested' : it.custom ? 'your own' : 'starter') + ' · ' + tr(TYPE_LABEL[it.type])),
          // anonymous stats from everyone's tests, shown once a starter question has enough guesses
          it.stats
            ? h('span', { class: 'pill ' + (it.stats.label === 'tricky' ? 'pink' : it.stats.label === 'easy' ? '' : 'sun'), title: tr('{n} guesses across all Whimsi tests', { n: it.stats.guesses }) }, tr(it.stats.label) + ' · ' + tr('{p}% guess it', { p: it.stats.rightPercent }))
            : null,
          h('h3', { class: 'qcard-title overflow-safe' }, `${i + 1}. ${shown(it)}`)),
        tools),
      answerWidget(it, it.answer, (v) => {
        it.answer = v;
        card.classList.toggle('done', v != null);
        updateCounter();
      })
    );
    return card;
  }

  function swap(i) {
    const used = new Set(s.items.map((x) => x.id));
    const pool = s.bank.filter((b) => !used.has(b.id));
    if (!pool.length) return toast('No more starter questions to swap in.');
    s.items[i] = { ...pool[Math.floor(Math.random() * pool.length)], answer: null };
    refresh();
  }

  function remove(i) {
    if (s.items.length <= 5) return toast('A test needs at least 5 questions.', true);
    s.items.splice(i, 1);
    refresh();
  }

  function addStarter() {
    if (s.items.length >= 15) return toast('15 questions is the max.', true);
    const used = new Set(s.items.map((x) => x.id));
    const pool = s.bank.filter((b) => !used.has(b.id));
    if (!pool.length) return toast('You have used every starter question.');
    s.items.push({ ...pool[Math.floor(Math.random() * pool.length)], answer: null });
    refresh();
  }

  async function submit() {
    errBox.textContent = '';
    const name = s.name.trim();
    if (!name) { errBox.textContent = tr('Add your name first.'); nameInput.focus(); return; }
    const missing = s.items.findIndex((x) => x.answer == null);
    if (missing !== -1) {
      errBox.textContent = tr('Question {n} still needs your answer.', { n: missing + 1 });
      list.children[missing].scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const payload = {
      mode: s.mode,
      lang: LANG,
      creatorName: name,
      parentToken: s.parentToken || undefined,
      versusToken: s.versusToken || undefined,
      questions: s.items.map((it) =>
        it.custom
          ? { type: it.type, text: it.ask, options: it.options, answer: it.answer }
          : { bankId: it.id, answer: it.answer }),
    };
    submitBtn.disabled = true;
    try {
      const out = await api('/api/tests', { body: payload });
      store.set('whimsi_name', name);
      const saved = store.get('whimsi_tests', []);
      saved.unshift({
        token: out.adminToken, slug: out.slug, mode: s.mode, round: out.round,
        title: tr("{name}'s {mode} test", { name, mode: modeName(s.mode) }),
      });
      store.set('whimsi_tests', saved.slice(0, 20));
      renderShare(out, name, s.mode);
    } catch (err) {
      errBox.textContent = err.message;
      submitBtn.disabled = false;
    }
  }

  const submitBtn = h('button', { class: 'btn primary', type: 'button', onclick: submit }, isRound2 ? tr('Create round 2') : tr('Create my test'));

  const regenBtn = s.regenerate
    ? h('button', { class: 'btn small', type: 'button', onclick: async () => {
        regenBtn.disabled = true;
        try { await s.regenerate(); } catch (e) { toast(e.message, true); regenBtn.disabled = false; }
      } }, tr('Get new suggestions'))
    : null;

  const customPanel = buildCustomPanel((q) => {
    if (s.items.length >= 15) { toast('15 questions is the max.', true); return false; }
    s.items.push(q);
    refresh();
    toast('Question added');
    return true;
  });

  app.replaceChildren(
    h('section', { class: 'section' },
      h('span', { class: 'pill ' + (s.mode === 'couple' ? 'pink' : '') }, tr('{mode} test', { mode: modeName(s.mode) })),
      isRound2 ? h('span', { class: 'pill sun' }, tr('round {n}', { n: s.round })) : null,
      h('h2', {}, isRound2 ? emph('build round *{n}*', { n: s.round }) : emph('build your *test*')),
      h('p', { class: 'muted' }, isRound2
        ? tr('Answer each new question about yourself. Same link rules: share it and compare with round 1.')
        : tr('Answer each question about yourself. Later, your person guesses what you picked.')),
      s.note
        ? h('div', { class: 'card lav suggest-note' }, stk('sparkle'), h('p', { style: 'margin:0' }, s.note))
        : null,
      h('div', { class: 'builder-grid', style: s.note ? 'margin-top:18px' : '' },
        h('div', { class: 'b-side' },
          h('div', { class: 'card teal b-name' },
            h('label', { class: 'field', for: 'creator-name' }, tr('Your name')), nameInput),
          h('div', { class: 'b-tools' }, customPanel),
          h('div', { class: 'b-action action-bar' },
            errBox,
            submitBtn)),
        h('div', { class: 'b-list' },
          h('div', { class: 'builder-head' },
            h('h3', {}, tr('Questions')),
            h('div', { class: 'row' }, counter,
              s.allowStarter ? h('button', { class: 'btn small', type: 'button', onclick: addStarter }, tr('Add starter question')) : null,
              regenBtn)),
          list)))
  );
  refresh();
  focusMain();
}

function buildCustomPanel(onAdd) {
  const typeSel = h('select', { id: 'c-type' },
    h('option', { value: 'mc' }, tr('Multiple choice')),
    h('option', { value: 'tot' }, tr('This or that')),
    h('option', { value: 'tf' }, tr('True or false')),
    h('option', { value: 'slider' }, tr('Scale 1 to 10')),
    h('option', { value: 'text' }, tr('Short answer')));
  const text = h('input', { type: 'text', id: 'c-text', maxlength: '140', placeholder: tr("What's my go-to karaoke song?"), autocomplete: 'off' });
  const opts = h('textarea', { id: 'c-opts', placeholder: tr('One option per line\nPizza\nSushi\nTacos') });
  const hint = h('p', { class: 'hint' }, tr('2 to 5 options, one per line.'));
  const optsWrap = h('div', {}, h('label', { class: 'field', for: 'c-opts' }, tr('Answer options')), opts, hint);
  const err = h('div', { class: 'error', role: 'alert' });

  const syncType = () => {
    const t = typeSel.value;
    optsWrap.hidden = !(t === 'mc' || t === 'tot');
    hint.textContent = t === 'tot' ? tr('Exactly 2 options, one per line.') : tr('2 to 5 options, one per line.');
  };
  typeSel.addEventListener('change', syncType);
  syncType();

  const add = h('button', { class: 'btn lime', type: 'button' }, tr('Add question'));
  add.addEventListener('click', () => {
    err.textContent = '';
    const t = typeSel.value;
    const qtext = text.value.trim();
    if (qtext.length < 5) { err.textContent = tr('Write the question first (at least 5 characters).'); return; }
    let options = null;
    if (t === 'tf') options = ['True', 'False'];
    if (t === 'mc' || t === 'tot') {
      options = opts.value.split('\n').map((o) => o.trim()).filter(Boolean);
      const [min, max] = t === 'tot' ? [2, 2] : [2, 5];
      if (options.length < min || options.length > max) { err.textContent = t === 'tot' ? tr('This or that needs exactly 2 options.') : tr('Add 2 to 5 options.'); return; }
      if (new Set(options.map((o) => o.toLowerCase())).size !== options.length) { err.textContent = tr('Options must be different.'); return; }
    }
    const ok = onAdd({ custom: true, type: t, ask: qtext, options, answer: null });
    if (ok) { text.value = ''; opts.value = ''; }
  });

  return h('details', { class: 'card lav custom-panel' },
    h('summary', {}, tr('Write your own question')),
    h('p', { class: 'muted' }, tr('Write it the way your guesser will read it, like "What is Riya\'s dream job?". You can use {name} and we fill in your name.')),
    h('div', { class: 'stack' },
      h('div', {}, h('label', { class: 'field', for: 'c-type' }, tr('Type')), typeSel),
      h('div', {}, h('label', { class: 'field', for: 'c-text' }, tr('Question')), text),
      optsWrap, err,
      h('p', { class: 'hint' }, tr('No links, phone numbers or rude words please. Every question is checked.')),
      add));
}

// ---------- share screen ----------

function renderShare(out, name, mode) {
  const shareUrl = `${origin()}/t/${out.slug}`;
  const dashUrl = `${origin()}/d/${out.adminToken}`;
  const msg = (out.round > 1 ? tr('Think you know me? Take my Whimsi {mode} test (round {n}):', { mode: modeName(mode), n: out.round }) : tr('Think you know me? Take my Whimsi {mode} test:', { mode: modeName(mode) })) + ' ' + shareUrl;

  const shareBtn = h('button', { class: 'btn primary', type: 'button' }, tr('Share'));
  shareBtn.addEventListener('click', async () => {
    if (navigator.share) {
      try { await navigator.share({ title: 'Whimsi', text: msg }); } catch { /* cancelled */ }
    } else {
      copyText(msg);
    }
  });

  app.replaceChildren(
    h('section', { class: 'section center' },
      stk('star', 'lg'),
      h('h2', {}, emph('your test is *live*')),
      h('p', { class: 'muted' }, tr('Send this link to the people who think they know you, {name}.', { name })),
      h('div', { class: 'share-grid' },
        h('div', { class: 'card teal' },
          h('label', { class: 'field', for: 'share-url' }, tr('Share link (public)')),
          h('div', { class: 'copy-row' },
            h('input', { type: 'text', id: 'share-url', readonly: true, value: shareUrl }),
            h('button', { class: 'btn', type: 'button', onclick: () => copyText(shareUrl) }, tr('Copy'))),
          h('div', { class: 'row', style: 'margin-top:14px' },
            shareBtn,
            h('a', { class: 'btn lime', href: 'https://wa.me/?text=' + encodeURIComponent(msg), target: '_blank', rel: 'noopener noreferrer' }, 'WhatsApp'),
            h('a', { class: 'btn', href: '/t/' + out.slug, 'data-link': true }, tr('Preview')))),
        h('div', { class: 'card pink' },
          h('label', { class: 'field', for: 'dash-url' }, tr('Your private dashboard link')),
          h('p', { class: 'muted' }, tr('There are no accounts, so this link is the only way back to your results. Save it and keep it to yourself. We also remember it in this browser.')),
          h('div', { class: 'copy-row' },
            h('input', { type: 'text', id: 'dash-url', readonly: true, value: dashUrl }),
            h('button', { class: 'btn', type: 'button', onclick: () => copyText(dashUrl) }, tr('Copy'))),
          h('div', { class: 'row', style: 'margin-top:14px' },
            h('a', { class: 'btn sun', href: '/d/' + out.adminToken, 'data-link': true }, tr('Open dashboard'))))))
  );
  window.scrollTo(0, 0);
  focusMain();
}

// ---------- guesser flow ----------

async function renderPlay(slug) {
  loading();
  const test = await api('/api/t/' + slug);
  const name = test.creatorName;
  const isCouple = test.mode === 'couple';
  const answers = new Map();
  let index = -1;

  // In a head-to-head reply the opponent is expected to play under the name used on the first test.
  const nameInput = h('input', { type: 'text', maxlength: '24', placeholder: tr('Your first name'), value: test.versus ? test.versus.opponentName : store.get('whimsi_guesser', ''), autocomplete: 'given-name', id: 'guesser-name' });

  function intro() {
    const err = h('div', { class: 'error', role: 'alert' });
    const go = () => {
      const g = nameInput.value.trim();
      if (!g) { err.textContent = tr('Tell us your name first.'); nameInput.focus(); return; }
      store.set('whimsi_guesser', g);
      index = 0;
      draw();
    };
    nameInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
    app.replaceChildren(
      h('section', { class: 'hero' },
        deco(isCouple ? 'heart' : 'smiley', 'd1'), deco('sparkle', 'd2'), deco('bubble', 'd3'), deco('star', 'd4'), deco('flower', 'd5'), deco('cloud', 'd6'),
        h('p', { class: 'hand' }, tr('{n} questions, about 2 minutes', { n: test.questions.length })),
        test.round > 1 ? h('p', {}, h('span', { class: 'pill sun' }, tr('round {n}', { n: test.round }))) : null,
        h('h1', {}, emph('how well do you know *{name}*?', { name })),
        h('p', { class: 'lede' }, tr('{name} answered these about themselves. Guess what they picked and see your score.', { name })),
        test.versus
          ? h('div', { class: 'card lav intro-card', style: 'margin-bottom:16px' },
              h('p', { style: 'margin:0' },
                tr('{a} took {b}\'s test and got {score}. Now see how well you know {a}. Keep the name "{b}" below to get your head-to-head.', { a: test.versus.challengerName, b: test.versus.opponentName, score: `${test.versus.challengerScore}/${test.versus.challengerTotal}` })))
          : null,
        h('div', { class: 'card teal intro-card' },
          h('label', { class: 'field', for: 'guesser-name' }, tr('Your name')), nameInput, err,
          h('div', { class: 'row', style: 'margin-top:14px' },
            h('button', { class: 'btn primary wide', type: 'button', onclick: go }, tr("Let's go")))))
    );
    focusMain();
  }

  function draw() {
    const q = test.questions[index];
    const total = test.questions.length;
    const last = index === total - 1;
    let current = answers.has(q.id) ? answers.get(q.id) : null;

    const next = h('button', { class: 'btn primary', type: 'button', disabled: current == null }, last ? tr('See my score') : tr('Next'));
    const back = h('button', { class: 'btn ghost', type: 'button', disabled: index === 0 }, tr('Back'));
    const err = h('div', { class: 'error', role: 'alert' });

    const widget = answerWidget(q, current, (v) => {
      current = v;
      if (v != null) answers.set(q.id, v); else answers.delete(q.id);
      next.disabled = v == null;
    });

    back.addEventListener('click', () => { index--; draw(); });
    next.addEventListener('click', async () => {
      if (current == null) return;
      if (!last) { index++; draw(); return; }
      next.disabled = true;
      err.textContent = '';
      try {
        const out = await api(`/api/t/${slug}/attempts`, {
          body: {
            guesserName: nameInput.value.trim(),
            answers: test.questions.map((x) => ({ questionId: x.id, value: answers.get(x.id) })),
          },
        });
        navigate('/r/' + out.token);
      } catch (e) {
        err.textContent = e.message;
        next.disabled = false;
      }
    });

    const progressFill = h('div');
    progressFill.style.width = `${((index + 1) / total) * 100}%`;

    app.replaceChildren(
      h('section', { class: 'section play-wrap' },
        deco(index % 2 ? 'star' : 'sparkle', 'd2'),
        h('p', { class: 'hand' }, tr('question {n} of {total}', { n: index + 1, total })),
        h('div', { class: 'progress', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(total), 'aria-valuenow': String(index + 1) }, progressFill),
        h('h2', { class: 'play-q' }, q.text),
        h('div', { class: 'card' }, widget),
        err,
        h('div', { class: 'play-nav' }, back, next))
    );
    window.scrollTo(0, 0);
    focusMain();
  }

  intro();
}

// ---------- result ----------

async function renderResult(token) {
  loading('counting your points...');
  const r = await api('/api/r/' + token);
  const link = `${origin()}/t/${r.shareSlug}`;
  const msg = tr("I scored {score} on {name}'s Whimsi {mode} test: {tier}. Try it:", { score: `${r.score}/${r.total}`, name: r.creatorName, mode: modeName(r.mode), tier: tr(r.tier.title) }) + ' ' + link;

  const shareBtn = h('button', { class: 'btn primary', type: 'button' }, tr('Share my score'));
  shareBtn.addEventListener('click', async () => {
    if (navigator.share) {
      try { await navigator.share({ title: tr('My Whimsi score'), text: msg }); } catch { /* cancelled */ }
    } else copyText(msg);
  });

  const markFor = { right: 'mark-right', wrong: 'mark-wrong', pending: 'mark-pending' };

  app.replaceChildren(
    h('section', { class: 'section result-grid' },
      h('div', { class: 'result-summary' },
        h('p', { class: 'hand' }, tr("{a}, you took {b}'s test", { a: r.guesserName, b: r.creatorName })),
        h('span', { class: 'sticker-inline tier-sticker', 'aria-hidden': 'true' }, sticker(r.tier.sticker)),
        h('h1', {}, tr(r.tier.title)),
        h('div', { class: 'score-badge' },
          h('div', { class: 'num' }, `${r.score}/${r.total}`),
          h('div', { class: 'muted' }, tr('{p}% right', { p: r.tier.percent }))),
        h('p', { class: 'lede' }, tr(r.tier.blurb)),
        r.pending
          ? h('p', { class: 'muted' }, tr(r.pending > 1 ? '{n} short answers are waiting for {name} to judge. Your score may go up.' : '1 short answer is waiting for {name} to judge. Your score may go up.', { n: r.pending, name: r.creatorName }))
          : null,
        h('div', { class: 'row center' },
          shareBtn,
          h('a', { class: 'btn lime', href: '/create?mode=' + r.mode, 'data-link': true }, tr('Make my own test'))),
        cardActions(
          () => window.WhimsiCards.scoreCard({ guesserName: r.guesserName, creatorName: r.creatorName, tierTitle: tr(r.tier.title), tierSticker: r.tier.sticker, score: r.score, total: r.total, percent: r.tier.percent }),
          'whimsi-score.png', msg),
        r.duel ? duelPanel({ name: r.duel.youName, percent: r.duel.youPercent }, { name: r.duel.themName, percent: r.duel.themPercent }, r.duel.pending) : null,
        r.isReply ? null : replyCard(r, token),
        BMC_USERNAME ? h('p', { class: 'support-note' }, tr('Had fun? Whimsi is free to play. '), supportLink('Buy me a coffee')) : null),
      h('div', {},
        h('h2', {}, tr('the receipts')),
        h('ul', { class: 'breakdown' },
          r.breakdown.map((b) =>
            h('li', { class: b.status },
              h('span', { class: 'sticker-inline mark', 'aria-hidden': 'true' }, sticker(markFor[b.status])),
              h('div', { class: 'overflow-safe' },
                h('span', { class: 'sr-only' }, tr(b.status) + '. '),
                h('div', { class: 'qt' }, b.text),
                h('div', { class: 'ans' },
                  tr('You said: {a}', { a: b.type === 'tf' ? tr(b.yourAnswer) : b.yourAnswer }),
                  b.status === 'wrong' ? ' · ' + tr('{name} picked: {a}', { name: r.creatorName, a: b.type === 'tf' ? tr(b.correctAnswer) : b.correctAnswer }) : '',
                  b.status === 'pending' ? ' · ' + tr('waiting for the creator') : ''),
                b.status === 'wrong' && b.type === 'slider' ? h('div', { class: 'ans' }, tr('Within 1 point counts as right.')) : null))))))
  );
  window.scrollTo(0, 0);
  focusMain();
}

// ---------- share cards + head to head (shared by result page and dashboard) ----------

// Save / Share buttons that render a card image on demand.
function cardActions(build, filename, text) {
  const mk = (label0, cls, mode) => {
    const label = tr(label0);
    const b = h('button', { class: 'btn ' + cls, type: 'button' }, label);
    b.addEventListener('click', async () => {
      b.disabled = true;
      b.textContent = tr('Making card...');
      try {
        const blob = await build();
        if (mode === 'save') { window.WhimsiCards.save(blob, filename); toast('Card saved'); }
        else if ((await window.WhimsiCards.share(blob, filename, text)) === 'saved') toast('Card saved. Post it from your gallery.');
      } catch (e) {
        toast(e.message || tr('Could not make the card.'), true);
      }
      b.disabled = false;
      b.textContent = label;
    });
    return b;
  };
  const row = h('div', { class: 'row center', style: 'margin-top:14px' }, mk('Save card', 'lime', 'save'));
  if (navigator.canShare) row.append(mk('Share card', '', 'share'));
  return row;
}

// a and b are { name, percent } where percent is how well that person knows the other one.
function duelPanel(a, b, pending) {
  const tie = a.percent === b.percent;
  const win = tie ? null : a.percent > b.percent ? a : b;
  const lose = win === a ? b : a;
  const tileFor = (p, other, isWinner) =>
    h('div', { class: 'duel-tile' + (isWinner ? ' win' : '') },
      isWinner ? stk('crown', 'sm') : null,
      h('div', { class: 'duel-name overflow-safe' }, p.name),
      h('div', { class: 'muted overflow-safe' }, tr('knows {name}', { name: other.name })),
      h('div', { class: 'num' }, p.percent + '%'));
  return h('div', { class: 'card sun duel' },
    h('span', { class: 'pill pink' }, tr('head to head')),
    h('div', { class: 'duel-grid' }, tileFor(a, b, win === a), tileFor(b, a, win === b)),
    h('h3', { class: 'center overflow-safe' }, tie ? tr('A dead heat') : tr('{a} knows {b} better', { a: win.name, b: lose.name })),
    pending ? h('p', { class: 'hint center' }, tr('Some short answers still need judging, so this could change.')) : null,
    cardActions(() => window.WhimsiCards.duelCard({ a, b }), 'whimsi-head-to-head.png', tr('{a} vs {b} on Whimsi', { a: a.name, b: b.name })));
}

function replyCard(r, token) {
  return h('div', { class: 'card lav reply-card' },
    h('div', { class: 'row', style: 'flex-wrap:nowrap;align-items:flex-start' },
      stk('bubble'),
      h('div', {},
        h('h3', {}, tr('Your turn')),
        h('p', { class: 'muted' }, tr('Make your own test so {name} can guess you back. Whimsi then shows who knows whom better.', { name: r.creatorName })))),
    h('a', { class: 'btn primary wide', href: `/create?mode=${r.mode}&versus=${token}`, 'data-link': true }, tr('Reply with my test')));
}

// ---------- dashboard ----------

const INSIGHT_STICKER = { hard: 'magnifier', easy: 'star', mixup: 'bubble', topics: 'flower' };

async function renderDashboard(token) {
  loading('opening your dashboard...');
  const d = await api('/api/d/' + token);
  const shareUrl = `${origin()}/t/${d.shareSlug}`;
  const pct = (n, t) => (t ? Math.round((n / t) * 100) : 0);
  const reload = async () => { await renderDashboard(token); };

  const grade = async (answerId, correct) => {
    try {
      await api(`/api/d/${token}/grade`, { body: { answerId, correct } });
      await reload();
    } catch (e) { toast(e.message, true); }
  };

  // ----- left column: people -----
  const colA = [];

  colA.push(
    h('div', { class: 'card teal' },
      h('label', { class: 'field', for: 'dash-share' }, tr('Share link')),
      h('div', { class: 'copy-row' },
        h('input', { type: 'text', id: 'dash-share', readonly: true, value: shareUrl }),
        h('button', { class: 'btn', type: 'button', onclick: () => copyText(shareUrl) }, tr('Copy')),
        h('button', { class: 'btn lime', type: 'button', onclick: reload }, tr('Refresh'))),
      h('p', { class: 'hint' }, tr('This page is private. Anyone with this page link can see your results, so do not share it.')))
  );

  // two-way mode: head to head, or waiting for the other person
  if (d.duel) {
    if (d.duel.waiting) {
      colA.push(
        h('div', { class: 'card lav' },
          h('span', { class: 'pill pink' }, tr('head to head')),
          h('h3', {}, tr('Waiting for {name}', { name: d.duel.opponentName })),
          h('p', { class: 'muted overflow-safe' }, tr('You scored {score} on {name}\'s test. Send them your link. They should play as "{name}" so Whimsi can settle who knows whom better.', { score: `${d.duel.yourScore}/${d.duel.yourTotal}`, name: d.duel.opponentName }))));
    } else {
      colA.push(duelPanel(
        { name: d.duel.opponentName, percent: d.duel.opponentPercent },
        { name: d.duel.yourName, percent: d.duel.yourPercent },
        d.duel.pending));
    }
  }

  // tests other people made in reply to this one
  if (d.replies && d.replies.length) {
    colA.push(
      h('div', { class: 'card pink' },
        h('h3', {}, tr('Replies to your test')),
        d.replies.map((rp) =>
          h('div', { class: 'row between', style: 'margin-top:10px' },
            h('span', { class: 'overflow-safe' }, tr(rp.taken ? '{name} made a test for you. You played it.' : '{name} made a test for you.', { name: rp.from })),
            rp.taken ? null : h('a', { class: 'btn small primary', href: '/t/' + rp.shareSlug, 'data-link': true }, tr('Take it'))))));
  }

  if (d.winner) {
    colA.push(
      h('div', { class: 'card sun winner' },
        stk('crown', 'lg'),
        h('p', { class: 'hand' }, tr('knows you best')),
        h('h2', { class: 'overflow-safe' }, d.winner.name),
        h('p', { style: 'margin:0' }, `${d.winner.score}/${d.winner.total} · ${tr(d.winner.tier.title)}`),
        cardActions(
          () => window.WhimsiCards.winnerCard({ winnerName: d.winner.name, creatorName: d.creatorName, score: d.winner.score, total: d.winner.total, tierTitle: tr(d.winner.tier.title) }),
          'whimsi-winner.png', tr('{a} knows {b} best on Whimsi', { a: d.winner.name, b: d.creatorName })))
    );
  }

  if (d.guesserCount) {
    colA.push(
      h('div', {},
        h('h2', {}, tr('leaderboard ({n})', { n: d.guesserCount })),
        h('ol', { class: 'board' },
          d.leaderboard.map((g) =>
            h('li', {},
              h('span', { class: 'rank' }, String(g.rank)),
              h('div', { class: 'overflow-safe' }, h('strong', {}, g.name), h('div', { class: 'muted' }, tr(g.tier.title) + (g.pending ? ' · ' + tr('{n} pending', { n: g.pending }) : ''))),
              h('strong', {}, `${g.score}/${g.total}`)))))
    );
  }

  if (d.pendingReview.length) {
    colA.push(
      h('div', {},
        h('h2', {}, tr('needs your ruling')),
        h('p', { class: 'muted' }, tr('These short answers were not an obvious match. You decide.')),
        d.pendingReview.map((p) =>
          h('div', { class: 'review-item' },
            h('div', { class: 'muted' }, tr('{name} on: {q}', { name: p.guesser, q: p.question })),
            h('div', {}, h('strong', {}, tr('Their answer: {a}', { a: p.given })), '  ·  ' + tr('yours: {a}', { a: p.correctAnswer })),
            h('div', { class: 'row', style: 'margin-top:10px' },
              h('button', { class: 'btn small lime', type: 'button', onclick: () => grade(p.answerId, true) }, tr('Count it')),
              h('button', { class: 'btn small', type: 'button', onclick: () => grade(p.answerId, false) }, tr('Not a match'))))))
    );
  }

  colA.push(
    h('div', { class: 'card lav' },
      h('div', { class: 'row', style: 'flex-wrap:nowrap;align-items:flex-start' },
        stk('sparkle'),
        h('div', {},
          h('h3', {}, tr('Round 2')),
          h('p', { class: 'muted' }, d.canRound2
            ? tr('Whimsi reads how everyone did and suggests six sharper questions on what your guessers missed.')
            : tr('Get at least one guesser first. Round 2 questions are built from how people did.')))),
      d.canRound2
        ? h('a', { class: 'btn primary wide', href: `/d/${token}/round2`, 'data-link': true }, tr('Build round {n}', { n: d.round + 1 }))
        : h('button', { class: 'btn wide', type: 'button', disabled: true }, tr('Waiting for a guesser')))
  );

  colA.push(deleteBox(token));

  // ----- right column: analysis -----
  const colB = [];

  if (!d.guesserCount) {
    colB.push(
      h('div', { class: 'card center' },
        stk('cloud', 'lg'),
        h('h3', {}, tr('No guesses yet')),
        h('p', { class: 'muted' }, tr('Send your link to someone. Scores, insights and topic charts show up here.')))
    );
  } else {
    colB.push(
      h('div', { class: 'tiles' },
        tile(String(d.guesserCount), tr(d.guesserCount === 1 ? 'guesser' : 'guessers')),
        tile(d.overview.averagePercent + '%', tr('average score')),
        tile(`${d.overview.bestScore}/${d.totalQuestions}`, tr('best score')))
    );

    if (d.insights.length) {
      colB.push(
        h('div', {},
          h('h2', {}, tr('what we noticed')),
          d.lowData ? h('p', { class: 'muted' }, tr('Early read: patterns firm up once 3 or more people have guessed.')) : null,
          h('div', { class: 'card' },
            d.insights.map((ins) =>
              h('div', { class: 'insight' },
                stk(INSIGHT_STICKER[ins.kind] || 'star'),
                h('div', { class: 'overflow-safe' }, h('h4', {}, tr(ins.title)), h('p', {}, trVars(ins.tpl, ins.vars, ins.text)))))))
      );
    }

    if (d.topics.length) {
      colB.push(
        h('div', {},
          h('h2', {}, tr('how well they know each side of you')),
          h('div', { class: 'card' },
            d.topics.slice().sort((a, b) => b.percent - a.percent).map((tp) =>
              h('div', {},
                h('div', { class: 'topic-row' },
                  h('strong', {}, tr(tp.label)),
                  h('span', { class: 'muted' }, `${tp.percent}% · ` + tr(tp.questions === 1 ? '1 question' : '{n} questions', { n: tp.questions }))),
                bar(tp.percent, 'teal', `${tr(tp.label)}: ${tp.percent}%`)))))
      );
    }

    const stats = d.questionStats.slice().sort((a, b) => pct(a.right, a.attempts) - pct(b.right, b.attempts));
    colB.push(
      h('div', {},
        h('h2', {}, tr('question by question')),
        h('p', { class: 'muted' }, tr('Hardest first. Open a question to see exactly what people picked.')),
        h('div', { class: 'card' },
          stats.map((s) => {
            const p = pct(s.right, s.attempts);
            return h('div', { class: 'stat-q' },
              h('strong', { class: 'overflow-safe' }, s.text),
              bar(p, '', tr('{p}% got this right', { p })),
              h('div', { class: 'muted overflow-safe' },
                tr('{right} of {n} got it · you picked "{a}"', { right: s.right, n: s.attempts, a: s.type === 'tf' ? tr(s.correctAnswer) : s.correctAnswer }),
                s.topWrong ? ' · ' + tr('most common miss: "{a}" ({n})', { a: s.type === 'tf' ? tr(s.topWrong.answer) : s.topWrong.answer, n: s.topWrong.count }) : ''),
              s.distribution ? distribution(s) : null);
          })))
    );
  }

  app.replaceChildren(
    h('section', { class: 'section' },
      h('span', { class: 'pill ' + (d.mode === 'couple' ? 'pink' : '') }, tr('{mode} test', { mode: modeName(d.mode) })),
      d.round > 1 ? h('span', { class: 'pill sun' }, tr('round {n}', { n: d.round })) : null,
      h('h2', { class: 'overflow-safe' }, emph("{name}'s *dashboard*", { name: d.creatorName })),
      h('div', { class: 'dash-grid' },
        h('div', { class: 'stack' }, colA),
        h('div', { class: 'stack' }, colB)))
  );
  focusMain();
}

// Two-step delete: nothing is removed until the creator confirms.
function deleteBox(token) {
  const box = h('div', { class: 'card' });
  async function doDelete() {
    try {
      await api(`/api/d/${token}/delete`, { body: { confirm: true } });
      store.set('whimsi_tests', store.get('whimsi_tests', []).filter((t) => t.token !== token));
      toast('Test deleted');
      navigate('/');
    } catch (e) { toast(e.message, true); }
  }
  function draw(confirming) {
    box.replaceChildren(
      h('h3', {}, tr('Delete this test')),
      h('p', { class: 'muted' }, confirming
        ? tr('This permanently removes the questions, every guess and all results. It cannot be undone.')
        : tr('Remove this test and everyone\'s results from Whimsi for good.')),
      confirming
        ? h('div', { class: 'row' },
            h('button', { class: 'btn primary', type: 'button', onclick: doDelete }, tr('Yes, delete everything')),
            h('button', { class: 'btn', type: 'button', onclick: () => draw(false) }, tr('Keep it')))
        : h('button', { class: 'btn', type: 'button', onclick: () => draw(true) }, tr('Delete test')));
  }
  draw(false);
  return box;
}

function tile(num, label) {
  return h('div', { class: 'tile' }, h('div', { class: 'num' }, num), h('div', { class: 'lbl' }, label));
}

function distribution(s) {
  const dist = s.distribution || {};
  const keys = s.options
    ? s.options
    : Object.keys(dist).sort((a, b) => Number(a) - Number(b));
  const total = Object.values(dist).reduce((n, v) => n + v, 0) || 1;
  return h('details', {},
    h('summary', {}, tr('See all answers')),
    keys.map((k) => {
      const n = dist[k] || 0;
      const mine = k === s.correctAnswer;
      return h('div', {},
        h('div', { class: 'dist-row' + (mine ? ' mine' : '') },
          h('strong', {}, (s.type === 'tf' ? tr(k) : k) + (mine ? ' ' + tr('(your pick)') : '')), h('span', { class: 'muted' }, String(n))),
        bar(Math.round((n / total) * 100), mine ? 'teal' : '', `${s.type === 'tf' ? tr(k) : k}: ${n}`));
    }));
}

// ---------- round 2 ----------

async function renderRound2(token) {
  loading('Whimsi is reading your results...');
  const load = async () => {
    const out = await api(`/api/d/${token}/round2`, { body: {} });
    openBuilder({
      mode: out.mode,
      bank: null,
      name: out.creatorName,
      nameLocked: true,
      items: out.questions.map((qn) => ({ ...qn, answer: null })),
      parentToken: token,
      round: out.round,
      note: out.noteTpl ? trVars(out.noteTpl, { focus: out.noteTopics.length ? out.noteTopics.map((x) => tr(x)).join(', ') : tr('a bit of everything') }, out.note) : out.note,
      allowStarter: false,
      regenerate: async () => { loading('Thinking of new questions...'); await load(); },
    });
  };
  await load();
}

// ---------- privacy + house rules ----------

async function renderPrivacy() {
  loading();
  let cfg = { aiEnabled: false, retentionDays: 365, contactEmail: null };
  try { cfg = await api('/api/config'); } catch { /* show the defaults */ }

  const section = (title, ...paras) => h('div', { class: 'card' }, h('h3', {}, tr(title)), paras.map((p) => h('p', {}, typeof p === 'string' ? tr(p) : p)));
  const keep = cfg.retentionDays
    ? tr('A test that nobody has touched for {n} days is deleted automatically, along with its results.', { n: cfg.retentionDays })
    : 'Tests are kept until their creator deletes them.';
  const ai = cfg.aiEnabled
    ? 'Round 2 uses Claude, an AI model from Anthropic. When you ask for round 2, Whimsi sends it: how well guessers did on each topic as percentages, the text of up to four questions guessers found hardest with the answer you picked, the most common wrong choice on multiple-choice questions, and a list of the questions you have already asked. It never sends guesser names or anything a guesser typed.'
    : 'Round 2 picks questions from Whimsi\'s built-in bank. Nothing about your test is sent to any AI service.';

  app.replaceChildren(
    h('section', { class: 'section prose' },
      h('p', { class: 'hand' }, tr('the short, honest version')),
      h('h2', {}, emph('privacy and *house rules*')),
      h('div', { class: 'stack' },
        section('What Whimsi keeps',
          'The first names you type, the questions, your answers, everyone\'s guesses and the scores. There are no accounts, no emails and no phone numbers.',
          'Your IP address is held in memory for a short while to slow down spam. It is not saved with your test. Whoever hosts this site may keep their own server logs.'),
        section('Visitor counts',
          'Whimsi uses Vercel Web Analytics to count page views and visitors. It sets no cookies and does not identify you. Links to tests, results and dashboards are trimmed to their type before they are counted, so the private part of a link is never sent.'),
        section('Who can see what',
          'The share link shows the questions and the creator\'s first name, never the answers. A result link shows one guesser\'s breakdown, including the right answers. The private dashboard link shows everything about a test, so treat it like a password.'),
        section('Anonymous totals',
          'For the built-in starter questions only, Whimsi adds up how many guesses were right. That is how it can tell you a question is tricky or easy, and pick better ones. These totals have no names and never include questions you wrote or anything you typed.'),
        section('AI and round 2', ai),
        section('Keeping and deleting', keep, 'You can delete a test any time from its dashboard. That removes the questions, every guess and the results, and they stop counting toward the anonymous totals.'),
        section('House rules',
          'Keep it kind and playful. No harassment, no sexual or hateful content, and no private details about other people such as phone numbers, addresses or links. Questions are checked automatically. The filter is not perfect, so please do your part.'),
        section('Questions?',
          cfg.contactEmail ? [tr('Write to '), h('a', { href: 'mailto:' + cfg.contactEmail }, cfg.contactEmail), '.'] : 'Contact the person who runs this site.'))));
  focusMain();
}

window.WhimsiI18n.ready.then(() => {
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = tr(el.textContent); });
  document.getElementById('brand').setAttribute('aria-label', tr('Whimsi home'));
  // phones get short codes so the picker and the coffee button fit beside the logo
  const short = matchMedia('(max-width: 520px)').matches;
  const pick = h('select', { class: 'lang-pick', 'aria-label': tr('Language') },
    Object.entries(window.WhimsiI18n.LANGS).map(([code, label]) => h('option', { value: code, selected: code === LANG }, short ? code.toUpperCase() : label)));
  pick.addEventListener('change', () => window.WhimsiI18n.set(pick.value));
  const extras = h('div', { class: 'top-extras' }, pick);
  if (BMC_USERNAME) extras.append(supportLink(tr('Buy me a coffee')));
  document.querySelector('.topbar').append(extras);
  render();
});
