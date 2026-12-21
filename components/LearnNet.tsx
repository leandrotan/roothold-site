'use client';
import { useEffect, useRef } from 'react';
// @ts-ignore: plain JS module
import rhNet from '@/lib/net';

/** Slow knowledge network behind the Learn section. Static when motion is reduced. */
export default function LearnNet() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => (ref.current ? rhNet(ref.current) : undefined), []);
  return <canvas ref={ref} className="fx" aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 0 }} />;
}
