<<<<<<< HEAD
# Know Me Test

A friendship / couple test game. A creator answers questions about themselves, shares a link, and friends or partners guess their answers. Everyone gets a score tier; the creator gets a private dashboard with a leaderboard and per-question stats.

No accounts. No dependencies. Needs **Node 22.5+** (uses the built-in `node:sqlite`).

```bash
npm start            # http://localhost:3000
PORT=8080 npm start  # custom port
DB_PATH=/path/to/whimsi.db npm start
```

## How it works

| Link | Who sees it |
| --- | --- |
| `/t/<slug>` | Public share link, the guesser takes the test |
| `/r/<token>` | A guesser's result page |
| `/d/<token>` | Creator's private dashboard (the only way back, so save it) |

- **Scoring:** choice and true/false questions are exact; sliders count within ±1; short text auto-matches on near-equal answers, otherwise it waits for the creator to rule on the dashboard.
- **Tiers:** 90/70/50/30% thresholds, with separate copy for friendship and couple modes (`TIERS` in `server.js`).
- **Winner:** highest score on the leaderboard, earlier attempt wins ties.
- **Custom questions:** multiple choice, this-or-that, true/false, 1-10 scale, short answer.
- **Moderation:** `moderation.js` blocks links, emails, phone numbers, spam, and a small word list (with leetspeak and spaced-out letters handled). It is a first line of defence: extend `BLOCKED` with a maintained list before going public.
- **Safety basics:** all user text is rendered with `textContent`, strict CSP, parameterised SQL, per-IP rate limits (in memory), 64KB body cap.

## Files

```
server.js       API, scoring, tiers, static hosting, rate limiting
questions.js    starter question bank (24 friendship, 24 couple)
moderation.js   content checks for user-written text
public/         index.html, styles.css, app.js (single-page app)
```

## Roadmap

- **Phase 3, answer analytics:** `questions.tag` is already stored per question, and the dashboard already computes miss rates and the most common wrong answer. Next: send those plus the creator's answers to an LLM (server-side) to propose a "Round 2" set.
- Shareable result image cards.
- Swap the in-memory rate limiter for a shared store if you run more than one instance.
- Add a maintained profanity list or a moderation API.
=======
# whimsi-quiz
>>>>>>> 1a162afbaf226150c621e474e4258dd44ecc30c4
