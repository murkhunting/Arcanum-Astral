// Tarot page (PLAN §7): choose a spread → the server draws and stores it (limits checked there) → the cards are picked
// one by one on the 3D table → the reading appears and is saved to the history.
import { useEffect, useRef, useState } from 'react';
import { api } from '../scripts/api.js';
import { initTable } from '../scripts/tarot-table.js';
import { face } from '../lib/art.js';
import { Card, cardObj, errText } from './shared.jsx';

const S = {
  es: {
    spreads: { one: ['Carta del día', '1 carta · 1 gratis al día'], three: ['Pasado, presente y futuro', '3 cartas · 1 gratis a la semana'], cross: ['Cruz Celta', '10 cartas · con cuenta'] },
    layouts: { one: 'one', three: 'three', cross: 'cross' }, question: 'Tu pregunta (opcional)', qPh: '¿Qué necesito saber sobre…?', start: 'Barajar y empezar',
    used: 'Ya usada', credits: n => `${n} disponible${n === 1 ? '' : 's'}`, needAcc: 'Crea una cuenta gratis: incluye una Cruz Celta.',
    st: { pick: 'Elige una carta del abanico', pos: l => `Elige la carta para «${l}»`, done: 'Tirada completa. Tu lectura está debajo.', shuffling: 'Barajando…', noGL: 'Tu navegador no puede mostrar la mesa en 3D.', locked: 'Elige una tirada para empezar' },
    keys: ['Clic', 'Sacar carta', 'Espacio', 'Colocar'], reading: 'Tu lectura', patterns: 'Lo que dice el conjunto', love: 'Amor', work: 'Trabajo', rev: 'invertida',
    saved: 'Guardada en tu historial.', notSaved: 'Entra o crea una cuenta para guardar tus lecturas.', history: 'Ver historial', login: 'Entrar', again: 'Otra tirada', offline: 'No hay conexión con el servidor de tiradas.', deckLabel: 'Mesa de tarot en 3D',
  },
  en: {
    spreads: { one: ['Card of the day', '1 card · 1 free a day'], three: ['Past, present and future', '3 cards · 1 free a week'], cross: ['Celtic Cross', '10 cards · with an account'] },
    layouts: { one: 'one', three: 'three', cross: 'cross' }, question: 'Your question (optional)', qPh: 'What do I need to know about…?', start: 'Shuffle and begin',
    used: 'Used', credits: n => `${n} available`, needAcc: 'Create a free account: it includes one Celtic Cross.',
    st: { pick: 'Choose a card from the fan', pos: l => `Choose the card for “${l}”`, done: 'Reading complete. Your reading is below.', shuffling: 'Shuffling…', noGL: 'Your browser can’t show the 3D table.', locked: 'Choose a spread to begin' },
    keys: ['Click', 'Draw card', 'Space', 'Place'], reading: 'Your reading', patterns: 'What the spread says as a whole', love: 'Love', work: 'Work', rev: 'reversed',
    saved: 'Saved to your history.', notSaved: 'Log in or create an account to keep your readings.', history: 'See history', login: 'Log in', again: 'Another reading', offline: 'Can’t reach the reading server.', deckLabel: '3D tarot table',
  },
};

