import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

const clamp01 = gsap.utils.clamp(0, 1);

// Tilts a card toward the pointer. Listens on `ref` and writes
// --rx / --ry (degrees) and --mx / --my (pointer position, %) onto it.
export default function useTilt(ref, { max = 10, onMove, onLeave } = {}) {
  const opts = useRef({});
  useLayoutEffect(() => {
    opts.current = { max, onMove, onLeave };
  });

  useGSAP(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const st = { rx: 0, ry: 0, mx: 50, my: 50 };
    const to = (key, unit) =>
      gsap.quickTo(st, key, {
        duration: reduce ? 0.01 : 0.7,
        ease: 'power3',
        onUpdate: () => el.style.setProperty(`--${key}`, st[key].toFixed(2) + unit),
      });
    const rx = to('rx', 'deg');
    const ry = to('ry', 'deg');
    const mx = to('mx', '%');
    const my = to('my', '%');

    const move = e => {
      const r = el.getBoundingClientRect();
      const x = clamp01((e.clientX - r.left) / r.width);
      const y = clamp01((e.clientY - r.top) / r.height);
      const m = reduce ? 0 : opts.current.max;
      ry((x - 0.5) * 2 * m);
      rx(-(y - 0.5) * 1.4 * m);
      mx(x * 100);
      my(y * 100);
      opts.current.onMove?.(x, y);
    };
    const leave = () => {
      rx(0);
      ry(0);
      mx(50);
      my(50);
      opts.current.onLeave?.();
    };

    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  });
}
