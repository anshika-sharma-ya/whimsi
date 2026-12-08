# Putting Whimsi online

Whimsi is one Node process plus a Postgres database (it creates its own tables on first use).

## 1. Run it

| How | Command |
| --- | --- |
| Vercel (how it is hosted now) | Deploy this folder. `vercel.json` sends every request to `api/index.js`. Connect a Neon Postgres database to the project (Vercel dashboard, Storage) so `DATABASE_URL` is set, and set `TRUST_PROXY=1` |
| Directly (Node 22) | `npm install && DATABASE_URL=postgres://... npm start` |
| Docker Compose | `docker compose up -d --build` (starts Postgres too) |

Check it works: `curl localhost:3000/healthz` should print `ok`, and `node smoke-test.js http://localhost:3000` runs a full create, guess, dashboard, round 2 and delete pass.

## 2. Settings (environment variables)

| Variable | Default | What it does |
| --- | --- | --- |
| `PORT` | `3000` | Port to listen on |
| `DATABASE_URL` | none (required) | Postgres connection string. `POSTGRES_URL` also works |
| `TRUST_PROXY` | off | Set to `1` when behind a reverse proxy so rate limits use each visitor's real IP (see section 4) |
| `RETENTION_DAYS` | `365` | Delete tests with no new guesses for this many days. `0` keeps everything until creators delete them |
| `CONTACT_EMAIL` | none | Shown on the privacy page |
| `ANTHROPIC_API_KEY` | none | Turns on Claude-written Round 2 questions. Without it, Round 2 uses the built-in bank. The privacy page updates itself to match |
| `ANTHROPIC_MODEL` | `claude-sonnet-5-5` | Model used for Round 2 |

## 3. Where to host it

- **Vercel + Neon** (current setup): HTTPS is automatic. Each serverless instance keeps its own rate-limit counters in memory, so limits are per instance, not global.
- **Any Node host or VPS** with a Postgres database. Run a single instance if you want the in-memory rate limits to be exact.

## 4. HTTPS and the reverse proxy

Serve Whimsi over HTTPS only. Dashboard links are secrets, and they should not travel in clear text.

Caddy (automatic certificates), `Caddyfile`:

```
whimsi.example.com {
    reverse_proxy localhost:3000
}
```

nginx (after you have a certificate):

```
location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

Then set `TRUST_PROXY=1`. **Why it matters:** behind a proxy every request appears to come from the proxy, so without this setting all visitors share one rate-limit bucket and one noisy person can lock everyone out. Whimsi reads the **last** `X-Forwarded-For` entry, the one your own proxy added. Only enable it when a proxy you control is in front, never when the app is reachable directly, or visitors can fake their address. With the setting on and an `https` forwarded protocol, Whimsi also sends an HSTS header.

## 5. Backups

All data is in Postgres. Neon keeps point-in-time history on its own; for a copy: `pg_dump "$DATABASE_URL" > whimsi-$(date +%F).sql`.

## 6. Before you invite the public

- [ ] HTTPS is on and `TRUST_PROXY=1` is set behind your proxy.
- [ ] `CONTACT_EMAIL` is set, and you have read the privacy page (`/privacy`) as your visitors will. It is a plain-language summary of what the app really does, **not legal advice**. Check it against the rules where you and your visitors live.
- [ ] The built-in word filter in `moderation.js` is small. Extend `BLOCKED` with a proper list if strangers will use this.
- [ ] **There is no admin or report tool yet.** To remove a test by hand: `psql "$DATABASE_URL" -c "DELETE FROM tests WHERE slug='abcd1234';"` (everything attached to it goes too).
- [ ] The app only asks for first names, but children may use it. If you aim at young users, look up the child-privacy rules for your region.
- [ ] Your hosting provider may keep server logs. Whimsi itself does not log requests or store IP addresses.
- [ ] You decided on `RETENTION_DAYS` (inactive tests are deleted automatically, checked every six hours).
