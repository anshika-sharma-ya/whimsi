'use strict';

<<<<<<< HEAD
// Whimsi single-page app. All user-supplied text goes in with textContent only.
// No emoji anywhere: decoration comes from the drawn stickers in stickers.js.

const app = document.getElementById('app');
const { sticker } = window.WhimsiStickers;
=======
// Single-page app. All user-supplied text is inserted with textContent only.

const app = document.getElementById('app');
>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d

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

<<<<<<< HEAD
// A drawn sticker inline (size: '', 'sm', 'lg') or as absolutely-placed decoration.
const stk = (name, size, extra) => h('span', { class: 'sticker-inline' + (size ? ' ' + size : '') + (extra ? ' ' + extra : ''), 'aria-hidden': 'true' }, sticker(name));
const deco = (name, pos) => h('span', { class: 'deco ' + pos, 'aria-hidden': 'true' }, sticker(name));

function bar(percent, tone, label) {
  const fill = h('div');
  fill.style.width = Math.max(0, Math.min(100, percent)) + '%';
  return h('div', { class: 'bar' + (tone ? ' ' + tone : ''), role: 'img', 'aria-label': label || `${percent}%` }, fill);
}

=======
>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d
function toast(msg, isError) {
  const box = document.getElementById('toasts');
  const t = h('div', { class: 'toast' + (isError ? ' err' : '') }, msg);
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
    throw new Error("Can't reach the server. Check your connection.");
  }
  let data = {};
  try { data = await res.json(); } catch { /* ignore */ }
  if (!res.ok) throw new Error(data.error || 'Something went wrong.');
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
<<<<<<< HEAD
    toast('Copied');
=======
    toast('Copied! 💌');
>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d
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
<<<<<<< HEAD
const modeName = (m) => (m === 'couple' ? 'couple' : 'friendship');

function loading(text) {
  app.replaceChildren(h('div', { class: 'loading' }, stk('sparkle', 'lg'), text || 'loading something cute...'));
}

function focusMain() {
  app.focus({ preventScroll: true });
=======

function loading(text) {
  app.replaceChildren(h('div', { class: 'loading' }, text || 'loading something cute...'));
>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d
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
<<<<<<< HEAD
    if (pathname === '/create') return await renderCreate(searchParams.get('mode'), searchParams.get('versus'));
    if (pathname === '/privacy') return await renderPrivacy();
    if ((m = pathname.match(/^\/t\/([a-z0-9]{8})\/?$/))) return await renderPlay(m[1]);
    if ((m = pathname.match(/^\/r\/([\w-]+)\/?$/))) return await renderResult(m[1]);
    if ((m = pathname.match(/^\/d\/([\w-]+)\/round2\/?$/))) return await renderRound2(m[1]);
=======
    if (pathname === '/create') return renderCreate(searchParams.get('mode'));
    if ((m = pathname.match(/^\/t\/([a-z0-9]{8})\/?$/))) return await renderPlay(m[1]);
    if ((m = pathname.match(/^\/r\/([\w-]+)\/?$/))) return await renderResult(m[1]);
>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d
    if ((m = pathname.match(/^\/d\/([\w-]+)\/?$/))) return await renderDashboard(m[1]);
    renderMessage('Page not found', 'That link went on an adventure and never came back.');
  } catch (err) {
    renderMessage('Oops', err.message);
  }
<<<<<<< HEAD
=======
  app.focus({ preventScroll: true });
>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d
}

function renderMessage(title, text) {
  app.replaceChildren(
    h('section', { class: 'section center' },
<<<<<<< HEAD
      stk('cloud', 'lg'),
=======
>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d
      h('h2', {}, title),
      h('p', { class: 'muted' }, text),
      h('a', { class: 'btn primary', href: '/', 'data-link': true }, 'Back home'))
  );
<<<<<<< HEAD
  focusMain();
}

// brand sparkle
document.getElementById('brand').append(stk('sparkle', 'sm'));

// ---------- home ----------

