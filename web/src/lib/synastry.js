// Synastry (PLAN §19): compares two birth charts from calcChart().
// Each relationship weighs the planet contacts that tradition links to it; the Sun and Moon sign scores give the base.
import { signScore, verdict } from '../data/compat.js';

const W = {
  love: [['sun', 'moon', 3], ['venus', 'mars', 3], ['moon', 'moon', 2], ['venus', 'venus', 2], ['sun', 'venus', 2], ['moon', 'venus', 2], ['saturn', 'venus', 1.5], ['mars', 'moon', 1], ['sun', 'sun', 1], ['mars', 'mars', 1], ['mercury', 'mercury', 1]],
  friendship: [['mercury', 'mercury', 3], ['sun', 'sun', 2], ['moon', 'moon', 2], ['jupiter', 'sun', 2], ['sun', 'moon', 1.5], ['venus', 'venus', 1.5], ['jupiter', 'mercury', 1.5], ['mercury', 'sun', 1.5], ['mars', 'mars', 1]],
  business: [['mercury', 'mercury', 3], ['saturn', 'sun', 2.5], ['jupiter', 'sun', 2], ['mars', 'mars', 2], ['mercury', 'saturn', 1.5], ['mars', 'sun', 1.5], ['jupiter', 'saturn', 1.5], ['mercury', 'sun', 1.5], ['sun', 'sun', 1]],
  family: [['moon', 'moon', 3], ['sun', 'moon', 3], ['moon', 'saturn', 2], ['jupiter', 'moon', 1.5], ['moon', 'venus', 1.5], ['saturn', 'sun', 1.5], ['mercury', 'moon', 1], ['sun', 'sun', 1]],
};
const ASP = [['conjunction', 0, 8], ['sextile', 60, 5], ['square', 90, 6], ['trine', 120, 7], ['opposition', 180, 8]];
const ATTRACT = new Set(['venus-mars', 'sun-moon', 'mars-venus', 'moon-sun']);

function value(type, x, y, rel) {
  const hard = x === 'saturn' || y === 'saturn';
  if (type === 'trine') return 1;
  if (type === 'sextile') return .75;
  if (type === 'conjunction') return hard ? .25 : .8;
  if (type === 'square') return rel === 'love' && ATTRACT.has(`${x}-${y}`) ? -.2 : hard ? -.8 : -.6;
  return rel === 'love' && ATTRACT.has(`${x}-${y}`) ? .4 : -.3;   // opposition
}

export function synastry(A, B, rel) {
  const pos = (c, id) => c.bodies.find(b => b.id === id);
  const contacts = []; let S = 0, Wt = 0;
  for (const [x, y, w] of W[rel]) {
    const dirs = x === y ? [[x, y]] : [[x, y], [y, x]];
    for (const [p, q] of dirs) {
      Wt += w;
      // without a birth time the Moon may be off by up to ~6°: ignore its tighter contacts
      if ((p === 'moon' && !A.timeKnown) || (q === 'moon' && !B.timeKnown)) continue;
      let d = Math.abs(pos(A, p).lon - pos(B, q).lon); if (d > 180) d = 360 - d;
      for (const [type, ang, orb0] of ASP) {
        const orb = Math.abs(d - ang), max = orb0 + (['sun', 'moon'].includes(p) || ['sun', 'moon'].includes(q) ? 1 : 0);
        if (orb > max) continue;
        const v = value(type, p, q, rel) * (1 - .5 * orb / max) * w;
        S += v; contacts.push({ a: p, b: q, type, orb: +orb.toFixed(1), v: +v.toFixed(2) });
        break;
      }
    }
  }
  const sun = (A, B) => signScore(pos(A, 'sun').sign, pos(B, 'sun').sign, rel), moon = signScore(pos(A, 'moon').sign, pos(B, 'moon').sign, rel);
  const base = .6 * sun(A, B) + .4 * moon;
  const score = Math.max(25, Math.min(97, Math.round(base - 4 + 24 * Math.tanh(2.5 * S / Wt - .25))));
  contacts.sort((m, n) => Math.abs(n.v) - Math.abs(m.v));
  return { rel, score, base: Math.round(base), contacts };
}
export const synastryAll = (A, B) => Object.fromEntries(['love', 'friendship', 'business', 'family'].map(r => [r, synastry(A, B, r)]));
export { verdict };

