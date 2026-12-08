// Home only: natural scrolling with a short pause on each section. When a section fills the screen it stays
// pinned (sticky) for a stretch of scroll, then carries on. No wheel hijacking: the page always follows the
// user's scroll. Sections taller than the screen are not pinned.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

export function initSectionSnap(selectors, pause = .4) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const mm = gsap.matchMedia();
  mm.add('(min-width: 861px)', () => {
    selectors.map(s => document.querySelector(s)).filter(Boolean).forEach(el => {
      if (el.offsetHeight > innerHeight + 4) return;
      ScrollTrigger.create({ trigger: el, start: 'top top', end: () => '+=' + Math.round(innerHeight * pause), pin: true, pinSpacing: true, anticipatePin: 1 });
    });
  });
  addEventListener('load', () => ScrollTrigger.refresh());
}
