import { Fragment, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import usePageIntro from '../hooks/usePageIntro';
import { EVENTS, KINDS } from '../data/timeline';
import { thumb, watchUrl } from '../data/music';
import POSTS from '../data/posts.json';
import './Timeline.css';

gsap.registerPlugin(ScrollTrigger);

const byId = Object.fromEntries(POSTS.posts.map(p => [p.id, p]));
const fmt = iso =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).toLowerCase();

const ITEMS = EVENTS.map((e, i) => {
  const post = e.post && byId[e.post];
  return {
    ...e,
    year: e.date.slice(0, 4),
    newYear: i === 0 || EVENTS[i - 1].date.slice(0, 4) !== e.date.slice(0, 4),
    image: e.video ? thumb(e.video) : post?.media[0] ? `${post.media[0].src}?name=small` : null,
    source: e.video ? watchUrl(e.video) : e.post ? `https://x.com/tokoyamitowa/status/${e.post}` : null,
    sourceLabel: e.video ? 'watch' : 'her post',
  };
});

const FIRST = ITEMS[0].year;
const LAST = ITEMS.at(-1).year;
const SONGS = ITEMS.filter(e => e.kind === 'song').length;

function Card({ item, index }) {
  return (
    <article className={`tl-card tl-card--${item.kind}${index % 2 ? ' is-low' : ''}`} data-year={item.year}>
      <span className="tl-dot" aria-hidden="true" />
      <div className="tl-card-inner">
        {item.image && (
          <div className={`tl-card-img${item.video ? ' is-video' : ''}`}>
            <img src={item.image} alt="" loading="lazy" />
          </div>
        )}
        <div className="tl-card-body">
          <p className="tl-card-meta">
            <span className="tl-kind">{KINDS[item.kind]}</span>
            <time dateTime={item.date}>{fmt(item.date)}</time>
          </p>
          <h3 className="tl-card-title">{item.title}</h3>
          <p className="tl-card-text">{item.text}</p>
          {item.source && (
            <a className="tl-card-link" href={item.source} target="_blank" rel="noreferrer">
              {item.sourceLabel} ↗
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export default function Timeline() {
  const root = useRef(null);
  const track = useRef(null);
  const rail = useRef(null);
  const yearRef = useRef(null);
  const barRef = useRef(null);
  usePageIntro(root);

  useGSAP(
    () => {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const cards = gsap.utils.toArray('.tl-card, .tl-year');
      let shown = FIRST;
      const setYear = y => {
        if (y === shown || !yearRef.current) return;
        shown = y;
        const el = yearRef.current;
        if (reduce) {
          el.textContent = y;
          return;
        }
        gsap
          .timeline()
          .to(el, { yPercent: -30, opacity: 0, filter: 'blur(10px)', duration: 0.25, ease: 'power2.in' })
          .add(() => (el.textContent = y))
          .fromTo(el, { yPercent: 30 }, { yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 0.5, ease: 'expo.out' });
      };
      // The year of whichever entry sits at the middle of the screen.
      const yearAtCentre = (axis = 'x') => {
        const mid = axis === 'x' ? window.innerWidth / 2 : window.innerHeight / 2;
        let best = null;
        let dist = Infinity;
        for (const c of cards) {
          const r = c.getBoundingClientRect();
          const d = Math.abs((axis === 'x' ? r.left + r.width / 2 : r.top + r.height / 2) - mid);
          if (d < dist) {
            dist = d;
            best = c.dataset.year;
          }
        }
        return best;
      };

      const mm = gsap.matchMedia();

      mm.add('(min-width: 821px)', () => {
        const distance = () => rail.current.scrollWidth - window.innerWidth;
        // Update the year and progress from the slide itself, which keeps easing after the scroll stops.
        const slide = gsap.to(rail.current, {
          x: () => -distance(),
          ease: 'none',
          onUpdate() {
            barRef.current.style.setProperty('--p', this.progress().toFixed(4));
            const y = yearAtCentre('x');
            if (y) setYear(y);
          },
          scrollTrigger: {
            trigger: track.current,
            pin: true,
            scrub: reduce ? true : 1,
            start: 'top top',
            end: () => `+=${distance()}`,
            invalidateOnRefresh: true,
          },
        });

        if (!reduce) {
          gsap.utils.toArray('.tl-card').forEach(card => {
            const low = card.classList.contains('is-low');
            gsap.from(card.querySelector('.tl-card-inner'), {
              y: low ? 80 : -80,
              rotate: low ? -4 : 4,
              opacity: 0,
              ease: 'expo.out',
              duration: 1.1,
              scrollTrigger: { trigger: card, containerAnimation: slide, start: 'left 92%', toggleActions: 'play none none reverse' },
            });
            gsap.from(card.querySelector('.tl-dot'), {
              scale: 0,
              ease: 'back.out(3)',
              duration: 0.6,
              scrollTrigger: { trigger: card, containerAnimation: slide, start: 'left 70%', toggleActions: 'play none none reverse' },
            });
          });
          gsap.utils.toArray('.tl-year').forEach(el => {
            gsap.from(el.querySelector('span'), {
              yPercent: 100,
              opacity: 0,
              ease: 'expo.out',
              duration: 1.2,
              scrollTrigger: { trigger: el, containerAnimation: slide, start: 'left 85%', toggleActions: 'play none none reverse' },
            });
          });
        }
      });

      mm.add('(max-width: 820px)', () => {
        ScrollTrigger.create({
          trigger: track.current,
          start: 'top top',
          end: 'bottom bottom',
          onUpdate: self => {
            barRef.current.style.setProperty('--p', self.progress.toFixed(4));
            const y = yearAtCentre('y');
            if (y) setYear(y);
          },
        });
        if (!reduce) {
          gsap.utils.toArray('.tl-card-inner').forEach(el => {
            gsap.from(el, {
              x: 40,
              opacity: 0,
              ease: 'expo.out',
              duration: 1,
              scrollTrigger: { trigger: el, start: 'top 88%' },
            });
          });
        }
      });

      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <div className="tl" ref={root}>
      <header className="tl-hero">
        <p className="eyebrow" data-intro-fade>
          05 — timeline
        </p>
        <h1 className="tl-hero-title" data-intro>
          <span>{FIRST}</span>
          <i aria-hidden="true" />
          <span>{LAST}</span>
        </h1>
        <p className="tl-hero-sub" data-intro-fade>
          {Number(LAST) - Number(FIRST)} years, {SONGS} original songs, two solo lives and a lot of apex. scroll to travel through it.
        </p>
        <span className="tl-hero-cue" aria-hidden="true" data-intro-fade>
          ↓
        </span>
      </header>

      <section className="tl-track" ref={track} aria-label="towa's timeline">
        <div className="tl-bg-year" aria-hidden="true">
          <span ref={yearRef}>{FIRST}</span>
        </div>

        <div className="tl-rail" ref={rail}>
          <div className="tl-line" aria-hidden="true" />
          {ITEMS.map((item, i) => {
            return (
              <Fragment key={`${item.date}-${item.title}`}>
                {item.newYear && (
                  <div className="tl-year" data-year={item.year} aria-hidden="true">
                    <span>{item.year}</span>
                  </div>
                )}
                <Card item={item} index={i} />
              </Fragment>
            );
          })}
          <div className="tl-end" data-year={LAST}>
            <p className="tl-end-big">to be continued</p>
            <p className="tl-end-small">year {Number(LAST) - Number(FIRST) + 1} and counting.</p>
          </div>
        </div>

        <div className="tl-progress" ref={barRef} aria-hidden="true">
          <span className="tl-progress-fill" />
          <span className="tl-progress-label">
            {FIRST} — {LAST}
          </span>
        </div>
      </section>
    </div>
  );
}
