import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import useYouTube from '../../hooks/useYouTube';
import ElasticSlider from '../ElasticSlider/ElasticSlider';
import Noise from '../Noise/Noise';
import { thumb, watchUrl } from '../../data/music';
import './MusicHero.css';

const fmt = s => {
  if (!Number.isFinite(s) || s < 0) s = 0;
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
};

/* Long titles break into two balanced lines. */
const splitTitle = title => {
  const words = title.split(' ');
  if (title.length <= 11 || words.length < 2) return [title];
  let best = [title];
  let gap = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' ');
    const b = words.slice(i).join(' ');
    const d = Math.abs(a.length - b.length);
    if (d < gap) {
      gap = d;
      best = [a, b];
    }
  }
  return best;
};

/* The song title: hollow letters that flood with ink as the song plays, line by line. */
function SongTitle({ title, progress }) {
  const ref = useRef(null);
  const lines = splitTitle(title);
  const longest = Math.max(...lines.map(l => [...l].length), 4);
  const size = Math.min(17, 112 / longest);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.fromTo(
        '.mh-char',
        { yPercent: 60, rotateX: -80, opacity: 0, filter: 'blur(14px)' },
        {
          yPercent: 0,
          rotateX: 0,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 1.2,
          ease: 'expo.out',
          stagger: { each: 0.04, from: 'center' },
          delay: 0.25,
        }
      );
    },
    { scope: ref, dependencies: [title], revertOnUpdate: true }
  );

  return (
    <h1 ref={ref} className="mh-title" style={{ '--size': `${size}vw` }} aria-label={title}>
      {lines.map((line, n) => {
        const letters = [...line].map((ch, i) => (
          <span key={i} className="mh-char">
            {ch === ' ' ? '\u00a0' : ch}
          </span>
        ));
        const p = Math.min(1, Math.max(0, progress * lines.length - n));
        return (
          <span key={n} className="mh-title-row" style={{ '--p': p }} aria-hidden="true">
            <span className="mh-title-line mh-title-outline">{letters}</span>
            <span className="mh-title-line mh-title-fill">{letters}</span>
          </span>
        );
      })}
    </h1>
  );
}

