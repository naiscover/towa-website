import { useRef } from 'react';
import HalftoneReveal from '../components/HalftoneReveal/HalftoneReveal';
import DecryptedText from '../components/DecryptedText/DecryptedText';
import useReveal from '../hooks/useReveal';
import usePageIntro from '../hooks/usePageIntro';
import { PROFILE, BIO_INTRO, KNOWN_FOR } from '../data/towa';
import portrait from '../assets/towa-arcade.jpg';
import './Biography.css';

export default function Biography() {
  const root = useRef(null);
  usePageIntro(root);
  useReveal(root);

  return (
    <div className="bio" ref={root}>
      <aside className="bio-art" aria-label="portrait of towa. move over it to print it as halftone.">
        <div className="bio-art-frame">
          <div className="bio-art-zoom" data-intro>
          <HalftoneReveal
            src={portrait}
            fit="cover"
            alignY={0}
            mode="duotone"
            shape="dot"
            cellSize={7}
            angle={35}
            inkColor="#3a2160"
            accentColor="#e35bc8"
            paperColor="#efe7fa"
            contrast={1.15}
            misregistration={0.35}
            revealRadius={150}
            linger={1.4}
            reverse
          />
          </div>
          <div className="bio-art-flash" data-intro-flash aria-hidden="true" />
          <span className="bio-art-tag bio-art-tag--top">file 04 · 常闇トワ</span>
          <span className="bio-art-tag bio-art-tag--bottom">drag your cursor to print · click to flash</span>
        </div>
      </aside>

      <article className="bio-text">
        <header className="bio-head" data-intro-fade>
          <p className="eyebrow">biography</p>
          <h1>
            <DecryptedText text="Tokoyami Towa" animateOn="view" startDelay={1300} sequential speed={40} scrambleColor="#e35bc8" />
          </h1>
          <p className="bio-jp" lang="ja">
            常闇トワ
          </p>
        </header>

        <div className="bio-intro reveal">
          {BIO_INTRO.map(line => (
            <p key={line}>{line}</p>
          ))}
        </div>

        <dl className="bio-facts reveal">
          {PROFILE.map(({ k, v }) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>

        <section className="bio-known" aria-labelledby="known-title">
          <h2 id="known-title" className="reveal">
            Known for
          </h2>
          <ol>
            {KNOWN_FOR.map((item, i) => (
              <li key={item.title} className="reveal">
                <span className="bio-num">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </article>
    </div>
  );
}
