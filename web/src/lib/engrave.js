// Engraving primitives shared by the card faces (art.js) and the Major Arcana illustrations (majors-art.js).
export const G = 'var(--gold)';
export const f1 = n => n.toFixed(1);

export const ray = (cx, cy, r1, r2, a, w) => {
  const t = a * Math.PI / 180, n = t + Math.PI / 2;
  const x1 = cx + Math.cos(t) * r1, y1 = cy + Math.sin(t) * r1, x2 = cx + Math.cos(t) * r2, y2 = cy + Math.sin(t) * r2;
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, ox = Math.cos(n) * w, oy = Math.sin(n) * w;
  return `M${f1(x1)} ${f1(y1)}Q${f1(mx + ox)} ${f1(my + oy)} ${f1(x2)} ${f1(y2)}Q${f1(mx - ox * .4)} ${f1(my - oy * .4)} ${f1(x1)} ${f1(y1)}Z`;
};
export const rays = (cx, cy, r1, r2, n, w, off = 0) => Array.from({ length: n }, (_, i) => ray(cx, cy, r1, i % 2 ? r2 * .86 : r2, off + i * 360 / n, w)).join('');
export const spokes = (cx, cy, r1, r2, n) => Array.from({ length: n }, (_, i) => {
  const t = i * 2 * Math.PI / n;
  return `M${f1(cx + Math.cos(t) * r1)} ${f1(cy + Math.sin(t) * r1)}L${f1(cx + Math.cos(t) * r2)} ${f1(cy + Math.sin(t) * r2)}`;
}).join('');
export const star = (cx, cy, R, r, n = 8) => 'M' + Array.from({ length: n * 2 }, (_, i) => {
  const t = -Math.PI / 2 + i * Math.PI / n, d = i % 2 ? r : R;
  return `${f1(cx + Math.cos(t) * d)} ${f1(cy + Math.sin(t) * d)}`;
}).join('L') + 'Z';

// Suit symbols drawn round (0,0), about 100 units tall
export const SUIT = {
  wands: h => `<path d="M-4 -46h8v96h-8z" fill="url(#${h})" stroke="${G}" stroke-width="1.6"/><circle cy="-50" r="6" fill="var(--ink-2)" stroke="${G}" stroke-width="1.6"/>
    <path d="M-4 -24q-16-6-18-16q12 2 18 10zM4 -6q16-6 18-16q-12 2-18 10zM-4 16q-14-4-16-14q11 2 16 8z" fill="${G}" fill-opacity=".85"/>`,
  cups: h => `<path d="M-26 -42q0 42 26 46q26-4 26-46z" fill="url(#${h})" stroke="${G}" stroke-width="1.6"/><ellipse cy="-42" rx="26" ry="5" fill="var(--ink-2)" stroke="${G}" stroke-width="1.6"/>
    <path d="M0 4v28M-18 44q18-14 36 0z" stroke="${G}" stroke-width="1.6" fill="var(--ink-2)"/><circle cy="16" r="3.5" fill="${G}"/>`,
  swords: h => `<path d="M0 -52l6 10v58h-12v-58z" fill="url(#${h})" stroke="${G}" stroke-width="1.6"/><path d="M-20 18h40" stroke="${G}" stroke-width="4" stroke-linecap="round"/>
    <path d="M0 22v20" stroke="${G}" stroke-width="5"/><circle cy="46" r="5" fill="var(--ink-2)" stroke="${G}" stroke-width="1.6"/>`,
  pentacles: h => `<circle r="32" fill="url(#${h})" stroke="${G}" stroke-width="1.6"/><circle r="25" fill="var(--ink-2)" stroke="${G}" stroke-width="1.2"/>
    <path d="${star(0, 0, 23, 9, 5)}" fill="none" stroke="${G}" stroke-width="1.5"/>`,
};
