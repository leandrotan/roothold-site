'use client';
import { useEffect } from 'react';

/** Scroll reveals, card spotlight, parallax variable and the root line down the left edge. */
export function useMotion(deps: unknown[] = []) {
  useEffect(() => {
    const page = document.getElementById('rh-page');
    if (!page) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targets = Array.from(page.querySelectorAll<HTMLElement>('.rv, .stg, .drawln'));
    let io: IntersectionObserver | null = null;
    if (reduce || !('IntersectionObserver' in window)) targets.forEach(el => el.classList.add('in'));
    else {
      io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io!.unobserve(e.target); } }), { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
      targets.forEach(el => { if (!el.classList.contains('in')) io!.observe(el); });
    }
    const onMove = (e: MouseEvent) => {
      const c = (e.target as HTMLElement).closest?.('.card, .btn-glow') as HTMLElement | null;
      if (!c) return;
      const r = c.getBoundingClientRect();
      c.style.setProperty('--x', `${e.clientX - r.left}px`);
      c.style.setProperty('--y', `${e.clientY - r.top}px`);
    };
    page.addEventListener('mousemove', onMove);

    const line = document.getElementById('rh-rootline');
    const fill = line?.querySelector('i') as HTMLElement | null;
    const marks: { b: HTMLElement; y: number }[] = [];
    const place = () => {
      if (!line) return;
      line.querySelectorAll('b').forEach(b => b.remove());
      marks.length = 0;
      const lt = line.offsetTop;
      page.querySelectorAll<HTMLElement>('section[data-mark]').forEach(sec => {
        const y = sec.offsetTop + 120 - lt;
        if (y < 0 || y > line.offsetHeight) return;
        const b = document.createElement('b'); b.style.top = `${y - 3}px`; line.appendChild(b); marks.push({ b, y });
      });
    };
    const onScroll = () => {
      document.documentElement.style.setProperty('--sy', String(window.scrollY || 0));
      if (!line) return;
      const lt = line.getBoundingClientRect().top;
      const p = Math.max(0, Math.min(1, (window.innerHeight * 0.6 - lt) / line.offsetHeight));
      fill?.style.setProperty('--p', String(p));
      const reach = p * line.offsetHeight;
      marks.forEach(m => m.b.classList.toggle('on', m.y <= reach));
    };
    place(); onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    const onRs = () => { place(); onScroll(); };
    window.addEventListener('resize', onRs);
    return () => { io?.disconnect(); page.removeEventListener('mousemove', onMove); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onRs); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
