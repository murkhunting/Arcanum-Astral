// ARCANUM card art (PLAN §11.1): code-generated placeholders in the engraving style — double frame, numeral, name,
// central motif with diagonal hatching. Majors have their own illustration (majors-art.js); minors use their suit symbol in pip or court layouts.
// Works in the browser and during the Astro build (pure strings).
import { G, f1, ray, rays, spokes, star, SUIT } from './engrave.js';
import { MAJOR_ART } from './majors-art.js';
export { ray, rays, spokes, star };
let uid = 0;

const PIPS = {
  1: [[100, 156]], 2: [[100, 106], [100, 206]], 3: [[100, 92], [100, 156], [100, 220]],
  4: [[68, 112], [132, 112], [68, 200], [132, 200]], 5: [[68, 104], [132, 104], [100, 156], [68, 208], [132, 208]],
  6: [[68, 92], [132, 92], [68, 156], [132, 156], [68, 220], [132, 220]],
  7: [[68, 92], [132, 92], [100, 124], [68, 156], [132, 156], [68, 220], [132, 220]],
  8: [[68, 86], [132, 86], [68, 132], [132, 132], [68, 180], [132, 180], [68, 226], [132, 226]],
  9: [[68, 86], [132, 86], [68, 132], [132, 132], [100, 156], [68, 180], [132, 180], [68, 226], [132, 226]],
  10: [[68, 86], [132, 86], [100, 110], [68, 132], [132, 132], [68, 180], [132, 180], [100, 202], [68, 226], [132, 226]],
};
const pipScale = n => n === 1 ? .95 : n <= 3 ? .56 : n <= 6 ? .5 : .4;
const EMBLEM = [
  (x, y) => `<path d="${star(x, y, 11, 4, 8)}" fill="${G}"/>`,                                                              // page
  (x, y) => `<path d="M${x - 18} ${y + 8}l18-20 18 20-6 0-12-12-12 12z" fill="${G}"/>`,                                     // knight
  (x, y) => `<path d="M${x - 18} ${y + 8}v-14l9 8 9-14 9 14 9-8v14z" fill="${G}"/>`,                                         // queen
  (x, y) => `<path d="M${x - 20} ${y + 8}v-16l7 8 6-12 7 14 7-14 6 12 7-8v16z" fill="${G}"/><path d="M${x} ${y - 22}v8M${x - 4} ${y - 18}h8" stroke="${G}" stroke-width="1.6"/>`, // king
];

