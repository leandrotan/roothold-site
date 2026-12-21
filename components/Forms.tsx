'use client';
import { useEffect, useRef, useState } from 'react';
import type { Lang } from '@/lib/content';
import { fieldsFor, validate, type FormKind } from '@/lib/forms';

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '';
const P = (lang: Lang, en: string, es: string) => (lang === 'es' ? es : en);

declare global { interface Window { turnstile?: { render: (el: HTMLElement, o: Record<string, unknown>) => string; remove: (id: string) => void } } }

function loadTurnstile(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  return new Promise(res => {
    const id = 'cf-turnstile-script';
    if (!document.getElementById(id)) {
      const s = document.createElement('script');
      s.id = id; s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; s.async = true;
      document.head.appendChild(s);
    }
    const t = setInterval(() => { if (window.turnstile) { clearInterval(t); res(); } }, 100);
  });
}

function Turnstile({ onToken, lang }: { onToken: (t: string) => void; lang: Lang }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let id = '';
    loadTurnstile().then(() => { if (ref.current && window.turnstile) id = window.turnstile.render(ref.current, { sitekey: SITE_KEY, theme: 'dark', language: lang, callback: onToken, 'expired-callback': () => onToken('') }); });
    return () => { if (id && window.turnstile) window.turnstile.remove(id); };
  }, [lang, onToken]);
  return <div ref={ref} />;
}

/** One form: fields, human check, honeypot, submit to /api/submit. */
export function FormBody({ form, lang, extra, submitLabel, onDone }: { form: FormKind; lang: Lang; extra?: Record<string, string>; submitLabel: string; onDone: () => void }) {
  const fields = fieldsFor(form, lang);
  const [values, setValues] = useState<Record<string, string>>({});
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [formErr, setFormErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [token, setToken] = useState('');
  const [check, setCheck] = useState({ a: 3, b: 4, answer: '' });
  const [hp, setHp] = useState('');
  const opened = useRef(Date.now());
  const uid = useRef(`f-${form}-${Math.random().toString(36).slice(2, 7)}`).current;
  useEffect(() => { setCheck({ a: 2 + Math.floor(Math.random() * 7), b: 1 + Math.floor(Math.random() * 8), answer: '' }); opened.current = Date.now(); }, [form]);

  const set = (name: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setValues(v => ({ ...v, [name]: e.target.value }));

  async function submit() {
    const e = validate(form, values, lang);
    if (!SITE_KEY && Number(check.answer) !== check.a + check.b) e.__human = P(lang, 'That answer is not right', 'La respuesta no es correcta');
    if (SITE_KEY && !token) e.__human = P(lang, 'Please complete the check', 'Completá la verificación');
    setErrs(e);
    if (Object.keys(e).length) { setFormErr(P(lang, 'Please check the highlighted fields.', 'Revisá los campos marcados.')); return; }
    setBusy(true); setFormErr('');
    try {
      const r = await fetch('/api/submit', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ form, lang, values: { ...values, ...(extra || {}) }, hp, elapsed: Date.now() - opened.current, token, check }) });
      const data = await r.json().catch(() => ({}));
      if (r.ok && data.ok) { onDone(); return; }
      if (data.errors) { setErrs(data.errors); setFormErr(P(lang, 'Please check the highlighted fields.', 'Revisá los campos marcados.')); }
      else if (r.status === 429) setFormErr(P(lang, 'Too many requests. Please try again later.', 'Demasiados envíos. Probá más tarde.'));
      else setFormErr(P(lang, 'We could not send it. Please try again or write to sales@roothold.ai.', 'No pudimos enviarlo. Probá de nuevo o escribí a sales@roothold.ai.'));
    } catch {
      setFormErr(P(lang, 'We could not send it. Please try again or write to sales@roothold.ai.', 'No pudimos enviarlo. Probá de nuevo o escribí a sales@roothold.ai.'));
    } finally { setBusy(false); }
  }

  return (
    <div className="fgrid">
      {fields.map(f => {
        const id = `${uid}-${f.name}`, err = errs[f.name];
        const common = { id, name: f.name, className: 'fi', 'aria-invalid': err ? true : undefined, 'aria-describedby': err ? `${id}-e` : undefined, onChange: set(f.name), value: values[f.name] || '' } as const;
        return (
          <label key={f.name} htmlFor={id} style={{ gridColumn: f.wide ? '1 / -1' : 'auto' }}>
            <span className="flab">{f.label}</span>
            {f.options ? <select {...common}>{f.options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
              : f.area ? <textarea {...common} rows={4} placeholder={f.placeholder} />
              : <input {...common} type={f.type || 'text'} placeholder={f.placeholder} autoComplete={f.autoComplete} />}
            {err && <span id={`${id}-e`} role="alert" className="ferr">{err}</span>}
          </label>
        );
      })}
      <div className="human">
        {SITE_KEY ? <Turnstile onToken={setToken} lang={lang} /> : (
          <label htmlFor={`${uid}-h`} style={{ flex: '0 1 260px' }}>
            <span className="flab">{P(lang, 'Quick check: what is', 'Control rápido: ¿cuánto es')} {check.a} + {check.b}?</span>
            <input id={`${uid}-h`} className="fi" inputMode="numeric" autoComplete="off" value={check.answer} onChange={e => setCheck(c => ({ ...c, answer: e.target.value }))} />
          </label>
        )}
        <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" name="website_url" value={hp} onChange={e => setHp(e.target.value)} />
        <p style={{ margin: 0, flex: '1 1 240px', fontSize: 13, lineHeight: '20px', color: 'var(--muted)' }}>{P(lang, 'This keeps automated sign-ups out.', 'Esto evita registros automáticos.')}</p>
        {errs.__human && <span role="alert" className="ferr" style={{ flexBasis: '100%' }}>{errs.__human}</span>}
      </div>
      {formErr && <p role="alert" className="ferr" style={{ gridColumn: '1 / -1', margin: 0, fontSize: 14 }}>{formErr}</p>}
      <div className="fsubmit">
        <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>{P(lang, '* Required', '* Obligatorio')}</p>
        <button type="button" className="btn-solid btn-glow" onClick={submit} disabled={busy} aria-busy={busy}>{busy ? P(lang, 'Sending…', 'Enviando…') : submitLabel}</button>
      </div>
    </div>
  );
}

