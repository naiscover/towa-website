import { useRef } from 'react';
import towa from '../assets/towa.jpg';
import Mindscape from '../components/Mindscape/Mindscape';
import Gallery from '../components/Gallery/Gallery';
import { LenticularCard, HoloCard, Backsides } from '../components/Cards/Cards';
import useReveal from '../hooks/useReveal';
import { PROFILE } from '../data/towa';

export default function Home() {
  const root = useRef(null);
  useReveal(root);

  return (
    <div ref={root}>
      <Mindscape src={towa} />

      <section className="profile" aria-label="Profile">
        <dl className="profile-list">
          {PROFILE.slice(0, 4).map(({ k, v }) => (
            <div key={k} className="profile-item reveal">
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Gallery />

      <section className="col" aria-labelledby="col-title">
        <header className="col-head reveal">
          <p className="eyebrow">03 — Collection</p>
          <h2 id="col-title">Cards from the mindscape</h2>
        </header>

        <div className="col-panel">
          <article className="col-item reveal">
            <span className="pill">Lenticular card</span>
            <LenticularCard src={towa} />
            <p className="col-note">Sweep across the card: the lens flips between colour and monochrome.</p>
          </article>

          <article className="col-item reveal">
            <span className="pill">Holographic card</span>
            <HoloCard src={towa} />
            <p className="col-note">The foil follows your cursor. Click the card to turn it over.</p>
          </article>

          <article className="col-item reveal">
            <span className="pill">Backside</span>
            <Backsides />
          </article>
        </div>
      </section>
    </div>
  );
}
