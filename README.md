# Whimsi

**How well do your friends really know you?** Answer a few questions about yourself, share one link, and see who knows you best.

A friendship / couple test game. A creator answers questions about themselves and shares a link; friends or partners guess their answers. Everyone gets a score tier, and the creator gets a private dashboard with a leaderboard, analytics and a Round 2 built from how people did. Two people can also go head to head and find out who knows whom better.

[![Live demo](https://img.shields.io/badge/live-playwhimsi.vercel.app-ec6aa6?style=flat)](https://playwhimsi.vercel.app)
![Node](https://img.shields.io/badge/Node-22-339933?logo=node.js&logoColor=white)
![Postgres](https://img.shields.io/badge/Postgres-pg-4169e1?logo=postgresql&logoColor=white)
![Vanilla JS](https://img.shields.io/badge/frontend-vanilla%20JS-f7df1e?logo=javascript&logoColor=black)
![Dependencies](https://img.shields.io/badge/npm%20dependencies-1-success)
![Languages](https://img.shields.io/badge/languages-9-blueviolet)
[![Stars](https://img.shields.io/github/stars/anshika-sharma-ya/whimsi-quiz?style=flat)](https://github.com/anshika-sharma-ya/whimsi-quiz/stargazers)

## Preview

**Try it live: [playwhimsi.vercel.app](https://playwhimsi.vercel.app)**

[![Whimsi home page](docs/screenshots/home.png)](https://playwhimsi.vercel.app)

| A guesser's result | The creator's private dashboard |
| --- | --- |
| ![Result page with score and per-question receipts](docs/screenshots/result.png) | ![Dashboard with stats, winner and insights](docs/screenshots/dashboard.png) |

<p align="center">
  <img src="docs/screenshots/mobile.png" alt="Whimsi result page on a phone" width="260">
  &nbsp;&nbsp;
  <img src="docs/screenshots/mobile-dashboard.png" alt="Creator dashboard on a phone" width="260">
</p>

<sub>Screenshots are from a local run with a demo test (creator "Maya", 6 guessers), not real user data.</sub>

## At a glance

| | |
| --- | --- |
| Users | 130k+ users and 500k+ views on X (as listed on the [portfolio](https://ansy-portfolio.vercel.app)) |
| Starter questions | 68 (34 per mode: friendship and couple), tagged by topic |
| Question types | 5: multiple choice, this-or-that, true/false, 1-10 scale, short answer |
| Languages | 9: English, Hindi, Spanish, Portuguese, French, Indonesian, Turkish, Japanese, Korean |
| npm dependencies | 1 (`pg`) |
| Accounts needed | 0 |
| Code | about 3,400 lines: server, single-page app, stickers, share cards, styles |
| Checks | `smoke-test.js` runs a full create → guess → grade → Round 2 → head-to-head → delete flow against a live server |

## What Whimsi does differently

| | Common approach | Whimsi |
| --- | --- | --- |
| Sign-up | An account to save or see results | None. The creator gets a private 192-bit dashboard link |
| After the quiz | A score and a leaderboard | Analytics per topic and per question, plain-language insights, and a **Round 2** built from what people got wrong |
| AI use | None, or the raw answers are sent to a model | Optional. Claude gets **aggregate stats only**; names and typed answers never leave the server, and every AI question is re-validated like a user's |
| Short answers | Exact match or not allowed | Near-equal answers auto-match; the rest wait for the creator to rule |
| Two-way play | One direction | **Head to head**: a guesser replies with their own test and both see who knows whom better |
| Privacy | Left to defaults | `noindex` on private pages, one-click delete, auto-delete after `RETENTION_DAYS` (default 365) |
| Weight | A frontend framework and a build step | Vanilla JS, one npm dependency, strict CSP, no inline scripts |
| Look | Emoji and stock art | Every decoration is a hand-drawn SVG sticker (`public/stickers.js`) |

## Run it

No accounts. One npm dependency (`pg`). Needs **Node 22** and a Postgres database (`DATABASE_URL`). Works on phone, tablet and laptop. No emoji anywhere: all decoration is drawn SVG stickers (`public/stickers.js`).

```bash
npm install
DATABASE_URL=postgres://... npm start  # http://localhost:3000
ANTHROPIC_API_KEY=sk-... npm start     # Claude-written Round 2 questions
node smoke-test.js http://localhost:3000  # end-to-end check
```

Putting it online (Docker, HTTPS, backups, checklist): see **DEPLOY.md**.

## Pages

| Link | Who sees it |
| --- | --- |
| `/t/<slug>` | Public share link, the guesser takes the test |
| `/r/<token>` | A guesser's result page |
| `/d/<token>` | Creator's private dashboard (the only way back, so save it) |
| `/d/<token>/round2` | Round 2 builder for that test |
| `/privacy` | Plain-language privacy page, filled in from the server's real settings |

## Features

- **Tests:** starter questions (34 per mode, tagged by topic) plus a custom question maker: multiple choice, this-or-that, true/false, 1-10 scale, short answer. 5 to 15 questions.
- **Scoring:** choice and true/false are exact; sliders count within 1 point; short text auto-matches near-equal answers, otherwise it waits for the creator to rule on the dashboard. Score tiers have separate copy for friendship and couple mode.
- **Moderation:** `moderation.js` blocks links, emails, phone numbers, spam and a small word list (leetspeak and spaced-out letters handled). Extend `BLOCKED` before going public.
- **Analytics:** average and best score, accuracy per topic, per-question hit rates with the full answer distribution, and plain-language insights (hardest question, what everyone knew, most common mix-up, strongest vs weakest topic).
- **Round 2:** a follow-up test built from the results; suggestions never repeat anything from earlier rounds.
  - With `ANTHROPIC_API_KEY`, the server sends Claude aggregate stats only (topic accuracy, the four hardest questions with the creator's pick and the most common wrong *choice*, and the list of questions already asked). **Guesser names and anything a guesser typed are never sent.** Every suggestion is re-validated like a user-written question (type, options, moderation, must use `{name}`, no duplicates); invalid ones are dropped and the set is topped up from the bank.
  - Without a key, or if the call fails, Round 2 is picked from the bank, leaning toward missed topics. The screen says which source was used.
- **Head to head (two-way mode):** after taking a test, a guesser can reply with their own test. When the original creator takes it (under the same name), both see who knows whom better, with percentages so tests of different lengths compare fairly. Both dashboards show it.
- **Share cards:** 1080x1920 PNGs for stories (score, winner, head to head), drawn in the browser with the same stickers. Native share sheet where the browser supports sharing files, otherwise a download.
- **Question quality ranking:** for starter questions only, Whimsi adds up anonymous right/wrong counts across all tests (never names, custom text or typed answers). Once a question has 8+ guesses it shows a tricky / balanced / easy badge in the builder. Well-balanced questions are slightly more likely to be picked in the default set and in Round 2, and the home page shows the trickiest and easiest questions once there is enough data.
- **Privacy tools:** creators can delete a test (and everything attached) from the dashboard; inactive tests are deleted automatically after `RETENTION_DAYS` (default 365); robots rules and `noindex` headers keep private pages out of search.

## Settings

`PORT`, `DATABASE_URL`, `TRUST_PROXY`, `RETENTION_DAYS`, `CONTACT_EMAIL`, `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL`. Details in DEPLOY.md.

## Files

```
db.js            Postgres connection, schema, query helpers
api/index.js     Vercel entry point (same handler as npm start)
server.js        API, scoring, analytics, duels, Round 2, stats, retention, static hosting
questions.js     starter question bank
i18n/            translations: keys.json (English page text), <lang>.json (page text + starter questions), build.js
questions-i18n.js loads the starter-question translations
moderation.js    content checks for user-written and AI-written text
public/          index.html, styles.css, app.js (single-page app), stickers.js, cards.js (share images), robots.txt
Dockerfile, docker-compose.yml, DEPLOY.md
```

## Languages

English, Hindi, Spanish, Portuguese, French, Indonesian, Turkish, Japanese and Korean. The picker in the header saves the choice; first visits follow the browser language. A test keeps the language it was made in.

To change a translation, edit `i18n/<lang>.json` and run `node i18n/build.js`, which checks every language and regenerates `public/lang-<lang>.js`. New English page text goes at the end of `i18n/keys.json` and needs a translation in every language file.

## Security notes

All user text is rendered with `textContent`; strict CSP (no inline scripts or style attributes); parameterised SQL; per-IP rate limits kept in memory (single instance only); 64KB request cap; dashboard tokens are 192-bit random; `Referrer-Policy: no-referrer` so tokens in URLs are not leaked.

## Known gaps

- No admin or report tool: remove a test by hand with SQL (see DEPLOY.md).
- The word filter is small.
- The in-memory rate limiter resets on restart and does not span instances.
- The Docker files have not been built in the development environment.
- On Vercel each instance has its own in-memory rate limits.