// ---------- texts for contacts: [theme of A's planet with B's planet]
const T = {
  es: {
    'sun-sun': 'la forma de ser de cada uno', 'moon-sun': 'la identidad de uno y las emociones del otro', 'mars-venus': 'el deseo y la forma de seducir',
    'moon-moon': 'las necesidades emocionales y el día a día', 'venus-venus': 'los gustos y la forma de querer', 'sun-venus': 'la admiración y el cariño',
    'moon-venus': 'la ternura y el cuidado mutuo', 'mars-mars': 'la energía y la forma de discutir', 'mercury-mercury': 'cómo pensáis y os comunicáis',
    'saturn-venus': 'el compromiso y la estabilidad del afecto', 'mars-moon': 'el impulso de uno y la sensibilidad del otro', 'jupiter-sun': 'el apoyo y la confianza que os dais',
    'jupiter-mercury': 'las ideas y los planes que se amplían juntos', 'mercury-sun': 'cómo uno entiende lo que el otro es', 'saturn-sun': 'la responsabilidad y la autoridad',
    'mercury-saturn': 'la seriedad de los acuerdos', 'mars-sun': 'la iniciativa y la competencia', 'jupiter-saturn': 'el equilibrio entre crecer y asegurar',
    'moon-saturn': 'la protección y los límites', 'mercury-moon': 'hablar de lo que se siente', 'jupiter-moon': 'la generosidad y el ánimo',
  },
  en: {
    'sun-sun': 'each person’s nature', 'moon-sun': 'one’s identity and the other’s feelings', 'mars-venus': 'desire and the way you attract each other',
    'moon-moon': 'emotional needs and daily life', 'venus-venus': 'tastes and ways of loving', 'sun-venus': 'admiration and affection',
    'moon-venus': 'tenderness and mutual care', 'mars-mars': 'energy and the way you argue', 'mercury-mercury': 'how you think and communicate',
    'saturn-venus': 'commitment and steady affection', 'mars-moon': 'one’s drive and the other’s sensitivity', 'jupiter-sun': 'the support and trust you give each other',
    'jupiter-mercury': 'ideas and plans that grow together', 'mercury-sun': 'how one understands who the other is', 'saturn-sun': 'responsibility and authority',
    'mercury-saturn': 'how serious your agreements are', 'mars-sun': 'initiative and rivalry', 'jupiter-saturn': 'the balance between growing and securing',
    'moon-saturn': 'protection and boundaries', 'mercury-moon': 'talking about feelings', 'jupiter-moon': 'generosity and encouragement',
  },
};
const Q = {
  es: { trine: 'Encaja sin esfuerzo: aquí os sentís cómodos.', sextile: 'Fluye si le dais ocasión: buena base para construir.', conjunction: 'Se funde: es un punto central de la relación, para bien y para mal.', square: 'Roza: aquí aparecen las discusiones que obligan a ajustar.', opposition: 'Os atrae y os enfrenta a la vez: pide equilibrio.' },
  en: { trine: 'Fits effortlessly: you feel at ease here.', sextile: 'Flows if you give it a chance: a good base to build on.', conjunction: 'Merges: a central point of the relationship, for better and worse.', square: 'Rubs: this is where arguments that force adjustment come up.', opposition: 'Attracts and opposes at once: it asks for balance.' },
};
export const contactText = (c, lang) => {
  const key = [c.a, c.b].sort().join('-');
  return `${T[lang][key] ? T[lang][key][0].toUpperCase() + T[lang][key].slice(1) : ''}. ${Q[lang][c.type]}`;
};
