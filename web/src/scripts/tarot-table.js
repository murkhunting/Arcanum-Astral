/* Tarot table (mechanics after the Nocturnal Dream 404 draw, own implementation): a fan of cards on an engraved table;
   hover lifts; a picked card is lifted, whipped through the air with sparks, lands with a flash, grows and turns over;
   a sheen crosses it; then it is placed in its position of the spread. Shuffle: sweep, riffle, spread.
   The face of each drawn card is supplied by the caller (o.face), so the server can decide the draw (PLAN §7.2). */
import * as THREE from 'three';
import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { back as backSvg, cardCanvas } from '../lib/art.js';

// Spread layouts on the table (x, z, scale, yaw)
const LAYOUTS = {
  one: [[0, 1.15, .95, 0]],
  three: [[-1.45, 1.3, .74, .04], [0, 1.3, .74, 0], [1.45, 1.3, .74, -.04]],
  cross: [[-1.05, .95, .44, 0], [-1.05, .95, .44, Math.PI / 2], [-1.05, 1.75, .44, 0], [-1.75, .95, .44, 0], [-1.05, .15, .44, 0], [-.35, .95, .44, 0],
    [.75, 1.95, .44, 0], [.75, 1.28, .44, 0], [.75, .61, .44, 0], [.75, -.06, .44, 0]],
};

/* o: { canvas, status, labels[], layout, text:{ pick, pickPos(label), done, shuffling, noGL, place }, face(i) → {svg,label:{numeral,name},rev} | Promise,
        canPick(), onShown(i, f), onPlaced(i, f), onReset(), buttons:{draw,place,shuffle,again}, offsetX, fanSize } */
