// Birth chart calculator (PLAN §5): form → astronomy-engine in the browser → Sun/Moon/Ascendant texts, wheel, planets,
// houses, aspects. Signed-in users can save it to their profile; visitors keep it in sessionStorage until they sign up.
import { useEffect, useMemo, useRef, useState } from 'react';
import { calcChart, fmtDeg } from '../lib/chart.js';
import { SIGNS, PLANET_NAMES } from '../data/signs.js';
import { SUN, MOON, ASC, PLANET_THEME, SIGN_STYLE, HOUSES, ASPECTS } from '../data/chart-texts.js';
import { PlaceInput } from './shared.jsx';
import Wheel from './Wheel.jsx';
import { api, me } from '../scripts/api.js';

const S = {
  es: { date: 'Fecha de nacimiento', time: 'Hora de nacimiento', noTime: 'No sé la hora', place: 'Lugar de nacimiento', calc: 'Calcular mi carta', needPlace: 'Elige tu ciudad de la lista.', timeHint: 'Con la hora calculamos ascendente y casas. Sin ella, la Luna puede ser aproximada.',
    sun: 'Sol en', moon: 'Luna en', asc: 'Ascendente en', noAsc: 'Sin hora no hay ascendente', planets: 'Planetas', planet: 'Planeta', sign: 'Signo', degree: 'Grado', house: 'Casa', aspects: 'Aspectos', orb: 'orbe',
    meanings: 'Planetas en signos', houses: 'Casas (Whole Sign)', save: 'Guardar en mi perfil', saved: 'Guardada en tu perfil.', register: 'Crea una cuenta gratis para guardarla', retro: 'R', uncertain: 'la Luna cambió de signo ese día; con la hora sabremos cuál', wheel: 'Rueda de tu carta astral', yourChart: 'Tu carta astral', utc: 'Hora universal' },
  en: { date: 'Date of birth', time: 'Time of birth', noTime: 'I don’t know the time', place: 'Place of birth', calc: 'Calculate my chart', needPlace: 'Pick your city from the list.', timeHint: 'With the time we calculate the rising sign and houses. Without it, the Moon may be approximate.',
    sun: 'Sun in', moon: 'Moon in', asc: 'Rising in', noAsc: 'No rising sign without a time', planets: 'Planets', planet: 'Planet', sign: 'Sign', degree: 'Degree', house: 'House', aspects: 'Aspects', orb: 'orb',
    meanings: 'Planets in signs', houses: 'Houses (Whole Sign)', save: 'Save to my profile', saved: 'Saved to your profile.', register: 'Create a free account to save it', retro: 'R', uncertain: 'the Moon changed sign that day; the time will tell which', wheel: 'Your birth chart wheel', yourChart: 'Your birth chart', utc: 'Universal time' },
};

