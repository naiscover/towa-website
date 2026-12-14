import { useRef, useState } from 'react';
import MusicHero from '../components/MusicHero/MusicHero';
import ScrollVelocity from '../components/ScrollVelocity/ScrollVelocity';
import usePageIntro from '../hooks/usePageIntro';
import useReveal from '../hooks/useReveal';
import { TRACKS, thumb } from '../data/music';
import './Music.css';

const MARQUEE = [
  TRACKS.slice(0, 8).map(t => t.title).join('  ✦  ') + '  ✦  ',
  TRACKS.slice(8).map(t => t.title).join('  ✦  ') + '  ✦  ',
];

export default function Music() {
  const root = useRef(null);
  const [index, setIndex] = useState(0);
  usePageIntro(root);
  useReveal(root);

  const pick = i => {
    setIndex(i);
    if (window.__lenis) window.__lenis.scrollTo(0, { duration: 1.4 });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="music" ref={root}>
      <MusicHero tracks={TRACKS} index={index} onIndex={setIndex} />

      <div className="music-marquee" aria-hidden="true">
        <ScrollVelocity
          texts={MARQUEE}
          velocity={40}
          numCopies={4}
          className="music-marquee-text"
          outlineAlternate
          skewWithVelocity={6}
          fadeEdges
        />
      </div>

      <section className="disc" aria-labelledby="disc-title">
        <header className="disc-head reveal">
          <p className="eyebrow">02 — discography</p>
          <h2 id="disc-title">originals</h2>
          <p className="disc-note">pick a song to play it up top.</p>
        </header>

        <ol className="disc-list">
          {TRACKS.map((t, i) => (
            <li key={t.id} className="reveal">
              <button
                type="button"
                className={`disc-item${i === index ? ' is-active' : ''}`}
                onClick={() => pick(i)}
                aria-current={i === index ? 'true' : undefined}
              >
                <span className="disc-num">{String(i + 1).padStart(2, '0')}</span>
                <span className="disc-thumb">
                  <img src={thumb(t.id)} alt="" loading="lazy" />
                  <span className="disc-play" aria-hidden="true">
                    {i === index ? (
                      <span className="mh-eq">
                        <i />
                        <i />
                        <i />
                        <i />
                      </span>
                    ) : (
                      '▶'
                    )}
                  </span>
                </span>
                <span className="disc-title">
                  {t.title}
                  {t.feat && <small>{t.feat}</small>}
                </span>
                <span className="disc-len">{t.length}</span>
              </button>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
