/* ARCANUM — shared helpers for the hero prototypes.
   Cards are code-generated placeholders in the engraving style (PLAN §11.1): frame, numeral, name, motif, hatching. */
window.ARC = (() => {
  let uid = 0;
  const G = 'var(--gold)';

  // Flame-like ray: a thin leaf from r1 to r2 at angle a (degrees)
  const ray = (cx, cy, r1, r2, a, w) => {
    const t = a * Math.PI / 180, n = t + Math.PI / 2;
    const x1 = cx + Math.cos(t) * r1, y1 = cy + Math.sin(t) * r1;
    const x2 = cx + Math.cos(t) * r2, y2 = cy + Math.sin(t) * r2;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    const ox = Math.cos(n) * w, oy = Math.sin(n) * w;
    return `M${x1.toFixed(1)} ${y1.toFixed(1)}Q${(mx + ox).toFixed(1)} ${(my + oy).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}Q${(mx - ox * .4).toFixed(1)} ${(my - oy * .4).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}Z`;
  };
  const rays = (cx, cy, r1, r2, n, w, off = 0) =>
    Array.from({ length: n }, (_, i) => ray(cx, cy, r1, i % 2 ? r2 * .86 : r2, off + i * 360 / n, w)).join('');
  const spokes = (cx, cy, r1, r2, n) =>
    Array.from({ length: n }, (_, i) => {
      const t = i * 2 * Math.PI / n;
      return `M${(cx + Math.cos(t) * r1).toFixed(1)} ${(cy + Math.sin(t) * r1).toFixed(1)}L${(cx + Math.cos(t) * r2).toFixed(1)} ${(cy + Math.sin(t) * r2).toFixed(1)}`;
    }).join('');
  const star = (cx, cy, R, r, n = 8) =>
    'M' + Array.from({ length: n * 2 }, (_, i) => {
      const t = -Math.PI / 2 + i * Math.PI / n, d = i % 2 ? r : R;
      return `${(cx + Math.cos(t) * d).toFixed(1)} ${(cy + Math.sin(t) * d).toFixed(1)}`;
    }).join('L') + 'Z';

  const motifs = {
    sun: (h) => `
      <path d="${spokes(100, 150, 58, 112, 48)}" stroke="${G}" stroke-opacity=".22" stroke-width=".6"/>
      <path d="${rays(100, 150, 40, 76, 16, 7, -90)}" fill="url(#${h})" stroke="${G}" stroke-width=".9"/>
      <circle cx="100" cy="150" r="34" fill="url(#${h})" stroke="${G}" stroke-width="1"/>
      <circle cx="100" cy="150" r="26" fill="var(--ink-2)" stroke="${G}" stroke-width=".8"/>
      <path d="M86 146q5-5 10 0M104 146q5-5 10 0M92 160q8 6 16 0M100 148v7" stroke="${G}" stroke-width=".9" fill="none" stroke-linecap="round"/>`,
    moon: (h) => `
      <path d="${spokes(100, 150, 56, 112, 36)}" stroke="${G}" stroke-opacity=".2" stroke-width=".6"/>
      <circle cx="100" cy="146" r="44" fill="none" stroke="${G}" stroke-opacity=".5" stroke-width=".7" stroke-dasharray="2 4"/>
      <path d="M118 112a38 38 0 1 0 0 68a30 30 0 1 1 0-68z" fill="url(#${h})" stroke="${G}" stroke-width="1"/>
      <path d="M100 206v10M88 212l-4 8M112 212l4 8" stroke="${G}" stroke-width=".9"/>
      ${[[64, 98], [140, 96], [148, 196], [56, 190]].map(([x, y]) => `<path d="${star(x, y, 5, 1.6, 4)}" fill="${G}"/>`).join('')}`,
    star: (h) => `
      <path d="${spokes(100, 132, 48, 110, 40)}" stroke="${G}" stroke-opacity=".2" stroke-width=".6"/>
      <path d="${star(100, 132, 42, 14, 8)}" fill="url(#${h})" stroke="${G}" stroke-width="1"/>
      <path d="${star(100, 132, 20, 7, 8)}" fill="var(--ink-2)" stroke="${G}" stroke-width=".8"/>
      ${[[58, 92], [144, 90], [50, 160], [150, 166], [72, 188], [128, 190]].map(([x, y], i) => `<path d="${star(x, y, i % 2 ? 7 : 9, 2.6, 8)}" fill="none" stroke="${G}" stroke-width=".8"/>`).join('')}
      <path d="M40 214q15-6 30 0t30 0 30 0 30 0M48 224q13-5 26 0t26 0 26 0 26 0" stroke="${G}" stroke-width=".8" fill="none"/>`,
    eye: (h) => `
      <path d="${spokes(100, 150, 50, 112, 44)}" stroke="${G}" stroke-opacity=".22" stroke-width=".6"/>
      <path d="M100 86L156 190H44Z" fill="none" stroke="${G}" stroke-width="1"/>
      <path d="M100 98L146 182H54Z" fill="url(#${h})" stroke="${G}" stroke-opacity=".6" stroke-width=".6"/>
      <path d="M66 152q34-30 68 0q-34 30-68 0z" fill="var(--ink-2)" stroke="${G}" stroke-width="1"/>
      <circle cx="100" cy="152" r="11" fill="url(#${h})" stroke="${G}" stroke-width=".9"/>
      <circle cx="100" cy="152" r="4" fill="${G}"/>`,
    wheel: (h) => `
      <path d="${spokes(100, 150, 60, 112, 40)}" stroke="${G}" stroke-opacity=".2" stroke-width=".6"/>
      <circle cx="100" cy="150" r="56" fill="none" stroke="${G}" stroke-width="1"/>
      <circle cx="100" cy="150" r="48" fill="url(#${h})" stroke="${G}" stroke-width=".7"/>
      <circle cx="100" cy="150" r="30" fill="var(--ink-2)" stroke="${G}" stroke-width=".9"/>
      <path d="${spokes(100, 150, 8, 48, 8)}" stroke="${G}" stroke-width="1.2"/>
      <circle cx="100" cy="150" r="8" fill="${G}"/>
      ${[0, 90, 180, 270].map(a => { const t = (a - 45) * Math.PI / 180; return `<path d="${star(100 + Math.cos(t) * 74, 150 + Math.sin(t) * 74, 7, 2.4, 8)}" fill="${G}"/>`; }).join('')}`,
    tower: (h) => `
      <path d="${spokes(100, 120, 40, 120, 40)}" stroke="${G}" stroke-opacity=".2" stroke-width=".6"/>
      <path d="M78 214V112h44v102" fill="url(#${h})" stroke="${G}" stroke-width="1"/>
      <path d="M72 112h56l-6-14H78z M86 132h8v14h-8z M106 160h8v14h-8z M86 186h8v14h-8z" fill="var(--ink-2)" stroke="${G}" stroke-width=".9"/>
      <path d="M150 52l-22 40h14l-18 34 34-44h-14l16-30z" fill="${G}"/>
      <path d="M40 214h120" stroke="${G}" stroke-width="1"/>
      ${[[56, 150], [146, 170], [62, 104]].map(([x, y]) => `<path d="${star(x, y, 6, 2, 8)}" fill="none" stroke="${G}" stroke-width=".8"/>`).join('')}`,
  };

  // Engraved face. motif: sun|moon|star|eye|wheel|tower
  function face({ numeral, name, motif }) {
    const h = 'h' + (++uid), c = 'c' + uid;
    return `<svg viewBox="0 0 200 330" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${name}">
      <defs>
        <pattern id="${h}" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V4" stroke="${G}" stroke-width=".7"/></pattern>
        <clipPath id="${c}"><rect x="14" y="40" width="172" height="232"/></clipPath>
      </defs>
      <rect width="200" height="330" fill="var(--ink-2)"/>
      <rect x="6" y="6" width="188" height="318" fill="none" stroke="${G}" stroke-width="1"/>
      <rect x="11" y="11" width="178" height="308" fill="none" stroke="${G}" stroke-width=".5"/>
      <g clip-path="url(#${c})">${motifs[motif](h)}</g>
      <rect x="14" y="40" width="172" height="232" fill="none" stroke="${G}" stroke-width=".6"/>
      ${[[11, 11, 0], [189, 11, 90], [189, 319, 180], [11, 319, 270]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="${[14, 38, 62, 86].map(t => ray(0, 0, 6, 17, t - 5, 1.4)).join('')}M5 0A5 5 0 0 1 0 5" fill="${G}" fill-opacity=".85" stroke="${G}" stroke-width=".6"/></g>`).join('')}
      <text x="100" y="30" text-anchor="middle" fill="${G}" font-family="Cinzel Decorative,serif" font-size="15" letter-spacing="3">${numeral}</text>
      <text x="100" y="301" text-anchor="middle" fill="${G}" font-family="Cinzel Decorative,serif" font-size="14" letter-spacing="2.5">${name}</text>
    </svg>`;
  }

  // Card back: symmetric lattice with sun and moons
  function back() {
    const h = 'h' + (++uid);
    return `<svg viewBox="0 0 200 330" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs><pattern id="${h}" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H14M0 0V14" stroke="${G}" stroke-opacity=".22" stroke-width=".6"/></pattern></defs>
      <rect width="200" height="330" fill="var(--violet)"/>
      <rect x="14" y="14" width="172" height="302" fill="url(#${h})"/>
      <rect x="6" y="6" width="188" height="318" fill="none" stroke="${G}" stroke-width="1"/>
      <rect x="14" y="14" width="172" height="302" fill="none" stroke="${G}" stroke-width=".6"/>
      <path d="${rays(100, 165, 22, 62, 24, 4, -90)}" fill="var(--violet)" stroke="${G}" stroke-width=".8"/>
      <circle cx="100" cy="165" r="20" fill="var(--violet)" stroke="${G}" stroke-width="1"/>
      <path d="${star(100, 165, 12, 4, 8)}" fill="${G}"/>
      <path d="M108 52a14 14 0 1 0 0 24a11 11 0 1 1 0-24z M92 254a14 14 0 1 1 0 24a11 11 0 1 0 0-24z" fill="${G}"/>
    </svg>`;
  }

  // Brand mark: crescent inside a sun ring
  const mark = `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="16" cy="16" r="9.5" stroke-width="1"/><path d="${spokes(16, 16, 11.5, 15, 16)}" stroke-width=".9"/><path d="M19 10.5a6 6 0 1 0 0 11a4.6 4.6 0 1 1 0-11z" fill="currentColor" stroke="none"/></svg>`;

  // Moon phase from date (synodic month from a known new moon, 2000-01-06 18:14 UTC)
  function moon(d = new Date()) {
    const syn = 29.530588853, ref = Date.UTC(2000, 0, 6, 18, 14);
    const age = ((((d - ref) / 864e5) % syn) + syn) % syn;
    const frac = age / syn;
    const illum = (1 - Math.cos(2 * Math.PI * frac)) / 2;
    const names = ['Luna nueva', 'Luna creciente', 'Cuarto creciente', 'Gibosa creciente', 'Luna llena', 'Gibosa menguante', 'Cuarto menguante', 'Luna menguante'];
    return { age, frac, illum, name: names[Math.round(frac * 8) % 8] };
  }

  // Tropical sun sign (approximate cusps)
  const SIGNS = [
    ['Aries', 3, 21], ['Tauro', 4, 20], ['Géminis', 5, 21], ['Cáncer', 6, 21],
    ['Leo', 7, 23], ['Virgo', 8, 23], ['Libra', 9, 23], ['Escorpio', 10, 23],
    ['Sagitario', 11, 22], ['Capricornio', 12, 22], ['Acuario', 1, 20], ['Piscis', 2, 19],
  ];
  function sunSign(d = new Date()) {
    const m = d.getMonth() + 1, day = d.getDate();
    for (let i = 0; i < 12; i++) {
      const [, sm, sd] = SIGNS[i], [, nm, nd] = SIGNS[(i + 1) % 12];
      const after = m > sm || (m === sm && day >= sd);
      const before = m < nm || (m === nm && day < nd);
      if (sm < nm ? after && before : after || before) return { index: i, name: SIGNS[i][0] };
    }
    return { index: 0, name: 'Aries' };
  }

  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmtDate = (d = new Date()) => d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });

  // ---- three.js textures: rasterise a card SVG with literal colours, then letter it on canvas with the page font
  const HEX = { '--gold': '#CDAA66', '--ink-2': '#0E1230', '--violet': '#3B2A72', '--bone': '#E9E2D2', '--ink': '#0B0E22' };
  const literal = svg => svg.replace(/var\((--[a-z0-9-]+)\)/g, (m, v) => HEX[v] || m).replace(/<text[\s\S]*?<\/text>/g, '');
  function cardCanvas(svg, card, W = 600) {
    const H = Math.round(W * 1.65), c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    const img = new Image();
    const url = URL.createObjectURL(new Blob([literal(svg)], { type: 'image/svg+xml' }));
    const ready = new Promise(res => {
      img.onload = () => document.fonts.load('700 40px "Cinzel Decorative"').catch(() => {}).then(() => {
        x.drawImage(img, 0, 0, W, H); URL.revokeObjectURL(url);
        if (card) {
          const k = W / 200; x.fillStyle = HEX['--gold']; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
          x.font = `700 ${15 * k}px "Cinzel Decorative", serif`; if ('letterSpacing' in x) x.letterSpacing = `${3 * k}px`;
          x.fillText(card.numeral, W / 2 + 1.5 * k, 30 * k);
          let fs = 13 * k; if ('letterSpacing' in x) x.letterSpacing = `${1.2 * k}px`;
          do { x.font = `700 ${fs}px "Cinzel Decorative", serif`; fs -= .5 * k; } while (x.measureText(card.name).width > 160 * k && fs > 8 * k);
          x.fillText(card.name, W / 2 + .6 * k, 301 * k);
        }
        res(c);
      });
      img.onerror = () => res(c);
    });
    img.src = url;
    return { canvas: c, ready };
  }

  // Major arcana used on the table, with short readings (ES)
  const DECK = [
    { numeral: '0', name: 'EL LOCO', motif: 'star', es: 'El Loco', mean: 'Un comienzo sin garantías. Salta, pero mira dónde pisas.' },
    { numeral: 'I', name: 'EL MAGO', motif: 'eye', es: 'El Mago', mean: 'Tienes lo necesario. Falta decidir y ponerte a ello.' },
    { numeral: 'II', name: 'LA SACERDOTISA', motif: 'moon', es: 'La Sacerdotisa', mean: 'La respuesta ya la sabes. Escucha antes de hablar.' },
    { numeral: 'VII', name: 'EL CARRO', motif: 'wheel', es: 'El Carro', mean: 'Avance por voluntad propia. Sujeta las riendas.' },
    { numeral: 'IX', name: 'EL ERMITAÑO', motif: 'star', es: 'El Ermitaño', mean: 'Retirarse un tiempo para ver claro.' },
    { numeral: 'X', name: 'LA RUEDA', motif: 'wheel', es: 'La Rueda de la Fortuna', mean: 'Un giro que no depende de ti. Aprovecha el impulso.' },
    { numeral: 'XIV', name: 'LA TEMPLANZA', motif: 'eye', es: 'La Templanza', mean: 'Mezclar con paciencia. Nada en exceso.' },
    { numeral: 'XVI', name: 'LA TORRE', motif: 'tower', es: 'La Torre', mean: 'Algo que no se sostenía cae. Lo que queda es real.' },
    { numeral: 'XVII', name: 'LA ESTRELLA', motif: 'star', es: 'La Estrella', mean: 'Calma después del esfuerzo. Vuelve la confianza.' },
    { numeral: 'XVIII', name: 'LA LUNA', motif: 'moon', es: 'La Luna', mean: 'Dudas e intuiciones. No todo es lo que parece.' },
    { numeral: 'XIX', name: 'EL SOL', motif: 'sun', es: 'El Sol', mean: 'Claridad y energía. Muéstrate tal como eres.' },
    { numeral: 'XXI', name: 'EL MUNDO', motif: 'wheel', es: 'El Mundo', mean: 'Un ciclo se cierra bien. Celebra y sigue.' },
  ];

  return { face, back, mark, moon, sunSign, SIGNS, reduced, fmtDate, rays, spokes, star, cardCanvas, DECK, HEX };
})();
