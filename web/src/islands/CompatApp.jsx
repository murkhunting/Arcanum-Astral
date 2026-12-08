// Compatibility comparator (PLAN §19): by signs (instant) or by two full birth charts (synastry).
import { useEffect, useMemo, useState } from 'react';
import { SIGNS, PLANET_NAMES } from '../data/signs.js';
import { RELS, REL_NAMES, allScores, pairReading, pairSlug } from '../data/compat.js';
import { ASPECTS } from '../data/chart-texts.js';
import { calcChart } from '../lib/chart.js';
import { synastryAll, contactText, verdict } from '../lib/synastry.js';
import { path } from '../i18n/index.js';
import { PlaceInput } from './shared.jsx';

const S = {
  es: {
    bySigns: 'Por signos', byCharts: 'Por cartas natales', rel: 'Tipo de relación', you: 'Primer signo', other: 'Segundo signo',
    p1: 'Persona 1', p2: 'Persona 2', name: 'Nombre (opcional)', date: 'Fecha de nacimiento', time: 'Hora', noTime: 'No sé la hora', place: 'Lugar de nacimiento',
    compare: 'Comparar cartas', needPlace: 'Elige el lugar de nacimiento de las dos personas de la lista.', needDate: 'Falta la fecha de nacimiento.',
    detail: a => `Ver ${a} en detalle`, key: 'Clave', what: 'Lo que aporta cada uno', contacts: 'Los contactos más fuertes entre vuestras cartas',
    noContacts: 'No hay contactos cerrados entre los planetas que cuentan para esta relación: la puntuación viene sobre todo de vuestros signos.',
    yourChart: 'Usando tu última carta calculada', both: 'y al revés', change: 'Cambiar', placements: 'Vuestros planetas', of: (p, n) => `${p} de ${n}`,
    chartsHint: 'La sinastría compara los planetas de las dos cartas: es más precisa que comparar solo el signo solar.', sunPair: 'Vuestros signos solares',
    noTimeNote: 'Sin hora de nacimiento no usamos la Luna ni el ascendente para los contactos.', asc: 'Ascendente',
  },
  en: {
    bySigns: 'By signs', byCharts: 'By birth charts', rel: 'Kind of relationship', you: 'First sign', other: 'Second sign',
    p1: 'Person 1', p2: 'Person 2', name: 'Name (optional)', date: 'Date of birth', time: 'Time', noTime: 'I don’t know the time', place: 'Place of birth',
    compare: 'Compare charts', needPlace: 'Choose both birth places from the list.', needDate: 'The date of birth is missing.',
    detail: a => `See ${a} in detail`, key: 'Key', what: 'What each brings', contacts: 'The strongest contacts between your charts',
    noContacts: 'There are no close contacts between the planets that matter for this relationship: the score comes mainly from your signs.',
    yourChart: 'Using your last calculated chart', both: 'and the other way round', change: 'Change', placements: 'Your planets', of: (p, n) => `${n}’s ${p}`,
    chartsHint: 'Synastry compares the planets of both charts: it is more precise than comparing Sun signs only.', sunPair: 'Your Sun signs',
    noTimeNote: 'Without a birth time we leave out the Moon and the ascendant for contacts.', asc: 'Ascendant',
  },
};

export function Ring({ v, size = 'md' }) {
  return (
    <span className={`ring ${size}`} role="img" aria-label={`${v}/100`}>
      <svg viewBox="0 0 36 36" aria-hidden="true"><circle className="t" cx="18" cy="18" r="15.9" /><circle className="v" cx="18" cy="18" r="15.9" pathLength="100" strokeDasharray={`${v} 100`} /></svg>
      <b>{v}</b>
    </span>
  );
}

function RelBar({ lang, scores, rel, setRel }) {
  return (
    <div className="rel-scores" role="tablist">
      {RELS.map(r => (
        <button key={r} type="button" role="tab" aria-selected={rel === r} onClick={() => setRel(r)}>
          <Ring v={scores[r]} size="sm" /><span>{REL_NAMES[lang][r]}</span>
        </button>
      ))}
    </div>
  );
}

function SignPick({ lang, label, value, onChange }) {
  return (
    <fieldset className="zpick">
      <legend>{label}</legend>
      <div>{SIGNS.map((s, i) => (
        <button key={s.id} type="button" aria-pressed={value === i} title={s.name[lang]} onClick={() => onChange(i)}>
          <span className="g" aria-hidden="true">{s.glyph}&#xFE0E;</span><span className="n">{s.name[lang]}</span>
        </button>
      ))}</div>
    </fieldset>
  );
}

const emptyP = () => ({ name: '', date: '', time: '12:00', noTime: false, place: null });

