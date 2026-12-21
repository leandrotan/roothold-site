# Roothold website: notes for Claude Code

Next.js 15 App Router + TypeScript, static export (`output: 'export'`) served by a Cloudflare Worker with static assets (`wrangler.jsonc`); the only server code is `worker/` (the `/api/submit` form endpoint). No CSS framework (plain CSS in `app/globals.css`). Read `README.md` first.

## Rules for this project
- Apply the owner's requested design changes literally. Ask before making design decisions of your own (colours, layout, logo, copy direction).
- Brand: dark monochrome (#08090A ground, #F2F3F4 ink), ROOTVEIL green #3FBB78, Rootnia pale blue #AFC6E9. Fonts: IBM Plex Sans + IBM Plex Mono; Cinzel only inside the logo image.
- Every text exists in English and Spanish in `lib/content.ts`. Never add a string to only one language.
- Do not copy Palantir's carousel (big uppercase line + pill progress bar); the block progress bar is the approved alternative.
- The tree belongs to the logo only; the hero uses the globe.
- Product catalog on the site shows names only, no technical detail. Houdini is a teaser ("In the lab"), never offered as a service.
- Forms: validation lives in `lib/forms.ts` and runs on both client and server. Partner companies must use a corporate email (free providers are rejected).
- Respect `prefers-reduced-motion` for every new animation.

## Commands
- `npm run dev` (page), `npm run preview` (page + form endpoint on the Cloudflare runtime, port 8787), `npm run build`.
- Deploy: push to `main`; Cloudflare builds (`npm run build`) and deploys (`npx wrangler deploy`). Variables are listed in `README.md` and `.dev.vars.example`.
- Keep the site static: no Next.js API routes, server actions or `next/image` optimisation; server logic goes in `worker/`.
