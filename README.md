# Roothold website

Next.js 15 (App Router, TypeScript), exported as a static site and hosted on **Cloudflare Workers** (static assets).
The Worker (`worker/index.ts`) serves the site and handles `/api/submit`, which emails each submission through Resend.

## Run it locally

```bash
npm install
npm run dev            # http://localhost:3000 (page only)
cp .dev.vars.example .dev.vars
npm run preview        # page + form endpoint, as on Cloudflare: http://localhost:8787
```

## Publish on Cloudflare (Worker with static assets, free)

The repository is already connected to the Worker `roothold-site` (Workers & Pages → roothold-site). Every push to `main` builds and deploys it.

- Build command: `npm run build` (writes the static site to `out/`)
- Deploy command: `npx wrangler deploy` (reads `wrangler.jsonc`)
- Build variable: `NODE_VERSION` = `20`

Variables for the forms (Workers & Pages → roothold-site → Settings → Variables and Secrets):
- `RESEND_API_KEY` (secret)
- Form inboxes (defaults in `worker/submit.ts`): contact → `sales@roothold.ai`, partner forms → `partners@roothold.ai` (alias of sales@), careers → `careers@roothold.ai`. Override with `SALES_EMAIL`, `PARTNERS_EMAIL`, `CAREERS_EMAIL` (comma-separated for several).
- `FORM_FROM_EMAIL`: e.g. `Roothold Website <forms@roothold.ai>` (must be on a domain verified in Resend)
- `TURNSTILE_SECRET_KEY` (secret), optional
- `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, optional: add it as a **build** variable (Settings → Build), because it is baked into the page at build time.

Domain: roothold-site → Settings → Domains & Routes → Add → Custom domain → `roothold.ai`, then `www.roothold.ai`. Email Routing (hello@) is not affected.

## Email (Resend)

1. resend.com → add the domain `roothold.ai`, copy its DNS records into Cloudflare (DNS → Records). It uses its own `send.` subdomain, so it does not clash with Email Routing.
2. Create an API key → `RESEND_API_KEY`.

## Bot protection

Hidden honeypot field, minimum fill time, per-IP rate limit, plus either Cloudflare Turnstile (Cloudflare dashboard → Turnstile → Add site) or a math question. Validation runs in the browser and again on the server (`lib/forms.ts`). Partner companies must use a corporate email.

## What is where

| Path | What it holds |
|---|---|
| `lib/content.ts` | All texts (EN/ES) and the product carousel data. Edit copy here. |
| `lib/forms.ts` | Form fields and validation, shared by the browser and the server. |
| `worker/index.ts`, `worker/submit.ts` | The Worker: serves the site and the form endpoint. |
| `wrangler.jsonc` | Worker configuration (name, assets folder). |
| `components/Site.tsx` | The page and its sections. |
| `components/Forms.tsx` | Form fields, partner/career dialog, contact form. |
| `lib/globe.js`, `lib/flow.js`, `lib/net.js`, `lib/roots.js` | The animations: hero globe, About, Learn, Partners. |
| `components/useMotion.ts` | Scroll reveals, card light, the root line on the left. |
| `app/globals.css` | All styles and brand colours. |
| `public/_headers` | Security headers served by Cloudflare. |
| `public/brand`, `public/icons` | Logo, tree image, icons. |

## Still to confirm before launch

- Team block in About: founder name, role and photo.
- Careers: the three roles are examples.
- Be-Ex in "Our partners": shown as "to confirm" until the agreement is signed and they approve the use of their name.