function PersonForm({ lang, L, idx, p, set, saved, onClearSaved }) {
  const id = k => `cp${idx}-${k}`;
  if (saved) return (
    <div className="person glass pad">
      <h3>{idx === 1 ? L.p1 : L.p2}</h3>
      <p className="hint">{L.yourChart}</p>
      <p><b>{saved.date}{saved.time ? ` · ${saved.time}` : ''}</b><br />{saved.place}</p>
      <div className="f"><label htmlFor={id('name')}>{L.name}</label><input id={id('name')} value={p.name} maxLength="40" onChange={e => set({ ...p, name: e.target.value })} /></div>
      <p><button type="button" className="btn ghost" onClick={onClearSaved}>{L.change}</button></p>
    </div>
  );
  return (
    <div className="person glass pad stack">
      <h3>{idx === 1 ? L.p1 : L.p2}</h3>
      <div className="f"><label htmlFor={id('name')}>{L.name}</label><input id={id('name')} value={p.name} maxLength="40" onChange={e => set({ ...p, name: e.target.value })} /></div>
      <div className="two-f">
        <div className="f"><label htmlFor={id('date')}>{L.date}</label><input id={id('date')} type="date" required min="1900-01-01" max={new Date().toISOString().slice(0, 10)} value={p.date} onChange={e => set({ ...p, date: e.target.value })} /></div>
        <div className="f"><label htmlFor={id('time')}>{L.time}</label><input id={id('time')} type="time" value={p.time} disabled={p.noTime} onChange={e => set({ ...p, time: e.target.value })} /></div>
      </div>
      <label className="check"><input type="checkbox" checked={p.noTime} onChange={e => set({ ...p, noTime: e.target.checked })} /><span>{L.noTime}</span></label>
      <PlaceInput lang={lang} label={L.place} value={p.place} onChange={pl => set({ ...p, place: pl })} id={id('place')} />
    </div>
  );
}

