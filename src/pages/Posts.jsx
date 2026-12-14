import { useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import VariableProximity from '../components/VariableProximity/VariableProximity';
import usePageIntro from '../hooks/usePageIntro';
import useReveal from '../hooks/useReveal';
import useTilt from '../hooks/useTilt';
import DATA from '../data/posts.json';
import './Posts.css';

const HANDLE = DATA.profile.handle;
const X_URL = `https://x.com/${HANDLE}`;
const YT_URL = 'https://www.youtube.com/channel/UC1uv2Oq6kNxgATlCiez59hw';

const compact = n => new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
const day = iso => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).toLowerCase();

// Turn links, @handles and #tags in a post into links.
const linkify = text =>
  text.split(/(https?:\/\/\S+|@\w+|[#＃][^\s#＃]+)/g).map((part, i) => {
    if (/^https?:\/\//.test(part))
      return (
        <a key={i} href={part} target="_blank" rel="noreferrer">
          {part.replace(/^https?:\/\/(www\.)?/, '').slice(0, 32)}
          {part.length > 40 ? '…' : ''}
        </a>
      );
    if (/^@\w+$/.test(part))
      return (
        <a key={i} href={`https://x.com/${part.slice(1)}`} target="_blank" rel="noreferrer">
          {part}
        </a>
      );
    if (/^[#＃]/.test(part))
      return (
        <a key={i} href={`https://x.com/hashtag/${encodeURIComponent(part.slice(1))}`} target="_blank" rel="noreferrer">
          {part}
        </a>
      );
    return part;
  });

function Post({ post, profile }) {
  return (
    <article className="post reveal">
      <img className="post-avatar" src={profile.avatar} alt="" loading="lazy" />
      <div className="post-main">
        <header className="post-head">
          <span className="post-name">{profile.name}</span>
          <span className="post-at">@{profile.handle}</span>
          <a className="post-date" href={post.url} target="_blank" rel="noreferrer">
            {day(post.date)}
          </a>
        </header>
        {post.text && (
          <p className="post-text" lang="ja">
            {linkify(post.text)}
          </p>
        )}
        {post.media.length > 0 && (
          <a
            className={`post-media post-media--${Math.min(post.media.length, 4)}`}
            href={post.url}
            target="_blank"
            rel="noreferrer"
            aria-label="open the post on x"
          >
            {post.media.slice(0, 4).map(m => (
              <span key={m.src} className="post-media-item">
                <img src={`${m.src}?name=small`} alt="" loading="lazy" />
                {m.type !== 'photo' && <span className="post-media-play">▶</span>}
              </span>
            ))}
          </a>
        )}
        <footer className="post-foot">
          <span>♡ {compact(post.likes)}</span>
          <span>⇄ {compact(post.reposts)}</span>
          <a href={post.url} target="_blank" rel="noreferrer">
            view on x ↗
          </a>
        </footer>
      </div>
    </article>
  );
}

/* Her posts, pulled from X's public embed data by scripts/fetch-posts.mjs. */
function Feed() {
  const [shown, setShown] = useState(10);
  const { profile, posts } = DATA;

  useEffect(() => {
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, [shown]);

  return (
    <div className="feed">
      <div className="feed-bar">
        <span className="feed-dot" aria-hidden="true" />
        <span>highlights from x</span>
        <a href={X_URL} target="_blank" rel="noreferrer">
          open ↗
        </a>
      </div>
      <div className="feed-list">
        {posts.slice(0, shown).map(post => (
          <Post key={post.id} post={post} profile={profile} />
        ))}
      </div>
      {shown < posts.length ? (
        <button type="button" className="feed-more" onClick={() => setShown(n => n + 10)}>
          show more · {posts.length - shown} left
        </button>
      ) : (
        <a className="feed-more" href={X_URL} target="_blank" rel="noreferrer">
          everything else is on x ↗
        </a>
      )}
    </div>
  );
}

export default function Posts() {
  const root = useRef(null);
  const head = useRef(null);
  const card = useRef(null);
  const { profile } = DATA;
  usePageIntro(root);
  useReveal(root);
  useTilt(card, { max: 8 });

  return (
    <div className="posts" ref={root}>
      <header className="posts-hero" ref={head}>
        <p className="eyebrow" data-intro-fade>
          04 — posts
        </p>
        <h1 className="posts-handle" data-intro-fade>
          <VariableProximity
            label={`@${HANDLE}`}
            containerRef={head}
            fromFontVariationSettings="'wght' 100"
            toFontVariationSettings="'wght' 600"
            radius={170}
            falloff="gaussian"
            scale={1.06}
            lift={0.06}
            idleWave
          />
        </h1>
        <p className="posts-sub" data-intro-fade>
          stream schedules, late-night thoughts and the occasional devil emoji. move your cursor over her handle.
        </p>
      </header>

      <div className="posts-grid">
        <aside className="profile-card" ref={card} data-intro>
          <div className="profile-banner">
            {profile.banner && <img src={profile.banner} alt="" />}
          </div>
          <div className="profile-sheen" aria-hidden="true" />
          <img className="profile-avatar" src={profile.avatar} alt="towa's profile picture on x" />
          <div className="profile-body">
            <p className="profile-name" lang="ja">
              {profile.name}
            </p>
            <p className="profile-at">
              @{HANDLE} · <b>{compact(profile.followers)}</b> followers
            </p>
            <p className="profile-bio" lang="ja">
              {linkify(profile.bio)}
            </p>
            <div className="profile-links">
              <a className="posts-btn" href={X_URL} target="_blank" rel="noreferrer">
                follow on x ↗
              </a>
              <a className="posts-btn posts-btn--ghost" href={YT_URL} target="_blank" rel="noreferrer">
                youtube ↗
              </a>
            </div>
          </div>
          <p className="profile-note">profile and posts as of {day(DATA.fetched)}</p>
        </aside>

        <section className="posts-feed" aria-label={`posts from @${HANDLE}`} data-intro-fade>
          <Feed />
        </section>
      </div>
    </div>
  );
}