function Icon({ name }) {
  const paths = {
    play: <path d="M8 5.5v13l11-6.5z" fill="currentColor" />,
    pause: (
      <g fill="currentColor">
        <rect x="6.5" y="5" width="3.6" height="14" rx="1" />
        <rect x="13.9" y="5" width="3.6" height="14" rx="1" />
      </g>
    ),
    prev: <path d="M7 6v12M18 6l-8 6 8 6z" fill="currentColor" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />,
    next: <path d="M17 6v12M6 6l8 6-8 6z" fill="currentColor" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />,
    sound: (
      <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" fill="currentColor" />
        <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
      </g>
    ),
    muted: (
      <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" fill="currentColor" />
        <path d="M16 9.5l5 5M21 9.5l-5 5" />
      </g>
    ),
    out: <path d="M9 6h9v9M18 6 7 17" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />,
  };
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

export default function MusicHero({ tracks, index, onIndex }) {
  const host = useRef(null);
  const seekRef = useRef(null);
  const track = tracks[index];
  const go = step => onIndex((index + step + tracks.length) % tracks.length);
  const [yt, ctl] = useYouTube(host, track.id, { onEnded: () => go(1) });

  const progress = yt.duration ? Math.min(1, yt.time / yt.duration) : 0;

  const toggle = () => {
    if (yt.muted && yt.playing) return ctl.setMuted(false);
    if (yt.playing) ctl.pause();
    else ctl.play();
  };

  const seekTo = e => {
    const r = seekRef.current.getBoundingClientRect();
    const t = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    if (yt.duration) ctl.seek(t * yt.duration);
  };
  const onSeekDown = e => {
    e.currentTarget.setPointerCapture(e.pointerId);
    seekTo(e);
  };
  const onSeekMove = e => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) seekTo(e);
  };
  const onSeekKey = e => {
    if (e.key === 'ArrowRight') ctl.seek(Math.min(yt.duration, yt.time + 5));
    else if (e.key === 'ArrowLeft') ctl.seek(Math.max(0, yt.time - 5));
    else return;
    e.preventDefault();
  };

  return (
    <section className={`mh${yt.playing ? ' is-playing' : ''}`} aria-label="music video player">
      <div className="mh-screen" data-intro>
        <img className="mh-poster" src={thumb(track.id)} alt="" />
        <div ref={host} className="mh-video" />
        <div className="mh-tint" />
        <Noise opacity={0.12} size={1.4} fps={18} blendMode="overlay" />
        <button
          type="button"
          className="mh-hit"
          onClick={toggle}
          aria-label={yt.muted && yt.playing ? 'turn the sound on' : yt.playing ? 'pause' : 'play'}
        />
      </div>
      <div className="mh-flash" data-intro-flash aria-hidden="true" />

      <div className="mh-hud" aria-hidden="true">
        <span className="mh-tag">
          track {String(index + 1).padStart(2, '0')} / {String(tracks.length).padStart(2, '0')}
        </span>
        <span className="mh-tag">original · {track.length}</span>
      </div>

      {yt.muted && yt.ready && !yt.error && (
        <button type="button" className="mh-unmute" onClick={() => ctl.setMuted(false)}>
          <Icon name="muted" />
          <span>sound is off · click for sound</span>
        </button>
      )}

      {yt.error && (
        <p className="mh-error">
          this video can't play here.{' '}
          <a href={watchUrl(track.id)} target="_blank" rel="noreferrer">
            watch it on youtube ↗
          </a>
        </p>
      )}

      <div className="mh-front">
        <p className="mh-kicker">
          <span className="mh-eq" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
          now playing · 常闇トワ
        </p>
        <SongTitle title={track.title} progress={progress} />
        {track.feat && <p className="mh-feat">{track.feat}</p>}
      </div>

      {/* The playbar lives inside the hero, so it scrolls away with the video. */}
      <div className="mh-bar" role="group" aria-label="playback controls">
        <div className="mh-bar-art" aria-hidden="true">
          <img src={thumb(track.id)} alt="" />
        </div>
        <div className="mh-bar-meta">
          <span className="mh-bar-title">{track.title}</span>
          <span className="mh-bar-artist">tokoyami towa</span>
        </div>

        <div className="mh-bar-ctrls">
          <button type="button" className="mh-btn" onClick={() => go(-1)} aria-label="previous song">
            <Icon name="prev" />
          </button>
          <button
            type="button"
            className="mh-btn mh-btn--main"
            onClick={() => (yt.playing ? ctl.pause() : ctl.play())}
            aria-label={yt.playing ? 'pause' : 'play'}
          >
            <Icon name={yt.playing ? 'pause' : 'play'} />
          </button>
          <button type="button" className="mh-btn" onClick={() => go(1)} aria-label="next song">
            <Icon name="next" />
          </button>
        </div>

        <div className="mh-seek">
          <span className="mh-time">{fmt(yt.time)}</span>
          <div
            ref={seekRef}
            className="mh-seek-track"
            role="slider"
            tabIndex={0}
            aria-label="seek"
            aria-valuemin={0}
            aria-valuemax={Math.round(yt.duration)}
            aria-valuenow={Math.round(yt.time)}
            aria-valuetext={`${fmt(yt.time)} of ${fmt(yt.duration)}`}
            onPointerDown={onSeekDown}
            onPointerMove={onSeekMove}
            onKeyDown={onSeekKey}
            style={{ '--p': progress }}
          >
            <span className="mh-seek-fill" />
            <span className="mh-seek-knob" />
          </div>
          <span className="mh-time">{yt.duration ? fmt(yt.duration) : track.length}</span>
        </div>

        <div className="mh-vol">
          <button
            type="button"
            className="mh-btn"
            onClick={() => ctl.setMuted(!yt.muted)}
            aria-label={yt.muted ? 'unmute' : 'mute'}
          >
            <Icon name={yt.muted ? 'muted' : 'sound'} />
          </button>
          <ElasticSlider
            value={yt.muted ? 0 : yt.volume}
            maxValue={100}
            onChange={v => ctl.setVolume(Math.round(v))}
            leftIcon={null}
            rightIcon={null}
            valuePosition="none"
            thickness={4}
            activeThickness={8}
            rangeColor="#f4ecff"
            trackColor="rgba(255,255,255,0.22)"
            restOpacity={1}
            ariaLabel="volume"
            className="mh-vol-slider"
          />
        </div>

        <a className="mh-btn mh-yt" href={watchUrl(track.id)} target="_blank" rel="noreferrer" aria-label="open on youtube">
          <Icon name="out" />
        </a>
      </div>
    </section>
  );
}
