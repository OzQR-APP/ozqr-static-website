# OZQR static website

The public website for [ozqr.au](https://ozqr.au): a Next.js 14 app exported as
static HTML (`output: "export"`) and hosted on GitHub Pages. It replaces the
previous Next.js server + Strapi CMS deployment. There is no backend: all
content lives in this repository.

**This repository is public. Never commit credentials** (see [Secrets](#secrets)).

## Layout

| Path | What it is |
| --- | --- |
| `src/app/[locale]/` | Home page, built for `/en/` and `/ar/` (RTL) |
| `src/app/(standalone)/` | Legal pages and `/account-deletion/` (no navbar/footer, as before) |
| `src/app/(root-redirect)/` | `/`: forwards to `/en/` or `/ar/` (saved choice, then browser language) |
| `messages/{en,ar}.json` | Home page copy and translations |
| `content/legal/*.md` + `index.json` | Legal documents exported from Strapi `legal_docs` |
| `content/seo.json` | Site title/description/keywords exported from Strapi `seos` |
| `src/config/site.ts` | Public config: store links, Tally form ID |
| `scripts/postbuild.mjs` | Adds `sitemap.xml`, `robots.txt`, `CNAME`, `.nojekyll`, and redirects for old `/en-AU/`-style URLs |

## Develop

```bash
nvm use            # Node 22
npm ci
npm run dev        # http://localhost:3000/en/
npm run build      # static site in ./out
npm run preview    # serve ./out on http://localhost:4173
```

Checks (also run in CI):

```bash
npm run lint && npm run typecheck
npm run test:coverage                 # unit tests, 80% threshold
PW_CHANNEL=chrome npm run test:e2e    # Playwright against ./out (run `npm run build` first)
```

## Editing content

- **Home page text:** edit `messages/en.json` and `messages/ar.json`. Keep the keys identical.
- **Legal documents:** edit the markdown in `content/legal/`, and bump `updatedAt` in
  `content/legal/index.json` (it feeds the sitemap). For a new document, add an entry
  to `index.json`, a markdown file, and a `src/app/(standalone)/<path>/page.tsx` copied
  from an existing legal page.
- **SEO title/description:** edit `content/seo.json`.

Merging to `main` builds, tests and deploys automatically.

## Account deletion form

`/account-deletion/` embeds a [Tally](https://tally.so) form. Set its **public** form ID
as the repository *variable* `TALLY_ACCOUNT_DELETION_FORM_ID` (Settings → Secrets and
variables → Actions → Variables). Until it is set, the modal shows a "temporarily
unavailable" message.

## Deployment

`.github/workflows/deploy.yml` runs on every push and PR:
secret scan (gitleaks, full history) → lint, typecheck, unit tests → build → Playwright →
deploy `out/` to GitHub Pages (only on `main`). Pages source must be **GitHub Actions**,
with the custom domain `ozqr.au` (also written to `out/CNAME`).

DNS for `ozqr.au` is on Cloudflare: apex A records `185.199.108-111.153`, AAAA
`2606:50c0:8000-8003::153`, `www` CNAME `ozqr-app.github.io`.

## Secrets

- Never commit `.env*`, `cloudflare.json`, keys, tokens or connection strings.
  `.gitignore` excludes the known files.
- Enable the pre-commit scanner once per clone:
  `brew install gitleaks && git config core.hooksPath .githooks`.
  It runs `gitleaks` with `.gitleaks.toml`, which adds rules for DigitalOcean DB
  passwords, Postgres URLs, 32-char hex API keys and Cloudflare credential files.
- CI re-scans the full history on every push. If anything is ever committed by
  mistake, **rotate the credential first**, then rewrite history.
- Everything under `NEXT_PUBLIC_*` and `src/config/site.ts` ships to browsers. Only
  public values belong there.
