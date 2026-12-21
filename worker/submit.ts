// POST /api/submit, called from the Worker entry (worker/index.ts)
// Validates the form on the server, checks the bot defences, and emails the submission through Resend.
import { fieldsFor, validate, FORM_TITLES, type FormKind } from '../lib/forms';

type Env = { RESEND_API_KEY?: string; FORM_TO_EMAIL?: string; FORM_FROM_EMAIL?: string; TURNSTILE_SECRET_KEY?: string };

const KINDS: FormKind[] = ['partner-company', 'partner-person', 'career', 'contact'];
const MIN_FILL_MS = 2500;
const hits = new Map<string, number[]>(); // best effort, per instance

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter(t => now - t < 10 * 60 * 1000);
  recent.push(now); hits.set(ip, recent);
  return recent.length > 5;
}

export type { Env };
export async function handleSubmit(request: Request, env: Env): Promise<Response> {
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  let payload: any;
  try { payload = await request.json(); } catch { return json({ ok: false }, 400); }
  const form = payload?.form as FormKind;
  const lang = payload?.lang === 'es' ? 'es' : 'en';
  if (!KINDS.includes(form) || typeof payload.values !== 'object') return json({ ok: false }, 400);

  // Bots learn nothing: honeypot filled or sent too fast gets a quiet "ok".
  if (payload.hp || typeof payload.elapsed !== 'number' || payload.elapsed < MIN_FILL_MS) return json({ ok: true });
  if (limited(ip)) return json({ ok: false, error: 'rate' }, 429);

  const values: Record<string, string> = {};
  for (const f of fieldsFor(form, lang)) values[f.name] = String(payload.values[f.name] ?? '').slice(0, 6000);
  if (typeof payload.values.role_applied === 'string') values.role_applied = payload.values.role_applied.slice(0, 200);
  const errs = validate(form, values, lang);
  if (Object.keys(errs).length) return json({ ok: false, errors: errs }, 422);

  if (env.TURNSTILE_SECRET_KEY) {
    const body = new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: String(payload.token || ''), remoteip: ip });
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
    const d = (await r.json()) as { success?: boolean };
    if (!d.success) return json({ ok: false, error: 'human' }, 422);
  } else {
    const { a, b, answer } = payload.check || {};
    if (Number(answer) !== Number(a) + Number(b)) return json({ ok: false, error: 'human' }, 422);
  }

  if (!env.RESEND_API_KEY || !env.FORM_TO_EMAIL || !env.FORM_FROM_EMAIL) return json({ ok: false, error: 'config' }, 500);

  const labels = Object.fromEntries(fieldsFor(form, 'en').map(f => [f.name, f.label.replace(' *', '')]));
  const rows = Object.entries(values).filter(([, v]) => v).map(([k, v]) =>
    `<tr><td style="padding:6px 12px 6px 0;color:#666;vertical-align:top">${esc(labels[k] || k)}</td><td style="padding:6px 0;white-space:pre-wrap">${esc(v)}</td></tr>`).join('');
  const subject = `[roothold.ai] ${FORM_TITLES[form]}${values.company ? ' · ' + values.company : values.name ? ' · ' + values.name : ''}`;
  const html = `<h2 style="font-family:sans-serif">${esc(FORM_TITLES[form])}</h2><table style="font-family:sans-serif;font-size:14px">${rows}</table><p style="font-family:sans-serif;color:#999;font-size:12px">Language: ${lang} · IP: ${esc(ip)}</p>`;

  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: env.FORM_FROM_EMAIL, to: env.FORM_TO_EMAIL.split(',').map(s => s.trim()), reply_to: values.email || undefined, subject, html }),
  });
  if (!r.ok) return json({ ok: false, error: 'send' }, 502);
  return json({ ok: true });
}