function renderHome() {
  const words = ['take the test', 'share the link', 'see who wins', 'play round 2'];
  const strip = [];
  for (let i = 0; i < 12; i++) words.forEach((t) => strip.push(h('span', {}, t), stk('star', 'sm')));
  const saved = store.get('whimsi_tests', []);
  const lab = h('section', { class: 'section', hidden: true }); // filled in only when there is enough anonymous data

  app.replaceChildren(
    h('section', { class: 'hero' },
      deco('envelope', 'd1'), deco('phone', 'd2'), deco('strawberry', 'd3'), deco('star', 'd4'), deco('flower', 'd5'), deco('heart', 'd6'),
      h('p', { class: 'hand' }, 'the little game for your favourite people'),
      h('h1', {}, 'how well do you ', h('em', {}, 'really'), ' know me?'),
      h('p', { class: 'lede' }, 'Answer a few questions about yourself, send the link, and watch your friend or partner take their best guess.'),
=======
}

// ---------- home ----------

function renderHome() {
  const marquee = ['take the test', 'share the link', 'see who wins', 'know your people'];
  const strip = [];
  for (let i = 0; i < 8; i++) marquee.forEach((t) => strip.push(h('span', {}, t + ' ✦')));

  const saved = store.get('knowme_tests', []);

  app.replaceChildren(
    h('section', { class: 'hero' },
      h('span', { class: 'sticker s1', 'aria-hidden': 'true' }, '💌'),
      h('span', { class: 'sticker s2', 'aria-hidden': 'true' }, '☎️'),
      h('span', { class: 'sticker s3', 'aria-hidden': 'true' }, '🍓'),
      h('span', { class: 'sticker s4', 'aria-hidden': 'true' }, '⭐'),
      h('p', { class: 'hand' }, 'the little game for your favourite people'),
      h('h1', {}, 'how well do you ', h('em', {}, 'really'), ' know me?'),
      h('p', { class: 'lede' },
        'Answer a few questions about yourself, send the link, and watch your friend or partner take their best guess.'),
>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d
      h('div', { class: 'row center' },
        h('a', { class: 'btn primary', href: '/create?mode=friend', 'data-link': true }, 'Friendship test'),
        h('a', { class: 'btn sun', href: '/create?mode=couple', 'data-link': true }, 'Couple test'))
    ),
    h('div', { class: 'marquee', 'aria-hidden': 'true' }, h('div', { class: 'marquee-track' }, strip)),

    h('section', { class: 'section' },
<<<<<<< HEAD
      h('h2', { class: 'center' }, 'four steps, zero sign-ups'),
      h('div', { class: 'grid four' },
        stepCard('1', 'Answer about you', 'Pick from the starter questions or write your own. About ten is perfect.', 'smiley', 'teal'),
        stepCard('2', 'Share your link', 'Send it on WhatsApp, Instagram, anywhere. No accounts on either side.', 'envelope', 'pink'),
        stepCard('3', 'See who wins', 'Get a score tier, a breakdown, and a private leaderboard of everyone who tried.', 'crown', 'lav'),
        stepCard('4', 'Play round 2', 'Whimsi reads how your guessers did and writes sharper questions for another go.', 'sparkle', 'sun'))
    ),

    lab,

    saved.length
      ? h('section', { class: 'section' },
          h('h2', {}, 'your tests'),
          h('div', { class: 'grid three' },
            saved.slice(0, 6).map((t) =>
              h('a', { class: 'card pink', href: '/d/' + t.token, 'data-link': true },
                h('span', { class: 'pill pink' }, modeName(t.mode)),
                t.round > 1 ? h('span', { class: 'pill sun' }, 'round ' + t.round) : null,
                h('h3', { class: 'overflow-safe' }, t.title || 'My test'),
                h('p', { class: 'muted' }, 'Open dashboard')))))
      : null
  );
  focusMain();
  loadLab(lab);
}

// "Whimsi lab": anonymous totals about the starter questions, shown only once enough people have played.
async function loadLab(el) {
  try {
    const s = await api('/api/stats/questions');
    if (!s.trickiest.length || location.pathname !== '/') return;
    const row = (x) => h('li', {}, h('strong', {}, x.rightPercent + '%'), ' ', x.ask, h('span', { class: 'muted' }, ` (${x.guesses} guesses)`));
    el.append(
      h('h2', { class: 'center' }, 'what people cannot guess about each other'),
      h('div', { class: 'grid two' },
        h('div', { class: 'card pink' }, h('span', { class: 'pill pink' }, 'trickiest'), h('ol', { class: 'lab-list' }, s.trickiest.map(row))),
        h('div', { class: 'card teal' }, h('span', { class: 'pill' }, 'easiest'), h('ol', { class: 'lab-list' }, s.easiest.map(row)))),
      h('p', { class: 'hint center' }, 'Anonymous totals from every Whimsi test. No names, ever.'));
    el.hidden = false;
  } catch { /* the lab is optional */ }
}

function stepCard(n, title, text, stickerName, tone) {
  return h('div', { class: 'card ' + tone },
    h('div', { class: 'step-top' }, h('span', { class: 'step-num' }, n), stk(stickerName)),
=======
      h('h2', { class: 'center' }, 'three steps, zero sign-ups'),
      h('div', { class: 'grid three' },
        stepCard('1', 'Answer about you', 'Pick from our starter questions or write your own. About ten is perfect.'),
        stepCard('2', 'Share your link', 'Send it on WhatsApp, Instagram, anywhere. No accounts on either side.'),
        stepCard('3', 'See who wins', 'Get a score tier, a cute breakdown, and a private leaderboard of everyone who tried.'))
    ),

    saved.length
      ? h('section', { class: 'section' },
          h('h2', {}, 'your tests'),
          h('div', { class: 'grid two' },
            saved.slice(0, 6).map((t) =>
              h('a', { class: 'card pink', href: '/d/' + t.token, 'data-link': true, style: 'text-decoration:none' },
                h('span', { class: 'pill pink' }, t.mode === 'couple' ? 'couple' : 'friendship'),
                h('h3', {}, t.title || 'My test'),
                h('p', { class: 'muted' }, 'Open dashboard →')))))
      : null
  );
  app.focus({ preventScroll: true });
}

function stepCard(n, title, text) {
  return h('div', { class: 'card ' + (n === '2' ? 'pink tilt-r' : n === '1' ? 'teal tilt-l' : 'lav') },
    h('div', { class: 'step-num' }, n),
>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d
    h('h3', {}, title),
    h('p', { class: 'muted' }, text));
}

// ---------- answer widgets (shared by creator and guesser) ----------

<<<<<<< HEAD
// Calls onChange(value) whenever the answer changes (null means unanswered).
=======
// Returns {el, get(), set(v)}. onChange fires when the value changes.
>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d
function answerWidget(q, initial, onChange) {
  let value = initial == null ? null : initial;

  if (q.type === 'slider') {
    if (value == null) value = 5;
    const out = h('span', { class: 'range-val' }, String(value));
    const input = h('input', { type: 'range', min: '1', max: '10', step: '1', value: String(value), 'aria-label': 'Choose a number from 1 to 10' });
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
<<<<<<< HEAD
    const input = h('input', { type: 'text', maxlength: '60', placeholder: 'Type a short answer', value: value || '', autocomplete: 'off', 'aria-label': 'Short answer' });
=======
    const input = h('input', { type: 'text', maxlength: '60', placeholder: 'Type a short answer', value: value || '', autocomplete: 'off' });
>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d
    input.addEventListener('input', () => { value = input.value.trim() ? input.value : null; onChange(value); });
    return h('div', {}, input, h('p', { class: 'hint' }, 'Keep it short. Close matches count; otherwise the creator decides.'));
  }

  const options = q.options || [];
  const chips = options.map((opt) => {
    const btn = h('button', { type: 'button', class: 'chip', 'aria-pressed': String(value === opt) }, opt);
    btn.addEventListener('click', () => {
      value = opt;
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c === btn)));
      onChange(value);
    });
    return btn;
  });
<<<<<<< HEAD
  const many = options.length > 3;
  return h('div', { class: 'chips' + (many ? ' stacked cols' : ''), role: 'group' }, chips);
=======
  return h('div', { class: 'chips' + (options.length > 3 ? ' stack' : ''), role: 'group' }, chips);
>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d
}

const TYPE_LABEL = { mc: 'multiple choice', tot: 'this or that', tf: 'true or false', slider: 'scale 1 to 10', text: 'short answer' };

// ---------- create flow ----------

<<<<<<< HEAD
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
    const { questions, defaults } = await api('/api/bank?mode=' + r.mode);
    openBuilder({
      mode: r.mode,
      bank: questions,
      name: r.guesserName,
      nameLocked: true,
      items: defaultItems(questions, defaults),
      parentToken: null,
      versusToken,
      round: 1,
      note: `Head to head with ${r.creatorName}: answer these about yourself, then send them the link. When ${r.creatorName} takes your test, Whimsi shows who knows whom better.`,
      allowStarter: true,
      regenerate: null,
    });
    return;
  }
=======
let createState = null;

async function renderCreate(modeParam) {
>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d
  const mode = modeParam === 'couple' || modeParam === 'friend' ? modeParam : null;
  if (!mode) {
    app.replaceChildren(
      h('section', { class: 'section center' },
<<<<<<< HEAD
        h('p', { class: 'hand' }, 'step one'),
        h('h2', {}, 'what kind of test?'),
        h('div', { class: 'grid two' },
          modeCard('friend', 'smiley', 'Friendship test', 'How well do your friends know you?', 'teal'),
          modeCard('couple', 'heart', 'Couple test', 'Does your person know your love language?', 'pink')))
    );
    focusMain();
    return;
  }
  loading();
  const { questions, defaults } = await api('/api/bank?mode=' + mode);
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
  const shown = (it) => it.ask.replace(/\{name\}/g, (s.name || '').trim() || 'you');
  const nameInput = h('input', { type: 'text', maxlength: '24', placeholder: 'Your first name', value: s.name, autocomplete: 'given-name', id: 'creator-name', readonly: s.nameLocked });
  nameInput.addEventListener('input', () => {
    s.name = nameInput.value;
    list.querySelectorAll('.qcard-title').forEach((t, i) => { if (s.items[i]) t.textContent = `${i + 1}. ${shown(s.items[i])}`; });
  });
=======
        h('h2', {}, 'what kind of test?'),
        h('div', { class: 'grid two' },
          modeCard('friend', '🫶', 'Friendship test', 'How well do your friends know you?', 'teal'),
          modeCard('couple', '💘', 'Couple test', 'Do they know your love language?', 'pink')))
    );
    app.focus({ preventScroll: true });
    return;
  }

  loading();
  const { questions } = await api('/api/bank?mode=' + mode);
  const bank = questions;
  const savedName = store.get('knowme_name', '');

  createState = {
    mode,
    bank,
    name: savedName,
    items: shuffle(bank).slice(0, 10).map((b) => ({ ...b, answer: null })),
  };
  drawBuilder();
}

function modeCard(mode, emoji, title, text, tone) {
  return h('a', { class: 'card mode-card ' + tone, href: '/create?mode=' + mode, 'data-link': true, style: 'text-decoration:none' },
    h('div', { class: 'mode-emoji' }, emoji), h('h3', {}, title), h('p', { class: 'muted' }, text));
}

