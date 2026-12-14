import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import 'lenis/dist/lenis.css';

import Home from './pages/Home';
import Biography from './pages/Biography';
import Music from './pages/Music';
import Posts from './pages/Posts';
import Timeline from './pages/Timeline';
import './App.css';

gsap.registerPlugin(ScrollTrigger);

const ROUTES = {
  '/': { label: 'main', title: 'tokoyami towa', Page: Home },
  '/music': { label: 'music', title: 'tokoyami towa — music', Page: Music },
  '/biography': { label: 'biography', title: 'tokoyami towa — biography', Page: Biography },
  '/timeline': { label: 'timeline', title: 'tokoyami towa — timeline', Page: Timeline },
  '/posts': { label: 'posts', title: 'tokoyami towa — posts', Page: Posts },
};

const NAV = [
  { label: 'main', path: '/' },
  { label: 'music', path: '/music' },
  { label: 'biography', path: '/biography' },
  { label: 'timeline', path: '/timeline' },
  { label: 'posts', path: '/posts' },
];

const currentPath = () => {
  const path = window.location.hash.replace(/^#/, '') || '/';
  return ROUTES[path] ? path : '/';
};

export default function App() {
  const [path, setPath] = useState(currentPath);
  const lenis = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const instance = new Lenis({ lerp: 0.09 });
    lenis.current = instance;
    window.__lenis = instance;
    instance.on('scroll', ScrollTrigger.update);
    const raf = time => instance.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(raf);
      instance.destroy();
      lenis.current = null;
    };
  }, []);

  useEffect(() => {
    const onHash = () => setPath(currentPath());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    document.title = ROUTES[path].title;
    if (lenis.current) lenis.current.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, [path]);

  // One pill that slides to the current page's link.
  const links = useRef(null);
  const pill = useRef(null);
  useLayoutEffect(() => {
    const place = () => {
      const active = links.current?.querySelector('a[aria-current="page"]');
      const el = pill.current;
      if (!active || !el) return;
      el.style.width = `${active.offsetWidth}px`;
      el.style.height = `${active.offsetHeight}px`;
      el.style.transform = `translate(${active.offsetLeft}px, ${active.offsetTop}px)`;
      // On phones the links scroll sideways; keep the current one in view.
      const row = links.current;
      if (row.scrollWidth > row.clientWidth) {
        row.scrollTo({ left: active.offsetLeft - (row.clientWidth - active.offsetWidth) / 2, behavior: 'smooth' });
      }
    };
    place();
    // Let the first position land without sliding in from the left edge.
    const ready = requestAnimationFrame(() => pill.current?.classList.add('is-ready'));
    window.addEventListener('resize', place);
    document.fonts?.ready.then(place);
    return () => {
      cancelAnimationFrame(ready);
      window.removeEventListener('resize', place);
    };
  }, [path]);

  const { Page } = ROUTES[path];

  return (
    <>
      <nav className="nav" aria-label="Main">
        <a className="nav-brand" href="#/">
          tokoyami towa<span lang="ja">常闇トワ</span>
        </a>
        <ul className="nav-links" ref={links}>
          <li className="nav-pill" ref={pill} aria-hidden="true" />
          {NAV.map(item => (
            <li key={item.label}>
              {item.path ? (
                <a href={`#${item.path}`} aria-current={item.path === path ? 'page' : undefined}>
                  {item.label}
                </a>
              ) : (
                <span className="nav-soon" title="coming soon">
                  {item.label}
                  <small>soon</small>
                </span>
              )}
            </li>
          ))}
        </ul>
      </nav>

      <main key={path}>
        <Page />
      </main>

      <footer className="foot">
        <p>fan-made. not affiliated with hololive production or cover corp.</p>
        <p>illustrations © their artists.</p>
      </footer>
    </>
  );
}
