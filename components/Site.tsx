'use client';
import { useCallback, useEffect, useState } from 'react';
import { T, PRODUCTS, ICONS, type Lang } from '@/lib/content';
import Globe from './Globe';
import AboutFlow from './AboutFlow';
import LearnNet from './LearnNet';
import PartnerRoots from './PartnerRoots';
import { useMotion } from './useMotion';
import { Dialog, FormBody, Received, type ModalState } from './Forms';

const MARQUEE = ['ROOTVEIL', 'ROOTNIA LEGAL', 'ROOTNIA INSURANCE', 'PROOF, NOT NOISE', 'CONTROL AT THE ROOT'];

function Fx({ glow, dots }: { glow: React.CSSProperties; dots?: boolean }) {
  return (<><div className="fx drawln" />{dots && <div className="fx dots" />}<div className="fx glow" style={glow} /></>);
}

export default function Site() {
  const [lang, setLang] = useState<Lang>('en');
  const [i, setI] = useState(0);
  const [modal, setModal] = useState<ModalState>(null);
  const [contactSent, setContactSent] = useState(false);
  const t = T[lang];
  useMotion([]);

  // Remember the visitor's language; first visit follows the browser.
  useEffect(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem('rh-lang'); } catch {}
    const l = saved === 'es' || saved === 'en' ? saved : navigator.language?.toLowerCase().startsWith('es') ? 'es' : 'en';
    setLang(l as Lang);
  }, []);
  useEffect(() => { document.documentElement.lang = lang; try { localStorage.setItem('rh-lang', lang); } catch {} }, [lang]);

  const closeModal = useCallback(() => setModal(null), []);
  const n = PRODUCTS.length, c = PRODUCTS[i];
  const count = `${String(i + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;

  return (
    <div id="rh-page" style={{ position: 'relative' }}>
      <div className="rootline" id="rh-rootline" aria-hidden="true"><i /></div>

      <header className="hdr">
        <div className="hdr-in">
          <a href="#top" aria-label="Roothold home"><img src="/brand/roothold-lockup.png" alt="Roothold" style={{ height: 54, width: 'auto', margin: '-6px 0', display: 'block' }} /></a>
          <nav aria-label="Main">
            <a className="nl" href="#story">{t.nav2}</a>
            <a className="nl" href="#about">{t.navA}</a>
            <a className="nl" href="#products">{t.nav1}</a>
            <a className="nl" href="#learn">{t.navL}</a>
            <a className="nl" href="#partners">{t.navP}</a>
            <a className="nl" href="#careers">{t.navC}</a>
            <a className="nl" href="#contact">{t.nav3}</a>
          </nav>
          <div className="hdr-r">
            <button type="button" className="lsw" onClick={() => setLang(lang === 'en' ? 'es' : 'en')}
              aria-label={lang === 'en' ? 'Language: English. Cambiar a español' : 'Idioma: español. Switch to English'}
              title={lang === 'en' ? 'Cambiar a español' : 'Switch to English'}>
              <span className="lsw-track">
                <span className="lsw-thumb" style={{ transform: lang === 'en' ? 'translateX(0)' : 'translateX(28px)' }} />
                <span className="lsw-l" style={{ color: lang === 'en' ? '#08090A' : '#8B9096' }}>EN</span>
                <span className="lsw-l" style={{ color: lang === 'es' ? '#08090A' : '#8B9096' }}>ES</span>
              </span>
            </button>
            <a className="btn-solid btn-glow" href="#contact" style={{ fontSize: 15, padding: '12px 24px' }}>{t.cta}</a>
          </div>
        </div>
      </header>

      <main>
        <section id="top" className="hero">
          <Globe />
          <div className="wrap hero-copy">
            <p className="eyebrow" style={{ marginBottom: 24 }}>{t.eyebrow}</p>
            <h1>{t.h1}</h1>
            <p className="sub">{t.sub}</p>
          </div>
        </section>

        <div className="marq-wrap" aria-hidden="true">
          <div className="marq">{[...MARQUEE, ...MARQUEE].map((m, k) => <span key={k}>{m}<span style={{ marginLeft: 56 }}>·</span></span>)}</div>
        </div>

        <section id="story" data-mark className="sec bg-ground">
          <Fx dots glow={{ right: -260, top: -200, background: 'radial-gradient(circle, rgba(63,187,120,.16), transparent 60%)' }} />
          <div className="wrap sec-pad story">
            <div>
              <p className="eyebrow rv">{t.storyEyebrow}</p>
              <h2 className="h2 rv">{t.storyH}</h2>
              <p className="lede rv" style={{ maxWidth: 640 }}>{t.storyP}</p>
            </div>
            <div><img src="/brand/roothold-tree.png" alt="The Roothold tree: branches above, roots below" width={360} height={360} /></div>
          </div>
        </section>

        <section id="about" data-mark className="sec bg-graphite">
          <AboutFlow />
          <Fx glow={{ left: -300, top: -160, background: 'radial-gradient(circle, rgba(175,198,233,.12), transparent 60%)' }} />
          <div className="wrap sec-pad" style={{ display: 'flex', flexDirection: 'column', gap: 72 }}>
            <div style={{ maxWidth: 900 }}>
              <p className="eyebrow rv">{t.aEyebrow}</p>
              <h2 className="h2 rv" style={{ fontSize: 'clamp(40px, 6vw, 72px)' }}>{t.aH}</h2>
              <p className="lede rv" style={{ maxWidth: 680, fontSize: 20, lineHeight: '32px' }}>{t.aP}</p>
            </div>
            <div className="mission rv">
              <p className="eyebrow" style={{ marginBottom: 14 }}>{t.aMissionK}</p>
              <p>{t.aMission}</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <p className="eyebrow" style={{ margin: 0 }}>{t.aBelieveK}</p>
              <div className="beliefs stg">
                {t.aItems.map((a: any) => (
                  <div key={a.n} className="card bare">
                    <p className="mono" style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>{a.n}</p>
                    <p style={{ margin: 0, fontWeight: 500, fontSize: 24, lineHeight: '30px' }}>{a.k}</p>
                    <p style={{ margin: 0, fontWeight: 300, fontSize: 17, lineHeight: '26px', color: 'var(--ink-2)' }}>{a.v}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="team">
              <div className="ph" />
              <div style={{ flex: '1 1 360px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <p className="eyebrow" style={{ margin: 0 }}>{t.aTeamK}</p>
                <p style={{ margin: 0, fontWeight: 300, fontSize: 18, lineHeight: '28px', color: 'var(--ink-2)' }}>{t.aTeam}</p>
                <p className="note" style={{ margin: 0 }}>{t.aConfirm}</p>
              </div>
            </div>
          </div>
        </section>

        <section id="products" data-mark className="products">
          <div style={{ maxWidth: 1320, margin: '0 auto' }}>
            <div className="tabs" role="group" aria-label={t.nav1}>
              {PRODUCTS.map((d: any, k: number) => <button key={k} type="button" className="tab" aria-pressed={k === i} onClick={() => setI(k)}>{d.tab[lang]}</button>)}
            </div>
            <div className="panel">
              <div className="panel-top">
                <div>
                  <p style={{ margin: 0, fontSize: 18, letterSpacing: '.02em', color: '#E2E4E7' }}>{c.kicker[lang]}</p>
                  <h3>{c.title[lang]} ↗</h3>
                  <p style={{ margin: 0, maxWidth: 540, fontWeight: 300, fontSize: 18, lineHeight: '28px', color: 'var(--ink-2)' }}>{c.body[lang]}</p>
                  {c.check && <p className="note" style={{ margin: 0 }}>{t.check}</p>}
                </div>
                {c.veil ? (
                  <div className="cat">
                    <div><p className="lab">{t.vAvail}</p><div className="cat-grid">{t.vAvailList.map((x: string) => <div key={x}><span style={{ background: 'var(--veil)' }} />{x}</div>)}</div></div>
                    <div><p className="lab">{t.vNext}</p><div className="chips">{t.vNextList.map((x: string) => <span key={x}>{x}</span>)}</div></div>
                    <div className="houdini">
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <p className="mono" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, letterSpacing: '.16em', color: 'var(--veil)' }}><span className="hpulse" />{t.vLab}</p>
                        <p className="mono" style={{ margin: 0, fontWeight: 500, fontSize: 28, letterSpacing: '.32em' }}>HOUDINI</p>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, textAlign: 'right' }}>
                        <p style={{ margin: 0, fontSize: 18 }}>{t.vTease}</p>
                        <p className="mono" style={{ margin: 0, fontSize: 13, letterSpacing: '.08em', color: 'var(--muted)' }}>{t.vTease2}</p>
                      </div>
                    </div>
                    <p className="mono" style={{ margin: 0, fontSize: 12, letterSpacing: '.06em', color: 'var(--muted)' }}>{t.vAdd}</p>
                  </div>
                ) : c.gen || c.ins || c.leg ? (() => { const k = c.leg ? 'j' : c.ins ? 'i' : 'g'; return (
                  <div className="cat">
                    <div><p className="lab">{t[k + 'Avail']}</p><div className="cat-grid">{t[k + 'List'].map((x: string) => <div key={x}><span style={{ background: 'var(--nia)' }} />{x}</div>)}</div></div>
                    <div><p className="lab">{t[k + 'More']}</p><div className="chips">{t[k + 'MoreList'].map((x: string) => <span key={x}>{x}</span>)}</div></div>
                    <div style={{ borderLeft: '2px solid var(--nia)', padding: '4px 0 4px 18px', display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <p style={{ margin: 0, fontSize: 18 }}>{t[k + 'Count']}</p>
                      <p className="mono" style={{ margin: 0, fontSize: 13, letterSpacing: '.06em', color: 'var(--muted)' }}>{t[k + 'Rules']}</p>
                    </div>
                  </div>
                ); })() : (
                  <div className="rows">
                    {c.rows.map((r: string[]) => (
                      <div key={r[0] + r[1]}><div>{lang === 'es' ? r[2] : r[1]}</div><img src={ICONS[r[0]]} alt="" width={132} height={88} /></div>
                    ))}
                  </div>
                )}
              </div>
              <div className="progress">
                <button type="button" onClick={() => setI((i - 1 + n) % n)} aria-label={t.prev}>←</button>
                <div className="progress-mid">
                  <span className="st" style={{ flex: 'none', whiteSpace: 'nowrap' }}>{c.status[lang]}</span>
                  <div className="track"><div key={i} className="blocks" style={{ backgroundImage: `linear-gradient(90deg, ${c.color || '#AFC6E9'} 0 calc(100% - 4px), transparent 0)` }} /></div>
                  <span style={{ flex: 'none', color: 'var(--muted)' }}>{count}</span>
                </div>
                <button type="button" onClick={() => setI((i + 1) % n)} aria-label={t.next}>→</button>
              </div>
            </div>
          </div>
        </section>

        <section id="learn" data-mark className="sec bg-ground">
          <LearnNet />
          <Fx glow={{ left: '30%', top: -300, background: 'radial-gradient(circle, rgba(175,198,233,.13), transparent 60%)' }} />
          <div className="wrap sec-pad" style={{ display: 'flex', flexDirection: 'column', gap: 56 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 32 }}>
              <div style={{ flex: '1 1 560px', minWidth: 0, maxWidth: 780 }}>
                <p className="eyebrow rv">{t.lEyebrow}</p>
                <h2 className="h2 rv">{t.lH}</h2>
                <p className="lede rv">{t.lP}</p>
              </div>
              <a className="btn-line btn-glow" href="#contact">{t.lCta}</a>
            </div>
            <div className="cards stg">
              {t.lCards.map((x: any) => (
                <div key={x.n} className="card blue">
                  <p className="mono" style={{ fontSize: 13, letterSpacing: '.14em', color: 'var(--muted)' }}>{x.n}</p>
                  <h4>{x.h}</h4><p className="body">{x.p}</p><p className="tag">{x.tag}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="partners" data-mark className="sec bg-graphite">
          <PartnerRoots />
          <Fx glow={{ right: -200, bottom: -300, background: 'radial-gradient(circle, rgba(63,187,120,.15), transparent 60%)' }} />
          <div className="wrap sec-pad" style={{ display: 'flex', flexDirection: 'column', gap: 56 }}>
            <div style={{ maxWidth: 760 }}>
              <p className="eyebrow rv">{t.pEyebrow}</p>
              <h2 className="h2 rv">{t.pH}</h2>
              <p className="lede rv">{t.pP}</p>
            </div>
            <div className="cards stg">
              {t.pCards.map((x: any) => (
                <div key={x.n} className="card">
                  <p className="mono" style={{ fontSize: 13, letterSpacing: '.14em', color: 'var(--muted)' }}>{x.n}</p>
                  <h4 style={{ fontSize: 26 }}>{x.h}</h4><p className="body">{x.p}</p>
                </div>
              ))}
            </div>
            <div className="steps"><span style={{ color: 'var(--muted)' }}>{t.pHow}</span>{t.pSteps.map((s: string) => <span key={s}>{s}</span>)}</div>
            <div className="partner-row">
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 20 }}>
                <span className="eyebrow" style={{ margin: 0 }}>{t.pOur}</span>
                <span className="be">Be-Ex</span>
                <span className="note">{t.pConfirm}</span>
              </div>
              <button type="button" className="btn-solid btn-glow" onClick={() => setModal({ kind: 'partner' })}>{t.pCta}</button>
            </div>
          </div>
        </section>

        <section id="careers" data-mark className="sec bg-ground">
          <Fx glow={{ right: -260, top: -200, background: 'radial-gradient(circle, rgba(175,198,233,.12), transparent 60%)' }} />
          <div className="wrap sec-pad" style={{ display: 'flex', flexDirection: 'column', gap: 48 }}>
            <div style={{ maxWidth: 760 }}>
              <p className="eyebrow rv">{t.kEyebrow}</p>
              <h2 className="h2 rv">{t.kH}</h2>
              <p className="lede rv">{t.kP}</p>
            </div>
            <div className="stg" style={{ display: 'flex', flexDirection: 'column', borderTop: '1px solid var(--line)' }}>
              {t.kRoles.map((r: any) => (
                <div key={r.title} className="card blue bare role">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <p style={{ margin: 0, fontSize: 22 }}>{r.title}</p>
                    <p className="mono" style={{ margin: 0, fontSize: 13, letterSpacing: '.08em', color: 'var(--muted)' }}>{r.meta}</p>
                  </div>
                  <button type="button" className="btn-line btn-glow" style={{ fontSize: 15, padding: '11px 22px', borderColor: 'var(--line-3)' }} onClick={() => setModal({ kind: 'career', role: r.title })}>{t.kApply}</button>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
              <p style={{ margin: 0, fontSize: 17, color: 'var(--ink-2)' }}>{t.kOpen}</p>
              <button type="button" className="btn-solid btn-glow" onClick={() => setModal({ kind: 'career' })}>{t.kSend}</button>
            </div>
            <p className="note" style={{ margin: 0 }}>{t.kConfirm}</p>
          </div>
        </section>

        <section id="contact" data-mark className="sec bg-graphite" style={{ borderBottom: 0 }}>
          <Fx glow={{ left: 'calc(50% - 410px)', top: -120, background: 'radial-gradient(circle, rgba(63,187,120,.14), transparent 60%)' }} />
          <div className="wrap sec-pad contact">
            <div>
              <p className="eyebrow rv">{t.cEyebrow}</p>
              <h2 className="h2 rv">{t.ctaH}</h2>
              <p className="lede rv" style={{ marginBottom: 28 }}>{t.ctaP}</p>
              <a className="mono" href="mailto:hello@roothold.ai" style={{ fontSize: 14, color: 'var(--ink-3)' }}>hello@roothold.ai</a>
            </div>
            <div>
              {contactSent ? <Received lang={lang} text={t.okContact} />
                : <FormBody form="contact" lang={lang} submitLabel={t.fSend} onDone={() => setContactSent(true)} />}
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap">
          <img src="/brand/roothold-lockup.png" alt="Roothold" style={{ height: 32, width: 'auto' }} />
          <span>© {new Date().getFullYear()} Roothold · roothold.ai</span>
        </div>
      </footer>

      <Dialog state={modal} lang={lang} onClose={closeModal} />
    </div>
  );
}