function drawBuilder() {
  const s = createState;
  const nameInput = h('input', { type: 'text', maxlength: '24', placeholder: 'Your first name', value: s.name, autocomplete: 'given-name', id: 'creator-name' });
  nameInput.addEventListener('input', () => { s.name = nameInput.value; });
>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d

  const list = h('div', { id: 'qlist' });
  const counter = h('span', { class: 'muted' });
  const errBox = h('div', { class: 'error', role: 'alert' });

<<<<<<< HEAD
  const updateCounter = () => {
    const answered = s.items.filter((i) => i.answer != null).length;
    counter.textContent = `${answered} of ${s.items.length} answered`;
  };
  const refresh = () => {
    list.replaceChildren(...s.items.map((it, i) => questionCard(it, i)));
    updateCounter();
=======
  const refresh = () => {
    list.replaceChildren(...s.items.map((it, i) => questionCard(it, i)));
    const answered = s.items.filter((i) => i.answer != null).length;
    counter.textContent = `${answered} of ${s.items.length} answered`;
>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d
  };

  function questionCard(it, i) {
    const card = h('div', { class: 'card qcard' + (it.answer != null ? ' done' : '') });
    const tools = h('div', { class: 'qcard-tools' });
<<<<<<< HEAD
    if (s.allowStarter && !it.custom) {
      tools.append(h('button', { class: 'btn small ghost', type: 'button', onclick: () => swap(i) }, 'Swap'));
    }
    tools.append(h('button', { class: 'icon-btn', type: 'button', onclick: () => remove(i), 'aria-label': `Remove question ${i + 1}`, title: 'Remove this question' }, sticker('close')));
    card.append(
      h('div', { class: 'qcard-top' },
        h('div', {},
          h('span', { class: 'pill ' + (it.suggested ? 'lav' : it.custom ? 'sun' : '') }, (it.suggested ? 'suggested' : it.custom ? 'your own' : 'starter') + ' · ' + TYPE_LABEL[it.type]),
          // anonymous stats from everyone's tests, shown once a starter question has enough guesses
          it.stats
            ? h('span', { class: 'pill ' + (it.stats.label === 'tricky' ? 'pink' : it.stats.label === 'easy' ? '' : 'sun'), title: `${it.stats.guesses} guesses across all Whimsi tests` }, `${it.stats.label} · ${it.stats.rightPercent}% guess it`)
            : null,
          h('h3', { class: 'qcard-title overflow-safe' }, `${i + 1}. ${shown(it)}`)),
=======
    if (!it.custom) {
      tools.append(h('button', { class: 'btn small ghost', type: 'button', title: 'Swap for a different question', onclick: () => swap(i) }, '🔄 swap'));
    }
    tools.append(h('button', { class: 'btn small ghost', type: 'button', title: 'Remove this question', onclick: () => remove(i), 'aria-label': 'Remove question ' + (i + 1) }, '✕'));
    card.append(
      h('div', { class: 'qcard-top' },
        h('div', {},
          h('span', { class: 'pill ' + (it.custom ? 'sun' : '') }, (it.custom ? 'your own · ' : '') + TYPE_LABEL[it.type]),
          h('h3', { class: 'qcard-title' }, `${i + 1}. ${it.custom ? it.ask : it.ask}`)),
>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d
        tools),
      answerWidget(it, it.answer, (v) => {
        it.answer = v;
        card.classList.toggle('done', v != null);
        updateCounter();
      })
    );
    return card;
  }

<<<<<<< HEAD
=======
  function updateCounter() {
    const answered = s.items.filter((i) => i.answer != null).length;
    counter.textContent = `${answered} of ${s.items.length} answered`;
  }

>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d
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
<<<<<<< HEAD
    if (!pool.length) return toast('You have used every starter question.');
=======
    if (!pool.length) return toast('You have used every starter question!');
>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d
    s.items.push({ ...pool[Math.floor(Math.random() * pool.length)], answer: null });
    refresh();
  }

  async function submit() {
    errBox.textContent = '';
    const name = s.name.trim();
    if (!name) { errBox.textContent = 'Add your name first.'; nameInput.focus(); return; }
    const missing = s.items.findIndex((x) => x.answer == null);
    if (missing !== -1) {
      errBox.textContent = `Question ${missing + 1} still needs your answer.`;
      list.children[missing].scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const payload = {
      mode: s.mode,
      creatorName: name,
<<<<<<< HEAD
      parentToken: s.parentToken || undefined,
      versusToken: s.versusToken || undefined,
=======
>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d
      questions: s.items.map((it) =>
        it.custom
          ? { type: it.type, text: it.ask, options: it.options, answer: it.answer }
          : { bankId: it.id, answer: it.answer }),
    };
    submitBtn.disabled = true;
    try {
      const out = await api('/api/tests', { body: payload });
<<<<<<< HEAD
      store.set('whimsi_name', name);
      const saved = store.get('whimsi_tests', []);
      saved.unshift({
        token: out.adminToken, slug: out.slug, mode: s.mode, round: out.round,
        title: `${name}'s ${modeName(s.mode)} test`,
      });
      store.set('whimsi_tests', saved.slice(0, 20));
=======
      store.set('knowme_name', name);
      const saved = store.get('knowme_tests', []);
      saved.unshift({ token: out.adminToken, slug: out.slug, mode: s.mode, title: `${name}'s ${s.mode === 'couple' ? 'couple' : 'friendship'} test` });
      store.set('knowme_tests', saved.slice(0, 20));
>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d
      renderShare(out, name, s.mode);
    } catch (err) {
      errBox.textContent = err.message;
      submitBtn.disabled = false;
    }
  }

<<<<<<< HEAD
  const submitBtn = h('button', { class: 'btn primary', type: 'button', onclick: submit }, isRound2 ? 'Create round 2' : 'Create my test');

  const regenBtn = s.regenerate
    ? h('button', { class: 'btn small', type: 'button', onclick: async () => {
        regenBtn.disabled = true;
        try { await s.regenerate(); } catch (e) { toast(e.message, true); regenBtn.disabled = false; }
      } }, 'Get new suggestions')
    : null;
=======
  const submitBtn = h('button', { class: 'btn primary', type: 'button', onclick: submit }, 'Create my test ✨');
>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d

  const customPanel = buildCustomPanel((q) => {
    if (s.items.length >= 15) { toast('15 questions is the max.', true); return false; }
    s.items.push(q);
    refresh();
<<<<<<< HEAD
    toast('Question added');
=======
    toast('Added your question!');
>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d
    return true;
  });

  app.replaceChildren(
    h('section', { class: 'section' },
<<<<<<< HEAD
      h('span', { class: 'pill ' + (s.mode === 'couple' ? 'pink' : '') }, modeName(s.mode) + ' test'),
      isRound2 ? h('span', { class: 'pill sun' }, 'round ' + s.round) : null,
      h('h2', {}, isRound2 ? 'build round ' : 'build your ', h('em', {}, isRound2 ? String(s.round) : 'test')),
      h('p', { class: 'muted' }, isRound2
        ? 'Answer each new question about yourself. Same link rules: share it and compare with round 1.'
        : 'Answer each question about yourself. Later, your person guesses what you picked.'),
      s.note
        ? h('div', { class: 'card lav suggest-note' }, stk('sparkle'), h('p', { style: 'margin:0' }, s.note))
        : null,
      h('div', { class: 'builder-grid', style: s.note ? 'margin-top:18px' : '' },
        h('div', { class: 'b-side' },
          h('div', { class: 'card teal b-name' },
            h('label', { class: 'field', for: 'creator-name' }, 'Your name'), nameInput),
          h('div', { class: 'b-tools' }, customPanel),
          h('div', { class: 'b-action action-bar' },
            errBox,
            submitBtn)),
        h('div', { class: 'b-list' },
          h('div', { class: 'builder-head' },
            h('h3', {}, 'Questions'),
            h('div', { class: 'row' }, counter,
              s.allowStarter ? h('button', { class: 'btn small', type: 'button', onclick: addStarter }, 'Add starter question') : null,
              regenBtn)),
          list)))
  );
  refresh();
  focusMain();
=======
      h('span', { class: 'pill ' + (s.mode === 'couple' ? 'pink' : '') }, s.mode === 'couple' ? 'couple test' : 'friendship test'),
      h('h2', {}, 'build your ', h('em', {}, 'test')),
      h('p', { class: 'muted' }, 'Answer each question about yourself. Later, your person guesses what you picked.'),
      h('div', { class: 'card teal' },
        h('label', { class: 'field', for: 'creator-name' }, 'Your name'), nameInput),
      h('div', { class: 'builder-head' },
        h('h3', {}, 'Questions'),
        h('div', { class: 'row' }, counter, h('button', { class: 'btn small', type: 'button', onclick: addStarter }, '+ starter question'))),
      list,
      customPanel,
      h('div', { class: 'sticky-bar' },
        h('div', {}, h('span', { class: 'muted' }, 'Private until you share the link.'), errBox),
        submitBtn)
    )
  );
  refresh();
  app.focus({ preventScroll: true });
>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d
}

function buildCustomPanel(onAdd) {
  const typeSel = h('select', { id: 'c-type' },
    h('option', { value: 'mc' }, 'Multiple choice'),
    h('option', { value: 'tot' }, 'This or that'),
    h('option', { value: 'tf' }, 'True or false'),
    h('option', { value: 'slider' }, 'Scale 1 to 10'),
    h('option', { value: 'text' }, 'Short answer'));
<<<<<<< HEAD
  const text = h('input', { type: 'text', id: 'c-text', maxlength: '140', placeholder: "What's my go-to karaoke song?", autocomplete: 'off' });
  const opts = h('textarea', { id: 'c-opts', placeholder: 'One option per line\nPizza\nSushi\nTacos' });
  const hint = h('p', { class: 'hint' }, '2 to 5 options, one per line.');
  const optsWrap = h('div', {}, h('label', { class: 'field', for: 'c-opts' }, 'Answer options'), opts, hint);
=======
  const text = h('input', { type: 'text', id: 'c-text', maxlength: '140', placeholder: "e.g. What's my go-to karaoke song?", autocomplete: 'off' });
  const opts = h('textarea', { id: 'c-opts', placeholder: 'One option per line\nPizza\nSushi\nTacos' });
  const optsWrap = h('div', {}, h('label', { class: 'field', for: 'c-opts' }, 'Answer options'), opts,
    h('p', { class: 'hint', id: 'c-opts-hint' }, '2 to 5 options, one per line.'));
>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d
  const err = h('div', { class: 'error', role: 'alert' });

  const syncType = () => {
    const t = typeSel.value;
    optsWrap.hidden = !(t === 'mc' || t === 'tot');
<<<<<<< HEAD
    hint.textContent = t === 'tot' ? 'Exactly 2 options, one per line.' : '2 to 5 options, one per line.';
=======
    optsWrap.querySelector('#c-opts-hint').textContent = t === 'tot' ? 'Exactly 2 options, one per line.' : '2 to 5 options, one per line.';
>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d
  };
  typeSel.addEventListener('change', syncType);
  syncType();

  const add = h('button', { class: 'btn lime', type: 'button' }, 'Add question');
  add.addEventListener('click', () => {
    err.textContent = '';
    const t = typeSel.value;
    const qtext = text.value.trim();
    if (qtext.length < 5) { err.textContent = 'Write the question first (at least 5 characters).'; return; }
    let options = null;
    if (t === 'tf') options = ['True', 'False'];
    if (t === 'mc' || t === 'tot') {
      options = opts.value.split('\n').map((o) => o.trim()).filter(Boolean);
      const [min, max] = t === 'tot' ? [2, 2] : [2, 5];
      if (options.length < min || options.length > max) { err.textContent = t === 'tot' ? 'This or that needs exactly 2 options.' : 'Add 2 to 5 options.'; return; }
      if (new Set(options.map((o) => o.toLowerCase())).size !== options.length) { err.textContent = 'Options must be different.'; return; }
    }
    const ok = onAdd({ custom: true, type: t, ask: qtext, options, answer: null });
    if (ok) { text.value = ''; opts.value = ''; }
  });

<<<<<<< HEAD
  return h('details', { class: 'card lav custom-panel' },
    h('summary', {}, 'Write your own question'),
    h('p', { class: 'muted' }, 'Write it the way your guesser will read it, like "What is Riya\'s dream job?". You can use {name} and we fill in your name.'),
    h('div', { class: 'stack' },
      h('div', {}, h('label', { class: 'field', for: 'c-type' }, 'Type'), typeSel),
      h('div', {}, h('label', { class: 'field', for: 'c-text' }, 'Question'), text),
      optsWrap, err,
      h('p', { class: 'hint' }, 'No links, phone numbers or rude words please. Every question is checked.'),
      add));
=======
  return h('details', { class: 'card lav custom-panel section' },
    h('summary', {}, '✍️ write your own question'),
    h('p', { class: 'muted' }, 'Write it the way your guesser will read it, like "What is Riya\'s dream job?". You can use {name} and we will fill in your name.'),
    h('div', { class: 'grid two' },
      h('div', {}, h('label', { class: 'field', for: 'c-type' }, 'Type'), typeSel),
      h('div', {}, h('label', { class: 'field', for: 'c-text' }, 'Question'), text)),
    optsWrap, err,
    h('p', { class: 'hint' }, 'No links, phone numbers or rude words please. We check every question.'),
    add);
>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d
}

// ---------- share screen ----------

function renderShare(out, name, mode) {
  const shareUrl = `${origin()}/t/${out.slug}`;
  const dashUrl = `${origin()}/d/${out.adminToken}`;
<<<<<<< HEAD
  const msg = `Think you know me? Take my Whimsi ${modeName(mode)} test${out.round > 1 ? ' (round ' + out.round + ')' : ''}: ${shareUrl}`;

  const shareBtn = h('button', { class: 'btn primary', type: 'button' }, 'Share');
  shareBtn.addEventListener('click', async () => {
    if (navigator.share) {
      try { await navigator.share({ title: 'Whimsi', text: msg }); } catch { /* cancelled */ }
=======
  const msg = mode === 'couple'
    ? `Think you know me? Take my couple test 💘 ${shareUrl}`
    : `Think you know me? Take my friendship test 🫶 ${shareUrl}`;

  const shareBtn = h('button', { class: 'btn primary', type: 'button' }, 'Share…');
  shareBtn.addEventListener('click', async () => {
    if (navigator.share) {
      try { await navigator.share({ title: 'Know me test', text: msg }); } catch { /* cancelled */ }
>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d
    } else {
      copyText(msg);
    }
  });

  app.replaceChildren(
    h('section', { class: 'section center' },
<<<<<<< HEAD
      stk('star', 'lg'),
      h('h2', {}, 'your test is ', h('em', {}, 'live')),
      h('p', { class: 'muted' }, `Send this link to the people who think they know you, ${name}.`),
      h('div', { class: 'share-grid' },
        h('div', { class: 'card teal' },
          h('label', { class: 'field', for: 'share-url' }, 'Share link (public)'),
          h('div', { class: 'copy-row' },
            h('input', { type: 'text', id: 'share-url', readonly: true, value: shareUrl }),
            h('button', { class: 'btn', type: 'button', onclick: () => copyText(shareUrl) }, 'Copy')),
          h('div', { class: 'row', style: 'margin-top:14px' },
            shareBtn,
            h('a', { class: 'btn lime', href: 'https://wa.me/?text=' + encodeURIComponent(msg), target: '_blank', rel: 'noopener noreferrer' }, 'WhatsApp'),
            h('a', { class: 'btn', href: '/t/' + out.slug, 'data-link': true }, 'Preview'))),
        h('div', { class: 'card pink' },
          h('label', { class: 'field', for: 'dash-url' }, 'Your private dashboard link'),
          h('p', { class: 'muted' }, 'There are no accounts, so this link is the only way back to your results. Save it and keep it to yourself. We also remember it in this browser.'),
          h('div', { class: 'copy-row' },
            h('input', { type: 'text', id: 'dash-url', readonly: true, value: dashUrl }),
            h('button', { class: 'btn', type: 'button', onclick: () => copyText(dashUrl) }, 'Copy')),
          h('div', { class: 'row', style: 'margin-top:14px' },
            h('a', { class: 'btn sun', href: '/d/' + out.adminToken, 'data-link': true }, 'Open dashboard')))))
  );
  window.scrollTo(0, 0);
  focusMain();
=======
      h('div', { class: 'tier-emoji' }, '🎉'),
      h('h2', {}, 'your test is ', h('em', {}, 'live')),
      h('p', { class: 'muted' }, `Send this link to the people who think they know you, ${name}.`),
      h('div', { class: 'card teal', style: 'text-align:left' },
        h('label', { class: 'field', for: 'share-url' }, 'Share link (public)'),
        h('div', { class: 'copy-row' },
          h('input', { type: 'text', id: 'share-url', readonly: true, value: shareUrl }),
          h('button', { class: 'btn', type: 'button', onclick: () => copyText(shareUrl) }, 'Copy')),
        h('div', { class: 'row', style: 'margin-top:14px' },
          shareBtn,
          h('a', { class: 'btn lime', href: 'https://wa.me/?text=' + encodeURIComponent(msg), target: '_blank', rel: 'noopener noreferrer' }, 'WhatsApp'),
          h('a', { class: 'btn', href: '/t/' + out.slug, 'data-link': true }, 'Preview test'))),
      h('div', { class: 'card pink section', style: 'text-align:left' },
        h('label', { class: 'field', for: 'dash-url' }, 'Your private dashboard link'),
        h('p', { class: 'muted' }, 'There are no accounts, so this link is the only way back to your results. Save it and keep it to yourself. (We also remember it in this browser.)'),
        h('div', { class: 'copy-row' },
          h('input', { type: 'text', id: 'dash-url', readonly: true, value: dashUrl }),
          h('button', { class: 'btn', type: 'button', onclick: () => copyText(dashUrl) }, 'Copy')),
        h('div', { class: 'row', style: 'margin-top:14px' },
          h('a', { class: 'btn sun', href: '/d/' + out.adminToken, 'data-link': true }, 'Open dashboard'))))
  );
  window.scrollTo(0, 0);
  app.focus({ preventScroll: true });
>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d
}

// ---------- guesser flow ----------

async function renderPlay(slug) {
  loading();
  const test = await api('/api/t/' + slug);
  const name = test.creatorName;
  const isCouple = test.mode === 'couple';
  const answers = new Map();
  let index = -1;

<<<<<<< HEAD
  // In a head-to-head reply the opponent is expected to play under the name used on the first test.
  const nameInput = h('input', { type: 'text', maxlength: '24', placeholder: 'Your first name', value: test.versus ? test.versus.opponentName : store.get('whimsi_guesser', ''), autocomplete: 'given-name', id: 'guesser-name' });
=======
  const nameInput = h('input', { type: 'text', maxlength: '24', placeholder: 'Your first name', value: store.get('knowme_guesser', ''), autocomplete: 'given-name', id: 'guesser-name' });
>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d

  function intro() {
    const err = h('div', { class: 'error', role: 'alert' });
    const go = () => {
      const g = nameInput.value.trim();
      if (!g) { err.textContent = 'Tell us your name first.'; nameInput.focus(); return; }
<<<<<<< HEAD
      store.set('whimsi_guesser', g);
=======
      store.set('knowme_guesser', g);
>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d
      index = 0;
      draw();
    };
    nameInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
    app.replaceChildren(
      h('section', { class: 'hero' },
<<<<<<< HEAD
        deco(isCouple ? 'heart' : 'smiley', 'd1'), deco('sparkle', 'd2'), deco('bubble', 'd3'), deco('star', 'd4'), deco('flower', 'd5'), deco('cloud', 'd6'),
        h('p', { class: 'hand' }, `${test.questions.length} questions, about 2 minutes`),
        test.round > 1 ? h('p', {}, h('span', { class: 'pill sun' }, 'round ' + test.round)) : null,
        h('h1', {}, 'how well do you know ', h('em', {}, name), '?'),
        h('p', { class: 'lede' }, `${name} answered these about themselves. Guess what they picked and see your score.`),
        test.versus
          ? h('div', { class: 'card lav intro-card', style: 'margin-bottom:16px' },
              h('p', { style: 'margin:0' },
                `${test.versus.challengerName} took ${test.versus.opponentName}'s test and got ${test.versus.challengerScore}/${test.versus.challengerTotal}. Now see how well you know ${test.versus.challengerName}. Keep the name "${test.versus.opponentName}" below to get your head-to-head.`))
          : null,
        h('div', { class: 'card teal intro-card' },
          h('label', { class: 'field', for: 'guesser-name' }, 'Your name'), nameInput, err,
          h('div', { class: 'row', style: 'margin-top:14px' },
            h('button', { class: 'btn primary wide', type: 'button', onclick: go }, "Let's go"))))
    );
    focusMain();
=======
        h('span', { class: 'sticker s1', 'aria-hidden': 'true' }, isCouple ? '💘' : '🫶'),
        h('span', { class: 'sticker s2', 'aria-hidden': 'true' }, '✨'),
        h('p', { class: 'hand' }, `${test.questions.length} questions · about 2 minutes`),
        h('h1', {}, 'how well do you know ', h('em', {}, name), '?'),
        h('p', { class: 'lede' }, `${name} answered these about themselves. Guess what they picked and see your score.`),
        h('div', { class: 'card teal', style: 'max-width:420px;margin:0 auto;text-align:left;position:relative;z-index:2' },
          h('label', { class: 'field', for: 'guesser-name' }, 'Your name'), nameInput, err,
          h('div', { class: 'row', style: 'margin-top:14px' },
            h('button', { class: 'btn primary', type: 'button', onclick: go }, "Let's go →"))))
    );
    app.focus({ preventScroll: true });
>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d
  }

  function draw() {
    const q = test.questions[index];
    const total = test.questions.length;
    const last = index === total - 1;
    let current = answers.has(q.id) ? answers.get(q.id) : null;

<<<<<<< HEAD
    const next = h('button', { class: 'btn primary', type: 'button', disabled: current == null }, last ? 'See my score' : 'Next');
    const back = h('button', { class: 'btn ghost', type: 'button', disabled: index === 0 }, 'Back');
=======
    const next = h('button', { class: 'btn primary', type: 'button', disabled: current == null }, last ? 'See my score ✨' : 'Next →');
    const back = h('button', { class: 'btn ghost', type: 'button', disabled: index === 0 }, '← Back');
>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d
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

<<<<<<< HEAD
    const progressFill = h('div');
    progressFill.style.width = `${((index + 1) / total) * 100}%`;

    app.replaceChildren(
      h('section', { class: 'section play-wrap' },
        deco(index % 2 ? 'star' : 'sparkle', 'd2'),
        h('p', { class: 'hand' }, `question ${index + 1} of ${total}`),
        h('div', { class: 'progress', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(total), 'aria-valuenow': String(index + 1) }, progressFill),
        h('h2', { class: 'play-q' }, q.text),
        h('div', { class: 'card' }, widget),
        err,
        h('div', { class: 'play-nav' }, back, next))
    );
    window.scrollTo(0, 0);
    focusMain();
=======
    app.replaceChildren(
      h('section', { class: 'section' },
        h('p', { class: 'hand' }, `question ${index + 1} of ${total}`),
        h('div', { class: 'progress', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(total), 'aria-valuenow': String(index + 1) },
          h('div')),
        h('h2', { class: 'play-q' }, q.text),
        h('div', { class: 'card' }, widget),
        err,
        h('div', { class: 'row', style: 'margin-top:20px;justify-content:space-between' }, back, next))
    );
    app.querySelector('.progress > div').style.width = `${((index + 1) / total) * 100}%`;
    window.scrollTo(0, 0);
    app.focus({ preventScroll: true });
>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d
  }

  intro();
}

