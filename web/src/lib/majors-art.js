// The 22 Major Arcana (PLAN §11.1): one original emblematic engraving per card, gold line + diagonal hatching on ink.
// Each function receives the id of the hatching pattern and draws inside the art window (x 14–186, y 40–272).
// The traditional symbols of each arcanum are kept; the compositions are ARCANUM's own.
import { G, ray, rays, spokes, star, SUIT } from './engrave.js';

// ---------- drawing kit
const L = (d, w = 1, o = 1) => `<path d="${d}" fill="none" stroke="${G}" stroke-width="${w}"${o < 1 ? ` stroke-opacity="${o}"` : ''} stroke-linecap="round" stroke-linejoin="round"/>`;
const F = (d, h, w = 1) => `<path d="${d}" fill="url(#${h})" stroke="${G}" stroke-width="${w}" stroke-linejoin="round"/>`;   // hatched
const K = (d, w = 1) => `<path d="${d}" fill="var(--ink-2)" stroke="${G}" stroke-width="${w}" stroke-linejoin="round"/>`;   // dark
const S = (d, o = 1) => `<path d="${d}" fill="${G}"${o < 1 ? ` fill-opacity="${o}"` : ''}/>`;                                   // solid gold
const glow = (cx, cy, r1, r2, n = 40, o = .2) => `<path d="${spokes(cx, cy, r1, r2, n)}" stroke="${G}" stroke-opacity="${o}" stroke-width=".6"/>`;
const C = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const E = (cx, cy, rx, ry) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
const twinkle = pts => pts.map(([x, y, s = 1]) => S(star(x, y, 5 * s, 1.5 * s, 4))).join('');
const stars8 = (pts, h) => pts.map(([x, y, s = 1]) => `<path d="${star(x, y, 7 * s, 2.4 * s, 8)}" fill="none" stroke="${G}" stroke-width=".8"/>`).join('');
const waves = (x1, x2, y, amp = 2.5, step = 12) => { let d = `M${x1} ${y}`; for (let x = x1; x < x2; x += step) d += `q${step / 4} ${-amp} ${step / 2} 0t${step / 2} 0`; return d; };
const lemn = (cx, cy, w, h) => `M${cx} ${cy}C${cx + w * .35} ${cy - h} ${cx + w} ${cy - h} ${cx + w} ${cy}C${cx + w} ${cy + h} ${cx + w * .35} ${cy + h} ${cx} ${cy}C${cx - w * .35} ${cy - h} ${cx - w} ${cy - h} ${cx - w} ${cy}C${cx - w} ${cy + h} ${cx - w * .35} ${cy + h} ${cx} ${cy}Z`;
const leaf = (x, y, a, l, w = 3) => ray(x, y, 0, l, a, w);
const rose = (cx, cy, r, fill = 'var(--ink-2)') => Array.from({ length: 5 }, (_, i) => {
  const t = (-90 + i * 72) * Math.PI / 180;
  return `<circle cx="${(cx + Math.cos(t) * r * .5).toFixed(1)}" cy="${(cy + Math.sin(t) * r * .5).toFixed(1)}" r="${(r * .55).toFixed(1)}" fill="${fill}" stroke="${G}" stroke-width=".8"/>`;
}).join('') + `<circle cx="${cx}" cy="${cy}" r="${(r * .32).toFixed(1)}" fill="${G}"/>`;
const sunDisc = (cx, cy, r, h, n = 16) => `<path d="${rays(cx, cy, r + 2, r * 2.1, n, r * .18, -90)}" fill="url(#${h})" stroke="${G}" stroke-width=".8"/>` + K(C(cx, cy, r), 1);
const face = (cx, cy, r) => L(`M${cx - r * .5} ${cy - r * .15}q${r * .2} ${-r * .2} ${r * .38} 0M${cx + r * .12} ${cy - r * .15}q${r * .2} ${-r * .2} ${r * .38} 0M${cx} ${cy - r * .05}v${r * .3}h${-r * .1}M${cx - r * .32} ${cy + r * .45}q${r * .32} ${r * .22} ${r * .64} 0`, .9);
const cloud = (x, y, s = 1) => K(`M${x} ${y}a${7 * s} ${7 * s} 0 0 1 ${10 * s} ${-7 * s}a${10 * s} ${10 * s} 0 0 1 ${18 * s} ${-2 * s}a${8 * s} ${8 * s} 0 0 1 ${14 * s} ${6 * s}a${6 * s} ${6 * s} 0 0 1 ${2 * s} ${3 * s}Z`, .8);
const pillar = (x, top, bot, w, h, dark) => (dark ? K : (d, s) => F(d, h, s))(`M${x} ${top + 12}h${w}v${bot - top - 24}h${-w}z`, 1) +
  L(`M${x - 4} ${top + 12}h${w + 8}M${x - 2} ${top + 12}q${w / 2 + 2} -16 ${w + 4} 0M${x - 4} ${bot - 12}h${w + 8}M${x - 6} ${bot}h${w + 12}v-6h${-w - 12}z`, 1);
