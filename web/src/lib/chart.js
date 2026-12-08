// Birth chart calculation in the browser (PLAN §5) with astronomy-engine:
// local birth time + IANA zone → UTC; apparent geocentric ecliptic longitudes of Sun…Pluto; mean lunar node;
// Ascendant and MC from local sidereal time; Whole Sign houses; major aspects.
import * as Astro from 'astronomy-engine';
import { ASPECTS } from '../data/chart-texts.js';

export const BODY_IDS = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
const BODY = { sun: 'Sun', moon: 'Moon', mercury: 'Mercury', venus: 'Venus', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune', pluto: 'Pluto' };
const D2R = Math.PI / 180, norm = a => ((a % 360) + 360) % 360;

// Offset (ms) of an IANA zone at a UTC instant, from Intl (includes historical DST rules shipped with the browser)
function zoneOffset(utcMs, tz) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' })
    .formatToParts(new Date(utcMs)).map(x => [x.type, x.value]));
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second) - utcMs;
}
export function localToUtc(dateStr, timeStr, tz) {
  const [y, m, d] = dateStr.split('-').map(Number), [hh, mm] = (timeStr || '12:00').split(':').map(Number);
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  let utc = guess - zoneOffset(guess, tz);
  utc = guess - zoneOffset(utc, tz);   // second pass settles DST edges
  return new Date(utc);
}

function longitude(id, time) {
  if (id === 'sun') return Astro.SunPosition(time).elon;
  if (id === 'moon') return Astro.EclipticGeoMoon(time).lon;
  return Astro.Ecliptic(Astro.GeoVector(BODY[id], time, true)).elon;
}
const point = lon => ({ lon: +norm(lon).toFixed(4), sign: Math.floor(norm(lon) / 30), deg: +(norm(lon) % 30).toFixed(2) });

export function calcChart({ date, time, timeKnown, lat, lon, tz, place }) {
  const when = localToUtc(date, timeKnown ? time : '12:00', tz), t = Astro.MakeTime(when), t1 = Astro.MakeTime(new Date(+when + 864e5));
  const T = t.tt / 36525;
  const bodies = BODY_IDS.map(id => {
    const l = longitude(id, t), l1 = longitude(id, t1);
    let d = l1 - l; if (d > 180) d -= 360; if (d < -180) d += 360;
    return { id, ...point(l), retro: id !== 'sun' && id !== 'moon' && d < 0 };
  });
  // Moon moves ~13° a day: without a birth time its sign may be uncertain
  if (!timeKnown) {
    const a = point(longitude('moon', Astro.MakeTime(localToUtc(date, '00:00', tz)))).sign, b = point(longitude('moon', Astro.MakeTime(localToUtc(date, '23:59', tz)))).sign;
    bodies[1].uncertain = a !== b;
  }
  bodies.push({ id: 'node', ...point(125.04452 - 1934.136261 * T), retro: true });

  let asc = null, mc = null;
  if (timeKnown) {
    const eps = (23.439291 - .0130042 * T) * D2R, ramc = norm(Astro.SiderealTime(t) * 15 + lon) * D2R, phi = lat * D2R;
    asc = point(Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps))) / D2R);
    mc = point(Math.atan2(Math.sin(ramc), Math.cos(ramc) * Math.cos(eps)) / D2R);
    bodies.forEach(b => { b.house = ((b.sign - asc.sign + 12) % 12) + 1; });   // Whole Sign
  }

  const aspects = [];
  const main = bodies.filter(b => BODY_IDS.includes(b.id));
  for (let i = 0; i < main.length; i++) for (let j = i + 1; j < main.length; j++) {
    if (!timeKnown && (main[i].id === 'moon' || main[j].id === 'moon')) continue;
    let d = Math.abs(main[i].lon - main[j].lon); if (d > 180) d = 360 - d;
    for (const a of ASPECTS) {
      const orb = Math.abs(d - a.angle), max = a.orb + (['sun', 'moon'].includes(main[i].id) || ['sun', 'moon'].includes(main[j].id) ? 2 : 0);
      if (orb <= max) { aspects.push({ a: main[i].id, b: main[j].id, type: a.id, orb: +orb.toFixed(2) }); break; }
    }
  }
  return { v: 1, utc: when.toISOString(), date, time: timeKnown ? time : null, timeKnown: !!timeKnown, lat, lon, tz, place, bodies, asc, mc, aspects };
}

export const fmtDeg = d => `${Math.floor(d)}°${String(Math.round((d % 1) * 60)).padStart(2, '0')}′`;