// ---------- result ----------

async function renderResult(token) {
  loading('counting your points...');
  const r = await api('/api/r/' + token);
  const link = `${origin()}/t/${r.shareSlug}`;
<<<<<<< HEAD
  const msg = `I scored ${r.score}/${r.total} on ${r.creatorName}'s Whimsi ${modeName(r.mode)} test: ${r.tier.title}. Try it: ${link}`;
=======
  const msg = `I scored ${r.score}/${r.total} on ${r.creatorName}'s ${r.mode === 'couple' ? 'couple' : 'friendship'} test: ${r.tier.title} ${r.tier.emoji}. Try it: ${link}`;
>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d

  const shareBtn = h('button', { class: 'btn primary', type: 'button' }, 'Share my score');
  shareBtn.addEventListener('click', async () => {
    if (navigator.share) {
<<<<<<< HEAD
      try { await navigator.share({ title: 'My Whimsi score', text: msg }); } catch { /* cancelled */ }
    } else copyText(msg);
  });

  const markFor = { right: 'mark-right', wrong: 'mark-wrong', pending: 'mark-pending' };

  app.replaceChildren(
    h('section', { class: 'section result-grid' },
      h('div', { class: 'result-summary' },
        h('p', { class: 'hand' }, `${r.guesserName}, you took ${r.creatorName}'s test`),
        h('span', { class: 'sticker-inline tier-sticker', 'aria-hidden': 'true' }, sticker(r.tier.sticker)),
        h('h1', {}, r.tier.title),
        h('div', { class: 'score-badge' },
          h('div', { class: 'num' }, `${r.score}/${r.total}`),
          h('div', { class: 'muted' }, `${r.tier.percent}% right`)),
        h('p', { class: 'lede' }, r.tier.blurb),
        r.pending
          ? h('p', { class: 'muted' }, `${r.pending} short answer${r.pending > 1 ? 's are' : ' is'} waiting for ${r.creatorName} to judge. Your score may go up.`)
          : null,
        h('div', { class: 'row center' },
          shareBtn,
          h('a', { class: 'btn lime', href: '/create?mode=' + r.mode, 'data-link': true }, 'Make my own test')),
        cardActions(
          () => window.WhimsiCards.scoreCard({ guesserName: r.guesserName, creatorName: r.creatorName, tierTitle: r.tier.title, tierSticker: r.tier.sticker, score: r.score, total: r.total, percent: r.tier.percent }),
          'whimsi-score.png', msg),
        r.duel ? duelPanel({ name: r.duel.youName, percent: r.duel.youPercent }, { name: r.duel.themName, percent: r.duel.themPercent }, r.duel.pending) : null,
        r.isReply ? null : replyCard(r, token)),
      h('div', {},
        h('h2', {}, 'the receipts'),
        h('ul', { class: 'breakdown' },
          r.breakdown.map((b) =>
            h('li', { class: b.status },
              h('span', { class: 'sticker-inline mark', 'aria-hidden': 'true' }, sticker(markFor[b.status])),
              h('div', { class: 'overflow-safe' },
                h('span', { class: 'sr-only' }, b.status + '. '),
                h('div', { class: 'qt' }, b.text),
                h('div', { class: 'ans' },
                  `You said: ${b.yourAnswer}`,
                  b.status === 'wrong' ? ` · ${r.creatorName} picked: ${b.correctAnswer}` : '',
                  b.status === 'pending' ? ' · waiting for the creator' : ''),
                b.status === 'wrong' && b.type === 'slider' ? h('div', { class: 'ans' }, 'Within 1 point counts as right.') : null))))))
  );
  window.scrollTo(0, 0);
  focusMain();
}

