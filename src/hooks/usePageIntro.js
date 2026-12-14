import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

/**
 * The mindscape's entrance, for any page: inside `root`, each `[data-intro]`
 * zooms out from 1.3x while a white `[data-intro-flash]` fades away, and the
 * `[data-intro-fade]` elements fade up behind it.
 */
export default function usePageIntro(root) {
  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      tl.from('[data-intro]', { scale: 1.3, opacity: 0, duration: 2.2, clearProps: 'transform,opacity' })
        .fromTo('[data-intro-flash]', { opacity: 1 }, { opacity: 0, duration: 1.4, ease: 'power2.out' }, '<')
        .from('[data-intro-fade]', { y: 30, opacity: 0, stagger: 0.08, duration: 1.2, clearProps: 'transform,opacity' }, '<0.3');
    },
    { scope: root }
  );
}
