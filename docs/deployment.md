# Deployment

Notes on `vercel.json` and the pieces of the deploy that are not obvious from
the config itself.

`vercel.json` is validated against
[Vercel's schema](https://openapi.vercel.sh/vercel.json), which sets
`additionalProperties: false` on every object. JSON has no comment syntax and
a `comment` key is a schema violation, not a harmless extra — a build fails
outright with `headers[0] should NOT have additional property comment`. Hence
this file.

## Rewrites

```json
{ "source": "/((?!api/).*)", "destination": "/index.html" }
```

React Router uses `BrowserRouter`, so `/projects` is not a file on disk.
Without this rewrite, a direct visit or a refresh on any route except `/`
returns 404.

The negative lookahead is what keeps `/api/*` on the serverless functions
instead of swallowing those requests into `index.html`. Vercel checks the
filesystem before applying rewrites, so `/static/*` and other real assets are
unaffected and do not need excluding.

## Headers

| Source | Cache-Control | Why |
| --- | --- | --- |
| `/static/(.*)` | `max-age=31536000, immutable` | Build assets are content-hashed — the filename changes whenever the bytes do, so they can be cached for a year. |
| `/index.html` | `max-age=0, must-revalidate` | Must never be cached, or visitors keep loading an old bundle after a deploy. |
| `/(.*\.pdf)(.*)` | `max-age=604800` | The résumé is large and changes rarely. A week balances bandwidth against being able to ship a new one. |
| `/(.*)` | — | `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` and `Permissions-Policy` on everything. |

## Installers are Release assets, not repo files

The four installers total 220 MB. They live on the
[`installers-v1` release](https://github.com/Deveshsamant/Devesh/releases)
and the download links point at those URLs.

Two things ruled out the alternatives:

- **Committing them directly** put the repository at 232 MB, so every clone
  paid for all of it.
- **Git LFS** looks like the right answer and is not: Vercel's build does a
  plain `git clone` and does not fetch LFS objects, so the installers would
  deploy as 133-byte pointer files and every download button would serve a
  broken file. GitHub's free LFS tier is also 1 GB of bandwidth a month
  against 220 MB per fetch.

Release assets have neither problem and no quota. To publish a new installer,
upload it to the release and update the matching `href` in
`src/modernist/data.js` and `src/components/MyApps.js`.

## Environment variables

The contact form needs two, set in **Project Settings → Environment
Variables** (see `.env.example`):

- `GMAIL_USER` — the Gmail account that sends contact-form mail.
- `GMAIL_APP_PASSWORD` — a Gmail **app password**, not the account password.
  Generated at <https://myaccount.google.com/apppasswords>, which requires
  2-Step Verification on the account.

If either is missing, `api/send-email` returns a 503 with a
"temporarily unavailable" message rather than crashing, so the site still
works and only the form is affected.