export default function ChartApp({ lang = 'es', registerHref, profileHref }) {
  const L = S[lang], P = PLANET_NAMES[lang], sn = i => SIGNS[i].name[lang];
  const [date, setDate] = useState(''), [time, setTime] = useState('12:00'), [noTime, setNoTime] = useState(false);
  const [place, setPlace] = useState(null), [initialQ, setInitialQ] = useState(null), [ready, setReady] = useState(false);
  const [chart, setChart] = useState(null), [err, setErr] = useState(''), [user, setUser] = useState(null), [saved, setSaved] = useState('');

  useEffect(() => {
    const q = new URLSearchParams(location.search);
    if (q.get('d')) setDate(q.get('d'));
    if (q.get('t')) setTime(q.get('t'));
    setInitialQ(q.get('p') || null); setReady(true);
    autoRun.current = !!(q.get('d') && q.get('p'));
    me().then(setUser);
  }, []);

  const submit = e => {
    e?.preventDefault(); setErr(''); setSaved('');
    if (!date) return;
    if (!place) { setErr(L.needPlace); return; }
    const c = calcChart({ date, time, timeKnown: !noTime && !!time, lat: place.lat, lon: place.lon, tz: place.tz, place: place.place });
    setChart(c); sessionStorage.setItem('arc_chart', JSON.stringify(c));
    requestAnimationFrame(() => document.getElementById('chart-out')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };
  // Arriving from the home form (?d=&t=&p=): calculate as soon as the place resolves.
  const autoRun = useRef(false);
  useEffect(() => { if (autoRun.current && place && date) { autoRun.current = false; submit(); } }, [place, date]);
  const save = async () => { const r = await api('profile/birth', { method: 'PUT', body: { chart } }); setSaved(r.ok ? L.saved : r.error); };

  const body = id => chart.bodies.find(b => b.id === id);
  return (
    <div>
      <form className="form glass" onSubmit={submit} style={{ position: 'relative' }}>
        <div className="f"><label htmlFor="c-date">{L.date}</label><input id="c-date" type="date" required value={date} max={new Date().toISOString().slice(0, 10)} min="1900-01-01" onChange={e => setDate(e.target.value)} /></div>
        <div className="f"><label htmlFor="c-time">{L.time}</label><input id="c-time" type="time" value={time} disabled={noTime} onChange={e => setTime(e.target.value)} /></div>
        {ready && <PlaceInput lang={lang} label={L.place} value={place} initialQuery={initialQ} onChange={setPlace} id="c-place" />}
        <button className="btn solid" type="submit">{L.calc}</button>
        <label className="check" style={{ flexBasis: '100%' }}><input type="checkbox" checked={noTime} onChange={e => setNoTime(e.target.checked)} />{L.noTime}. <span className="hint">{L.timeHint}</span></label>
        {err && <p className="msg msg-err" role="alert">{err}</p>}
      </form>

      {chart && (
        <section id="chart-out" className="block" aria-live="polite">
          <h2>{L.yourChart}</h2>
          <p className="hint">{chart.place} · {chart.date}{chart.time ? ` · ${chart.time}` : ''} · {chart.tz} · {L.utc}: {chart.utc.slice(0, 16).replace('T', ' ')}</p>
          <div className="big3">
            {['sun', 'moon', 'asc'].map(k => {
              const pt = k === 'asc' ? chart.asc : body(k);
              if (!pt) return <article key={k} className="glass"><small>{L.asc}</small><b>—</b><p>{L.noAsc}</p></article>;
              const txt = { sun: SUN, moon: MOON, asc: ASC }[k][lang][pt.sign];
              return <article key={k} className="glass"><small>{L[k]}</small><b>{sn(pt.sign)}</b><p>{fmtDeg(pt.deg)}{pt.uncertain ? ` · ${L.uncertain}` : ''}</p><p style={{ marginTop: 10 }}>{txt}</p></article>;
            })}
          </div>
          <div className="chart-out">
            <div className="glass pad"><Wheel chart={chart} names={{ ...P, lang, title: L.wheel }} /></div>
            <div className="glass pad">
              <h3>{L.planets}</h3>
              <table className="ptable"><thead><tr><th>{L.planet}</th><th>{L.sign}</th><th>{L.degree}</th>{chart.asc && <th>{L.house}</th>}</tr></thead>
                <tbody>{chart.bodies.map(b => <tr key={b.id}><td>{P[b.id]}{b.retro && b.id !== 'node' ? ` ${L.retro}` : ''}</td><td>{sn(b.sign)}</td><td>{fmtDeg(b.deg)}</td>{chart.asc && <td>{b.house}</td>}</tr>)}
                  {chart.asc && <><tr><td>{P.asc}</td><td>{sn(chart.asc.sign)}</td><td>{fmtDeg(chart.asc.deg)}</td><td>1</td></tr><tr><td>{P.mc}</td><td>{sn(chart.mc.sign)}</td><td>{fmtDeg(chart.mc.deg)}</td><td>—</td></tr></>}
                </tbody></table>
              <h3 style={{ marginTop: 24 }}>{L.aspects}</h3>
              <ul className="list">{chart.aspects.map((a, i) => { const A = ASPECTS.find(x => x.id === a.type); return <li key={i}>{P[a.a]} {A.sym} {P[a.b]} — {A.name[lang]} ({L.orb} {a.orb.toFixed(1)}°)</li>; })}</ul>
            </div>
          </div>
          <div className="two block">
            <article className="glass pad"><h3>{L.meanings}</h3><ul className="list">{chart.bodies.filter(b => PLANET_THEME[lang][b.id]).map(b => <li key={b.id}><b>{P[b.id]} · {sn(b.sign)}.</b> {PLANET_THEME[lang][b.id]}: {SIGN_STYLE[lang][b.sign]}.</li>)}</ul></article>
            {chart.asc && <article className="glass pad"><h3>{L.houses}</h3><ol className="list">{HOUSES[lang].map((h, i) => { const inH = chart.bodies.filter(b => b.house === i + 1).map(b => P[b.id]); return <li key={i}><b>{sn((chart.asc.sign + i) % 12)}</b> — {h}{inH.length ? `: ${inH.join(', ')}` : ''}</li>; })}</ol></article>}
          </div>
          <p className="row block">
            {user ? <button className="btn solid" onClick={save}>{L.save}</button> : <a className="btn solid" href={registerHref}>{L.register}</a>}
            {saved && <span className="msg-ok">{saved === L.saved ? <a href={profileHref}>{saved}</a> : saved}</span>}
          </p>
        </section>
      )}
    </div>
  );
}