export function Received({ lang, text }: { lang: Lang; text: string }) {
  return (
    <div role="status" style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '16px 0' }}>
      <p className="ok-k">{P(lang, 'RECEIVED', 'RECIBIDO')}</p>
      <p style={{ margin: 0, fontSize: 22, lineHeight: '30px' }}>{text}</p>
    </div>
  );
}

export type ModalState = null | { kind: 'partner' } | { kind: 'career'; role?: string };

export function Dialog({ state, lang, onClose }: { state: ModalState; lang: Lang; onClose: () => void }) {
  const [who, setWho] = useState<'company' | 'person'>('company');
  const [sent, setSent] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { setSent(false); setWho('company'); }, [state]);
  useEffect(() => {
    if (!state) return;
    const prev = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    box.current?.querySelector<HTMLElement>('input, select, textarea, button')?.focus();
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; prev?.focus(); };
  }, [state, onClose]);
  if (!state) return null;
  const p = (en: string, es: string) => P(lang, en, es);
  const career = state.kind === 'career';
  const form: FormKind = career ? 'career' : who === 'company' ? 'partner-company' : 'partner-person';
  const ok = career ? p('Thanks. We will be in touch if there is a fit.', 'Gracias. Si hay un rol para vos, te contactamos.')
    : who === 'person' ? p('Thanks. We will verify your profile and reply by email.', 'Gracias. Vamos a verificar tu perfil y te respondemos por email.')
    : p('Thanks. Our partner team will reply to your corporate email.', 'Gracias. El equipo de partners te va a responder a tu email corporativo.');
  return (
    <div className="overlay" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={box} className="dialog" role="dialog" aria-modal="true" aria-labelledby="rh-dlg-title">
        <button type="button" className="x" onClick={onClose} aria-label={p('Close', 'Cerrar')}>×</button>
        <p className="eyebrow" style={{ marginBottom: 10 }}>{career ? p('Careers', 'Carreras') : p('Partner program', 'Programa de partners')}</p>
        <h2 id="rh-dlg-title" style={{ margin: '0 0 8px', fontWeight: 400, fontSize: 34, letterSpacing: '-.02em' }}>
          {career ? (state.role || p('Send your profile', 'Enviá tu perfil')) : p('Become a partner', 'Sumate como partner')}
        </h2>
        <p style={{ margin: '0 0 24px', fontWeight: 300, fontSize: 16, lineHeight: '25px', color: 'var(--ink-2)' }}>
          {career ? p('Tell us who you are. We read every profile.', 'Contanos quién sos. Leemos cada perfil.')
            : p('Tell us who you are. We review every request and reply from a roothold.ai address.', 'Contanos quién sos. Revisamos cada pedido y respondemos desde una dirección roothold.ai.')}
        </p>
        {sent ? (
          <>
            <Received lang={lang} text={ok} />
            <button type="button" className="btn-solid" onClick={onClose}>{p('Close', 'Cerrar')}</button>
          </>
        ) : (
          <>
            {!career && (
              <div role="group" aria-label={p('Who is applying', 'Quién se postula')} style={{ display: 'flex', marginBottom: 22 }}>
                <button type="button" className="seg" aria-pressed={who === 'company'} onClick={() => setWho('company')}>{p('A company', 'Una empresa')}</button>
                <button type="button" className="seg" aria-pressed={who === 'person'} onClick={() => setWho('person')}>{p('An individual', 'Una persona')}</button>
              </div>
            )}
            {!career && who === 'person' && (
              <p style={{ margin: '0 0 18px', padding: '12px 14px', borderLeft: '2px solid var(--nia)', background: 'rgba(175,198,233,.06)', fontSize: 14, lineHeight: '22px', color: 'var(--ink-2)' }}>
                {p('Individual partners are reviewed one by one. We verify your profile before we reply, so use the LinkedIn profile you are known by.', 'Los partners individuales se revisan uno por uno. Verificamos tu perfil antes de responder, así que usá el perfil de LinkedIn con el que te conocen.')}
              </p>
            )}
            <FormBody key={form} form={form} lang={lang} extra={career && state.role ? { role_applied: state.role } : undefined}
              submitLabel={career ? p('Send profile', 'Enviar perfil') : p('Send request', 'Enviar pedido')} onDone={() => setSent(true)} />
          </>
        )}
      </div>
    </div>
  );
}
