// Shared bits for the React islands: card art from an API card brief, place search, error messages.
import { useEffect, useRef, useState } from 'react';
import { face } from '../lib/art.js';

export const cardObj = (c, lang) => ({ arcana: c.arcana, motif: c.motif, suit: c.suit, rank: c.rank, name: { [lang]: c.name }, numeral: { [lang]: c.numeral } });
export function Card({ c, lang, rev, className = '' }) {
  return <span className={`card-art ${rev ? 'rev' : ''} ${className}`} dangerouslySetInnerHTML={{ __html: face(cardObj(c, lang), lang) }} />;
}

const ERR = {
  es: { network: 'No hay conexión con el servidor. Inténtalo de nuevo en un momento.', bad_credentials: 'Email o contraseña incorrectos.', email_taken: 'Ya existe una cuenta con ese email.', email_invalid: 'Revisa el email.', password_short: 'La contraseña debe tener al menos 8 caracteres.', terms_required: 'Tienes que aceptar los términos y la política de privacidad.', too_many_attempts: 'Demasiados intentos. Espera 15 minutos.', token_invalid: 'El enlace no es válido o ha caducado.', limit_reached: 'Ya has usado esta tirada gratis en este periodo.', account_required: 'Necesitas una cuenta para esta tirada.', auth_required: 'Tienes que entrar en tu cuenta.', csrf: 'La sesión ha caducado. Recarga la página.', default: 'Algo ha fallado. Inténtalo de nuevo.' },
  en: { network: 'Can’t reach the server. Try again in a moment.', bad_credentials: 'Wrong email or password.', email_taken: 'An account with that email already exists.', email_invalid: 'Check the email.', password_short: 'The password needs at least 8 characters.', terms_required: 'You need to accept the terms and privacy policy.', too_many_attempts: 'Too many attempts. Wait 15 minutes.', token_invalid: 'The link is invalid or has expired.', limit_reached: 'You have already used this free spread in this period.', account_required: 'You need an account for this spread.', auth_required: 'You need to log in.', csrf: 'The session has expired. Reload the page.', default: 'Something went wrong. Try again.' },
};
export const errText = (lang, e) => ERR[lang][e] || ERR[lang].default;

// City search with Open-Meteo geocoding (returns coordinates and the IANA time zone). PLAN §3.
export function PlaceInput({ lang, value, onChange, initialQuery, id = 'place', label }) {
  const [q, setQ] = useState(value?.place || initialQuery || '');
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [sel, setSel] = useState(0);
  const tm = useRef(0), auto = useRef(!!initialQuery && !value);
  const search = (text, pickFirst) => fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(text)}&count=6&language=${lang}&format=json`)
    .then(r => r.json()).then(d => {
      const list = (d.results || []).filter(r => r.timezone).map(r => ({ place: [r.name, r.admin1, r.country].filter(Boolean).filter((x, i, a) => a.indexOf(x) === i).join(', '), lat: r.latitude, lon: r.longitude, tz: r.timezone }));
      if (pickFirst && list[0]) { choose(list[0]); return; }
      setItems(list); setOpen(list.length > 0); setSel(0);
    }).catch(() => {});
  useEffect(() => { if (auto.current && q.split(',')[0].trim().length > 1) { auto.current = false; search(q.split(',')[0].trim(), true); } }, []);
  const choose = it => { setQ(it.place); setOpen(false); onChange(it); };
  const onInput = e => {
    const v = e.target.value; setQ(v); onChange(null);
    clearTimeout(tm.current);
    if (v.trim().length < 2) { setOpen(false); return; }
    tm.current = setTimeout(() => search(v.split(',')[0].trim()), 260);
  };
  const onKey = e => {
    if (!open) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setSel(s => Math.min(items.length - 1, s + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSel(s => Math.max(0, s - 1)); }
    else if (e.key === 'Enter') { e.preventDefault(); choose(items[sel]); }
    else if (e.key === 'Escape') setOpen(false);
  };
  return (
    <div className="f wide suggest">
      <label htmlFor={id}>{label}</label>
      <input id={id} type="text" value={q} onChange={onInput} onKeyDown={onKey} onBlur={() => setTimeout(() => setOpen(false), 150)} autoComplete="off" role="combobox" aria-expanded={open} aria-controls={id + '-list'} aria-autocomplete="list" required />
      {open && <ul id={id + '-list'} role="listbox">{items.map((it, i) => <li key={i}><button type="button" role="option" aria-selected={i === sel} onMouseDown={() => choose(it)}>{it.place} <small>· {it.tz}</small></button></li>)}</ul>}
    </div>
  );
}
