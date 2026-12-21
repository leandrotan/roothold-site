'use client';
import { useEffect, useRef } from 'react';
// @ts-ignore: plain JS module
import rhFlow from '@/lib/flow';

/** Subtle drifting lines behind the About section. Static when motion is reduced. */
export default function AboutFlow() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => (ref.current ? rhFlow(ref.current) : undefined), []);
  return <canvas ref={ref} className="fx" aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 0 }} />;
}
