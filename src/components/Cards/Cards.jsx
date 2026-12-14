import { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import useTilt from '../../hooks/useTilt';
import Ticket, { Backface } from './Ticket';
import './Cards.css';

function SideB({ src }) {
  return (
    <>
      <img className="lt-img lt-img--b" src={src} alt="" draggable="false" />
      <span className="lt-word" aria-hidden="true">TOWA</span>
      <span className="lt-q" aria-hidden="true">“</span>
    </>
  );
}

export function LenticularCard({ src }) {
  const wrap = useRef(null);
  const st = useRef({ t: -1 });
  const tTo = useRef(null);
  const [side, setSide] = useState('A');

  useGSAP(() => {
    const el = wrap.current;
    const apply = () => {
      const t = st.current.t;
      // A sharp crossover near the middle reads like a real lenticular lens.
      const k = gsap.utils.clamp(0, 1, (t + 0.28) / 0.56);
      el.style.setProperty('--lent', k.toFixed(3));
      el.style.setProperty('--shift', t.toFixed(3));
    };
    apply();
    tTo.current = gsap.quickTo(st.current, 't', { duration: 0.55, ease: 'power3', onUpdate: apply });
  });

  const go = next => {
    setSide(next);
    tTo.current?.(next === 'A' ? -1 : 1);
  };

  useTilt(wrap, {
    max: 12,
    onMove: x => {
      tTo.current?.(x * 2 - 1);
      setSide(x < 0.5 ? 'A' : 'B');
    },
    onLeave: () => go(st.current.t < 0 ? 'A' : 'B'),
  });

  return (
    <div className="card-block">
      <div className="tilt" ref={wrap}>
        <div className="tilt-inner">
          <Ticket variant="dark">
            <img className="lt-img lt-img--a" src={src} alt="" draggable="false" />
            <div className="lt-b">
              <SideB src={src} />
            </div>
            <span className="lt-ridges" aria-hidden="true" />
          </Ticket>
        </div>
      </div>

      <div className="lt-sides" role="group" aria-label="Lenticular side">
        {['A', 'B'].map(s => (
          <button key={s} type="button" className="lt-side" aria-pressed={side === s} onClick={() => go(s)}>
            <span className={`lt-thumb lt-thumb--${s.toLowerCase()}`}>
              {s === 'A' ? <img className="lt-img lt-img--a" src={src} alt="" /> : <SideB src={src} />}
            </span>
            <span className="lt-side-label">Side {s}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function HoloCard({ src }) {
  const wrap = useRef(null);
  const [flipped, setFlipped] = useState(false);
  useTilt(wrap, { max: 14 });

  return (
    <div className="card-block">
      <div className="tilt tilt--click" ref={wrap} onClick={() => setFlipped(f => !f)}>
        <div className="tilt-inner">
          <div className={`flip${flipped ? ' is-flipped' : ''}`}>
            <div className="face face--front">
              <Ticket variant="light">
                <img className="ho-img" src={src} alt="" draggable="false" />
              </Ticket>
              <span className="holo-sheen" aria-hidden="true" />
              <span className="holo-glare" aria-hidden="true" />
            </div>
            <div className="face face--back">
              <Backface variant="light" />
              <span className="holo-glare" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
      <button type="button" className="pill-btn" aria-pressed={flipped} onClick={() => setFlipped(f => !f)}>
        {flipped ? 'Show front' : 'Flip card'}
      </button>
    </div>
  );
}

function TiltBack({ variant }) {
  const wrap = useRef(null);
  useTilt(wrap, { max: 12 });
  return (
    <div className="tilt" ref={wrap}>
      <div className="tilt-inner">
        <Backface variant={variant} />
        <span className="holo-glare" aria-hidden="true" />
      </div>
    </div>
  );
}

export function Backsides() {
  return (
    <div className="bk-grid">
      <TiltBack variant="dark" />
      <TiltBack variant="light" />
    </div>
  );
}
