// Header behaviour on every page: compact on scroll, real moon phase, one sliding glass indicator for the menu and the
// language switch (hover moves it, leaving returns it to the active item), mobile sheet, signed-in state.
import { t } from '../i18n/index.js';
import { me } from './api.js';

const lang = document.body.dataset.lang || 'es', T = t(lang);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

const hd = document.getElementById('hd');
const onScroll = () => hd.classList.toggle('scrolled', scrollY > 24);
onScroll(); addEventListener('scroll', onScroll, { passive: true });


const glide = (box, items, active) => {
  if (!box) return;
  const g = box.querySelector('.glide'), its = [...box.querySelectorAll(items)];
  const to = a => { if (!a) { g.style.opacity = 0; return; } g.style.opacity = 1; g.style.left = a.offsetLeft + 'px'; g.style.width = a.offsetWidth + 'px'; };
  const cur = () => box.querySelector(active);
  its.forEach(a => { a.addEventListener('mouseenter', () => to(a)); a.addEventListener('focus', () => to(a)); });
  box.addEventListener('mouseleave', () => to(cur()));
  box.addEventListener('focusout', () => to(cur()));
  to(cur());
  requestAnimationFrame(() => { g.style.transition = RM ? 'opacity .3s' : 'left .45s var(--ease-out),width .45s var(--ease-out),opacity .3s'; });
  document.fonts.ready.then(() => to(cur()));
};
glide(document.querySelector('.menu'), 'a', 'a[aria-current]');
glide(document.querySelector('.seg'), 'a', 'a[aria-current]');

const burger = document.getElementById('burger'), sheet = document.getElementById('sheet');
burger?.addEventListener('click', () => {
  const o = sheet.classList.toggle('open');
  burger.setAttribute('aria-expanded', String(o)); burger.setAttribute('aria-label', o ? T.menuClose : T.menuOpen);
  document.documentElement.style.overflow = o ? 'hidden' : '';
});
addEventListener('keydown', e => { if (e.key === 'Escape' && sheet?.classList.contains('open')) burger.click(); });

// Signed in? swap "Log in" for "My profile"
me().then(u => {
  if (!u) return;
  const a = document.getElementById('acct');
  if (a) { a.href = a.dataset.profile; a.textContent = a.dataset.labelIn; }
  document.querySelectorAll('.acct-m').forEach(m => { m.href = a.dataset.profile; m.textContent = a.dataset.labelIn; });
});

// Header and footer: a faint star under the glass follows the pointer while it is over the bar
function starGlow(zone, glow, origin) {
  if (!zone || !glow || !matchMedia('(hover: hover)').matches) return;
  let x = 0, y = 0, tx = 0, ty = 0, raf = 0;
  const at = e => { const o = origin(); return [e.clientX - o[0], e.clientY - o[1]]; };
  const step = () => {
    x += (tx - x) * .14; y += (ty - y) * .14;
    glow.style.setProperty('--gx', x + 'px'); glow.style.setProperty('--gy', y + 'px');
    raf = Math.abs(tx - x) + Math.abs(ty - y) > .3 ? requestAnimationFrame(step) : 0;
  };
  zone.addEventListener('pointerenter', e => { [tx, ty] = at(e); x = tx; y = ty; step(); glow.classList.add('on'); });
  zone.addEventListener('pointermove', e => { [tx, ty] = at(e); if (!raf) raf = requestAnimationFrame(step); });
  zone.addEventListener('pointerleave', () => glow.classList.remove('on'));
}
starGlow(document.getElementById('hd'), document.querySelector('.hd-sky .sky-glow'), () => [0, 0]);
const foot = document.querySelector('.site-foot');
starGlow(foot, document.querySelector('.foot-sky .sky-glow'), () => { const r = foot.getBoundingClientRect(); return [r.left, r.top]; });