// ---------- share cards + head to head (shared by result page and dashboard) ----------

// Save / Share buttons that render a card image on demand.
function cardActions(build, filename, text) {
  const mk = (label, cls, mode) => {
    const b = h('button', { class: 'btn ' + cls, type: 'button' }, label);
    b.addEventListener('click', async () => {
      b.disabled = true;
      b.textContent = 'Making card...';
      try {
        const blob = await build();
        if (mode === 'save') { window.WhimsiCards.save(blob, filename); toast('Card saved'); }
        else if ((await window.WhimsiCards.share(blob, filename, text)) === 'saved') toast('Card saved. Post it from your gallery.');
      } catch (e) {
        toast(e.message || 'Could not make the card.', true);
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
      h('div', { class: 'muted overflow-safe' }, `knows ${other.name}`),
      h('div', { class: 'num' }, p.percent + '%'));
  return h('div', { class: 'card sun duel' },
    h('span', { class: 'pill pink' }, 'head to head'),
    h('div', { class: 'duel-grid' }, tileFor(a, b, win === a), tileFor(b, a, win === b)),
    h('h3', { class: 'center overflow-safe' }, tie ? 'A dead heat' : `${win.name} knows ${lose.name} better`),
    pending ? h('p', { class: 'hint center' }, 'Some short answers still need judging, so this could change.') : null,
    cardActions(() => window.WhimsiCards.duelCard({ a, b }), 'whimsi-head-to-head.png', `${a.name} vs ${b.name} on Whimsi`));
}

function replyCard(r, token) {
  return h('div', { class: 'card lav reply-card' },
    h('div', { class: 'row', style: 'flex-wrap:nowrap;align-items:flex-start' },
      stk('bubble'),
      h('div', {},
        h('h3', {}, 'Your turn'),
        h('p', { class: 'muted' }, `Make your own test so ${r.creatorName} can guess you back. Whimsi then shows who knows whom better.`))),
    h('a', { class: 'btn primary wide', href: `/create?mode=${r.mode}&versus=${token}`, 'data-link': true }, 'Reply with my test'));
=======
      try { await navigator.share({ title: 'My score', text: msg }); } catch { /* cancelled */ }
    } else copyText(msg);
  });

  app.replaceChildren(
    h('section', { class: 'section center' },
      h('p', { class: 'hand' }, `${r.guesserName}, you took ${r.creatorName}'s test`),
      h('span', { class: 'tier-emoji' }, r.tier.emoji),
      h('h1', {}, r.tier.title),
      h('div', { class: 'score-badge' },
        h('div', { class: 'num' }, `${r.score}/${r.total}`),
        h('div', { class: 'muted' }, `${r.tier.percent}% right`)),
      h('p', { class: 'lede' }, r.tier.blurb),
      r.pending
        ? h('p', { class: 'muted' }, `${r.pending} short answer${r.pending > 1 ? 's are' : ' is'} waiting for ${r.creatorName} to judge. Your score may go up!`)
        : null,
      h('div', { class: 'row center' },
        shareBtn,
        h('a', { class: 'btn lime', href: '/create?mode=' + r.mode, 'data-link': true }, 'Make my own test'))),
    h('section', { class: 'section' },
      h('h2', {}, 'the receipts'),
      h('ul', { class: 'breakdown' },
        r.breakdown.map((b) =>
          h('li', { class: b.status },
            h('span', { class: 'mark', 'aria-hidden': 'true' }, b.status === 'right' ? '✅' : b.status === 'wrong' ? '❌' : '⏳'),
            h('div', {},
              h('div', { class: 'qt' }, b.text),
              h('div', { class: 'ans' },
                `You said: ${b.yourAnswer}`,
                b.status === 'wrong' ? ` · ${r.creatorName} picked: ${b.correctAnswer}` : '',
                b.status === 'pending' ? ' · waiting for the creator' : ''),
              b.status === 'wrong' && b.type === 'slider' ? h('div', { class: 'ans' }, 'Within 1 point counts as right.') : null)))))
  );
  window.scrollTo(0, 0);
  app.focus({ preventScroll: true });
>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d
}

