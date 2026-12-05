'use strict';

// Single-page app. All user-supplied text is inserted with textContent only.

const app = document.getElementById('app');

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
    toast('Copied! 💌');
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

function loading(text) {
  app.replaceChildren(h('div', { class: 'loading' }, text || 'loading something cute...'));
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
    if (pathname === '/create') return renderCreate(searchParams.get('mode'));
    if ((m = pathname.match(/^\/t\/([a-z0-9]{8})\/?$/))) return await renderPlay(m[1]);
    if ((m = pathname.match(/^\/r\/([\w-]+)\/?$/))) return await renderResult(m[1]);
    if ((m = pathname.match(/^\/d\/([\w-]+)\/?$/))) return await renderDashboard(m[1]);
    renderMessage('Page not found', 'That link went on an adventure and never came back.');
  } catch (err) {
    renderMessage('Oops', err.message);
  }
  app.focus({ preventScroll: true });
}

function renderMessage(title, text) {
  app.replaceChildren(
    h('section', { class: 'section center' },
      h('h2', {}, title),
      h('p', { class: 'muted' }, text),
      h('a', { class: 'btn primary', href: '/', 'data-link': true }, 'Back home'))
  );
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
      h('div', { class: 'row center' },
        h('a', { class: 'btn primary', href: '/create?mode=friend', 'data-link': true }, 'Friendship test'),
        h('a', { class: 'btn sun', href: '/create?mode=couple', 'data-link': true }, 'Couple test'))
    ),
    h('div', { class: 'marquee', 'aria-hidden': 'true' }, h('div', { class: 'marquee-track' }, strip)),

    h('section', { class: 'section' },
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
    h('h3', {}, title),
    h('p', { class: 'muted' }, text));
}

// ---------- answer widgets (shared by creator and guesser) ----------

// Returns {el, get(), set(v)}. onChange fires when the value changes.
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
    const input = h('input', { type: 'text', maxlength: '60', placeholder: 'Type a short answer', value: value || '', autocomplete: 'off' });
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
  return h('div', { class: 'chips' + (options.length > 3 ? ' stack' : ''), role: 'group' }, chips);
}

const TYPE_LABEL = { mc: 'multiple choice', tot: 'this or that', tf: 'true or false', slider: 'scale 1 to 10', text: 'short answer' };

// ---------- create flow ----------

let createState = null;