export default function TarotApp({ lang = 'es', loginHref, registerHref, historyHref }) {
  const L = S[lang];
  const cv = useRef(null), status = useRef(null), bDraw = useRef(null), bPlace = useRef(null), table = useRef(null), live = useRef(null);
  const [quota, setQuota] = useState(null), [user, setUser] = useState(null), [spread, setSpread] = useState('three'), [question, setQuestion] = useState('');
  const [reading, setReading] = useState(null), [shownN, setShownN] = useState(0), [done, setDone] = useState(false), [err, setErr] = useState(''), [saved, setSaved] = useState(false), [busy, setBusy] = useState(false);

  const loadQuota = () => api('tarot/quota').then(r => { if (r.ok) { setQuota(r.quota); setUser(r.user); setErr(''); } else setErr(L.offline); });
  useEffect(() => {
    loadQuota();
    table.current = initTable({
      canvas: cv.current, status: status.current, labels: ['', '', ''], layout: 'three', fanSize: 22, offsetX: 0, noAgainKey: true,
      text: { pick: L.st.pick, pickPos: L.st.pos, done: L.st.done, shuffling: L.st.shuffling, noGL: L.st.noGL, locked: L.st.locked },
      buttons: { draw: bDraw.current, place: bPlace.current },
      canPick: () => !!live.current,
      face: i => { const c = live.current.cards[i]; return { svg: face(cardObj(c, lang), lang, false), label: { numeral: c.numeral, name: c.name.toUpperCase() }, rev: c.rev }; },
      onShown: i => setShownN(i + 1),
      onPlaced: i => { if (i + 1 === live.current.cards.length) { setDone(true); requestAnimationFrame(() => document.getElementById('reading-out')?.scrollIntoView({ behavior: 'smooth' })); } },
    });
  }, []);

  const start = async () => {
    setBusy(true); setErr('');
    const r = await api('tarot/draw', { method: 'POST', body: { spread, question, lang } });
    setBusy(false);
    if (!r.ok) { setErr(errText(lang, r.error)); if (r.quota) setQuota(r.quota); return; }
    setQuota(r.quota); setSaved(r.saved); setShownN(0); setDone(false);
    live.current = r.reading; setReading(r.reading);
    table.current?.setSpread(r.reading.positions, L.layouts[spread]);
  };
  const again = () => { live.current = null; setReading(null); setDone(false); setShownN(0); table.current?.reset(); loadQuota(); };

  const q = quota?.[spread];
  return (
    <div>
      {!reading && (
        <div>
          <div className="spreads" role="group">
            {['one', 'three', 'cross'].map(k => {
              const qq = quota?.[k];
              const note = !qq ? '' : qq.free ? '' : qq.credits > 0 ? L.credits(qq.credits) : k === 'cross' && qq.needs_account ? '' : L.used;
              return <button key={k} type="button" aria-pressed={spread === k} onClick={() => setSpread(k)}><b>{L.spreads[k][0]}</b><small>{L.spreads[k][1]}{note && ` · ${note}`}</small></button>;
            })}
          </div>
          <div className="row" style={{ marginBottom: 12 }}>
            <div className="f wide"><label htmlFor="t-q">{L.question}</label><input id="t-q" type="text" maxLength="255" value={question} placeholder={L.qPh} onChange={e => setQuestion(e.target.value)} /></div>
            {q?.needs_account ? <a className="btn solid" href={registerHref}>{L.needAcc}</a>
              : <button className="btn solid" type="button" onClick={start} disabled={busy || !q?.allowed}>{L.start}</button>}
          </div>
          {err && <p className="msg-err" role="alert">{err}</p>}
        </div>
      )}

      <div className="tarot-stage">
        <canvas ref={cv} aria-label={L.deckLabel} />
        <p className="status" ref={status} aria-live="polite" />
      </div>
      <div className="keys glass" role="group" style={{ display: 'flex', justifyContent: 'center', margin: '0 auto', width: 'fit-content' }}>
        <button ref={bDraw}><kbd>{L.keys[0]}</kbd>{L.keys[1]}</button>
        <button ref={bPlace}><kbd>{L.keys[2]}</kbd>{L.keys[3]}</button>
      </div>

      {reading && (
        <section id="reading-out" className="reading-out block" aria-live="polite">
          <h2>{L.reading}{reading.question ? `: ${reading.question}` : ''}</h2>
          {done && <p className="lead">{reading.reading.opening}</p>}
          {reading.reading.cards.slice(0, done ? undefined : shownN).map((c, i) => (
            <article className="pos" key={i}>
              <Card c={reading.cards[i]} lang={lang} rev={c.rev} />
              <div>
                <p className="date-line">{c.position}</p>
                <h3><a href={`/${lang}/${lang === 'es' ? 'tarot/cartas' : 'tarot/cards'}/${reading.cards[i].slug}/`}>{c.name}</a>{c.rev ? ` (${L.rev})` : ''}</h3>
                <p>{c.text}</p>
                {done && <p className="hint">{L.love}: {c.love} · {L.work}: {c.work}</p>}
              </div>
            </article>
          ))}
          {done && <div className="synth glass">
            {reading.reading.patterns.length > 0 && <><h3>{L.patterns}</h3>{reading.reading.patterns.map((p, i) => <p key={i}>{p}</p>)}</>}
            <p><b>{reading.reading.advice}</b></p>
          </div>}
          {done && <p className="row block">
            {saved ? <><span className="msg-ok">{L.saved}</span><a className="btn ghost" href={historyHref}>{L.history}</a></> : <><span className="hint">{L.notSaved}</span><a className="btn ghost" href={loginHref}>{L.login}</a></>}
            <button className="btn solid" onClick={again}>{L.again}</button>
          </p>}
        </section>
      )}
    </div>
  );
}
