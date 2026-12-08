// Profile (PLAN §4): birth chart summary, account details, free spreads left, password, data export and deletion (RGPD).
import { useEffect, useState } from 'react';
import { api } from '../scripts/api.js';
import { SIGNS, PLANET_NAMES } from '../data/signs.js';
import { SUN, MOON, ASC } from '../data/chart-texts.js';
import { fmtDeg } from '../lib/chart.js';
import Wheel from './Wheel.jsx';
import { errText } from './shared.jsx';

const S = {
  es: { hello: n => `Hola${n ? `, ${n}` : ''}`, chart: 'Tu carta astral', noChart: 'Aún no has guardado tu carta astral.', calc: 'Calcular mi carta', recalc: 'Recalcular', sun: 'Sol en', moon: 'Luna en', asc: 'Ascendente en',
    account: 'Cuenta', name: 'Nombre', locale: 'Idioma', save: 'Guardar', saved: 'Guardado.', verify: 'Tu email no está confirmado.', resend: 'Reenviar enlace', resent: 'Enlace enviado.',
    quota: 'Tus tiradas', one: 'Carta del día', three: 'Tres cartas', cross: 'Cruz Celta', free: 'gratis disponible', used: 'usada en este periodo', avail: n => `${n} disponible${n === 1 ? '' : 's'}`, none: 'ninguna disponible',
    pass: 'Cambiar contraseña', cur: 'Contraseña actual', nw: 'Contraseña nueva', data: 'Tus datos', export: 'Descargar mis datos (JSON)', del: 'Eliminar mi cuenta', delWarn: 'Se borran tu cuenta, tu carta y todas tus lecturas. No se puede deshacer.', delConfirm: 'Escribe tu contraseña para confirmar',
    logout: 'Salir', history: 'Ver historial', tarot: 'Hacer una tirada' },
  en: { hello: n => `Hello${n ? `, ${n}` : ''}`, chart: 'Your birth chart', noChart: 'You have not saved your birth chart yet.', calc: 'Calculate my chart', recalc: 'Recalculate', sun: 'Sun in', moon: 'Moon in', asc: 'Rising in',
    account: 'Account', name: 'Name', locale: 'Language', save: 'Save', saved: 'Saved.', verify: 'Your email is not confirmed.', resend: 'Resend link', resent: 'Link sent.',
    quota: 'Your readings', one: 'Card of the day', three: 'Three cards', cross: 'Celtic Cross', free: 'free available', used: 'used this period', avail: n => `${n} available`, none: 'none available',
    pass: 'Change password', cur: 'Current password', nw: 'New password', data: 'Your data', export: 'Download my data (JSON)', del: 'Delete my account', delWarn: 'Your account, chart and all readings are deleted. This cannot be undone.', delConfirm: 'Type your password to confirm',
    logout: 'Log out', history: 'See history', tarot: 'Get a reading' },
};

