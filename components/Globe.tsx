'use client';
import { useEffect, useRef } from 'react';
// @ts-ignore: plain JS module
import rhGlobe from '@/lib/globe';

/** Rotating world: real continents, atmosphere, travelling arcs that root on arrival, orbit ring. Static when motion is reduced. */
export default function Globe() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => (ref.current ? rhGlobe(ref.current) : undefined), []);
  return <canvas ref={ref} aria-hidden="true" />;
}
