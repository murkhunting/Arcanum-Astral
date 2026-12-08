// Chart wheel in SVG: zodiac ring, Whole Sign houses, planets and aspect lines. Ascendant on the left.
import { SIGNS } from '../data/signs.js';
const GL = { sun: '☉', moon: '☽', mercury: '☿', venus: '♀', mars: '♂', jupiter: '♃', saturn: '♄', uranus: '♅', neptune: '♆', pluto: '♇', node: '☊' };
const ASP = { conjunction: '#CDAA66', trine: '#8fb8e8', sextile: '#8fb8e8', square: '#e88f8f', opposition: '#e88f8f' };

export default function Wheel({ chart, names }) {
  const C = 260, ref = chart.asc ? chart.asc.lon : 0;
  const xy = (lon, r) => { const a = (180 + lon - ref) * Math.PI / 180; return [C + r * Math.cos(a), C - r * Math.sin(a)]; };
  const arcPath = (a, b, r1, r2) => { const [x1, y1] = xy(a, r2), [x2, y2] = xy(b, r2), [x3, y3] = xy(b, r1), [x4, y4] = xy(a, r1); return `M${x1} ${y1}A${r2} ${r2} 0 0 0 ${x2} ${y2}L${x3} ${y3}A${r1} ${r1} 0 0 1 ${x4} ${y4}Z`; };
  // spread planets that are too close
  const pl = [...chart.bodies].sort((a, b) => a.lon - b.lon).map(b => ({ ...b, d: b.lon }));
  for (let k = 0; k < 4; k++) for (let i = 0; i < pl.length; i++) { const a = pl[i], b = pl[(i + 1) % pl.length]; let gap = (b.d - a.d + 360) % 360; if (gap < 7 && pl.length > 1) { const push = (7 - gap) / 2; a.d -= push; b.d += push; } }
  const pos = Object.fromEntries(chart.bodies.map(b => [b.id, b.lon]));
  return (
    <svg className="wheel" viewBox="-36 -24 592 568" role="img" aria-label={names.title}>
      <circle cx={C} cy={C} r="250" fill="rgba(14,18,48,.55)" stroke="#CDAA66" strokeWidth="1.2" />
      <circle cx={C} cy={C} r="212" fill="none" stroke="#CDAA66" strokeWidth=".8" />
      <circle cx={C} cy={C} r="120" fill="rgba(11,14,34,.6)" stroke="#CDAA66" strokeOpacity=".5" strokeWidth=".8" />
      {SIGNS.map((s, i) => {
        const [lx, ly] = xy(i * 30 + 15, 231), [x1, y1] = xy(i * 30, 250), [x2, y2] = xy(i * 30, chart.asc ? 120 : 212);
        return <g key={s.id}>
          <path d={arcPath(i * 30, i * 30 + 30, 212, 250)} fill={i % 2 ? 'rgba(205,170,102,.05)' : 'rgba(59,42,114,.18)'} />
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#CDAA66" strokeOpacity=".45" strokeWidth=".8" />
          <text x={lx} y={ly} fill="#CDAA66" fontSize="13" textAnchor="middle" dominantBaseline="central">{s.name[names.lang].slice(0, 3).toUpperCase()}</text>
        </g>;
      })}
      {Array.from({ length: 360 / 5 }, (_, i) => { const [a, b] = xy(i * 5, 212), [c, d] = xy(i * 5, i % 6 ? 207 : 202); return <line key={i} x1={a} y1={b} x2={c} y2={d} stroke="#CDAA66" strokeOpacity=".6" strokeWidth=".6" />; })}
      {chart.asc && Array.from({ length: 12 }, (_, h) => { const [x, y] = xy((chart.asc.sign + h) * 30 + 15, 132); return <text key={h} x={x} y={y} fill="#E9E2D2" fillOpacity=".55" fontSize="11" textAnchor="middle" dominantBaseline="central">{h + 1}</text>; })}
      {chart.aspects.map((a, i) => { const [x1, y1] = xy(pos[a.a], 118), [x2, y2] = xy(pos[a.b], 118); return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={ASP[a.type]} strokeOpacity=".55" strokeWidth=".9" />; })}
      {pl.map(b => { const [x, y] = xy(b.d, 184), [tx, ty] = xy(b.lon, 212), [ux, uy] = xy(b.lon, 204); return <g key={b.id}>
        <line x1={tx} y1={ty} x2={ux} y2={uy} stroke="#E9E2D2" strokeWidth="1.4" />
        <text x={x} y={y} fill={b.id === 'sun' || b.id === 'moon' ? '#CDAA66' : '#E9E2D2'} fontSize="19" fontFamily="'Segoe UI Symbol','Apple Symbols','Noto Sans Symbols',serif" textAnchor="middle" dominantBaseline="central"><title>{names[b.id]}</title>{GL[b.id]}{'︎'}</text>
      </g>; })}
      {chart.asc && (() => { const [x1, y1] = xy(chart.asc.lon, 250), [x2, y2] = xy(chart.asc.lon, 120), [x3, y3] = xy(chart.mc.lon, 250), [x4, y4] = xy(chart.mc.lon, 120), [ax, ay] = xy(chart.asc.lon, 262), [mx, my] = xy(chart.mc.lon, 262); return <g>
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#E9E2D2" strokeWidth="1.6" /><line x1={x3} y1={y3} x2={x4} y2={y4} stroke="#E9E2D2" strokeWidth="1.2" strokeDasharray="4 3" />
        <text x={ax - 4} y={ay} fill="#E9E2D2" fontSize="11" textAnchor="end" dominantBaseline="central">ASC</text><text x={mx} y={my - 4} fill="#E9E2D2" fontSize="11" textAnchor="middle">MC</text>
      </g>; })()}
    </svg>
  );
}
