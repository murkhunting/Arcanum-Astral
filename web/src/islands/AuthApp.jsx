// Login, register and password reset (PLAN §4). Email verification links land on the login page (?verificar= / ?verify=).
import { useEffect, useState } from 'react';
import { api, me } from '../scripts/api.js';
import { errText } from './shared.jsx';

const S = {
  es: { name: 'Nombre', email: 'Email', password: 'Contraseña', newPass: 'Contraseña nueva (mínimo 8 caracteres)', login: 'Entrar', register: 'Crear cuenta', send: 'Enviar enlace', change: 'Guardar contraseña',
    accept: ['Acepto los ', 'términos', ' y la ', 'política de privacidad', '. Mis datos de nacimiento se usan solo para calcular mi carta.'],
    forgot: '¿Has olvidado la contraseña?', noAcc: '¿No tienes cuenta?', haveAcc: '¿Ya tienes cuenta?', verified: 'Email confirmado. Ya puedes entrar.', sent: 'Si existe una cuenta con ese email, te hemos enviado un enlace para cambiar la contraseña. Revisa también el spam.',
    already: 'Ya has entrado en tu cuenta.', goProfile: 'Ir a mi perfil', chartSaved: 'Hemos guardado en tu perfil la carta que acababas de calcular.' },
  en: { name: 'Name', email: 'Email', password: 'Password', newPass: 'New password (at least 8 characters)', login: 'Log in', register: 'Create account', send: 'Send link', change: 'Save password',
    accept: ['I accept the ', 'terms', ' and the ', 'privacy policy', '. My birth details are only used to calculate my chart.'],
    forgot: 'Forgot your password?', noAcc: 'No account yet?', haveAcc: 'Already have an account?', verified: 'Email confirmed. You can log in now.', sent: 'If an account exists for that email, we have sent a link to reset the password. Check your spam folder too.',
    already: 'You are already logged in.', goProfile: 'Go to my profile', chartSaved: 'We saved the chart you had just calculated to your profile.' },
};

export default function AuthApp({ lang = 'es', mode = 'login', links }) {
  const L = S[lang];
  const [f, setF] = useState({ name: '', email: '', password: '', accept: false });
  const [msg, setMsg] = useState(null), [busy, setBusy] = useState(false), [token, setToken] = useState(''), [user, setUser] = useState(null);
  const set = k => e => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const v = q.get('verificar') || q.get('verify');
    if (v) api('auth/verify', { method: 'POST', body: { token: v } }).then(r => setMsg(r.ok ? ['ok', L.verified] : ['err', errText(lang, r.error)]));
    if (q.get('token')) setToken(q.get('token'));
    if (mode !== 'reset') me().then(setUser);
  }, []);

  const go = () => { const next = new URLSearchParams(location.search).get('next'); location.href = next && next.startsWith('/') && !next.startsWith('//') ? next : links.profile; };
  const submit = async e => {
    e.preventDefault(); setBusy(true); setMsg(null);
    let r;
    if (mode === 'login') r = await api('auth/login', { method: 'POST', body: { email: f.email, password: f.password } });
    else if (mode === 'register') r = await api('auth/register', { method: 'POST', body: { ...f, lang } });
    else if (!token) r = await api('auth/forgot', { method: 'POST', body: { email: f.email, lang } });
    else r = await api('auth/reset', { method: 'POST', body: { token, password: f.password } });
    setBusy(false);
    if (!r.ok) { setMsg(['err', errText(lang, r.error)]); return; }
    if (mode === 'reset' && !token) { setMsg(['ok', L.sent]); return; }
    // a chart calculated before signing up is saved now
    const pending = sessionStorage.getItem('arc_chart');
    if (pending) { const s = await api('profile/birth', { method: 'PUT', body: { chart: JSON.parse(pending) } }); if (s.ok) sessionStorage.removeItem('arc_chart'); }
    go();
  };

  if (user && mode !== 'reset') return <div className="panel glass stack"><p>{L.already}</p><a className="btn solid" href={links.profile}>{L.goProfile}</a></div>;
  return (
    <form className="panel glass stack" onSubmit={submit} noValidate>
      {mode === 'register' && <div className="f"><label htmlFor="a-name">{L.name}</label><input id="a-name" autoComplete="given-name" value={f.name} onChange={set('name')} maxLength="100" /></div>}
      {(mode !== 'reset' || !token) && <div className="f"><label htmlFor="a-email">{L.email}</label><input id="a-email" type="email" autoComplete="email" required value={f.email} onChange={set('email')} /></div>}
      {(mode !== 'reset' || token) && <div className="f"><label htmlFor="a-pass">{mode === 'login' ? L.password : L.newPass}</label><input id="a-pass" type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required minLength="8" value={f.password} onChange={set('password')} /></div>}
      {mode === 'register' && <label className="check"><input type="checkbox" checked={f.accept} onChange={set('accept')} /><span>{L.accept[0]}<a href={links.terms}>{L.accept[1]}</a>{L.accept[2]}<a href={links.privacy}>{L.accept[3]}</a>{L.accept[4]}</span></label>}
      {msg && <p className={msg[0] === 'ok' ? 'msg-ok' : 'msg-err'} role="alert">{msg[1]}</p>}
      <button className="btn solid" type="submit" disabled={busy}>{mode === 'login' ? L.login : mode === 'register' ? L.register : token ? L.change : L.send}</button>
      {mode === 'login' && <p className="hint"><a href={links.reset}>{L.forgot}</a> · {L.noAcc} <a href={links.register}>{L.register}</a></p>}
      {mode === 'register' && <p className="hint">{L.haveAcc} <a href={links.login}>{L.login}</a></p>}
    </form>
  );
}
