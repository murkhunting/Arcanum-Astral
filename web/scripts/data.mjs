// Exports the shared data (deck, signs) as JSON for the PHP API: ../api/data/*.json. Run before the build and the API.
import { writeFileSync, mkdirSync } from 'node:fs';
import { CARDS } from '../src/data/tarot/index.js';
import { SIGNS } from '../src/data/signs.js';
const out = new URL('../../api/data/', import.meta.url);
mkdirSync(out, { recursive: true });
writeFileSync(new URL('cards.json', out), JSON.stringify(CARDS));
writeFileSync(new URL('signs.json', out), JSON.stringify(SIGNS.map(({ id, slug, name, element, modality, ruler }) => ({ id, slug, name, element, modality, ruler }))));
console.log(`data: ${CARDS.length} cards, ${SIGNS.length} signs → api/data/`);