const suit = (k, x, y, s, h) => `<g transform="translate(${x} ${y}) scale(${s})">${SUIT[k](h)}</g>`;
const mountains = (y, h, o = .7) => L(`M14 ${y}l22-${h * .6} 14 ${h * .3} 20-${h * .7} 18 ${h * .5} 16-${h * .4} 24 ${h * .6} 18-${h * .5} 26 ${h * .55} 20-${h * .2}`, .8, o);
// The four fixed signs as emblems (angel, eagle, bull, lion) for the Wheel and the World
const EMB = {
  angel: (x, y) => K(C(x, y, 5), .9) + L(`M${x - 5} ${y + 2}q-9-2-12-10q6 2 10 1M${x + 5} ${y + 2}q9-2 12-10q-6 2-10 1`, .9),
  eagle: (x, y) => F(`M${x} ${y}q-8-10-18-8q6 4 6 8q6-2 12 0zM${x} ${y}q8-10 18-8q-6 4-6 8q-6-2-12 0z`, 'none', .8) + K(C(x, y - 2, 3), .8) + S(`M${x + 2} ${y - 2}l4 1-4 1z`) + L(`M${x - 3} ${y + 4}l3 4 3-4`, .8),
  bull: (x, y) => K(E(x, y + 2, 6, 7), .9) + L(`M${x - 6} ${y - 2}q-6-2-6-8M${x + 6} ${y - 2}q6-2 6-8`, 1),
  lion: (x, y) => `<path d="${rays(x, y, 5, 10, 12, 2)}" fill="${G}" fill-opacity=".8"/>` + K(C(x, y, 5.5), .9),
};
const corners = h => [['angel', 34, 62], ['eagle', 166, 62], ['bull', 34, 250], ['lion', 166, 250]].map(([k, x, y]) => cloud(x - 18, y + 8, .9) + EMB[k](x, y)).join('');

const sphinx = (x, y, dark, h) => (dark ? K : d => F(d, h, 1))(`M${x - 16} ${y + 24}v-14q0-8 16-8q16 0 16 8v14z`, 1) + (dark ? K : d => F(d, h, 1))(`M${x - 11} ${y - 2}l3-18h16l3 18z`, 1) + K(C(x, y - 10, 5.5), 1) + L(`M${x - 2.5} ${y - 11}h1M${x + 1.5} ${y - 11}h1M${x - 2} ${y - 7}h4M${x - 14} ${y + 24}v4h8v-4M${x + 6} ${y + 24}v4h8v-4`, .8);