export function initTable(o) {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = o.canvas;
  let renderer = null;
  try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { renderer = null; }
  if (!renderer) { if (o.status) o.status.textContent = o.text.noGL; return null; }
  const ADD = { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
  const T = THREE, PI = Math.PI;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));

  gsap.registerPlugin(CustomEase);
  CustomEase.create('arc.lift', 'M0,0 C0.2,0 0.3,1.12 0.6,1.03 0.75,0.99 0.88,1 1,1');
  CustomEase.create('arc.whip', 'M0,0 C0.55,0 0.3,1 1,1');
  CustomEase.create('arc.sweep', 'M0,0 C0.4,0 0.2,1 1,1');
  CustomEase.create('arc.riffle', 'M0,0 C0.15,0.7 0.35,1 1,1');
  const ease = n => gsap.parseEase(n);
  const backOut = (t, s = 1.7) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
  const SPD = RM ? .02 : 1;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const AX = { x: V(1, 0, 0), y: V(0, 1, 0), z: V(0, 0, 1) };
  const qAxis = (ax, a) => new T.Quaternion().setFromAxisAngle(ax, a);

  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(34, 1, .1, 100);
  const camBase = V(0, 5.6, 7.6), LOOK = V(0, 0, .1);
  const ref = new T.PerspectiveCamera(34, 1, .1, 100);   // camera without parallax, to aim the shown card

  // ---------- canvas helpers
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h || w; return c; };
  const ctex = (c, srgb = true) => { const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t; };
  const radial = (stops, size = 256) => { const c = canvas(size), x = c.getContext('2d'), g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2); stops.forEach(([o, col]) => g.addColorStop(o, col)); x.fillStyle = g; x.fillRect(0, 0, size, size); return ctex(c); };

  // ---------- the table: a dark cloth fading into the nebula, with an engraved dial
  const tableTex = (() => { // lighter cloth so the nebula reads through it
    const S = 2048, c = canvas(S), x = c.getContext('2d'), m = S / 2;
    const g = x.createRadialGradient(m, m, 0, m, m, m);
    g.addColorStop(0, 'rgba(11,14,34,.5)'); g.addColorStop(.62, 'rgba(11,14,34,.38)'); g.addColorStop(1, 'rgba(11,14,34,0)');
    x.fillStyle = g; x.fillRect(0, 0, S, S);
    x.translate(m, m); x.strokeStyle = '#CDAA66'; x.fillStyle = '#CDAA66';
    const ring = (r, w, a) => { x.globalAlpha = a; x.lineWidth = w; x.beginPath(); x.arc(0, 0, r, 0, 2 * PI); x.stroke(); };
    ring(930, 2, .22); ring(900, 1, .16); ring(700, 1.5, .2); ring(470, 1, .14); ring(250, 1, .12);
    for (let i = 0; i < 72; i++) { const a = i * PI / 36, l = i % 6 === 0 ? 40 : 16; x.globalAlpha = .22; x.lineWidth = 1.2; x.beginPath(); x.moveTo(Math.cos(a) * 900, Math.sin(a) * 900); x.lineTo(Math.cos(a) * (900 - l), Math.sin(a) * (900 - l)); x.stroke(); }
    for (let i = 0; i < 12; i++) { const a = i * PI / 6 + PI / 12; x.globalAlpha = .12; x.lineWidth = 1; x.beginPath(); x.moveTo(Math.cos(a) * 250, Math.sin(a) * 250); x.lineTo(Math.cos(a) * 700, Math.sin(a) * 700); x.stroke(); }
    const R = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
    x.font = '700 60px "Cinzel Decorative", serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    R.forEach((r, i) => { const a = i * PI / 6 - PI / 2; x.save(); x.rotate(a + PI / 2); x.globalAlpha = .26; x.fillText(r, 0, -800); x.restore(); });
    let s = 11; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
    x.globalAlpha = .35; for (let i = 0; i < 260; i++) { const a = rnd() * 2 * PI, r = 260 + rnd() * 640; x.beginPath(); x.arc(Math.cos(a) * r, Math.sin(a) * r, rnd() < .1 ? 3.5 : 1.6, 0, 7); x.fill(); }
    return ctex(c);
  })();
  const table = new T.Mesh(new T.CircleGeometry(8, 128), new T.MeshBasicMaterial({ map: tableTex, transparent: true, depthWrite: false }));
  table.rotation.x = -PI / 2; table.renderOrder = -2; scene.add(table);

  // ---------- textures for cards (faces are made on demand when a card is drawn)
  const backC = cardCanvas(backSvg(), null);
  const backTex = ctex(backC.canvas);
  const rimTex = (() => { const c = canvas(256, 400), x = c.getContext('2d'); x.shadowColor = 'rgba(205,170,102,1)'; x.shadowBlur = 40; x.strokeStyle = 'rgba(205,170,102,1)'; x.lineWidth = 8; x.strokeRect(34, 34, 188, 332); return ctex(c); })();
  const shadowTex = (() => { const c = canvas(256, 380), x = c.getContext('2d'); x.filter = 'blur(26px)'; x.fillStyle = 'rgba(0,0,0,.95)'; x.fillRect(58, 70, 140, 240); return ctex(c, false); })();
  backC.ready.then(() => { backTex.needsUpdate = true; kick(); });

  // ---------- cards
  const W = 1, H = 1.65, geo = new T.PlaneGeometry(W, H);
  const sheenMat = () => new T.ShaderMaterial({
    uniforms: { pos: { value: -1 }, a: { value: 0 } }, transparent: true, depthWrite: false, ...ADD,
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform float pos;uniform float a;varying vec2 vUv;void main(){float d=vUv.x*.75+vUv.y*.55-pos;float b=exp(-d*d*90.)*.55+exp(-d*d*12.)*.12;gl_FragColor=vec4(vec3(.98,.92,.8)*b*a,1.);}',
  });
  const cards = Array.from({ length: o.fanSize || 22 }, (_, i) => {
    const g = new T.Group();
    const front = new T.Mesh(geo, new T.MeshBasicMaterial({ map: backTex })); front.position.z = .004;
    const back = new T.Mesh(geo, new T.MeshBasicMaterial({ map: backTex })); back.rotation.y = PI; back.position.z = -.004;
    const edge = new T.Mesh(new T.BoxGeometry(W * .995, H * .995, .007), new T.MeshBasicMaterial({ color: 0x1b1638 }));
    const rim = new T.Mesh(new T.PlaneGeometry(W * 1.36, H * 1.24), new T.MeshBasicMaterial({ map: rimTex, transparent: true, opacity: 0, depthWrite: false, ...ADD }));
    rim.position.z = .03;
    const sheen = new T.Mesh(geo, sheenMat()); sheen.position.z = .006; sheen.visible = false;
    g.add(edge, front, back, rim, sheen); scene.add(g);
    const shadow = new T.Mesh(new T.PlaneGeometry(W * 1.6, H * 1.45), new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: .5 }));
    shadow.rotation.x = -PI / 2; shadow.renderOrder = -1; scene.add(shadow);
    const c = { i, g, front, back, rim, sheen, shadow, st: { p: V(0, .01, -.4), q: new T.Quaternion(), s: 1 }, hov: 0, glow: 0, face: i };
    front.userData.card = back.userData.card = c;
    return c;
  });

  // ---------- poses
  const tableQ = (yaw, up) => { const q = qAxis(AX.y, yaw).multiply(qAxis(AX.x, -PI / 2)); return up ? q : q.multiply(qAxis(AX.y, PI)); };
  const FAN = { cz: 3.4, R: 4.5, spread: 58 * PI / 180 };
  const fanPose = (k, n) => {
    const sp = FAN.spread * Math.max(.3, (n - 1) / 11), a = n > 1 ? -sp / 2 + sp * k / (n - 1) : 0;
    return { p: V(FAN.R * Math.sin(a), .012 + k * .007, FAN.cz - FAN.R * Math.cos(a)), q: tableQ(-a, false), s: 1 };
  };
  const stackPose = k => ({ p: V(0, .012 + k * .009, -.7), q: tableQ(0, false), s: 1 });
  let layout = LAYOUTS[o.layout || 'three'];
  const slotPose = i => { const [x, z, s, yaw] = layout[i]; return { p: V(x, .012 + i * .002, z), q: tableQ(yaw, true), s }; };
  cards.forEach((c, k) => { const s = stackPose(k); c.st.p.copy(s.p); c.st.q.copy(s.q); });

  // ---------- tiny animation runner (one animation per card)
  const anims = new Map();
  const play = (c, dur, fn, done, delay = 0) => anims.set(c, { t: -delay * SPD, dur: Math.max(dur * SPD, 1e-3), fn, done, init: null });
  const moveTo = (c, to, dur, en = 'arc.sweep', delay = 0, done, hop = 0) => {
    const e = ease(en); let p0, q0, s0;
    play(c, dur, k => {
      if (!p0) { p0 = c.st.p.clone(); q0 = c.st.q.clone(); s0 = c.st.s; }
      const u = e(k);
      c.st.p.lerpVectors(p0, to.p, u); c.st.p.y += Math.sin(PI * Math.min(k, 1)) * hop;
      c.st.q.slerpQuaternions(q0, to.q, Math.min(1, Math.max(0, u))); c.st.s = s0 + (to.s - s0) * u;
    }, done, delay);
  };

  // ---------- particles: sparks, swirl dust, flash
  const PN = 900, pPos = new Float32Array(PN * 3), pVel = new Float32Array(PN * 3), pLife = new Float32Array(PN), pMax = new Float32Array(PN).fill(1), pSize = new Float32Array(PN), pAlpha = new Float32Array(PN), pCol = new Float32Array(PN * 3);
  const pg = new T.BufferGeometry();
  pg.setAttribute('position', new T.BufferAttribute(pPos, 3)); pg.setAttribute('size', new T.BufferAttribute(pSize, 1)); pg.setAttribute('alpha', new T.BufferAttribute(pAlpha, 1)); pg.setAttribute('color', new T.BufferAttribute(pCol, 3));
  const pts = new T.Points(pg, new T.ShaderMaterial({
    uniforms: { px: { value: renderer.getPixelRatio() } }, transparent: true, depthWrite: false, ...ADD, vertexColors: true,
    vertexShader: 'attribute float size;attribute float alpha;uniform float px;varying float a;varying vec3 vc;void main(){a=alpha;vc=color;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=size*px*(48./-mv.z);gl_Position=projectionMatrix*mv;}',
    fragmentShader: 'varying float a;varying vec3 vc;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(vc*a*smoothstep(.5,0.,d),1.);}',
  }));
  pts.frustumCulled = false; scene.add(pts);
  let pHead = 0;
  const camDir = V(0, 0, -1), camRight = V(1, 0, 0), camUp = V(0, 1, 0);
  const emit = (at, n, kind) => {
    for (let j = 0; j < n; j++) {
      const i = pHead = (pHead + 1) % PN, o = i * 3;
      pPos[o] = at.x; pPos[o + 1] = at.y; pPos[o + 2] = at.z;
      let vx, vy, vz;
      if (kind === 'swirl') {   // a ring of dust round the card, in the camera plane
        const a = Math.random() * 2 * PI, r = .9 + Math.random() * .6, sp = 1.2 + Math.random() * 1.4;
        const rx = camRight.x * Math.cos(a) + camUp.x * Math.sin(a), ry = camRight.y * Math.cos(a) + camUp.y * Math.sin(a), rz = camRight.z * Math.cos(a) + camUp.z * Math.sin(a);
        pPos[o] += rx * r * .6; pPos[o + 1] += ry * r * .6; pPos[o + 2] += rz * r * .6;
        const tx = -camRight.x * Math.sin(a) + camUp.x * Math.cos(a), ty = -camRight.y * Math.sin(a) + camUp.y * Math.cos(a), tz = -camRight.z * Math.sin(a) + camUp.z * Math.cos(a);
        vx = (tx + rx * .6) * sp; vy = (ty + ry * .6) * sp; vz = (tz + rz * .6) * sp;
        pMax[i] = pLife[i] = .9 + Math.random() * .8; pSize[i] = 1.4 + Math.random() * 2.2;
      } else {
        const sp = kind === 'puff' ? .5 : 1.4;
        vx = (Math.random() - .5) * sp; vy = (Math.random() - .2) * sp; vz = (Math.random() - .5) * sp;
        pMax[i] = pLife[i] = .4 + Math.random() * .6; pSize[i] = kind === 'puff' ? 2.5 : 1.2 + Math.random() * 2.6;
      }
      pVel[o] = vx; pVel[o + 1] = vy; pVel[o + 2] = vz;
      const w = Math.random(); pCol[o] = .8 + .13 * w; pCol[o + 1] = .67 + .22 * w; pCol[o + 2] = .4 + .42 * w;
    }
  };
  const stepParticles = dt => {
    for (let i = 0; i < PN; i++) {
      if (pLife[i] <= 0) { pAlpha[i] = 0; continue; }
      pLife[i] -= dt; const o = i * 3, f = Math.pow(.12, dt);
      pPos[o] += pVel[o] * dt; pPos[o + 1] += pVel[o + 1] * dt; pPos[o + 2] += pVel[o + 2] * dt;
      pVel[o] *= f; pVel[o + 1] *= f; pVel[o + 2] *= f;
      pAlpha[i] = Math.max(0, pLife[i] / pMax[i]);
    }
    pg.attributes.position.needsUpdate = pg.attributes.alpha.needsUpdate = pg.attributes.size.needsUpdate = pg.attributes.color.needsUpdate = true;
  };
  const flash = new T.Sprite(new T.SpriteMaterial({ map: radial([[0, 'rgba(255,246,225,1)'], [.18, 'rgba(205,170,102,.75)'], [.5, 'rgba(205,170,102,.12)'], [1, 'rgba(205,170,102,0)']]), transparent: true, depthWrite: false, ...ADD, opacity: 0 }));
  scene.add(flash);
  const glow = new T.Sprite(new T.SpriteMaterial({ map: radial([[0, 'rgba(205,170,102,.7)'], [.4, 'rgba(59,42,114,.35)'], [1, 'rgba(59,42,114,0)']]), transparent: true, depthWrite: false, ...ADD, opacity: 0 }));
  scene.add(glow);
  const doFlash = at => { flash.position.copy(at); gsap.fromTo(flash.scale, { x: .5, y: .5 }, { x: 6, y: 6, duration: .7 * SPD, ease: 'expo.out' }); gsap.fromTo(flash.material, { opacity: 1 }, { opacity: 0, duration: .8 * SPD, ease: 'power2.out' }); };

  // ---------- state
  let fan = [...cards], drawn = [], state = 'stack', busy = true, shown = null, hovered = null;
  let LABELS = o.labels, N = LABELS.length;
  const statusEl = o.status, B = o.buttons || {}, can = () => !o.canPick || o.canPick();
  const faceTexs = [];
  function ui() {
    const fanReady = state === 'fan' && !busy && can();
    if (B.draw) B.draw.disabled = !(fanReady && drawn.length < N);
    if (B.place) B.place.disabled = !(state === 'shown' && !busy);
    if (B.shuffle) B.shuffle.disabled = !(state === 'fan' && !busy && drawn.length === 0);
    if (B.again) B.again.disabled = busy || drawn.length === 0 || state === 'shown';
    if (statusEl) {
      statusEl.style.opacity = state === 'shown' ? 0 : 1;
      statusEl.textContent = state === 'done' ? o.text.done : state === 'shuffle' ? o.text.shuffling : !can() ? (o.text.locked || '') : drawn.length && drawn.length < N ? o.text.pickPos(LABELS[drawn.length]) : o.text.pick;
    }
    cv.style.cursor = hovered ? 'pointer' : state === 'shown' ? 'pointer' : 'default';
  }

  const layoutFan = (dur = .7, stagger = 0, en = 'arc.sweep', done) => {
    fan.forEach((c, k) => moveTo(c, fanPose(k, fan.length), dur, en, k * stagger, k === fan.length - 1 ? done : null));
    if (!fan.length && done) done();
  };

  function showTarget() {
    ref.position.copy(camBase); ref.lookAt(LOOK); ref.updateMatrixWorld();
    const d = V(0, 0, -1).applyQuaternion(ref.quaternion), up = V(0, 1, 0).applyQuaternion(ref.quaternion), rt = V(1, 0, 0).applyQuaternion(ref.quaternion);
    const dist = cam.aspect < 1 ? 5 : 4.5, side = 0;
    return { p: ref.position.clone().addScaledVector(d, dist).addScaledVector(up, -.05).addScaledVector(rt, side), qf: ref.quaternion.clone() };
  }

  function pick(c) {
    if (state !== 'fan' || busy || drawn.length >= N || !c || !can()) return;
    busy = true; state = 'pick'; hovered = null; shown = c; ui();
    const idx = drawn.length;
    Promise.resolve(o.face(idx)).then(f => {
      c.info = f;
      const cc = cardCanvas(f.svg, f.label), tx = ctex(cc.canvas); faceTexs.push(tx);
      c.front.rotation.z = f.rev ? PI : 0;
      cc.ready.then(() => { tx.needsUpdate = true; c.front.material.map = tx; c.front.material.needsUpdate = true; kick(); });
    });
    fan = fan.filter(x => x !== c); layoutFan(.8, .02, 'arc.sweep');
    const { p: SHOW, qf } = showTarget(), qb = qf.clone().multiply(qAxis(AX.y, PI));
    const p0 = c.st.p.clone(), q0 = c.st.q.clone(), pA = p0.clone().add(V(0, 1, .35)), qA = q0.clone().multiply(qAxis(AX.x, .5));
    const side = p0.x < 0 ? 1 : -1;
    const curve = new T.CatmullRomCurve3([pA, V(p0.x * .5 - 2.2 * side, 2.6, -.4), V(.3 * side, 3.6, -1.4), V(2.3 * side, 3.1, .9), SHOW.clone()], false, 'catmullrom', .5);
    const lift = ease('arc.lift'), whip = ease('arc.whip'), tq = new T.Quaternion(), e3 = new T.Euler();
    let arrived = false, dust = false, tt = 0;
    const tA = .45 / 2.6, tB = 1.45 / 2.6, tC = 1.85 / 2.6;
    play(c, 2.6, k => {
      tt += 1 / 60;
      if (k < tA) {
        const u = lift(k / tA);
        c.st.p.lerpVectors(p0, pA, u); c.st.q.slerpQuaternions(q0, qA, u);
        c.st.q.multiply(tq.setFromEuler(e3.set(Math.sin(tt * 60) * .03 * u, 0, Math.sin(tt * 47) * .04 * u)));
        c.st.s = 1 + .08 * u; c.glow = u;
        if (Math.random() < .5) emit(p0, 2, 'puff');
      } else if (k < tB) {
        const u = (k - tA) / (tB - tA), e = whip(u);
        curve.getPoint(e, c.st.p);
        c.st.q.slerpQuaternions(qA, qb, e).multiply(qAxis(AX.y, 2 * PI * e)).multiply(qAxis(AX.z, Math.sin(PI * e) * .5));
        c.st.s = 1.08 - .5 * Math.sin(Math.min(1, u * 1.2) * PI / 2);
        emit(c.st.p, 3, 'spark'); c.glow = 1;
      } else if (k < tC) {
        const u = (k - tB) / (tC - tB);
        if (!arrived) { arrived = true; doFlash(SHOW); emit(SHOW, 150, 'swirl'); emit(SHOW, 40, 'spark'); }
        c.st.p.copy(SHOW); c.st.s = .58 + .42 * backOut(Math.min(1, u * 1.1), 2.2);
        c.st.q.copy(qb).multiply(qAxis(AX.x, .25 * Math.sin(PI * u) * (1 - u))); c.glow = 1 - u * .4;
      } else {
        const u = (k - tC) / (1 - tC);
        c.st.p.copy(SHOW); c.st.s = 1;
        c.st.q.copy(qb).multiply(qAxis(AX.y, PI * backOut(u, 1.3))); c.glow = .6 * (1 - u) + .35;
        if (u > .35 && !dust) { dust = true; emit(SHOW, 40, 'swirl'); }
      }
    }, () => {
      state = 'shown'; busy = false; c.sheen.visible = true; sheenT = 0;
      o.onShown?.(idx, c.info); ui();
    });
  }

  function place() {
    if (state !== 'shown' || busy || !shown) return;
    const c = shown, i = drawn.length; busy = true; shown = null;
    c.sheen.visible = false; gsap.to(c, { glow: 0, duration: .5 * SPD });
    moveTo(c, slotPose(i), 1.05, 'arc.sweep', 0, () => {
      drawn.push(c); busy = false; state = drawn.length === N ? 'done' : 'fan'; emit(c.st.p, 24, 'puff'); o.onPlaced?.(i, c.info); ui();
    }, .9);
    ui();
  }

  function shuffle(reset) {
    if (busy || state === 'shown' || state === 'pick') return;
    busy = true; state = 'shuffle'; hovered = null; ui();
    if (reset) {
      drawn.forEach(c => { c.front.material.map = backTex; c.front.rotation.z = 0; c.info = null; });
      faceTexs.splice(0).forEach(tx => tx.dispose());
      fan = [...fan, ...drawn]; drawn = []; o.onReset?.();
    }
    const n = fan.length, sp = .48;
    fan.forEach((c, k) => moveTo(c, stackPose(k), sp, 'arc.sweep', k * .012, null, reset ? .4 : 0));
    gsap.delayedCall((sp + n * .012 + .08) * SPD, () => {
      const rif = ease('arc.riffle');
      fan.forEach((c, k) => { let y0; play(c, .34, u => { if (y0 === undefined) y0 = c.st.p.y; const e = rif(u); c.st.p.y = y0 + Math.sin(PI * e) * .5; c.st.p.x = Math.sin(PI * e) * (k % 2 ? .35 : -.35); }, null, k * (1.1 / n)); });
      gsap.delayedCall((1.1 + .4) * SPD, () => {
        for (let i = fan.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [fan[i], fan[j]] = [fan[j], fan[i]]; }
        layoutFan(.62, .035, 'arc.sweep', () => { busy = false; state = 'fan'; ui(); });
      });
    });
  }
  function deal() { busy = true; state = 'deal'; layoutFan(.9, .05, 'arc.sweep', () => { busy = false; state = 'fan'; ui(); }); }

  // ---------- input
  const ray = new T.Raycaster(), ndc = new T.Vector2();
  let pointerOn = false;
  const look = { x: 0, y: 0 }, lt = { x: 0, y: 0 };
  cv.addEventListener('pointermove', e => {
    const b = cv.getBoundingClientRect();
    ndc.set((e.clientX - b.left) / b.width * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); pointerOn = true;
    if (e.pointerType === 'mouse') { lt.x = (e.clientX - b.left) / b.width - .5; lt.y = (e.clientY - b.top) / b.height - .5; }
    kick();
  });
  cv.addEventListener('pointerleave', () => { pointerOn = false; hovered = null; ui(); });
  cv.addEventListener('click', e => {
    if (state === 'shown') return place();
    const b = cv.getBoundingClientRect();
    ndc.set((e.clientX - b.left) / b.width * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    const hit = ray.intersectObjects(fan.flatMap(c => [c.front, c.back]), false)[0];
    if (hit) pick(hit.object.userData.card);
  });
  const drawAny = () => pick(fan[Math.floor(fan.length / 2 + (Math.random() - .5) * fan.length * .6)]);
  if (B.draw) B.draw.onclick = drawAny;
  if (B.place) B.place.onclick = place;
  if (B.shuffle) B.shuffle.onclick = () => shuffle(false);
  if (B.again) B.again.onclick = () => shuffle(true);
  let inView = false;
  addEventListener('keydown', e => {
    if (!inView || e.target.closest('input,textarea')) return;
    if (e.code === 'Space') { e.preventDefault(); if (state === 'shown') place(); else if (state === 'done') { if (!o.noAgainKey) shuffle(true); } else drawAny(); }
    else if (e.key === 's' || e.key === 'S') shuffle(false);
    else if ((e.key === 'n' || e.key === 'N') && !o.noAgainKey) shuffle(true);
  });

  // ---------- size, visibility, loop
  const size = () => {
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = ref.aspect = w / h;
    const sx = w > 1000 ? (o.offsetX ?? 1.05) : 0;
    if (w / h < 1) { camBase.set(0, 8.2, 9.6); LOOK.set(0, 0, .35); } else if (w / h < 1.5) { camBase.set(sx, 6.2, 8.2); LOOK.set(sx, 0, .1); } else { camBase.set(sx, 5.2, 7.0); LOOK.set(sx, 0, .1); }
    if (statusEl && o.offsetX !== 0) statusEl.style.left = w > 1000 ? `calc(50% + ${Math.round(-sx * h * .095)}px)` : '50%';
    cam.updateProjectionMatrix(); ref.updateProjectionMatrix();
  };
  size(); addEventListener('resize', size);

  let raf = 0, visible = false, dealt = false, sheenT = 0;
  const kick = () => { if (!raf && visible) raf = requestAnimationFrame(loop); };
  new IntersectionObserver(([en]) => {
    visible = en.isIntersecting; inView = en.intersectionRatio > .35;
    if (visible && !dealt) { dealt = true; deal(); }
    kick();
  }, { threshold: [0, .35, .6] }).observe(cv);

  const clock = new T.Clock(), tmp = V(0, 0, 0), e3 = new T.Euler();
  function loop() {
    raf = 0;
    const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
    look.x += (lt.x - look.x) * .05; look.y += (lt.y - look.y) * .05;
    cam.position.copy(camBase).add(tmp.set(look.x * .7, -look.y * .35, 0)); cam.lookAt(LOOK);
    cam.updateMatrixWorld();
    camDir.set(0, 0, -1).applyQuaternion(cam.quaternion); camRight.set(1, 0, 0).applyQuaternion(cam.quaternion); camUp.set(0, 1, 0).applyQuaternion(cam.quaternion);
    table.rotation.z = t * (RM ? 0 : .01);

    for (const [c, a] of anims) {
      a.t += dt; if (a.t < 0) continue;
      const k = Math.min(1, a.t / a.dur); a.fn(k);
      if (k >= 1) { anims.delete(c); a.done && a.done(); }
    }

    // hover
    let h = null;
    if (pointerOn && state === 'fan' && !busy && drawn.length < N && can()) {
      ray.setFromCamera(ndc, cam);
      const hit = ray.intersectObjects(fan.flatMap(c => [c.front, c.back]), false)[0];
      h = hit ? hit.object.userData.card : null;
    }
    if (h !== hovered) { hovered = h; ui(); }

    let shownCard = null;
    cards.forEach(c => {
      c.hov += ((c === hovered ? 1 : 0) - c.hov) * Math.min(1, dt * 12);
      c.g.position.copy(c.st.p); c.g.position.y += .32 * c.hov; c.g.position.z += .38 * c.hov;
      c.g.quaternion.copy(c.st.q); c.g.scale.setScalar(c.st.s * (1 + .05 * c.hov));
      c.rim.material.opacity = c.hov * .9;
      e3.setFromQuaternion(c.st.q, 'YXZ');
      c.shadow.position.set(c.g.position.x, .004, c.g.position.z + .06 + c.g.position.y * .08);
      c.shadow.rotation.z = e3.y; c.shadow.scale.setScalar(1 + c.g.position.y * .35);
      c.shadow.material.opacity = Math.max(0, .55 - c.g.position.y * .16);
      if (c.glow > .01) shownCard = c;
    });
    if (shownCard) {
      glow.position.copy(shownCard.g.position).addScaledVector(camDir, .25);
      glow.scale.setScalar(3.6 * shownCard.st.s); glow.material.opacity = shownCard.glow;
    } else glow.material.opacity = 0;
    if (shown && shown.sheen.visible) { sheenT += dt; const u = sheenT * .42 % 1.4; shown.sheen.material.uniforms.pos.value = -.25 + u * 1.3; shown.sheen.material.uniforms.a.value = Math.min(1, sheenT * 2); }

    stepParticles(dt);
    renderer.render(scene, cam);
    const moving = anims.size || pAlpha.some(a => a > 0) || gsap.isTweening(flash.material) || (shown && !RM) || Math.abs(lt.x - look.x) > .001 || cards.some(c => c.hov > .002 && c.hov < .998);
    if (visible && !document.hidden && (moving || !RM)) raf = requestAnimationFrame(loop);
  }
  ui(); kick();
  document.addEventListener('visibilitychange', kick);
  return {
    // switch spread (only when nothing is drawn)
    setSpread(labels, lay) { LABELS = labels; N = labels.length; layout = LAYOUTS[lay]; ui(); },
    reset: () => shuffle(true), refresh: ui, get drawn() { return drawn.length; }, get state() { return state; },
  };
}
