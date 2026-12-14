import { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import './Mindscape.css';

// Diagonal bands where the art flips between vivid colour and monochrome.
// c = centre (% of width), w = width (%), drift = how far the cursor moves it.
const BANDS = [
  { c: 33, w: 27, drift: 16 },
  { c: 71, w: 7, drift: -22 },
  { c: 86, w: 1.6, drift: 30 },
];
const SKEW = 13;

const bandPath = ({ c, w, drift }, px, reveal) => {
  const mid = c + px * drift;
  const half = (w * reveal) / 2;
  return `polygon(${mid - half + SKEW}% 0, ${mid + half + SKEW}% 0, ${mid + half - SKEW}% 100%, ${mid - half - SKEW}% 100%)`;
};

// A thin bright line hugging the left edge of the main band.
const edgePath = ({ c, w, drift }, px, reveal) => {
  const left = c + px * drift - (w * reveal) / 2;
  return `polygon(${left + SKEW - 0.35}% 0, ${left + SKEW}% 0, ${left - SKEW}% 100%, ${left - SKEW - 0.35}% 100%)`;
};

export default function Mindscape({ src }) {
  const root = useRef(null);
  const stage = useRef(null);
  const state = useRef({ px: 0, py: 0, reveal: 0 });
  const [inverted, setInverted] = useState(false);
  const busy = useRef(false);
  const flash = useRef(null);

  useGSAP(
    () => {
      const st = state.current;
      const el = stage.current;
      const bands = el.querySelectorAll('[data-band]');
      const edge = el.querySelector('[data-edge]');
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const apply = () => {
        bands.forEach((band, i) => {
          band.style.clipPath = bandPath(BANDS[i], st.px, st.reveal);
        });
        edge.style.clipPath = edgePath(BANDS[0], st.px, st.reveal);
        el.style.setProperty('--px', st.px.toFixed(4));
        el.style.setProperty('--py', st.py.toFixed(4));
      };
      st.apply = apply;

      if (reduce) {
        st.reveal = 1;
        apply();
        return;
      }

      apply();
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      tl.from('.ms-base img', { scale: 1.3, duration: 2.2 })
        .fromTo('.ms-flash', { opacity: 1 }, { opacity: 0, duration: 1.4, ease: 'power2.out' }, '<')
        .to(st, { reveal: 1, duration: 1.6, ease: 'power4.inOut', onUpdate: apply }, '<0.35')
        .from('.ms-word span', { yPercent: 115, opacity: 0, stagger: 0.07, duration: 1.3 }, '<0.4')
        .from('.ms-quote, .ms-sub', { x: 40, opacity: 0, stagger: 0.1, duration: 1.1 }, '<0.2')
        .from('.ms-hud > *', { opacity: 0, y: 8, stagger: 0.06, duration: 0.8 }, '<0.2');

      const pxTo = gsap.quickTo(st, 'px', { duration: 1.1, ease: 'power3', onUpdate: apply });
      const pyTo = gsap.quickTo(st, 'py', { duration: 1.1, ease: 'power3', onUpdate: apply });

      const move = e => {
        const r = el.getBoundingClientRect();
        pxTo((e.clientX - r.left) / r.width - 0.5);
        pyTo((e.clientY - r.top) / r.height - 0.5);
      };
      const leave = () => {
        pxTo(0);
        pyTo(0);
      };
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerleave', leave);
      return () => {
        el.removeEventListener('pointermove', move);
        el.removeEventListener('pointerleave', leave);
      };
    },
    { scope: root }
  );

  // Close the bands, swap colour and mono, open them again.
  const toggle = () => {
    if (busy.current) return;
    const st = state.current;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setInverted(v => !v);
      return;
    }
    busy.current = true;
    gsap
      .timeline({ onComplete: () => (busy.current = false) })
      .to(st, { reveal: 0, duration: 0.45, ease: 'power3.in', onUpdate: st.apply })
      .add(() => setInverted(v => !v))
      .to(flash.current, { opacity: 0.85, duration: 0.08 })
      .to(flash.current, { opacity: 0, duration: 0.5 })
      .to(st, { reveal: 1, duration: 0.9, ease: 'expo.out', onUpdate: st.apply }, '<');
  };

  const onKey = e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggle();
    }
  };

  return (
    <section className="ms" ref={root} aria-labelledby="ms-title">
      <h1 id="ms-title" className="sr-only">
        tokoyami towa
      </h1>
      <div
        ref={stage}
        className={`ms-stage${inverted ? ' is-inverted' : ''}`}
        onClick={toggle}
        onKeyDown={onKey}
        role="button"
        tabIndex={0}
        aria-pressed={inverted}
        aria-label="tokoyami towa illustration split into diagonal bands of colour and monochrome. move the cursor to shift the bands, click to invert them."
      >
        <div className="ms-base ms-layer">
          <img src={src} alt="" draggable="false" />
        </div>

        <div className="ms-type ms-layer" aria-hidden="true">
          <p className="ms-word">
            {'towa'.split('').map((ch, i) => (
              <span key={i}>{ch}</span>
            ))}
          </p>
        </div>

        {BANDS.map((_, i) => (
          <div key={i} data-band className="ms-band ms-layer">
            <img src={src} alt="" draggable="false" />
          </div>
        ))}
        <div data-edge className="ms-edge ms-layer" />

        <div className="ms-front ms-layer" aria-hidden="true">
          <span className="ms-quote">“</span>
          <span className="ms-sub">tokoyami</span>
        </div>

        <div className="ms-grain ms-layer" aria-hidden="true" />
        <div ref={flash} className="ms-flash ms-layer" aria-hidden="true" />

        <div className="ms-hud ms-layer" aria-hidden="true">
          <span className="ms-tag ms-tag--tl">generation iv</span>
          <span className="ms-tag ms-tag--tr">08 / 08</span>
        </div>
      </div>
    </section>
  );
}