async function renderCreate(modeParam) {
  const mode = modeParam === 'couple' || modeParam === 'friend' ? modeParam : null;
  if (!mode) {
    app.replaceChildren(
      h('section', { class: 'section center' },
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

  const list = h('div', { id: 'qlist' });
  const counter = h('span', { class: 'muted' });
  const errBox = h('div', { class: 'error', role: 'alert' });

  const refresh = () => {
    list.replaceChildren(...s.items.map((it, i) => questionCard(it, i)));
    const answered = s.items.filter((i) => i.answer != null).length;
    counter.textContent = `${answered} of ${s.items.length} answered`;
  };

  function questionCard(it, i) {
    const card = h('div', { class: 'card qcard' + (it.answer != null ? ' done' : '') });
    const tools = h('div', { class: 'qcard-tools' });
    if (!it.custom) {
      tools.append(h('button', { class: 'btn small ghost', type: 'button', title: 'Swap for a different question', onclick: () => swap(i) }, '🔄 swap'));
    }
    tools.append(h('button', { class: 'btn small ghost', type: 'button', title: 'Remove this question', onclick: () => remove(i), 'aria-label': 'Remove question ' + (i + 1) }, '✕'));
    card.append(
      h('div', { class: 'qcard-top' },
        h('div', {},
          h('span', { class: 'pill ' + (it.custom ? 'sun' : '') }, (it.custom ? 'your own · ' : '') + TYPE_LABEL[it.type]),
          h('h3', { class: 'qcard-title' }, `${i + 1}. ${it.custom ? it.ask : it.ask}`)),
        tools),
      answerWidget(it, it.answer, (v) => {
        it.answer = v;
        card.classList.toggle('done', v != null);
        updateCounter();
      })
    );
    return card;
  }

  function updateCounter() {
    const answered = s.items.filter((i) => i.answer != null).length;
    counter.textContent = `${answered} of ${s.items.length} answered`;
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
    if (!pool.length) return toast('You have used every starter question!');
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
      questions: s.items.map((it) =>
        it.custom
          ? { type: it.type, text: it.ask, options: it.options, answer: it.answer }
          : { bankId: it.id, answer: it.answer }),
    };
    submitBtn.disabled = true;
    try {
      const out = await api('/api/tests', { body: payload });
      store.set('knowme_name', name);
      const saved = store.get('knowme_tests', []);
      saved.unshift({ token: out.adminToken, slug: out.slug, mode: s.mode, title: `${name}'s ${s.mode === 'couple' ? 'couple' : 'friendship'} test` });
      store.set('knowme_tests', saved.slice(0, 20));
      renderShare(out, name, s.mode);
    } catch (err) {
      errBox.textContent = err.message;
      submitBtn.disabled = false;
    }
  }

  const submitBtn = h('button', { class: 'btn primary', type: 'button', onclick: submit }, 'Create my test ✨');

  const customPanel = buildCustomPanel((q) => {
    if (s.items.length >= 15) { toast('15 questions is the max.', true); return false; }
    s.items.push(q);
    refresh();
    toast('Added your question!');
    return true;
  });

  app.replaceChildren(
    h('section', { class: 'section' },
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
}

function buildCustomPanel(onAdd) {
  const typeSel = h('select', { id: 'c-type' },
    h('option', { value: 'mc' }, 'Multiple choice'),
    h('option', { value: 'tot' }, 'This or that'),
    h('option', { value: 'tf' }, 'True or false'),
    h('option', { value: 'slider' }, 'Scale 1 to 10'),
    h('option', { value: 'text' }, 'Short answer'));
  const text = h('input', { type: 'text', id: 'c-text', maxlength: '140', placeholder: "e.g. What's my go-to karaoke song?", autocomplete: 'off' });
  const opts = h('textarea', { id: 'c-opts', placeholder: 'One option per line\nPizza\nSushi\nTacos' });
  const optsWrap = h('div', {}, h('label', { class: 'field', for: 'c-opts' }, 'Answer options'), opts,
    h('p', { class: 'hint', id: 'c-opts-hint' }, '2 to 5 options, one per line.'));
  const err = h('div', { class: 'error', role: 'alert' });

  const syncType = () => {
    const t = typeSel.value;
    optsWrap.hidden = !(t === 'mc' || t === 'tot');
    optsWrap.querySelector('#c-opts-hint').textContent = t === 'tot' ? 'Exactly 2 options, one per line.' : '2 to 5 options, one per line.';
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

  return h('details', { class: 'card lav custom-panel section' },
    h('summary', {}, '✍️ write your own question'),
    h('p', { class: 'muted' }, 'Write it the way your guesser will read it, like "What is Riya\'s dream job?". You can use {name} and we will fill in your name.'),
    h('div', { class: 'grid two' },
      h('div', {}, h('label', { class: 'field', for: 'c-type' }, 'Type'), typeSel),
      h('div', {}, h('label', { class: 'field', for: 'c-text' }, 'Question'), text)),
    optsWrap, err,
    h('p', { class: 'hint' }, 'No links, phone numbers or rude words please. We check every question.'),
    add);
}

// ---------- share screen ----------

function renderShare(out, name, mode) {
  const shareUrl = `${origin()}/t/${out.slug}`;
  const dashUrl = `${origin()}/d/${out.adminToken}`;
  const msg = mode === 'couple'
    ? `Think you know me? Take my couple test 💘 ${shareUrl}`
    : `Think you know me? Take my friendship test 🫶 ${shareUrl}`;

  const shareBtn = h('button', { class: 'btn primary', type: 'button' }, 'Share…');
  shareBtn.addEventListener('click', async () => {
    if (navigator.share) {
      try { await navigator.share({ title: 'Know me test', text: msg }); } catch { /* cancelled */ }
    } else {
      copyText(msg);
    }
  });

  app.replaceChildren(
    h('section', { class: 'section center' },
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
}

// ---------- guesser flow ----------

async function renderPlay(slug) {
  loading();
  const test = await api('/api/t/' + slug);
  const name = test.creatorName;
  const isCouple = test.mode === 'couple';
  const answers = new Map();
  let index = -1;

  const nameInput = h('input', { type: 'text', maxlength: '24', placeholder: 'Your first name', value: store.get('knowme_guesser', ''), autocomplete: 'given-name', id: 'guesser-name' });

  function intro() {
    const err = h('div', { class: 'error', role: 'alert' });
    const go = () => {
      const g = nameInput.value.trim();
      if (!g) { err.textContent = 'Tell us your name first.'; nameInput.focus(); return; }
      store.set('knowme_guesser', g);
      index = 0;
      draw();
    };
    nameInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
    app.replaceChildren(
      h('section', { class: 'hero' },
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
  }

  function draw() {
    const q = test.questions[index];
    const total = test.questions.length;
    const last = index === total - 1;
    let current = answers.has(q.id) ? answers.get(q.id) : null;

    const next = h('button', { class: 'btn primary', type: 'button', disabled: current == null }, last ? 'See my score ✨' : 'Next →');
    const back = h('button', { class: 'btn ghost', type: 'button', disabled: index === 0 }, '← Back');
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
  }

  intro();
}

// ---------- result ----------

async function renderResult(token) {
  loading('counting your points...');
  const r = await api('/api/r/' + token);
  const link = `${origin()}/t/${r.shareSlug}`;
  const msg = `I scored ${r.score}/${r.total} on ${r.creatorName}'s ${r.mode === 'couple' ? 'couple' : 'friendship'} test: ${r.tier.title} ${r.tier.emoji}. Try it: ${link}`;

  const shareBtn = h('button', { class: 'btn primary', type: 'button' }, 'Share my score');
  shareBtn.addEventListener('click', async () => {
    if (navigator.share) {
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
}

// ---------- dashboard ----------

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
        h('h2', {}, 'needs your ruling'),
        h('p', { class: 'muted' }, 'These short answers were not an obvious match. You decide.'),
        d.pendingReview.map((p) =>
          h('div', { class: 'review-item' },
            h('div', { class: 'muted' }, `${p.guesser} on: ${p.question}`),
            h('div', {}, h('strong', {}, `Their answer: ${p.given}`), `  ·  yours: ${p.correctAnswer}`),
            h('div', { class: 'row', style: 'margin-top:10px' },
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
}

render();
