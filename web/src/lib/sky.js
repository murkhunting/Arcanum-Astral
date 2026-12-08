// Moon phase from a known new moon (2000-01-06 18:14 UTC) and the mean synodic month. Light enough for every page.
export function moonPhase(d = new Date()) {
  const syn = 29.530588853, ref = Date.UTC(2000, 0, 6, 18, 14);
  const age = ((((d - ref) / 864e5) % syn) + syn) % syn, frac = age / syn;
  return { age, frac, illum: (1 - Math.cos(2 * Math.PI * frac)) / 2, index: Math.round(frac * 8) % 8, waxing: frac < .5 };
}

// Small moon icon (SVG string) for the header
export function moonIcon(p) {
  const k = p.illum, rx = Math.abs(1 - 2 * k) * 8, w = p.waxing;
  return `<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="none" stroke="var(--gold)" stroke-width=".8"/><path d="M10 2A8 8 0 0 ${w ? 1 : 0} 10 18A${rx.toFixed(2)} 8 0 0 ${w ? (k < .5 ? 0 : 1) : (k < .5 ? 1 : 0)} 10 2Z" fill="var(--gold)"/></svg>`;
}
