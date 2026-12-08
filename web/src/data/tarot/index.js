// The 78-card deck built from the row files. id 0–21 Major Arcana, 22–77 Minor (wands, cups, swords, pentacles; Ace → King).
// Also exported as JSON for the PHP reading engine (scripts/data.mjs → api/data/cards.json).
import { MAJORS } from './majors.js';
import { WANDS } from './wands.js';
import { CUPS } from './cups.js';
import { SWORDS } from './swords.js';
import { PENTACLES } from './pentacles.js';

const ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];

export const SUITS = [
  { id: 'wands', element: 0, slug: { es: 'bastos', en: 'wands' }, name: { es: 'Bastos', en: 'Wands' }, rows: WANDS,
    about: { es: 'Fuego: acción, deseo, proyectos y energía vital.', en: 'Fire: action, desire, projects and vital energy.' } },
  { id: 'cups', element: 3, slug: { es: 'copas', en: 'cups' }, name: { es: 'Copas', en: 'Cups' }, rows: CUPS,
    about: { es: 'Agua: emociones, vínculos, intuición y creatividad.', en: 'Water: emotions, relationships, intuition and creativity.' } },
  { id: 'swords', element: 2, slug: { es: 'espadas', en: 'swords' }, name: { es: 'Espadas', en: 'Swords' }, rows: SWORDS,
    about: { es: 'Aire: pensamiento, palabra, verdad y conflicto.', en: 'Air: thought, words, truth and conflict.' } },
  { id: 'pentacles', element: 1, slug: { es: 'oros', en: 'pentacles' }, name: { es: 'Oros', en: 'Pentacles' }, rows: PENTACLES,
    about: { es: 'Tierra: dinero, trabajo, cuerpo y hogar.', en: 'Earth: money, work, body and home.' } },
];

const RANK = {
  es: ['As', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete', 'Ocho', 'Nueve', 'Diez', 'Sota', 'Caballo', 'Reina', 'Rey'],
  en: ['Ace', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Page', 'Knight', 'Queen', 'King'],
};
const slugify = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Golden Dawn attributions of the Major Arcana (sign or planet), shown on the card pages.
const MAJOR_ASTRO = ['uranus', 'mercury', 'moon', 'venus', 'aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'jupiter', 'libra', 'neptune', 'scorpio', 'sagittarius', 'capricorn', 'mars', 'aquarius', 'pisces', 'sun', 'pluto', 'saturn'];
const MAJOR_ELEMENT = [2, 2, 3, 1, 0, 1, 2, 3, 0, 1, 0, 2, 3, 3, 0, 1, 0, 2, 3, 0, 0, 1];

const text = (r, o) => ({
  kw: { up: { es: r[o], en: r[o + 1] }, rev: { es: r[o + 2], en: r[o + 3] } },
  up: { es: r[o + 4], en: r[o + 5] }, rev: { es: r[o + 6], en: r[o + 7] },
  love: { es: r[o + 8], en: r[o + 9] }, work: { es: r[o + 10], en: r[o + 11] }, advice: { es: r[o + 12], en: r[o + 13] },
  yesno: r[o + 14],
});

export const CARDS = [
  ...MAJORS.map((r, n) => ({
    id: n, key: r[1], arcana: 'major', number: n, suit: null, rank: null,
    numeral: { es: ROMAN[n], en: ROMAN[n] }, motif: r[4], element: MAJOR_ELEMENT[n], astro: MAJOR_ASTRO[n],
    slug: { es: r[0], en: r[1] }, name: { es: r[2], en: r[3] }, ...text(r, 5),
  })),
  ...SUITS.flatMap((s, si) => s.rows.map((r, k) => {
    const name = { es: `${RANK.es[k]} de ${s.name.es}`, en: `${RANK.en[k]} of ${s.name.en}` };
    return {
      id: 22 + si * 14 + k, key: slugify(name.en), arcana: 'minor', number: k + 1, suit: s.id, rank: k + 1,
      numeral: k < 10 ? { es: k === 0 ? 'AS' : ROMAN[k + 1], en: k === 0 ? 'ACE' : ROMAN[k + 1] } : { es: RANK.es[k].toUpperCase(), en: RANK.en[k].toUpperCase() },
      motif: s.id, element: s.element, astro: null,
      slug: { es: slugify(name.es), en: slugify(name.en) }, name, ...text(r, 0),
    };
  })),
];

export const cardBySlug = (lang, slug) => CARDS.find(c => c.slug[lang] === slug);
export const ELEMENT_OF_SUIT = Object.fromEntries(SUITS.map(s => [s.id, s.element]));
