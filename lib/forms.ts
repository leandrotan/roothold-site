import type { Lang } from './content';

export type FormKind = 'partner-company' | 'partner-person' | 'career' | 'contact';

export type Field = {
  name: string;
  label: string;
  required?: boolean;
  kind?: 'email' | 'corp' | 'url' | 'linkedin';
  type?: string;
  placeholder?: string;
  autoComplete?: string;
  options?: { value: string; label: string }[];
  area?: boolean;
  wide?: boolean;
  min?: number;
  max?: number;
};

const P = (lang: Lang, en: string, es: string) => (lang === 'es' ? es : en);

function opts(lang: Lang, rows: [string, string, string][]) {
  return [{ value: '', label: P(lang, 'Choose…', 'Elegí…') }].concat(
    rows.map(([value, en, es]) => ({ value, label: lang === 'es' ? es : en })),
  );
}

export function fieldsFor(form: FormKind, lang: Lang): Field[] {
  const p = (en: string, es: string) => P(lang, en, es);
  switch (form) {
    case 'partner-company':
      return [
        { name: 'company', label: p('Company name *', 'Nombre de la empresa *'), required: true, autoComplete: 'organization', max: 120 },
        { name: 'website', label: p('Company website *', 'Sitio web de la empresa *'), required: true, kind: 'url', placeholder: 'company.com', autoComplete: 'url', max: 200 },
        { name: 'country', label: p('Country *', 'País *'), required: true, autoComplete: 'country-name', max: 80 },
        { name: 'name', label: p('Contact name *', 'Nombre de contacto *'), required: true, autoComplete: 'name', max: 120 },
        { name: 'role', label: p('Job title *', 'Cargo *'), required: true, autoComplete: 'organization-title', max: 120 },
        { name: 'email', label: p('Corporate email *', 'Email corporativo *'), required: true, kind: 'corp', type: 'email', placeholder: p('name@company.com', 'nombre@empresa.com'), autoComplete: 'email', max: 200 },
        { name: 'phone', label: p('Phone', 'Teléfono'), type: 'tel', autoComplete: 'tel', max: 40 },
        { name: 'kind', label: p('Type of partnership *', 'Tipo de partnership *'), required: true, options: opts(lang, [['resell', 'Resell', 'Reventa'], ['deliver', 'Deliver services', 'Ejecutar servicios'], ['both', 'Both', 'Ambos'], ['unsure', 'Not sure yet', 'Todavía no lo sé']]) },
        { name: 'message', label: p('Tell us about your clients', 'Contanos sobre tus clientes'), area: true, wide: true, max: 3000 },
      ];
    case 'partner-person':
      return [
        { name: 'name', label: p('Full name *', 'Nombre completo *'), required: true, autoComplete: 'name', max: 120 },
        { name: 'country', label: p('Country *', 'País *'), required: true, autoComplete: 'country-name', max: 80 },
        { name: 'email', label: 'Email *', required: true, kind: 'email', type: 'email', autoComplete: 'email', max: 200 },
        { name: 'linkedin', label: p('LinkedIn profile *', 'Perfil de LinkedIn *'), required: true, kind: 'linkedin', placeholder: 'linkedin.com/in/…', autoComplete: 'url', max: 200 },
        { name: 'work', label: p('Current company and role *', 'Empresa y rol actual *'), required: true, wide: true, max: 200 },
        { name: 'message', label: p('How would you bring clients to Roothold? *', '¿Cómo traerías clientes a Roothold? *'), required: true, area: true, wide: true, min: 30, max: 3000 },
      ];
    case 'career':
      return [
        { name: 'name', label: p('Full name *', 'Nombre completo *'), required: true, autoComplete: 'name', max: 120 },
        { name: 'email', label: 'Email *', required: true, kind: 'email', type: 'email', autoComplete: 'email', max: 200 },
        { name: 'linkedin', label: p('LinkedIn profile *', 'Perfil de LinkedIn *'), required: true, kind: 'linkedin', placeholder: 'linkedin.com/in/…', autoComplete: 'url', max: 200 },
        { name: 'area', label: p('Area *', 'Área *'), required: true, options: opts(lang, [['eng', 'Engineering', 'Ingeniería'], ['sec', 'Security research', 'Investigación en seguridad'], ['sales', 'Sales and partnerships', 'Ventas y partners'], ['other', 'Other', 'Otra']]) },
        { name: 'message', label: p('Anything you want us to know', 'Algo que quieras contarnos'), area: true, wide: true, max: 3000 },
      ];
    case 'contact':
      return [
        { name: 'name', label: p('Name *', 'Nombre *'), required: true, autoComplete: 'name', max: 120 },
        { name: 'email', label: 'Email *', required: true, kind: 'email', type: 'email', autoComplete: 'email', max: 200 },
        { name: 'company', label: p('Company', 'Empresa'), autoComplete: 'organization', max: 120 },
        { name: 'topic', label: p('Topic *', 'Tema *'), required: true, options: opts(lang, [['sales', 'Products and sales', 'Productos y ventas'], ['partners', 'Partnerships', 'Partners'], ['press', 'Press', 'Prensa'], ['careers', 'Careers', 'Carreras'], ['other', 'Other', 'Otro']]) },
        { name: 'message', label: p('Message *', 'Mensaje *'), required: true, area: true, wide: true, min: 10, max: 5000 },
      ];
  }
}

// Personal mailbox providers: a partner company must use its own domain.
const FREE_MAIL = /@(gmail|googlemail|yahoo|ymail|hotmail|outlook|live|msn|aol|icloud|me|mac|proton|protonmail|pm|gmx|yandex|mail|zoho|tutanota|hey)\.[a-z.]+$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
const URL_RE = /^(https?:\/\/)?[a-z0-9-]+(\.[a-z0-9-]+)+(\/.*)?$/i;
const LINKEDIN = /^(https?:\/\/)?([a-z]{2,3}\.)?linkedin\.com\/in\/[^/\s]+\/?$/i;

export function validate(form: FormKind, values: Record<string, string>, lang: Lang): Record<string, string> {
  const p = (en: string, es: string) => P(lang, en, es);
  const errs: Record<string, string> = {};
  for (const f of fieldsFor(form, lang)) {
    const v = (values[f.name] || '').trim();
    if (f.required && !v) { errs[f.name] = p('Required', 'Obligatorio'); continue; }
    if (!v) continue;
    if (f.max && v.length > f.max) errs[f.name] = p('Too long', 'Demasiado largo');
    else if ((f.kind === 'email' || f.kind === 'corp') && !EMAIL.test(v)) errs[f.name] = p('Enter a valid email', 'Ingresá un email válido');
    else if (f.kind === 'corp' && FREE_MAIL.test(v)) errs[f.name] = p('Use your company email, not a personal one', 'Usá el email de tu empresa, no uno personal');
    else if (f.kind === 'url' && !URL_RE.test(v)) errs[f.name] = p('Enter a valid website', 'Ingresá un sitio web válido');
    else if (f.kind === 'linkedin' && !LINKEDIN.test(v)) errs[f.name] = p('Paste the link to your LinkedIn profile', 'Pegá el link a tu perfil de LinkedIn');
    else if (f.options && !f.options.some(o => o.value && o.value === v)) errs[f.name] = p('Choose an option', 'Elegí una opción');
    else if (f.min && v.length < f.min) errs[f.name] = p('Tell us a bit more', 'Contanos un poco más');
  }
  return errs;
}

export const FORM_TITLES: Record<FormKind, string> = {
  'partner-company': 'Partner request (company)',
  'partner-person': 'Partner request (individual)',
  career: 'Career profile',
  contact: 'Contact message',
};