export default function ProfileApp({ lang = 'es', links }) {
  const L = S[lang], P = PLANET_NAMES[lang], sn = i => SIGNS[i].name[lang];
  const [d, setD] = useState(null), [acc, setAcc] = useState({ name: '', locale: lang }), [msg, setMsg] = useState({}), [pw, setPw] = useState({ current: '', password: '' }), [delPw, setDelPw] = useState('');
  useEffect(() => { api('profile').then(r => { if (r.status === 401) { location.href = links.login + '?next=' + encodeURIComponent(location.pathname); return; } if (r.ok) { setD(r); setAcc({ name: r.user.name, locale: r.user.locale }); } else setMsg({ top: errText(lang, r.error) }); }); }, []);
  const note = (k, r, ok) => setMsg(m => ({ ...m, [k]: r.ok ? ok : errText(lang, r.error) }));
  if (!d) return <p className="hint">{msg.top || '…'}</p>;
  const c = d.birth?.chart, body = id => c.bodies.find(b => b.id === id);
  return (
    <div className="stack" style={{ gap: 20 }}>
      <h1>{L.hello(d.user.name)}</h1>
      {!d.user.verified && <p className="glass pad">{L.verify} <button className="btn ghost" onClick={async () => note('verify', await api('auth/resend', { method: 'POST' }), L.resent)}>{L.resend}</button> <span className="msg-ok">{msg.verify}</span></p>}
      <section className="glass pad">
        <h2>{L.chart}</h2>
        {c ? <>
          <p className="hint">{c.place} · {c.date}{c.time ? ` · ${c.time}` : ''}</p>
          <div className="big3">{['sun', 'moon', 'asc'].map(k => { const pt = k === 'asc' ? c.asc : body(k); return <article key={k} className="glass"><small>{L[k]}</small><b>{pt ? sn(pt.sign) : '—'}</b>{pt && <p>{fmtDeg(pt.deg)} · {{ sun: SUN, moon: MOON, asc: ASC }[k][lang][pt.sign]}</p>}</article>; })}</div>
          <div style={{ maxWidth: 520, margin: '20px auto 0' }}><Wheel chart={c} names={{ ...P, lang, title: L.chart }} /></div>
          <p className="row"><a className="btn ghost" href={links.chart}>{L.recalc}</a></p>
        </> : <p>{L.noChart} <a className="btn solid" href={links.chart}>{L.calc}</a></p>}
      </section>
      <section className="two">
        <article className="glass pad stack">
          <h2>{L.quota}</h2>
          <ul className="list">{['one', 'three', 'cross'].map(k => { const q = d.quota[k]; return <li key={k}><b>{L[k]}:</b> {q.free ? L.free : q.credits > 0 ? L.avail(q.credits) : k === 'cross' ? L.none : L.used}</li>; })}</ul>
          <p className="row"><a className="btn solid" href={links.tarot}>{L.tarot}</a><a className="btn ghost" href={links.history}>{L.history}</a></p>
        </article>
        <form className="glass pad stack" onSubmit={async e => { e.preventDefault(); note('acc', await api('profile', { method: 'PUT', body: { name: acc.name, lang: acc.locale } }), L.saved); }}>
          <h2>{L.account}</h2>
          <p className="hint">{d.user.email}</p>
          <div className="f"><label htmlFor="p-name">{L.name}</label><input id="p-name" value={acc.name} maxLength="100" onChange={e => setAcc({ ...acc, name: e.target.value })} /></div>
          <div className="f"><label htmlFor="p-loc">{L.locale}</label><select id="p-loc" value={acc.locale} onChange={e => setAcc({ ...acc, locale: e.target.value })}><option value="es">Español</option><option value="en">English</option></select></div>
          <p className="row"><button className="btn solid">{L.save}</button><span className="msg-ok">{msg.acc}</span></p>
        </form>
        <form className="glass pad stack" onSubmit={async e => { e.preventDefault(); note('pw', await api('auth/password', { method: 'POST', body: pw }), L.saved); setPw({ current: '', password: '' }); }}>
          <h2>{L.pass}</h2>
          <div className="f"><label htmlFor="p-cur">{L.cur}</label><input id="p-cur" type="password" autoComplete="current-password" value={pw.current} onChange={e => setPw({ ...pw, current: e.target.value })} required /></div>
          <div className="f"><label htmlFor="p-new">{L.nw}</label><input id="p-new" type="password" autoComplete="new-password" minLength="8" value={pw.password} onChange={e => setPw({ ...pw, password: e.target.value })} required /></div>
          <p className="row"><button className="btn ghost">{L.save}</button><span className="msg-ok">{msg.pw}</span></p>
        </form>
        <article className="glass pad stack">
          <h2>{L.data}</h2>
          <p><a className="btn ghost" href="/api/account/export">{L.export}</a></p>
          <details><summary>{L.del}</summary>
            <form className="stack" style={{ marginTop: 12 }} onSubmit={async e => { e.preventDefault(); const r = await api('account', { method: 'DELETE', body: { password: delPw } }); if (r.ok) location.href = links.home; else note('del', r, ''); }}>
              <p className="hint">{L.delWarn}</p>
              <div className="f"><label htmlFor="p-del">{L.delConfirm}</label><input id="p-del" type="password" value={delPw} onChange={e => setDelPw(e.target.value)} required /></div>
              <p className="row"><button className="btn">{L.del}</button><span className="msg-err">{msg.del}</span></p>
            </form>
          </details>
          <p><button className="btn ghost" onClick={async () => { await api('auth/logout', { method: 'POST' }); location.href = links.home; }}>{L.logout}</button></p>
        </article>
      </section>
    </div>
  );
}
