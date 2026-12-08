'use strict';
// End-to-end check against a running Whimsi: node smoke-test.js [baseUrl]
const assert = require('node:assert/strict');
const B = process.argv[2] || 'http://localhost:3000';

async function call(method, path, body) {
  const r = await fetch(B + path, { method, headers: { 'content-type': 'application/json' }, body: body && JSON.stringify(body) });
  const text = await r.text();
  let json; try { json = JSON.parse(text); } catch { json = text; }
  return { status: r.status, json };
}

(async () => {
  assert.equal((await call('GET', '/healthz')).json, 'ok');
  for (const p of ['/', '/app.js', '/styles.css', '/privacy', '/t/abcdefgh']) assert.equal((await call('GET', p)).status, 200, p);
  // Only the homepage may be framed, and only by the portfolio; test links stay unframeable.
  const home = await fetch(B + '/');
  assert.match(home.headers.get('content-security-policy'), /frame-ancestors 'self' https:\/\/ansy-portfolio\.vercel\.app/);
  assert.equal(home.headers.get('x-frame-options'), null);
  const deep = await fetch(B + '/t/abcdefgh');
  assert.equal(deep.headers.get('x-frame-options'), 'DENY');
  assert.match(deep.headers.get('content-security-policy'), /frame-ancestors 'none'/);

  const bank = (await call('GET', '/api/bank?mode=friend')).json;
  assert.ok(bank.questions.length > 10 && bank.defaults.length === 10);
  const picks = bank.questions.filter((q) => q.type === 'mc' || q.type === 'tot').slice(0, 5);
  const questions = [
    ...picks.map((q) => ({ bankId: q.id, answer: q.options[0] })),
    { type: 'text', text: "What is {name}'s favourite snack?", answer: 'mango pickle' },
  ];

  const created = await call('POST', '/api/tests', { mode: 'friend', creatorName: 'Ana', questions });
  assert.equal(created.status, 201, JSON.stringify(created.json));
  const { slug, adminToken } = created.json;

  const test = (await call('GET', `/api/t/${slug}`)).json;
  assert.equal(test.questions.length, 6);
  const answers = test.questions.map((q, i) => ({ questionId: q.id, value: q.type === 'text' ? 'chips' : q.options[i % 2] }));
  const att = await call('POST', `/api/t/${slug}/attempts`, { guesserName: 'Bo', answers });
  assert.equal(att.status, 201, JSON.stringify(att.json));

  const result = (await call('GET', `/api/r/${att.json.token}`)).json;
  assert.equal(result.total ?? result.breakdown.length, 6);

  let dash = (await call('GET', `/api/d/${adminToken}`)).json;
  assert.equal(dash.guesserCount, 1);
  assert.equal(dash.pendingReview.length, 1);
  const g = await call('POST', `/api/d/${adminToken}/grade`, { answerId: dash.pendingReview[0].answerId, correct: true });
  assert.equal(g.status, 200, JSON.stringify(g.json));
  dash = (await call('GET', `/api/d/${adminToken}`)).json;
  assert.equal(dash.pendingReview.length, 0);

  const r2 = await call('POST', `/api/d/${adminToken}/round2`, {});
  assert.equal(r2.status, 200, JSON.stringify(r2.json));
  assert.ok(r2.json.questions.length >= 5);

  // Bo replies with a test of his own, Ana takes it: both dashboards see the duel.
  const reply = await call('POST', '/api/tests', { mode: 'friend', creatorName: 'Bo', versusToken: att.json.token, questions: picks.map((q) => ({ bankId: q.id, answer: q.options[1] })) });
  assert.equal(reply.status, 201, JSON.stringify(reply.json));
  const rt = (await call('GET', `/api/t/${reply.json.slug}`)).json;
  assert.ok(rt.versus);
  const back = await call('POST', `/api/t/${reply.json.slug}/attempts`, { guesserName: 'Ana', answers: rt.questions.map((q) => ({ questionId: q.id, value: q.options[1] })) });
  assert.equal(back.status, 201);
  dash = (await call('GET', `/api/d/${adminToken}`)).json;
  assert.equal(dash.replies.length, 1);
  assert.equal(dash.replies[0].taken, true);

  assert.equal((await call('GET', '/api/stats/questions')).status, 200);
  assert.equal((await call('POST', `/api/d/${adminToken}/delete`, { confirm: true })).status, 200);
  assert.equal((await call('GET', `/api/t/${slug}`)).status, 404);
  assert.equal((await call('GET', `/api/r/${att.json.token}`)).status, 404);
  console.log('smoke test passed');
})().catch((e) => { console.error(e); process.exit(1); });