// ---------- dashboard ----------

<<<<<<< HEAD
const INSIGHT_STICKER = { hard: 'magnifier', easy: 'star', mixup: 'bubble', topics: 'flower' };

=======
>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d
async function renderDashboard(token) {
  loading('opening your dashboard...');
  const d = await api('/api/d/' + token);
  const shareUrl = `${origin()}/t/${d.shareSlug}`;
  const pct = (n, t) => (t ? Math.round((n / t) * 100) : 0);
<<<<<<< HEAD
=======

>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d
  const reload = async () => { await renderDashboard(token); };

  const grade = async (answerId, correct) => {
    try {
      await api(`/api/d/${token}/grade`, { body: { answerId, correct } });
      await reload();
    } catch (e) { toast(e.message, true); }
  };

<<<<<<< HEAD
  // ----- left column: people -----
  const colA = [];

  colA.push(
    h('div', { class: 'card teal' },
      h('label', { class: 'field', for: 'dash-share' }, 'Share link'),
      h('div', { class: 'copy-row' },
        h('input', { type: 'text', id: 'dash-share', readonly: true, value: shareUrl }),
        h('button', { class: 'btn', type: 'button', onclick: () => copyText(shareUrl) }, 'Copy'),
        h('button', { class: 'btn lime', type: 'button', onclick: reload }, 'Refresh')),
      h('p', { class: 'hint' }, 'This page is private. Anyone with this page link can see your results, so do not share it.'))
  );

  // two-way mode: head to head, or waiting for the other person
  if (d.duel) {
    if (d.duel.waiting) {
      colA.push(
        h('div', { class: 'card lav' },
          h('span', { class: 'pill pink' }, 'head to head'),
          h('h3', {}, `Waiting for ${d.duel.opponentName}`),
          h('p', { class: 'muted overflow-safe' }, `You scored ${d.duel.yourScore}/${d.duel.yourTotal} on ${d.duel.opponentName}'s test. Send them your link. They should play as "${d.duel.opponentName}" so Whimsi can settle who knows whom better.`)));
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
        h('h3', {}, 'Replies to your test'),
        d.replies.map((rp) =>
          h('div', { class: 'row between', style: 'margin-top:10px' },
            h('span', { class: 'overflow-safe' }, rp.taken ? `${rp.from} made a test for you. You played it.` : `${rp.from} made a test for you.`),
            rp.taken ? null : h('a', { class: 'btn small primary', href: '/t/' + rp.shareSlug, 'data-link': true }, 'Take it')))));
  }

  if (d.winner) {
    colA.push(
      h('div', { class: 'card sun winner' },
        stk('crown', 'lg'),
        h('p', { class: 'hand' }, 'knows you best'),
        h('h2', { class: 'overflow-safe' }, d.winner.name),
        h('p', { style: 'margin:0' }, `${d.winner.score}/${d.winner.total} · ${d.winner.tier.title}`),
        cardActions(
          () => window.WhimsiCards.winnerCard({ winnerName: d.winner.name, creatorName: d.creatorName, score: d.winner.score, total: d.winner.total, tierTitle: d.winner.tier.title }),
          'whimsi-winner.png', `${d.winner.name} knows ${d.creatorName} best on Whimsi`))
    );
  }

  if (d.guesserCount) {
    colA.push(
      h('div', {},
        h('h2', {}, `leaderboard (${d.guesserCount})`),
        h('ol', { class: 'board' },
          d.leaderboard.map((g) =>
            h('li', {},
              h('span', { class: 'rank' }, String(g.rank)),
              h('div', { class: 'overflow-safe' }, h('strong', {}, g.name), h('div', { class: 'muted' }, `${g.tier.title}${g.pending ? ` · ${g.pending} pending` : ''}`)),
              h('strong', {}, `${g.score}/${g.total}`)))))
    );
  }

  if (d.pendingReview.length) {
    colA.push(
      h('div', {},
=======
  const sections = [];

  sections.push(
    h('section', { class: 'section' },
      h('span', { class: 'pill ' + (d.mode === 'couple' ? 'pink' : '') }, d.mode === 'couple' ? 'couple test' : 'friendship test'),
      h('h2', {}, `${d.creatorName}'s `, h('em', {}, 'dashboard')),
      h('div', { class: 'card teal' },
        h('label', { class: 'field', for: 'dash-share' }, 'Share link'),
        h('div', { class: 'copy-row' },
          h('input', { type: 'text', id: 'dash-share', readonly: true, value: shareUrl }),
          h('button', { class: 'btn', type: 'button', onclick: () => copyText(shareUrl) }, 'Copy'),
          h('button', { class: 'btn lime', type: 'button', onclick: reload }, '🔄 Refresh')),
        h('p', { class: 'hint' }, 'This page is private. Anyone with this page link can see your results, so do not share it.')))
  );

  if (!d.guesserCount) {
    sections.push(h('section', { class: 'section card center' },
      h('div', { class: 'tier-emoji' }, '🦗'),
      h('h3', {}, 'No guesses yet'),
      h('p', { class: 'muted' }, 'Send your link to someone. Results show up here.')));
    app.replaceChildren(...sections);
    app.focus({ preventScroll: true });
    return;
  }

  if (d.winner) {
    sections.push(
      h('section', { class: 'section' },
        h('div', { class: 'card winner' },
          h('div', { class: 'crown' }, '👑'),
          h('p', { class: 'hand' }, 'knows you best'),
          h('h2', {}, d.winner.name),
          h('p', {}, `${d.winner.score}/${d.winner.total} · ${d.winner.tier.title} ${d.winner.tier.emoji}`)))
    );
  }

  sections.push(
    h('section', { class: 'section' },
      h('h2', {}, `leaderboard (${d.guesserCount})`),
      h('ol', { class: 'board' },
        d.leaderboard.map((g) =>
          h('li', {},
            h('span', { class: 'rank' }, String(g.rank)),
            h('div', {}, h('strong', {}, g.name), h('div', { class: 'muted' }, `${g.tier.title} ${g.tier.emoji}${g.pending ? ` · ${g.pending} pending` : ''}`)),
            h('strong', {}, `${g.score}/${g.total}`)))))
  );

  if (d.pendingReview.length) {
    sections.push(
      h('section', { class: 'section' },
>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d
        h('h2', {}, 'needs your ruling'),
        h('p', { class: 'muted' }, 'These short answers were not an obvious match. You decide.'),
        d.pendingReview.map((p) =>
          h('div', { class: 'review-item' },
            h('div', { class: 'muted' }, `${p.guesser} on: ${p.question}`),
            h('div', {}, h('strong', {}, `Their answer: ${p.given}`), `  ·  yours: ${p.correctAnswer}`),
            h('div', { class: 'row', style: 'margin-top:10px' },
<<<<<<< HEAD
              h('button', { class: 'btn small lime', type: 'button', onclick: () => grade(p.answerId, true) }, 'Count it'),
              h('button', { class: 'btn small', type: 'button', onclick: () => grade(p.answerId, false) }, 'Not a match')))))
    );
  }

  colA.push(
    h('div', { class: 'card lav' },
      h('div', { class: 'row', style: 'flex-wrap:nowrap;align-items:flex-start' },
        stk('sparkle'),
        h('div', {},
          h('h3', {}, 'Round 2'),
          h('p', { class: 'muted' }, d.canRound2
            ? 'Whimsi reads how everyone did and suggests six sharper questions on what your guessers missed.'
            : 'Get at least one guesser first. Round 2 questions are built from how people did.'))),
      d.canRound2
        ? h('a', { class: 'btn primary wide', href: `/d/${token}/round2`, 'data-link': true }, 'Build round ' + (d.round + 1))
        : h('button', { class: 'btn wide', type: 'button', disabled: true }, 'Waiting for a guesser'))
  );

  colA.push(deleteBox(token));

  // ----- right column: analysis -----
  const colB = [];

  if (!d.guesserCount) {
    colB.push(
      h('div', { class: 'card center' },
        stk('cloud', 'lg'),
        h('h3', {}, 'No guesses yet'),
        h('p', { class: 'muted' }, 'Send your link to someone. Scores, insights and topic charts show up here.'))
    );
  } else {
    colB.push(
      h('div', { class: 'tiles' },
        tile(String(d.guesserCount), d.guesserCount === 1 ? 'guesser' : 'guessers'),
        tile(d.overview.averagePercent + '%', 'average score'),
        tile(`${d.overview.bestScore}/${d.totalQuestions}`, 'best score'))
    );

    if (d.insights.length) {
      colB.push(
        h('div', {},
          h('h2', {}, 'what we noticed'),
          d.lowData ? h('p', { class: 'muted' }, 'Early read: patterns firm up once 3 or more people have guessed.') : null,
          h('div', { class: 'card' },
            d.insights.map((ins) =>
              h('div', { class: 'insight' },
                stk(INSIGHT_STICKER[ins.kind] || 'star'),
                h('div', { class: 'overflow-safe' }, h('h4', {}, ins.title), h('p', {}, ins.text))))))
      );
    }

    if (d.topics.length) {
      colB.push(
        h('div', {},
          h('h2', {}, 'how well they know each side of you'),
          h('div', { class: 'card' },
            d.topics.slice().sort((a, b) => b.percent - a.percent).map((t) =>
              h('div', {},
                h('div', { class: 'topic-row' },
                  h('strong', {}, t.label),
                  h('span', { class: 'muted' }, `${t.percent}% · ${t.questions} ${t.questions === 1 ? 'question' : 'questions'}`)),
                bar(t.percent, 'teal', `${t.label}: ${t.percent}%`)))))
      );
    }

    const stats = d.questionStats.slice().sort((a, b) => pct(a.right, a.attempts) - pct(b.right, b.attempts));
    colB.push(
      h('div', {},
        h('h2', {}, 'question by question'),
        h('p', { class: 'muted' }, 'Hardest first. Open a question to see exactly what people picked.'),
        h('div', { class: 'card' },
          stats.map((s) => {
            const p = pct(s.right, s.attempts);
            return h('div', { class: 'stat-q' },
              h('strong', { class: 'overflow-safe' }, s.text),
              bar(p, '', `${p}% got this right`),
              h('div', { class: 'muted overflow-safe' },
                `${s.right} of ${s.attempts} got it · you picked "${s.correctAnswer}"`,
                s.topWrong ? ` · most common miss: "${s.topWrong.answer}" (${s.topWrong.count})` : ''),
              s.distribution ? distribution(s) : null);
          })))
    );
  }

  app.replaceChildren(
    h('section', { class: 'section' },
      h('span', { class: 'pill ' + (d.mode === 'couple' ? 'pink' : '') }, modeName(d.mode) + ' test'),
      d.round > 1 ? h('span', { class: 'pill sun' }, 'round ' + d.round) : null,
      h('h2', { class: 'overflow-safe' }, `${d.creatorName}'s `, h('em', {}, 'dashboard')),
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
      h('h3', {}, 'Delete this test'),
      h('p', { class: 'muted' }, confirming
        ? 'This permanently removes the questions, every guess and all results. It cannot be undone.'
        : 'Remove this test and everyone\'s results from Whimsi for good.'),
      confirming
        ? h('div', { class: 'row' },
            h('button', { class: 'btn primary', type: 'button', onclick: doDelete }, 'Yes, delete everything'),
            h('button', { class: 'btn', type: 'button', onclick: () => draw(false) }, 'Keep it'))
        : h('button', { class: 'btn', type: 'button', onclick: () => draw(true) }, 'Delete test'));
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
    h('summary', {}, 'See all answers'),
    keys.map((k) => {
      const n = dist[k] || 0;
      const mine = k === s.correctAnswer;
      return h('div', {},
        h('div', { class: 'dist-row' + (mine ? ' mine' : '') },
          h('strong', {}, k + (mine ? ' (your pick)' : '')), h('span', { class: 'muted' }, String(n))),
        bar(Math.round((n / total) * 100), mine ? 'teal' : '', `${k}: ${n}`));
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
      note: out.note,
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

  const section = (title, ...paras) => h('div', { class: 'card' }, h('h3', {}, title), paras.map((p) => h('p', {}, p)));
  const keep = cfg.retentionDays
    ? `A test that nobody has touched for ${cfg.retentionDays} days is deleted automatically, along with its results.`
    : 'Tests are kept until their creator deletes them.';
  const ai = cfg.aiEnabled
    ? 'Round 2 uses Claude, an AI model from Anthropic. When you ask for round 2, Whimsi sends it: how well guessers did on each topic as percentages, the text of up to four questions guessers found hardest with the answer you picked, the most common wrong choice on multiple-choice questions, and a list of the questions you have already asked. It never sends guesser names or anything a guesser typed.'
    : 'Round 2 picks questions from Whimsi\'s built-in bank. Nothing about your test is sent to any AI service.';

  app.replaceChildren(
    h('section', { class: 'section prose' },
      h('p', { class: 'hand' }, 'the short, honest version'),
      h('h2', {}, 'privacy and ', h('em', {}, 'house rules')),
      h('div', { class: 'stack' },
        section('What Whimsi keeps',
          'The first names you type, the questions, your answers, everyone\'s guesses and the scores. There are no accounts, no emails and no phone numbers.',
          'Your IP address is held in memory for a short while to slow down spam. It is not saved with your test. Whoever hosts this site may keep their own server logs.'),
        section('Who can see what',
          'The share link shows the questions and the creator\'s first name, never the answers. A result link shows one guesser\'s breakdown, including the right answers. The private dashboard link shows everything about a test, so treat it like a password.'),
        section('Anonymous totals',
          'For the built-in starter questions only, Whimsi adds up how many guesses were right. That is how it can tell you a question is tricky or easy, and pick better ones. These totals have no names and never include questions you wrote or anything you typed.'),
        section('AI and round 2', ai),
        section('Keeping and deleting', keep, 'You can delete a test any time from its dashboard. That removes the questions, every guess and the results, and they stop counting toward the anonymous totals.'),
        section('House rules',
          'Keep it kind and playful. No harassment, no sexual or hateful content, and no private details about other people such as phone numbers, addresses or links. Questions are checked automatically. The filter is not perfect, so please do your part.'),
        section('Questions?',
          cfg.contactEmail ? ['Write to ', h('a', { href: 'mailto:' + cfg.contactEmail }, cfg.contactEmail), '.'] : 'Contact the person who runs this site.'))));
  focusMain();
=======
              h('button', { class: 'btn small lime', type: 'button', onclick: () => grade(p.answerId, true) }, 'Count it ✅'),
              h('button', { class: 'btn small', type: 'button', onclick: () => grade(p.answerId, false) }, 'Nope ❌')))))
    );
  }

  const stats = d.questionStats.slice().sort((a, b) => pct(a.right, a.attempts) - pct(b.right, b.attempts));
  sections.push(
    h('section', { class: 'section' },
      h('h2', {}, 'question by question'),
      h('p', { class: 'muted' }, 'Sorted from hardest to easiest. See which parts of you stay mysterious.'),
      h('div', { class: 'card' },
        stats.map((s) => {
          const p = pct(s.right, s.attempts);
          return h('div', { class: 'stat-q' },
            h('strong', {}, s.text),
            h('div', { class: 'bar', role: 'img', 'aria-label': `${p}% got this right` }, h('div')),
            h('div', { class: 'muted' },
              `${s.right} of ${s.attempts} got it · you picked "${s.correctAnswer}"`,
              s.topWrong ? ` · most common miss: "${s.topWrong.answer}" (${s.topWrong.count})` : ''));
        })))
  );

  app.replaceChildren(...sections);
  // widths set via CSSOM so the strict CSP (no inline style attributes) stays intact
  const bars = app.querySelectorAll('.stat-q .bar > div');
  stats.forEach((s, i) => { bars[i].style.width = pct(s.right, s.attempts) + '%'; });
  app.focus({ preventScroll: true });
>>>>>>> 498634393467c4a6e8ff12620418dc4eb677462d
}

render();