const amphora = (x, y, a, h) => `<g transform="translate(${x} ${y}) rotate(${a})">${F('M-4 -22h8v5q12 5 12 18q0 15-16 17q-16-2-16-17q0-13 12-18z', h, 1.1)}${K('M-6 -24h12v4h-12z', .9)}${L('M6 -14q10 0 8 12', 1)}</g>`;
// ---------- the 22 cards: one main symbol and at most two supporting ones each
export const MAJOR_ART = {
  // 0 · The Fool: a staff and bundle at the edge of a cliff, under the morning sun
  fool: h => glow(146, 84, 16, 120, 36, .18) + sunDisc(146, 84, 12, h) +
    F('M108 272L114 224Q122 212 142 210L186 208V272Z', h) +
    L('M52 254L114 150', 1.8) + F('M108 146q-4-14 8-16q14 0 12 12q-2 10-12 10q-6 0-8-6z', h, .9),

  // I · The Magician: infinity over the raised wand and the table with the four tools
  magician: h => glow(100, 110, 20, 120, 40, .18) + L(lemn(100, 74, 22, 9), 1.4) +
    L('M100 96v84', 2.4) + K(C(100, 94, 4), 1) + K(C(100, 182, 4), 1) +
    F('M28 204h144v10H28z', h) + L('M40 214v48M160 214v48', 1.2) +
    suit('wands', 48, 186, .3, h) + suit('cups', 76, 190, .3, h) + suit('swords', 124, 186, .32, h) + suit('pentacles', 152, 192, .34, h),

  // II · The High Priestess: dark and light pillars, the triple moon, the scroll
  priestess: h => pillar(30, 64, 262, 18, h, true) + pillar(152, 64, 262, 18, h, false) +
    S('M76 104a11 11 0 1 0 0 20a9 9 0 1 1 0-20z') + K(C(100, 114, 9), 1) + S('M124 104a11 11 0 1 1 0 20a9 9 0 1 0 0-20z') +
    F('M84 152h32v50H84z', h) + K(E(84, 177, 4, 25), .9) + K(E(116, 177, 4, 25), .9) +
    S('M70 234q30 22 60 0q-30 10-60 0z'),

  // III · The Empress: a crown of twelve stars over the heart with Venus, ripe wheat below
  empress: h => glow(100, 150, 40, 120, 36, .16) +
    Array.from({ length: 12 }, (_, i) => { const t = (200 + i * 140 / 11) * Math.PI / 180; return S(star(100 + Math.cos(t) * 46, 110 + Math.sin(t) * 46, 4.2, 1.5, 6)); }).join('') +
    F('M100 196q-42-26-42-54q0-22 21-22q14 0 21 15q7-15 21-15q21 0 21 22q0 28-42 54z', h, 1.1) +
    K(C(100, 146, 10), 1) + L('M100 156v20M92 167h16', 1.4) +
    [52, 76, 124, 148].map((x, i) => L(`M${x} 272V${236 - (i % 2) * 6}`, .9) + [0, 7, 14].map(k => S(leaf(x, 234 - (i % 2) * 6 + k, -115, 8, 2.2)) + S(leaf(x, 234 - (i % 2) * 6 + k, -65, 8, 2.2))).join('')).join(''),

  // IV · The Emperor: the stone throne with ram horns and the sign of Aries
  emperor: h => glow(100, 150, 40, 120, 36, .16) +
    K('M60 104h80v100H60z', 1.1) + F('M46 196h108v66H46z', h, 1.1) +
    [[60, 1], [140, -1]].map(([x, s]) => K(C(x, 104, 10), 1) + L(`M${x + s * 6} 112a8 8 0 1 1 ${-s * 2}-14a6 6 0 1 1 ${-s * 8} 8a3.5 3.5 0 1 1 ${s * 4} 3`, 1.1)).join('') +
    L('M100 174v-30M100 144q-2-14-12-14q-9 0-9 9t7 7M100 144q2-14 12-14q9 0 9 9t-7 7', 1.6),

  // V · The Hierophant: the triple tiara over the papal cross, keys crossed below
  hierophant: h => glow(100, 90, 20, 120, 36, .18) +
    F('M84 110q-2-34 16-40q18 6 16 40z', h, 1) + K('M84 110h32v-5H84z', .9) + L('M85 98h30M87 86h26', 1.2) + L('M100 66v-8M96 62h8', 1.1) +
    L('M100 118v100', 2) + L('M94 130h12M91 142h18M88 154h24', 1.6) +
    [-1, 1].map(s => L(`M${100 - s * 30} 262L${100 + s * 22} 218`, 1.8) + K(C(100 - s * 32, 264, 6), 1) + L(`M${100 + s * 22} 218l${s * 6} -2m${-s * 3} 1l${s * 1} 6`, 1.2)).join(''),

  // VI · The Lovers: a winged sun above two linked rings and the mountain between them
  lovers: h => glow(100, 84, 18, 120, 40, .18) +
    F('M100 92q-30-22-74-14q22 8 28 18q-12 0-18 6q26-2 64-6z', h, .9) + F('M100 92q30-22 74-14q-22 8-28 18q12 0 18 6q-26-2-64-6z', h, .9) +
    sunDisc(100, 80, 12, h) +
    `<circle cx="88" cy="158" r="15" fill="none" stroke="${G}" stroke-width="1.4"/><circle cx="112" cy="158" r="15" fill="none" stroke="${G}" stroke-width="1.4"/>` +
    F('M66 272L100 200L134 272Z', h, 1),

  // VII · The Chariot: the car under a starry canopy, the winged disc on its front
  chariot: h => K('M38 66h124v12H38z', .9) + [52, 70, 88, 112, 130, 148].map(x => S(star(x, 72, 3.4, 1.2, 6))).join('') +
    L('M46 78v86M154 78v86', 1.3) +
    F('M46 164h108v52H46z', h, 1.1) + K('M40 160h120v8H40z', 1) +
    K('M64 192q36-22 72 0q-36 9-72 0z', .9) + K(C(100, 190, 8), 1) +
    [52, 148].map(x => K(C(x, 236, 18), 1) + `<path d="${spokes(x, 236, 4, 18, 8)}" stroke="${G}" stroke-width=".8"/>`).join(''),

  // VIII · Strength: infinity above a lion's mane that holds a rose instead of a roar
  strength: h => L(lemn(100, 70, 22, 9), 1.4) + glow(100, 164, 48, 120, 40, .16) +
    `<path d="${rays(100, 164, 30, 60, 26, 7, -90)}" fill="url(#${h})" stroke="${G}" stroke-width=".8"/>` +
    K(C(100, 164, 30), 1.1) + L(C(88, 174, 7) + 'M95 172C93 142 126 140 122 162C119 176 108 180 112 188Q116 194 123 189', 2),

  // IX · The Hermit: a lantern with a six-pointed star, the staff, a snowy peak
  hermit: h => F('M14 272L72 210L94 226L124 192L186 256V272Z', h, 1) +
    L('M62 262L72 104q2-10 10-8', 2) +
    glow(124, 150, 18, 92, 36, .3) + L('M124 104v14', 1) + K(C(124, 102, 4), 1) +
    K('M110 124h28l-4-6h-20z', 1) + K('M112 124h24v38h-24z', 1) + K('M110 162h28l-6 8h-16z', 1) +
    S('M124 130l7 12h-14z', .95) + S('M124 152l7-12h-14z', .95),

  // X · Wheel of Fortune: the eight-spoked wheel turning among the stars
  wheel: h => `<path d="${spokes(100, 150, 60, 112, 40)}" stroke="${G}" stroke-opacity=".2" stroke-width=".6"/>
    <circle cx="100" cy="150" r="56" fill="none" stroke="${G}" stroke-width="1"/><circle cx="100" cy="150" r="48" fill="url(#${h})" stroke="${G}" stroke-width=".7"/>
    <circle cx="100" cy="150" r="30" fill="var(--ink-2)" stroke="${G}" stroke-width=".9"/><path d="${spokes(100, 150, 8, 48, 8)}" stroke="${G}" stroke-width="1.2"/><circle cx="100" cy="150" r="8" fill="${G}"/>
    ${[0, 90, 180, 270].map(a => { const t = (a - 45) * Math.PI / 180; return `<path d="${star(100 + Math.cos(t) * 74, 150 + Math.sin(t) * 74, 7, 2.4, 8)}" fill="${G}"/>`; }).join('')}`,

  // XI · Justice: the upright sword with the scales balanced on it
  justice: h => glow(100, 120, 20, 120, 40, .18) +
    F('M100 54l5 10v142h-10V64z', h, 1) + L('M80 208h40', 3.2) + L('M100 210v30', 4) + K(C(100, 246, 6), 1.2) +
    L('M46 120h108', 1.6) + K(C(100, 120, 4), 1) +
    [50, 150].map(x => L(`M${x} 120l-16 44M${x} 120l16 44`, .7) + F(`M${x - 22} 164h44q-4 16-22 16t-22-16z`, h, 1)).join(''),

  // XII · The Hanged One: hanging by one foot from a tau of living wood, head haloed
  hanged: h => F('M44 64h112v10H44z', h, 1) + F('M48 74h10v192H48zM142 74h10v192h-10z', h, 1) +
    L('M100 74v14', 1.2) + L('M96 88h8', 2) +
    L('M100 90v52', 2) + L('M100 138l-18-20 18-14', 2) +
    F('M92 142h16l4 46H88z', h, 1) + L('M92 186l-10-16 18-14M108 186l10-16-18-14', 1.4) +
    `<path d="${rays(100, 202, 13, 30, 18, 3.2, -90)}" fill="${G}" fill-opacity=".75"/>` + K(C(100, 202, 10), 1.1),

  // XIII · Death: the skull and the scythe
  death: h => glow(100, 160, 44, 120, 40, .18) +
    L('M54 262L146 82', 1.2) + L('M58 264L150 84', 1.2) + K(C(148, 80, 4), 1) +
    F('M148 80Q98 54 46 92Q98 74 142 90z', h, 1) +
    K('M72 156C72 124 88 110 100 110C112 110 128 124 128 156C128 168 123 174 118 176V188H82V176C77 174 72 168 72 156Z', 0) +
    F('M72 156C72 124 88 110 100 110C112 110 128 124 128 156C128 168 123 174 118 176V188H82V176C77 174 72 168 72 156Z', h, 1.2) +
    K('M78 152q10-12 20-2q-6 14-20 2z', 1) + K('M122 152q-10-12-20-2q6 14 20 2z', 1) +
    K('M100 160l-5 10q5 3 10 0z', .9) + L('M76 166q6 6 12 4M124 166q-6 6-12 4', .8) +
    K('M84 190h32v8q-16 8-32 0z', 1) + L('M90 188v8M95 188v9M100 188v10M105 188v9M110 188v8', .8) +
    twinkle([[52, 132, .8], [150, 196, .8]]),

  // XIV · Temperance: water passing from one cup to the other, the triangle within the square
  temperance: h => glow(100, 150, 30, 120, 36, .16) +
    F('M54 96h30l-4 26q-11 8-22 0z', h, 1.1) + L('M69 130v10M60 142h18', 1.2) +
    F('M116 156h30l-4 26q-11 8-22 0z', h, 1.1) + L('M131 190v10M122 202h18', 1.2) +
    L('M84 98Q116 104 128 152', 1.6) + L('M82 104Q110 110 122 152', .8, .6) +
    K('M86 222h28v28H86z', 1) + L('M100 227l10 18H90z', 1),

  // XV · The Devil: the inverted pentagram, bat wings, the altar with loose chains
  devil: h => glow(100, 88, 24, 110, 36, .18) +
    `<circle cx="100" cy="88" r="25" fill="none" stroke="${G}" stroke-width=".8"/><g transform="rotate(180 100 88)"><path d="${star(100, 88, 22, 8.5, 5)}" fill="none" stroke="${G}" stroke-width="1.3"/></g>` +
    F('M100 154Q60 112 18 120q10 10 10 22q8-8 18-4q0 10 8 16q8-8 18-4q4 8 28 4z', h, .9) + F('M100 154Q140 112 182 120q-10 10-10 22q-8-8-18-4q0 10-8 16q-8-8-18-4q-4 8-28 4z', h, .9) +
    K('M70 190h60v56H70z', 1.2) + K(C(100, 214, 6), 1.2) +
    [-1, 1].map(s => `<path d="M${100 + s * 4} 218Q${100 + s * 30} 248 ${100 + s * 62} 260" fill="none" stroke="${G}" stroke-width="2.4" stroke-dasharray="4 2.5" stroke-linecap="round"/>`).join(''),

  // XVI · The Tower: struck by lightning, its crown thrown off
  tower: h => `<path d="${spokes(100, 120, 40, 120, 40)}" stroke="${G}" stroke-opacity=".2" stroke-width=".6"/>
    <path d="M78 214V112h44v102" fill="url(#${h})" stroke="${G}" stroke-width="1"/>
    <path d="M72 112h56l-6-14H78z M86 132h8v14h-8z M106 160h8v14h-8z M86 186h8v14h-8z" fill="var(--ink-2)" stroke="${G}" stroke-width=".9"/>
    <path d="M150 52l-22 40h14l-18 34 34-44h-14l16-30z" fill="url(#${h})" stroke="${G}" stroke-width="1" stroke-linejoin="round"/><path d="M40 214h120" stroke="${G}" stroke-width="1"/>
    ${[[56, 150], [146, 170], [62, 104]].map(([x, y]) => `<path d="${star(x, y, 6, 2, 8)}" fill="none" stroke="${G}" stroke-width=".8"/>`).join('')}`,

  // XVII · The Star
  star: h => `<path d="${spokes(100, 132, 48, 110, 40)}" stroke="${G}" stroke-opacity=".2" stroke-width=".6"/>
    <path d="${star(100, 132, 42, 14, 8)}" fill="url(#${h})" stroke="${G}" stroke-width="1"/><path d="${star(100, 132, 20, 7, 8)}" fill="var(--ink-2)" stroke="${G}" stroke-width=".8"/>
    ${[[58, 92], [144, 90], [50, 160], [150, 166], [72, 188], [128, 190]].map(([x, y], i) => `<path d="${star(x, y, i % 2 ? 7 : 9, 2.6, 8)}" fill="none" stroke="${G}" stroke-width=".8"/>`).join('')}
    <path d="M40 214q15-6 30 0t30 0 30 0 30 0M48 224q13-5 26 0t26 0 26 0 26 0" stroke="${G}" stroke-width=".8" fill="none"/>`,

  // XVIII · The Moon
  moon: h => `<path d="${spokes(100, 150, 56, 112, 36)}" stroke="${G}" stroke-opacity=".2" stroke-width=".6"/>
    <circle cx="100" cy="146" r="44" fill="none" stroke="${G}" stroke-opacity=".5" stroke-width=".7" stroke-dasharray="2 4"/>
    <path d="M118 112a38 38 0 1 0 0 68a30 30 0 1 1 0-68z" fill="url(#${h})" stroke="${G}" stroke-width="1"/>
    <path d="M100 206v10M88 212l-4 8M112 212l4 8" stroke="${G}" stroke-width=".9"/>
    ${[[64, 98], [140, 96], [148, 196], [56, 190]].map(([x, y]) => `<path d="${star(x, y, 5, 1.6, 4)}" fill="${G}"/>`).join('')}`,

  // XIX · The Sun (no face)
  sun: h => `<path d="${spokes(100, 150, 58, 112, 48)}" stroke="${G}" stroke-opacity=".22" stroke-width=".6"/>
    <path d="${rays(100, 150, 40, 76, 16, 7, -90)}" fill="url(#${h})" stroke="${G}" stroke-width=".9"/>
    <circle cx="100" cy="150" r="34" fill="url(#${h})" stroke="${G}" stroke-width="1"/><circle cx="100" cy="150" r="26" fill="var(--ink-2)" stroke="${G}" stroke-width=".8"/>
    <circle cx="100" cy="150" r="9" fill="${G}"/>`,

  // XX · Judgement: the trumpet with its banner sounds from the clouds over open coffins
  judgement: h => glow(130, 76, 20, 130, 40, .2) + cloud(96, 84, 1.4) + cloud(136, 78, 1.2) +
    L('M150 100L74 162', 2.2) + F('M70 158l-14 16 26-6z', h, 1) + K(C(150, 100, 4), 1) +
    K('M118 126l24 28-20 18-24-28z', 1) + L('M116 148l14 0M123 141l0 15', 1.6) +
    L(waves(14, 186, 250), .8, .6) +
    [[36, 232], [82, 238], [128, 232]].map(([x, y]) => K(`M${x} ${y}h36l-6 14h-24z`, 1) + L(`M${x + 12} ${y}l-6-16M${x + 24} ${y}l6-16`, 1.1)).join(''),

  // XXI · The World: the laurel wreath tied with ribbons around a star
  world: h => glow(100, 156, 50, 120, 40, .16) +
    Array.from({ length: 36 }, (_, i) => {
      const t = i * 10 * Math.PI / 180, x = 100 + Math.sin(t) * 46, y = 156 - Math.cos(t) * 74;
      if (i % 18 === 0) return '';
      const tang = Math.atan2(Math.sin(t) * 74, Math.cos(t) * 46) * 180 / Math.PI;
      return S(leaf(x, y, tang + (i < 18 ? 20 : 160), 11, 3.2), .9);
    }).join('') +
    `<ellipse cx="100" cy="156" rx="46" ry="74" fill="none" stroke="${G}" stroke-width=".8"/>` +
    [82, 230].map(y => L(lemn(100, y, 9, 5), 1.2)).join('') +
    F(C(100, 156, 28), h, 1.2) + K(E(100, 156, 13, 28), 1) +
    L('M72 156h56M75 143h50M75 169h50M86 132h28M86 180h28', .8) + L('M100 128v56', .8),
};
