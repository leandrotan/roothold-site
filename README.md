# Roothold website

Next.js 15 (App Router, TypeScript), exported as a static site and hosted on **Cloudflare Pages**.
The forms are handled by one Pages Function (`functions/api/submit.ts`) that emails each submission through Resend.

## Run it locally

```bash
npm install
npm run dev            # http://localhost:3000 (page only)
cp .dev.vars.example .dev.vars
npm run preview        # page + form endpoint, as on Cloudflare: http://localhost:8788
```

## Publish on Cloudflare Pages (free)

1. Push this folder to a new GitHub repository.
2. Cloudflare dashboard → **Workers & Pages → Create → Pages → Connect to Git**, choose the repository.
3. Build settings:
   - Framework preset: **None** (or Next.js (Static HTML Export))
   - Build command: `npm run build`
   - Build output directory: `out`
   - Environment variable for the build: `NODE_VERSION` = `20`
4. **Settings → Variables and Secrets**, add (Production):
   - `RESEND_API_KEY` (secret)
   - `FORM_TO_EMAIL`: where submissions arrive, e.g. `hello@roothold.ai` (comma-separated for several)
   - `FORM_FROM_EMAIL`: e.g. `Roothold Website <forms@roothold.ai>` (must be on a domain verified in Resend)
   - `TURNSTILE_SECRET_KEY` (secret) and `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (optional; without them the forms use a simple math check)
   After adding `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, redeploy: it is baked in at build time.
5. **Custom domains → Set up a custom domain** → `roothold.ai`, then again for `www.roothold.ai`. Because the domain is already on Cloudflare, the DNS records are created for you. Email Routing (hello@) is not affected.

Every push to the main branch publishes a new version automatically.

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
| `functions/api/submit.ts` | The form endpoint (Cloudflare Pages Function). |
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
