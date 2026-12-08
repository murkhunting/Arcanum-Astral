// Thin client for the PHP API (same origin, session cookie). CSRF token comes from /api/auth/me and is sent on writes.
let csrf = null, meP = null;

export async function api(path, { method = 'GET', body } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (method !== 'GET') { if (!csrf) await me(true); headers['X-CSRF-Token'] = csrf || ''; }
  let res;
  try { res = await fetch('/api/' + path, { method, headers, credentials: 'same-origin', body: body === undefined ? undefined : JSON.stringify(body) }); }
  catch { return { ok: false, status: 0, error: 'network' }; }
  let data = null; try { data = await res.json(); } catch {}
  if (data?.csrf) csrf = data.csrf;
  return { ok: res.ok, status: res.status, ...(data || {}), error: data?.error || (res.ok ? null : 'http_' + res.status) };
}

// Current user (cached per page load). Returns null when signed out or when the API is not reachable.
export function me(force = false) {
  if (!meP || force) meP = api('auth/me').then(r => { if (r.csrf) csrf = r.csrf; return r.ok && r.user ? r.user : null; });
  return meP;
}
