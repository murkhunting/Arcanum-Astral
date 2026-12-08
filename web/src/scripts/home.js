// Home: the astrolabe (hero, then travelling behind every section), the 3D tarot deck,
// today's horoscope lines and the entrance motion.
import { gsap } from 'gsap';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
gsap.registerPlugin(ScrollToPlugin);
import { initAstrolabe } from './astrolabe.js';
import { initDeck } from './deck3d.js';
import { initSectionSnap } from './sectionSnap.js';
import { sunSignIndex } from '../data/signs.js';
import { moonPhase } from '../lib/sky.js';
import { t, LOCALE } from '../i18n/index.js';
import { api } from './api.js';

const D = JSON.parse(document.getElementById('home-data').textContent), lang = D.lang, T = t(lang);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const now = new Date(), today = sunSignIndex(now.getMonth() + 1, now.getDate());

// ---- hero
const turn = initAstrolabe(D.astro, today);
const bd = document.getElementById('bd');
bd.max = now.toISOString().slice(0, 10);
bd.addEventListener('change', () => { if (!bd.value) return; const [, m, d] = bd.value.split('-').map(Number); turn(sunSignIndex(m, d)); });
if (!RM) gsap.from('.ui h1, .ui .sub, .intro-cta', { y: 24, opacity: 0, duration: 1.2, stagger: .12, ease: 'expo.out', delay: .2 });

// "Discover more": a slow eased glide to the birth-chart section; the astrolabe follows the scroll from the
// hero's right side to the centre of that section, which is the transition itself
document.getElementById('discover').addEventListener('click', e => {
  e.preventDefault();
  const to = document.getElementById('carta');
  gsap.to(window, { scrollTo: { y: to, offsetY: 0 }, duration: RM ? 0 : 1.8, ease: 'power3.inOut',
    onComplete: () => history.replaceState(null, '', '#carta') });
});

// ---- natural scroll with a short sticky pause on each section
initSectionSnap(['#hero', '#carta', '#tarot', '#horoscopo', '#compatibilidad', '#biblioteca', '#preguntas']);

// ---- tarot: 3D deck of the Major Arcana
const info = document.getElementById('deck-info');
initDeck({
  canvas: document.getElementById('deck3d'), majors: D.majors, lang, hint: document.getElementById('deck-hint'),
  onDraw(c) {
    info.hidden = false;
    const a = document.getElementById('deck-name'); a.textContent = `${c.numeral} - ${c.name}`; a.href = c.href;
    document.getElementById('deck-mean').textContent = c.mean;
    if (!RM) gsap.fromTo(info, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: .6, ease: 'expo.out' });
  },
});

// ---- sections: gentle reveal on scroll
if (!RM && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; io.unobserve(e.target);
    gsap.fromTo(e.target.querySelectorAll('.hs-k, h2, .hs-p, .chart-stage .read, #form, .hs-spreads, .hs-rels, .pair-pick, .hs-signs > li, .lib-tiles > li, .hs-cta'),
      { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, stagger: .05, ease: 'expo.out' });
  }), { rootMargin: '0px 0px -15% 0px' });
  document.querySelectorAll('.hs').forEach(el => io.observe(el));
}

// ---- horoscope by sign: mark today's sign, date line, today's first lines from the API when available
document.querySelector(`#signs li[data-i="${today}"]`)?.classList.add('now');
const mp = moonPhase(now), dateTxt = now.toLocaleDateString(LOCALE[lang], { weekday: 'long', day: 'numeric', month: 'long' });
const hd = document.getElementById('horo-date');
hd.textContent = lang === 'es'
  ? `Horóscopo del ${dateTxt}. ${T.moon[mp.index]} al ${Math.round(mp.illum * 100)} %.`
  : `Horoscope for ${dateTxt}. ${T.moon[mp.index]}, ${Math.round(mp.illum * 100)} % lit.`;
api(`horoscope/today?lang=${lang}`).then(r => {
  if (!r.ok || !r.items) return;
  r.items.forEach(h => { const el = document.querySelector(`[data-short="${h.sign}"]`); if (el && h.short) el.textContent = h.short; });
});
