import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Fades and lifts every `.reveal` inside `scope` as it scrolls into view.
export default function useReveal(scope) {
  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.set('.reveal', { y: 60, opacity: 0 });
      ScrollTrigger.batch(scope.current.querySelectorAll('.reveal'), {
        start: 'top 90%',
        once: true,
        onEnter: batch => gsap.to(batch, { y: 0, opacity: 1, duration: 1.2, stagger: 0.12, ease: 'expo.out' }),
      });
    },
    { scope }
  );
}
