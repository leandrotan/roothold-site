'use client';
import { useEffect, useRef } from 'react';
// @ts-ignore: plain JS module
import rhRoots from '@/lib/roots';

/** Two roots (Roothold green, partner blue) twist together and branch out to clients. Static when motion is reduced. */
export default function PartnerRoots() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => (ref.current ? rhRoots(ref.current) : undefined), []);
  return <canvas ref={ref} className="fx" aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 0 }} />;
}
