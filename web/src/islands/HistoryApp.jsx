// Reading history (PLAN §8): chronological list, filter by spread, detail with cards and text, personal note, delete.
import { useEffect, useState } from 'react';
import { api } from '../scripts/api.js';
import { LOCALE } from '../i18n/index.js';
import { Card, errText } from './shared.jsx';

const S = {
  es: { all: 'Todas', one: 'Carta del día', three: 'Tres cartas', cross: 'Cruz Celta', empty: 'Aún no tienes lecturas.', start: 'Hacer una tirada', more: 'Cargar más', read: 'Leer la lectura', note: 'Nota personal', save: 'Guardar nota', saved: 'Guardada.', del: 'Borrar', delQ: '¿Borrar esta lectura?', rev: 'invertida', total: n => `${n} lectura${n === 1 ? '' : 's'}` },
  en: { all: 'All', one: 'Card of the day', three: 'Three cards', cross: 'Celtic Cross', empty: 'You have no readings yet.', start: 'Get a reading', more: 'Load more', read: 'Read the reading', note: 'Personal note', save: 'Save note', saved: 'Saved.', del: 'Delete', delQ: 'Delete this reading?', rev: 'reversed', total: n => `${n} reading${n === 1 ? '' : 's'}` },
};

function Item({ r, lang, L, onDelete }) {
  const [note, setNote] = useState(r.note || ''), [ok, setOk] = useState('');
  const when = new Date(r.created_at).toLocaleString(LOCALE[lang], { dateStyle: 'long', timeStyle: 'short' });
  return (
    <li className="glass">
      <header><b>{L[r.spread]}{r.question ? ` · ${r.question}` : ''}</b><time className="hint" dateTime={r.created_at}>{when}</time></header>
      <div className="mini">{r.cards.map((c, i) => <Card key={i} c={c} lang={lang} rev={c.rev} />)}</div>
      <details style={{ marginTop: 10 }}><summary>{L.read}</summary>
        <div className="prose" style={{ marginTop: 10 }}>
          <p>{r.reading.opening}</p>
          {r.reading.cards.map((c, i) => <p key={i}><b>{c.position} · {c.name}{c.rev ? ` (${L.rev})` : ''}.</b> {c.text}</p>)}
          {r.reading.patterns.map((p, i) => <p key={'p' + i}>{p}</p>)}
          <p><b>{r.reading.advice}</b></p>
        </div>
        <form className="stack" onSubmit={async e => { e.preventDefault(); const x = await api(`history/${r.id}`, { method: 'PATCH', body: { note } }); setOk(x.ok ? L.saved : errText(lang, x.error)); }}>
          <div className="f"><label htmlFor={'n' + r.id}>{L.note}</label><textarea id={'n' + r.id} rows="3" maxLength="2000" value={note} onChange={e => setNote(e.target.value)} /></div>
          <p className="row"><button className="btn ghost">{L.save}</button><span className="msg-ok">{ok}</span>
            <button type="button" className="btn" onClick={async () => { if (confirm(L.delQ)) { const x = await api(`history/${r.id}`, { method: 'DELETE' }); if (x.ok) onDelete(r.id); } }}>{L.del}</button></p>
        </form>
      </details>
    </li>
  );
}

export default function HistoryApp({ lang = 'es', links }) {
  const L = S[lang];
  const [filter, setFilter] = useState(''), [items, setItems] = useState(null), [total, setTotal] = useState(0), [err, setErr] = useState('');
  const load = async (off = 0) => {
    const r = await api(`history?lang=${lang}&limit=20&offset=${off}${filter ? `&spread=${filter}` : ''}`);
    if (r.status === 401) { location.href = links.login + '?next=' + encodeURIComponent(location.pathname); return; }
    if (!r.ok) { setErr(errText(lang, r.error)); return; }
    setTotal(r.total); setItems(prev => off ? [...prev, ...r.items] : r.items);
  };
  useEffect(() => { load(0); }, [filter]);
  return (
    <div>
      <div className="spreads" role="group">
        {['', 'one', 'three', 'cross'].map(k => <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)}><b>{k ? L[k] : L.all}</b></button>)}
      </div>
      {err && <p className="msg-err">{err}</p>}
      {items && <p className="hint">{L.total(total)}</p>}
      {items && !items.length && <p>{L.empty} <a className="btn solid" href={links.tarot}>{L.start}</a></p>}
      <ul className="hist">{items?.map(r => <Item key={r.id} r={r} lang={lang} L={L} onDelete={id => { setItems(items.filter(x => x.id !== id)); setTotal(total - 1); }} />)}</ul>
      {items && items.length < total && <p className="block"><button className="btn ghost" onClick={() => load(items.length)}>{L.more}</button></p>}
    </div>
  );
}