export default function CompatApp({ lang = 'es' }) {
  const L = S[lang], P = PLANET_NAMES[lang];
  const [mode, setMode] = useState('signs'), [rel, setRel] = useState('love');
  const [a, setA] = useState(0), [b, setB] = useState(4);
  const [p1, setP1] = useState(emptyP), [p2, setP2] = useState(emptyP), [saved, setSaved] = useState(null);
  const [syn, setSyn] = useState(null), [err, setErr] = useState('');

  useEffect(() => {
    const q = new URLSearchParams(location.search), bySlug = v => SIGNS.findIndex(s => s.slug[lang] === v || s.id === v);
    if (q.get('a') && bySlug(q.get('a')) >= 0) setA(bySlug(q.get('a')));
    if (q.get('b') && bySlug(q.get('b')) >= 0) setB(bySlug(q.get('b')));
    if (RELS.includes(q.get('r'))) setRel(q.get('r'));
    if (q.get('m') === 'charts') setMode('charts');
    try { const c = JSON.parse(sessionStorage.getItem('arc_chart')); if (c?.bodies) setSaved(c); } catch {}
  }, []);
  useEffect(() => {
    const q = new URLSearchParams({ m: mode, r: rel, ...(mode === 'signs' ? { a: SIGNS[a].slug[lang], b: SIGNS[b].slug[lang] } : {}) });
    history.replaceState(null, '', `${location.pathname}?${q}`);
  }, [mode, rel, a, b]);

  const scores = useMemo(() => allScores(a, b), [a, b]);
  const R = useMemo(() => pairReading(a, b, rel, lang), [a, b, rel]);
  const nameA = SIGNS[a].name[lang], nameB = SIGNS[b].name[lang];
  const pairName = a === b ? (lang === 'es' ? `${nameA} y ${nameB}` : `${nameA} and ${nameB}`) : (lang === 'es' ? `${SIGNS[Math.min(a, b)].name.es} y ${SIGNS[Math.max(a, b)].name.es}` : `${SIGNS[Math.min(a, b)].name.en} and ${SIGNS[Math.max(a, b)].name.en}`);

  const compare = e => {
    e.preventDefault(); setErr('');
    const chartOf = p => calcChart({ date: p.date, time: p.time, timeKnown: !p.noTime && !!p.time, lat: p.place.lat, lon: p.place.lon, tz: p.place.tz, place: p.place.place });
    if ((!saved && !p1.date) || !p2.date) { setErr(L.needDate); return; }
    if ((!saved && !p1.place) || !p2.place) { setErr(L.needPlace); return; }
    const A = saved || chartOf(p1), B = chartOf(p2);
    setSyn({ A, B, n1: p1.name.trim() || L.p1, n2: p2.name.trim() || L.p2, res: synastryAll(A, B) });
    requestAnimationFrame(() => document.getElementById('syn-out')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  const sym = t => ASPECTS.find(x => x.id === t)?.sym;
  const body = (c, id) => c.bodies.find(x => x.id === id);
  // A's Moon trine B's Venus and A's Venus trine B's Moon read the same: show them once
  const merge = list => { const out = [], seen = {}; for (const c of list) { const k = [c.a, c.b].sort().join() + c.type; if (seen[k]) { seen[k].both = true; continue; } seen[k] = { ...c }; out.push(seen[k]); } return out; };

  return (
    <div className="compat">
      <div className="mode-tabs" role="tablist">
        {['signs', 'charts'].map(m => <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => setMode(m)}>{m === 'signs' ? L.bySigns : L.byCharts}</button>)}
      </div>

      {mode === 'signs' && <>
        <div className="glass pad pick-pair">
          <SignPick lang={lang} label={L.you} value={a} onChange={setA} />
          <div className="vs" aria-hidden="true"><span>{SIGNS[a].glyph}&#xFE0E;</span><i>+</i><span>{SIGNS[b].glyph}&#xFE0E;</span></div>
          <SignPick lang={lang} label={L.other} value={b} onChange={setB} />
        </div>
        <section className="compat-out" aria-live="polite">
          <RelBar lang={lang} scores={scores} rel={rel} setRel={setRel} />
          <article className="glass pad compat-card">
            <header>
              <Ring v={R.score} size="lg" />
              <div>
                <p className="date-line">{REL_NAMES[lang][rel]} · {R.distName}</p>
                <h2>{pairName}</h2>
                <p className="verdict">{R.verdict}</p>
              </div>
            </header>
            <p>{R.text}</p>
            <p>{R.elem}</p>
            <h3>{L.what}</h3>
            <ul className="list">{R.roles.map((r, i) => <li key={i}>{r}</li>)}</ul>
            <p className="tip"><b>{L.key}:</b> {R.tip}</p>
            <p><a className="btn ghost" href={path(lang, 'compatPair', pairSlug(a, b, lang))}>{L.detail(pairName)}</a></p>
          </article>
        </section>
      </>}

      {mode === 'charts' && <>
        <p className="lead">{L.chartsHint}</p>
        <form onSubmit={compare}>
          <div className="persons">
            <PersonForm lang={lang} L={L} idx={1} p={p1} set={setP1} saved={saved} onClearSaved={() => setSaved(null)} />
            <PersonForm lang={lang} L={L} idx={2} p={p2} set={setP2} />
          </div>
          {err && <p className="msg-err" role="alert">{err}</p>}
          <p className="row block"><button className="btn solid" type="submit">{L.compare}</button></p>
        </form>
        {syn && (() => {
          const r = syn.res[rel], sa = body(syn.A, 'sun').sign, sb = body(syn.B, 'sun').sign;
          const both = syn.A.timeKnown && syn.B.timeKnown;
          return (
            <section id="syn-out" className="compat-out" aria-live="polite">
              <RelBar lang={lang} scores={Object.fromEntries(RELS.map(k => [k, syn.res[k].score]))} rel={rel} setRel={setRel} />
              <article className="glass pad compat-card">
                <header>
                  <Ring v={r.score} size="lg" />
                  <div>
                    <p className="date-line">{REL_NAMES[lang][rel]}</p>
                    <h2>{syn.n1} + {syn.n2}</h2>
                    <p className="verdict">{verdict(r.score, lang)}</p>
                  </div>
                </header>
                <h3>{L.contacts}</h3>
                {r.contacts.length ? (
                  <ul className="contacts">{merge(r.contacts).slice(0, 6).map((c, i) => (
                    <li key={i} className={c.v >= 0 ? 'pos' : 'neg'}>
                      <b>{L.of(P[c.a], syn.n1)} <span className="sym">{sym(c.type)}</span> {L.of(P[c.b], syn.n2)}{c.both && <small className="hint"> · {L.both}</small>}</b>
                      <span>{contactText(c, lang)}</span>
                    </li>
                  ))}</ul>
                ) : <p>{L.noContacts}</p>}
                {(!syn.A.timeKnown || !syn.B.timeKnown) && <p className="hint">{L.noTimeNote}</p>}
                <h3>{L.placements}</h3>
                <table className="ptable"><thead><tr><th></th><th>{syn.n1}</th><th>{syn.n2}</th></tr></thead>
                  <tbody>
                    {['sun', 'moon', 'mercury', 'venus', 'mars'].map(id => <tr key={id}><td>{P[id]}</td><td>{SIGNS[body(syn.A, id).sign].name[lang]}</td><td>{SIGNS[body(syn.B, id).sign].name[lang]}</td></tr>)}
                    {both && <tr><td>{L.asc}</td><td>{SIGNS[syn.A.asc.sign].name[lang]}</td><td>{SIGNS[syn.B.asc.sign].name[lang]}</td></tr>}
                  </tbody></table>
                <p className="block"><span className="hint">{L.sunPair}: </span><a href={path(lang, 'compatPair', pairSlug(sa, sb, lang))}>{SIGNS[Math.min(sa, sb)].name[lang]} {lang === 'es' ? 'y' : 'and'} {SIGNS[Math.max(sa, sb)].name[lang]}</a></p>
              </article>
            </section>
          );
        })()}
      </>}
    </div>
  );
}
