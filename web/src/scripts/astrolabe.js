/* Hero astrolabe (option C, interaction unchanged: drag to spin, snap to sign, birth date turns the ring)
   + lantern from option B: a light under the pointer reveals inscriptions engraved in a hidden layer
   of the ring (element, ruler, degrees, constellations, motto) and the names of the planets. */
import * as THREE from 'three';
import { gsap } from 'gsap';
import { rays } from '../lib/art.js';

// L: { signs[12], glyphs[12], el[4], ru[12], dr[12], planets[[name, period]×8], sun: [name, note] }
export function initAstrolabe(L, today) {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EL = L.el, RU = L.ru, DR = L.dr;
  const SIGNS = L.signs.map(n => [n]);
  const A = { SIGNS, rays, sunSign: () => ({ index: today }) };
  const GOLD = '#CDAA66', BONE = '#E9E2D2';

  let cur = 0;
  const show = i => {
    cur = ((i % 12) + 12) % 12;
    // the sign card appears twice (hero and the birth-chart section): fill every copy
    const put = (k, v) => document.querySelectorAll('.js-' + k).forEach(e => { e.textContent = v; });
    put('sign', A.SIGNS[cur][0]); put('glyph', L.glyphs[cur]); put('dates', DR[cur]); put('el', EL[cur % 4]); put('ru', RU[cur]);
  };

  const cv = document.getElementById('astro');
  let renderer = null;
  try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { renderer = null; }
  if (!renderer) { show(A.sunSign().index); window.__turn = show; return show; }

  const ADD = { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
  const T = THREE;
  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(38, 1, .1, 200);
  cam.position.set(0, 1.2, 11); cam.lookAt(0, 0, 0);
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));

  // ---- Stars with real depth (parallax against the camera)
  const N = innerWidth < 800 ? 1400 : 3200, pos = new Float32Array(N * 3), seed = new Float32Array(N), col = new Float32Array(N * 3);
  const g1 = new T.Color(GOLD), b1 = new T.Color(BONE);
  for (let i = 0; i < N; i++) {
    const r = 14 + Math.random() * 60, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
    pos.set([r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph) * .6, r * Math.sin(ph) * Math.sin(th) - 10], i * 3);
    seed[i] = Math.random();
    const c = b1.clone().lerp(g1, Math.random() * .7); col.set([c.r, c.g, c.b], i * 3);
  }
  const sg = new T.BufferGeometry();
  sg.setAttribute('position', new T.BufferAttribute(pos, 3)); sg.setAttribute('seed', new T.BufferAttribute(seed, 1)); sg.setAttribute('color', new T.BufferAttribute(col, 3));
  const sm = new T.ShaderMaterial({
    uniforms: { t: { value: 0 }, px: { value: renderer.getPixelRatio() } }, transparent: true, depthWrite: false, ...ADD, vertexColors: true,
    vertexShader: 'attribute float seed;uniform float t;uniform float px;varying float a;varying vec3 vc;void main(){vc=color;vec4 mv=modelViewMatrix*vec4(position,1.);a=.3+.6*(.5+.5*sin(t*(1.+seed*2.)+seed*40.));gl_PointSize=(1.+seed*2.4)*px*(60./-mv.z);gl_Position=projectionMatrix*mv;}',
    fragmentShader: 'varying float a;varying vec3 vc;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(vc,a*smoothstep(.5,0.,d));}',
  });
  const stars = new T.Points(sg, sm); scene.add(stars);

  // ---- The instrument
  const inst = new T.Group(); inst.rotation.x = .42; inst.rotation.z = -.08; scene.add(inst);
  const plane = new T.Group(); plane.rotation.x = -Math.PI / 2; inst.add(plane);

  const S = 2048, RO = 3.6, RI = 2.9, k = S / 2 / RO;
  const polarCanvas = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c; };
  // Letters laid along an arc, tops toward the centre so the near side reads upright
  const arcText = (ctx, text, psi, r, gap) => {
    const chars = [...text], span = chars.reduce((w, ch) => w + ctx.measureText(ch).width + gap, -gap);
    let ang = psi + span / 2 / r;
    for (const ch of chars) {
      const w = ctx.measureText(ch).width + gap, mid = ang - (w - gap) / 2 / r;
      ctx.save(); ctx.rotate(mid - Math.PI / 2); ctx.fillText(ch, 0, r); ctx.restore();
      ang -= w / r;
    }
  };

  // Visible zodiac ring (as in option C)
  const tc = polarCanvas(), ctx = tc.getContext('2d'), tex = new T.CanvasTexture(tc);
  tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  function drawRing() {
    ctx.clearRect(0, 0, S, S);
    ctx.save(); ctx.translate(S / 2, S / 2);
    ctx.strokeStyle = GOLD; ctx.fillStyle = GOLD;
    const ring = (r, w, a = 1) => { ctx.globalAlpha = a; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(0, 0, r * k, 0, Math.PI * 2); ctx.stroke(); };
    ring(RO - .02, 3); ring(RO - .09, 1.2); ring(RI + .02, 3); ring(RI + .2, 1.2, .7);
    for (let d = 0; d < 360; d++) {
      const a = -d * Math.PI / 180, big = d % 30 === 0, mid = d % 5 === 0;
      const r1 = (RI + .2) * k, r2 = r1 - (big ? .18 : mid ? .1 : .05) * k;
      ctx.globalAlpha = big ? 1 : .75; ctx.lineWidth = big ? 3 : 1.4;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2); ctx.stroke();
      if (big) { ctx.beginPath(); ctx.moveTo(Math.cos(a) * (RO - .09) * k, Math.sin(a) * (RO - .09) * k); ctx.lineTo(Math.cos(a) * (RI + .2) * k, Math.sin(a) * (RI + .2) * k); ctx.stroke(); }
    }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    A.SIGNS.forEach((s, i) => {
      const on = i === cur;
      ctx.font = `${on ? 700 : 400} ${on ? 48 : 42}px "Cinzel Decorative", serif`;
      ctx.globalAlpha = on ? 1 : .78; ctx.fillStyle = on ? BONE : GOLD;
      arcText(ctx, s[0].toUpperCase(), -(i * 30 + 15) * Math.PI / 180, ((RO - .09) + (RI + .2)) / 2 * k, 6);
    });
    ctx.restore(); tex.needsUpdate = true;
  }
  const zring = new T.Mesh(new T.RingGeometry(RI, RO, 256, 1), new T.MeshBasicMaterial({ map: tex, transparent: true, side: T.DoubleSide, depthWrite: false }));
  plane.add(zring);
  const disc = new T.Mesh(new T.CircleGeometry(RO, 128), new T.MeshBasicMaterial({ color: 0x16205A, transparent: true, opacity: .32, depthWrite: false }));
  disc.position.z = -.01; plane.add(disc);

  // Hidden engraving (lantern layer): rotates with the ring
  const hc = polarCanvas(), hx = hc.getContext('2d'), htex = new T.CanvasTexture(hc);
  htex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  function drawHidden() {
    hx.clearRect(0, 0, S, S);
    hx.save(); hx.translate(S / 2, S / 2);
    hx.textAlign = 'center'; hx.textBaseline = 'middle';
    const circle = (r, w, dash) => { hx.setLineDash(dash || []); hx.lineWidth = w; hx.beginPath(); hx.arc(0, 0, r * k, 0, Math.PI * 2); hx.stroke(); hx.setLineDash([]); };
    hx.strokeStyle = GOLD; hx.globalAlpha = .9;
    circle(2.48, 2); circle(2.04, 1.2, [6, 10]); circle(1.42, 1.5);
    let s = 7;
    const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
    A.SIGNS.forEach((sg, i) => {
      const psi = -(i * 30 + 15) * Math.PI / 180;
      // element and ruler, inside the ring
      hx.fillStyle = BONE; hx.globalAlpha = 1; hx.font = '700 38px "Cinzel Decorative", serif';
      arcText(hx, EL[i % 4].toUpperCase(), psi, 2.7 * k, 4);
      hx.fillStyle = GOLD; hx.font = '34px "Cinzel Decorative", serif';
      arcText(hx, RU[i].toUpperCase(), psi, 2.57 * k, 3);
      // degree numbers on the cusps
      hx.fillStyle = GOLD; hx.font = '32px "Cinzel Decorative", serif';
      [10, 20].forEach(d => arcText(hx, String(d), -(i * 30 + d) * Math.PI / 180, 2.84 * k, 1));
      // sector divider
      const a0 = -(i * 30) * Math.PI / 180;
      hx.globalAlpha = .55; hx.lineWidth = 1.5; hx.beginPath(); hx.moveTo(Math.cos(a0) * 1.42 * k, Math.sin(a0) * 1.42 * k); hx.lineTo(Math.cos(a0) * 2.5 * k, Math.sin(a0) * 2.5 * k); hx.stroke();
      // a small constellation figure for the sign (stylised, seeded)
      const pts = Array.from({ length: 5 }, () => { const a = psi + (rnd() - .5) * .38, r = (1.62 + rnd() * .7) * k; return [Math.cos(a) * r, Math.sin(a) * r]; });
      hx.globalAlpha = .85; hx.lineWidth = 1.6; hx.beginPath(); pts.forEach(([x, y], j) => j ? hx.lineTo(x, y) : hx.moveTo(x, y)); hx.stroke();
      hx.fillStyle = BONE; pts.forEach(([x, y], j) => { hx.globalAlpha = 1; hx.beginPath(); hx.arc(x, y, j % 2 ? 5 : 8, 0, 7); hx.fill(); });
    });
    // motto around the inner circle
    hx.fillStyle = GOLD; hx.globalAlpha = 1; hx.font = '36px "Cinzel Decorative", serif';
    const motto = 'QVOD EST SVPERIVS EST SICVT QVOD INFERIVS · ';
    const per = 2 * Math.PI / motto.length; [...motto].forEach((ch, j) => { const a = -Math.PI / 2 + j * per; hx.save(); hx.rotate(a - Math.PI / 2); hx.fillText(ch, 0, 1.3 * k); hx.restore(); });
    hx.restore(); htex.needsUpdate = true;
  }
  const lantern = { hit: new T.Vector2(.5, .2), tgt: new T.Vector2(.5, .2), on: 0, onT: 1 };
  const hmat = new T.ShaderMaterial({
    uniforms: { map: { value: htex }, hit: { value: lantern.hit }, on: { value: 0 }, rad: { value: .3 } },
    transparent: true, depthWrite: false, ...ADD, side: T.DoubleSide,
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D map;uniform vec2 hit;uniform float on;uniform float rad;varying vec2 vUv;
      void main(){vec4 c=texture2D(map,vUv);float d=distance(vUv,hit);float f=smoothstep(rad,rad*.2,d)*on;
      float halo=exp(-d*d/(rad*rad*.35))*on*.22;
      gl_FragColor=vec4(c.rgb*c.a*f*1.35+vec3(.80,.67,.40)*halo,1.);}`,
  });
  const hidden = new T.Mesh(new T.CircleGeometry(RO, 128), hmat);
  hidden.position.z = .005; zring.add(hidden);

  // Outer frame ring around the zodiac
  const gold = new T.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: .75 });
  const arms = [[3.85, .008, [0, 0, 0]]].map(([r, tb, rot]) => {
    const m = new T.Mesh(new T.TorusGeometry(r, tb, 8, 200), gold); m.rotation.set(...rot); plane.add(m); return m;
  });
  const ptr = new T.Mesh(new T.ConeGeometry(.09, .3, 3), new T.MeshBasicMaterial({ color: BONE }));
  ptr.position.set(0, .02, RO + .3); ptr.rotation.x = -Math.PI / 2; inst.add(ptr);

  // Sun sprite
  const sc = document.createElement('canvas'); sc.width = sc.height = 512; const sx = sc.getContext('2d');
  const gr = sx.createRadialGradient(256, 256, 0, 256, 256, 256);
  gr.addColorStop(0, 'rgba(233,226,210,.95)'); gr.addColorStop(.12, 'rgba(205,170,102,.85)'); gr.addColorStop(.35, 'rgba(205,170,102,.18)'); gr.addColorStop(1, 'rgba(205,170,102,0)');
  sx.fillStyle = gr; sx.fillRect(0, 0, 512, 512);
  sx.strokeStyle = GOLD; sx.lineWidth = 2; sx.stroke(new Path2D(A.rays(256, 256, 60, 150, 16, 12, -90)));
  sx.beginPath(); sx.arc(256, 256, 56, 0, 7); sx.stroke();
  const sunTex = new T.CanvasTexture(sc); sunTex.colorSpace = T.SRGBColorSpace;
  const sun = new T.Sprite(new T.SpriteMaterial({ map: sunTex, transparent: true, depthWrite: false, ...ADD }));
  sun.scale.set(2.6, 2.6, 1); inst.add(sun);

  // Planets with names revealed by the lantern
  const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.25, GOLD); g.addColorStop(1, 'rgba(205,170,102,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })();
  const PL = L.planets;
  const tagBox = document.getElementById('tags');
  const mkTag = html => { const el = document.createElement('div'); el.className = 'tag glass'; el.innerHTML = html; tagBox.appendChild(el); return el; };
  // [radius, speed, size, tilt x, tilt z]: each orbit on its own plane, like an orrery
  const planets = [[.8, 1.6, .14, .5, .2], [1.08, 1.2, .18, -.32, .45], [1.36, .9, .2, .22, -.5], [1.68, .62, .28, -.55, -.18], [2.0, .46, .24, .38, .6], [2.32, .34, .18, -.18, -.62], [2.64, .26, .17, .62, -.3], [2.95, .2, .14, -.42, .35]].map(([r, sp, s, tx, tz], i) => {
    const g = new T.Group(); g.rotation.set(tx, 0, tz); inst.add(g);
    const p = new T.Sprite(new T.SpriteMaterial({ map: dot, transparent: true, depthWrite: false, ...ADD }));
    p.scale.set(s, s, 1); g.add(p);
    const orbit = new T.Mesh(new T.TorusGeometry(r, .005, 6, 200), new T.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: .34 }));
    orbit.rotation.x = Math.PI / 2; g.add(orbit);
    return { p, r, sp, ph: i * 1.7, tag: mkTag(`${PL[i][0]} <i>· ${PL[i][1]}</i>`), vis: 0 };
  });
  const sunTag = { p: sun, tag: mkTag(`${L.sun[0]} <i>· ${L.sun[1]}</i>`), vis: 0 };

  // ---- Ring rotation: sign i's centre brought to the front pointer
  const target = i => (-90 - (i * 30 + 15)) * Math.PI / 180;
  const st = { z: target(cur) - Math.PI * 1.5 };
  const turnTo = (i, dur = 2.2) => {
    show(i); drawRing();
    let tz = target(cur); while (tz - st.z > Math.PI) tz -= Math.PI * 2; while (st.z - tz > Math.PI) tz += Math.PI * 2;
    gsap.to(st, { z: tz, duration: RM ? 0 : dur, ease: 'expo.out', overwrite: true });
    kick();
  };

  // Drag to spin, snap to the nearest sign on release
  let drag = null;
  cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, z: st.z }; gsap.killTweensOf(st); cv.setPointerCapture(e.pointerId); kick(); });
  cv.addEventListener('pointermove', e => { if (!drag) return; st.z = drag.z + (e.clientX - drag.x) * .006; });
  const release = () => {
    if (!drag) return; drag = null;
    const i = Math.round((-90 * Math.PI / 180 - st.z) / (Math.PI / 6) - .5);
    turnTo(((i % 12) + 12) % 12, 1.2);
  };
  cv.addEventListener('pointerup', release); cv.addEventListener('pointercancel', release);

  // Pointer: parallax + lantern ray
  const look = { x: 0, y: 0 }, lt = { x: 0, y: 0 };
  const ndc = new T.Vector2(), ray = new T.Raycaster();
  let pointerIn = false, lastMove = 0;
  addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') { lt.x = e.clientX / innerWidth - .5; lt.y = e.clientY / innerHeight - .5; }
    const b = cv.getBoundingClientRect();
    ndc.set((e.clientX - b.left) / b.width * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
    pointerIn = e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom;
    lastMove = performance.now();
  }, { passive: true });

  // ---- Travel: the canvas is a fixed layer behind the whole home. Each section sets an anchor (a point inside
  // its box), a scale, an extra tilt, an opacity and whether it is live (draggable, lantern, planet tags);
  // between two sections the pose blends as their centres cross the middle of the screen, so the instrument
  // drifts with the content and then flies to the next spot. The hero places it on the right; the birth-chart
  // section right below centres it.
  const desk = () => innerWidth > 860;
  const POSES = {
    d: [['#hero', 0, 0, .9, 0, 1, 1], ['#chart-stage', .5, .3, 1.02, 0, 1, 1], ['#tarot', .72, .5, .85, .3, .4, 0], ['#horoscopo', .5, .5, 2.4, .62, .4, 0], ['#compatibilidad', .76, .5, .95, -.04, .9, 0], ['#biblioteca', .9, .14, .4, .25, .5, 0], ['#preguntas', .9, .15, .28, .3, .12, 0]],
    m: [['#stage-space', .5, .5, 1, 0, 1, 1], ['#chart-space', .5, .5, 1, 0, 1, 1], ['#tarot', .5, .1, .5, .2, .35, 0], ['#horoscopo', .5, .5, 1.5, .6, .2, 0], ['#compatibilidad', .5, .16, .62, 0, .5, 0], ['#biblioteca', .5, .3, .4, .2, .3, 0], ['#preguntas', .5, .5, .3, .3, .05, 0]],
  };
  const heroWorld = new T.Vector3(2.1, .2, 0);
  let heroA = [.62, .45], fit = 1;
  const anchors = () => (desk() ? POSES.d : POSES.m).map(([sel, ax, ay, s, tl, op, live], i) => ({ el: document.querySelector(sel), ax, ay, s, tl, op, live, hero: i === 0 }));
  let ANC = [];
  const size = () => {
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h;
    cam.position.z = w / h < 1 ? 12 : 10.2; cam.lookAt(0, 0, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    // how much of the instrument fits across a narrow screen
    const halfW = cam.position.z * Math.tan(cam.fov * Math.PI / 360) * cam.aspect;
    fit = Math.min(1, halfW / 4.1);
    ANC = anchors();
    if (desk() && w > 1100) {
      const r = ANC[0].el.getBoundingClientRect(), p = heroWorld.clone().project(cam);
      heroA = [((p.x + 1) / 2 * w - r.left) / r.width, ((1 - p.y) / 2 * h - r.top) / r.height];
    } else heroA = [.5, desk() ? .47 : .5];
  };
  size(); addEventListener('resize', size);

  const ease = u => u * u * (3 - 2 * u);
  const pose = { x: 0, y: 0, s: 1, tl: 0, op: 1, hero: 1, h0: 1 }, goal = { x: 0, y: 0, s: 1, tl: 0, op: 1, hero: 1, h0: 1 };
  const dir = new T.Vector3(), tgtW = new T.Vector3();
  function travel(snap) {
    const mid = innerHeight / 2, w = cv.clientWidth, h = cv.clientHeight;
    const P = ANC.map(a => {
      const r = a.el.getBoundingClientRect(), [ax, ay] = a.hero ? heroA : [a.ax, a.ay];
      return { x: r.left + ax * r.width, y: r.top + ay * r.height, c: r.top + r.height / 2, s: a.s, tl: a.tl, op: a.op, live: a.live };
    });
    let i = 0; while (i < P.length - 1 && P[i + 1].c < mid) i++;
    const a = P[i], b = P[Math.min(i + 1, P.length - 1)];
    const u = mid <= P[0].c || a === b ? 0 : ease(Math.min(1, Math.max(0, (mid - a.c) / (b.c - a.c))));
    const L = (k) => a[k] + (b[k] - a[k]) * u;
    // screen point -> world point on the z = 0 plane
    dir.set(L('x') / w * 2 - 1, -(L('y') / h) * 2 + 1, .5).unproject(cam).sub(cam.position).normalize();
    tgtW.copy(cam.position).addScaledVector(dir, -cam.position.z / dir.z);
    Object.assign(goal, { x: tgtW.x, y: tgtW.y, s: L('s'), tl: L('tl'), op: L('op'), hero: L('live'), h0: i === 0 ? 1 - u : 0 });
    const f = snap ? 1 : .1;
    for (const k in goal) pose[k] += (goal[k] - pose[k]) * f;
    inst.position.set(pose.x, pose.y, 0);
    cv.style.opacity = pose.op.toFixed(3);
    tagBox.style.opacity = Math.max(0, pose.hero * 2 - 1).toFixed(3);
    cv.style.pointerEvents = pose.hero > .5 ? 'auto' : 'none';
  }
  addEventListener('scroll', () => kick(), { passive: true });

  const intro = { tilt: 0, spin: 0, s: 1 };

  // ---- Hero callouts: glass boxes (horoscope, birth chart, tarot) floating around the instrument, each with a
  // leader line to its part of it: the front sign of the zodiac ring, a planet, the Sun. The boxes keep their place
  // relative to the instrument (so they drift with its parallax) and bob gently; only shown in the hero, wide screens.
  const coBox = document.getElementById('callouts');
  const CO = coBox ? [...coBox.querySelectorAll('.callout')].map((el, i) => {
    const k = el.dataset.k, g = coBox.querySelectorAll('.co-lines g')[i];
    const off = { horo: [-.5, .78], chart: [-.9, -.52], tarot: [.74, -.34] }[k] || [0, 0];
    const at = { horo: o => inst.localToWorld(o.set(0, 0, (RO + RI) / 2)), chart: o => planets[3].p.getWorldPosition(o), tarot: o => sun.getWorldPosition(o) }[k];
    return { el, k, off, at, line: g.querySelector('line'), dots: g.querySelectorAll('circle'), ph: i * 2.1 };
  }) : [];
  const coShow = { v: 0 }, cA = new T.Vector3(), cC = new T.Vector3(), cR = new T.Vector3();
  const callouts = t => {
    if (!CO.length) return;
    const on = innerWidth > 1100 ? pose.h0 * coShow.v : 0;
    coBox.style.opacity = on.toFixed(3); coBox.style.visibility = on < .02 ? 'hidden' : 'visible';
    if (on < .02) return;
    const w = cv.clientWidth, h = cv.clientHeight, px = v => [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h];
    const [cx, cy] = px(inst.localToWorld(cC.set(0, 0, 0)).project(cam));
    const [rx, ry] = px(inst.localToWorld(cR.set(RO, 0, 0)).project(cam));
    const rad = Math.hypot(rx - cx, ry - cy);
    CO.forEach(c => {
      const bob = RM ? 0 : Math.sin(t * .8 + c.ph) * 6;
      // keep every box on screen and clear of the fixed header
      const hw = c.el.offsetWidth / 2 + 16, hh = c.el.offsetHeight / 2;
      const bx = Math.min(w - hw, Math.max(hw, cx + c.off[0] * rad)), by = Math.min(h - hh - 16, Math.max(hh + 92, cy + c.off[1] * rad)) + bob;
      const [ax, ay] = px(c.at(cA).project(cam));
      c.el.style.transform = `translate(${bx.toFixed(1)}px,${by.toFixed(1)}px) translate(-50%,-50%)`;
      c.line.setAttribute('x1', bx.toFixed(1)); c.line.setAttribute('y1', by.toFixed(1));
      c.line.setAttribute('x2', ax.toFixed(1)); c.line.setAttribute('y2', ay.toFixed(1));
      c.dots.forEach(d => { d.setAttribute('cx', ax.toFixed(1)); d.setAttribute('cy', ay.toFixed(1)); });
    });
  };

  let visible = true, raf = 0;
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) kick(); }).observe(cv);
  const clock = new T.Clock(), v3 = new T.Vector3(), lw = new T.Vector3();
  // resting spot of the lantern: the active sign's sector, at the front of the ring under the pointer
  const restL = new T.Vector3(), restW = new T.Vector3();
  function loop() {
    raf = 0;
    const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime, m = RM ? 0 : 1;
    look.x += (lt.x - look.x) * .05; look.y += (lt.y - look.y) * .05;
    travel(false);
    zring.rotation.z = st.z;
    arms[0].rotation.z = -t * .02 * m;
    planets.forEach(o => { const a = o.ph + t * o.sp * .25 * m; o.p.position.set(Math.cos(a) * o.r, 0, Math.sin(a) * o.r); });
    sun.material.rotation = t * .04 * m;
    inst.rotation.y = look.x * .35 + intro.spin; inst.rotation.x = .42 + intro.tilt + pose.tl + look.y * .2 * pose.hero; inst.scale.setScalar(intro.s * pose.s * fit);
    stars.rotation.y = t * .004; sm.uniforms.t.value = t;

    // Lantern: follow the pointer over the instrument; otherwise rest on the active sign so its details stay lit
    scene.updateMatrixWorld();
    let hitNow = null;
    if (pointerIn && pose.hero > .5 && !drag && performance.now() - lastMove < 4000) { ray.setFromCamera(ndc, cam); hitNow = ray.intersectObject(hidden, false)[0]; }
    if (hitNow) { lantern.tgt.copy(hitNow.uv); lantern.onT = 1; }
    else {
      inst.localToWorld(restW.set(0, 0, 2.55)); hidden.worldToLocal(restL.copy(restW));
      lantern.tgt.set((restL.x / RO + 1) / 2, (restL.y / RO + 1) / 2); lantern.onT = 1;
    }
    hmat.uniforms.rad.value += ((hitNow ? .3 : .34) - hmat.uniforms.rad.value) * .06;
    lantern.hit.lerp(lantern.tgt, hitNow ? .2 : .05);
    lantern.on += (lantern.onT - lantern.on) * .08;
    hmat.uniforms.on.value = lantern.on;
    hidden.localToWorld(lw.set((lantern.hit.x * 2 - 1) * RO, (lantern.hit.y * 2 - 1) * RO, 0));

    renderer.render(scene, cam);
    callouts(t);

    // Planet and sun names: glass tags near the light
    const w = cv.clientWidth, h = cv.clientHeight;
    [...planets, sunTag].forEach(o => {
      o.p.getWorldPosition(v3);
      const near = !!hitNow && v3.distanceTo(lw) < 1.15 * inst.scale.x;
      o.vis += ((near ? 1 : 0) - o.vis) * .12;
      v3.project(cam);
      o.tag.style.opacity = o.vis.toFixed(3);
      o.tag.style.transform = `translate(${((v3.x + 1) / 2 * w).toFixed(1)}px,${((1 - v3.y) / 2 * h).toFixed(1)}px)`;
    });

    if (visible && !document.hidden && (!RM || drag || gsap.isTweening(st) || gsap.isTweening(intro) || pointerIn || Math.abs(goal.y - pose.y) > .002)) raf = requestAnimationFrame(loop);
  }

  show(A.sunSign().index);
  travel(true);
  drawRing(); drawHidden();
  const redraw = () => { drawRing(); drawHidden(); kick(); };
  Promise.all([document.fonts.load('700 64px "Cinzel Decorative"'), document.fonts.ready]).then(redraw, redraw);
  if (!RM) gsap.from(intro, { tilt: 1.1, spin: -.9, s: .55, duration: 2.8, ease: 'expo.out' });
  gsap.to(coShow, { v: 1, duration: RM ? 0 : 1.4, delay: RM ? 0 : 1.6, ease: 'power2.out', onUpdate: kick });
  turnTo(cur, 3.2);
  kick();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
  addEventListener('pointermove', () => { if (RM) kick(); }, { passive: true });
  window.__turn = turnTo;
  return turnTo;
}