function minorArt(suit, rank, h) {
  const draw = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${SUIT[suit](h)}</g>`;
  if (rank <= 10) {
    const pts = PIPS[rank], s = pipScale(rank);
    const back = rank === 1 ? `<path d="${rays(100, 156, 50, 96, 24, 5, -90)}" fill="none" stroke="${G}" stroke-opacity=".55" stroke-width=".8"/>` : `<path d="${spokes(100, 156, 30, 120, 36)}" stroke="${G}" stroke-opacity=".14" stroke-width=".6"/>`;
    return back + pts.map(([x, y]) => draw(x, y, s)).join('');
  }
  return `<path d="${spokes(100, 168, 50, 120, 40)}" stroke="${G}" stroke-opacity=".2" stroke-width=".6"/>
    <circle cx="100" cy="168" r="58" fill="none" stroke="${G}" stroke-opacity=".5" stroke-width=".7" stroke-dasharray="2 4"/>
    ${EMBLEM[rank - 11](100, 84)}${draw(100, 172, .95)}`;
}

const nameSize = s => Math.min(14, 168 / (s.length * .86));

// Engraved face for a deck card in a language. withText=false leaves the lettering to the canvas (three.js textures).
export function face(card, lang = 'es', withText = true) {
  const h = 'h' + (++uid), c = 'c' + uid;
  const name = card.name[lang].toUpperCase(), numeral = card.numeral[lang], fs = nameSize(name);
  const art = card.arcana === 'major' ? MAJOR_ART[card.motif](h) : minorArt(card.suit, card.rank, h);
  return `<svg viewBox="0 0 200 330" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${card.name[lang]}">
    <defs><pattern id="${h}" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V4" stroke="${G}" stroke-width=".7"/></pattern>
    <clipPath id="${c}"><rect x="14" y="40" width="172" height="232"/></clipPath></defs>
    <rect width="200" height="330" fill="var(--ink-2)"/>
    <rect x="6" y="6" width="188" height="318" fill="none" stroke="${G}" stroke-width="1"/><rect x="11" y="11" width="178" height="308" fill="none" stroke="${G}" stroke-width=".5"/>
    <g clip-path="url(#${c})">${art}</g>
    <rect x="14" y="40" width="172" height="232" fill="none" stroke="${G}" stroke-width=".6"/>
    ${[[11, 11, 0], [189, 11, 90], [189, 319, 180], [11, 319, 270]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="${[14, 38, 62, 86].map(t => ray(0, 0, 6, 17, t - 5, 1.4)).join('')}M5 0A5 5 0 0 1 0 5" fill="${G}" fill-opacity=".85" stroke="${G}" stroke-width=".6"/></g>`).join('')}
    ${withText ? `<text x="100" y="30" text-anchor="middle" fill="${G}" font-family="Cinzel Decorative,serif" font-weight="700" font-size="${numeral.length > 4 ? 12 : 15}" letter-spacing="2">${numeral}</text>
    <text x="100" y="301" text-anchor="middle" fill="${G}" font-family="Cinzel Decorative,serif" font-weight="700" font-size="${fs.toFixed(1)}" letter-spacing="${(fs * .12).toFixed(2)}">${name}</text>` : ''}
  </svg>`;
}

export function back() {
  const h = 'h' + (++uid);
  return `<svg viewBox="0 0 200 330" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs><pattern id="${h}" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H14M0 0V14" stroke="${G}" stroke-opacity=".22" stroke-width=".6"/></pattern></defs>
    <rect width="200" height="330" fill="var(--violet)"/><rect x="14" y="14" width="172" height="302" fill="url(#${h})"/>
    <rect x="6" y="6" width="188" height="318" fill="none" stroke="${G}" stroke-width="1"/><rect x="14" y="14" width="172" height="302" fill="none" stroke="${G}" stroke-width=".6"/>
    <path d="${rays(100, 165, 22, 62, 24, 4, -90)}" fill="var(--violet)" stroke="${G}" stroke-width=".8"/>
    <circle cx="100" cy="165" r="20" fill="var(--violet)" stroke="${G}" stroke-width="1"/><path d="${star(100, 165, 12, 4, 8)}" fill="${G}"/>
    <path d="M108 52a14 14 0 1 0 0 24a11 11 0 1 1 0-24z M92 254a14 14 0 1 1 0 24a11 11 0 1 0 0-24z" fill="${G}"/>
  </svg>`;
}

export const mark = `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="16" cy="16" r="9.5" stroke-width="1"/><path d="${spokes(16, 16, 11.5, 15, 16)}" stroke-width=".9"/><path d="M19 10.5a6 6 0 1 0 0 11a4.6 4.6 0 1 1 0-11z" fill="currentColor" stroke="none"/></svg>`;

// ---- three.js / canvas: rasterise a card SVG with literal colours, then letter it with the page font
export const HEX = { '--gold': '#CDAA66', '--ink-2': '#0E1230', '--violet': '#3B2A72', '--bone': '#E9E2D2', '--ink': '#0B0E22' };
const literal = svg => svg.replace(/var\((--[a-z0-9-]+)\)/g, (m, v) => HEX[v] || m);
export function cardCanvas(svg, label, W = 600) {
  const H = Math.round(W * 1.65), c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'), img = new Image();
  const url = URL.createObjectURL(new Blob([literal(svg)], { type: 'image/svg+xml' }));
  const ready = new Promise(res => {
    img.onload = () => document.fonts.load('700 40px "Cinzel Decorative"').catch(() => {}).then(() => {
      x.drawImage(img, 0, 0, W, H); URL.revokeObjectURL(url);
      if (label) {
        const k = W / 200; x.fillStyle = HEX['--gold']; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
        x.font = `700 ${(label.numeral.length > 4 ? 12 : 15) * k}px "Cinzel Decorative", serif`; if ('letterSpacing' in x) x.letterSpacing = `${2 * k}px`;
        x.fillText(label.numeral, W / 2 + k, 30 * k);
        let fs = 13 * k; if ('letterSpacing' in x) x.letterSpacing = `${1.2 * k}px`;
        do { x.font = `700 ${fs}px "Cinzel Decorative", serif`; fs -= .5 * k; } while (x.measureText(label.name).width > 164 * k && fs > 7 * k);
        x.fillText(label.name, W / 2 + .6 * k, 301 * k);
      }
      res(c);
    });
    img.onerror = () => res(c);
  });
  img.src = url;
  return { canvas: c, ready };
}
