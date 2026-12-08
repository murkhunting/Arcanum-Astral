/* Hero astrolabe (option C, interaction unchanged: drag to spin, snap to sign, birth date turns the ring)
   + lantern from option B: a light under the pointer reveals inscriptions engraved in a hidden layer
   of the ring (element, ruler, degrees, constellations, motto) and the names of the planets. */
(() => {
  const A = window.ARC, RM = A.reduced();
  const EL = ['Fuego', 'Tierra', 'Aire', 'Agua'];
  const RU = ['Marte', 'Venus', 'Mercurio', 'Luna', 'Sol', 'Mercurio', 'Venus', 'Plutón', 'Júpiter', 'Saturno', 'Urano', 'Neptuno'];
  const DR = ['21 mar – 19 abr', '20 abr – 20 may', '21 may – 20 jun', '21 jun – 22 jul', '23 jul – 22 ago', '23 ago – 22 sep', '23 sep – 22 oct', '23 oct – 21 nov', '22 nov – 21 dic', '22 dic – 19 ene', '20 ene – 18 feb', '19 feb – 20 mar'];
  const GOLD = '#CDAA66', BONE = '#E9E2D2';

  let cur = 0;
  const show = i => {
    cur = ((i % 12) + 12) % 12;
    document.getElementById('sign').textContent = A.SIGNS[cur][0];
    document.getElementById('dates').textContent = DR[cur];
    document.getElementById('el').textContent = EL[cur % 4];
    document.getElementById('ru').textContent = RU[cur];
  };

  const cv = document.getElementById('astro');
  let renderer = null;
  try { renderer = window.THREE && new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { renderer = null; }
  if (!renderer) { show(A.sunSign().index); window.__turn = show; return; }

  const ADD = { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
  const T = THREE;
  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(38, 1, .1, 200);
  cam.position.set(0, 1.2, 11);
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

  // Armillary rings
  const gold = new T.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: .75 });
  const arms = [[2.5, .012, [0, 0, 0]], [2.2, .01, [Math.PI / 2, 0, .4]], [1.9, .01, [Math.PI / 2.6, .8, 0]], [3.85, .008, [0, 0, 0]]].map(([r, tb, rot]) => {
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
  const PL = [['Mercurio', '88 días'], ['Venus', '225 días'], ['Marte', '687 días'], ['Júpiter', '11,9 años'], ['Saturno', '29,5 años']];
  const tagBox = document.getElementById('tags');
  const mkTag = html => { const el = document.createElement('div'); el.className = 'tag glass'; el.innerHTML = html; tagBox.appendChild(el); return el; };
  const planets = [[.95, 1.6, .16], [1.35, 1.1, .2], [1.75, .8, .24], [2.2, .55, .3], [2.7, .36, .22]].map(([r, sp, s], i) => {
    const p = new T.Sprite(new T.SpriteMaterial({ map: dot, transparent: true, depthWrite: false, ...ADD }));
    p.scale.set(s, s, 1); inst.add(p);
    const orbit = new T.Mesh(new T.TorusGeometry(r, .004, 6, 160), new T.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: .28 }));
    orbit.rotation.x = Math.PI / 2; inst.add(orbit);
    return { p, r, sp, ph: i * 1.7, tag: mkTag(`${PL[i][0]} <i>· ${PL[i][1]}</i>`), vis: 0 };
  });
  const sunTag = { p: sun, tag: mkTag('Sol <i>· centro del sistema</i>'), vis: 0 };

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

  const size = () => {
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h;
    cam.position.z = w / h < 1 ? 13.2 : 11.4; inst.position.x = w > 1100 ? 1.05 : 0; inst.position.y = w / h < 1 ? 0 : -.15;
    cam.updateProjectionMatrix();
  };
  size(); addEventListener('resize', size);

  gsap.registerPlugin(ScrollTrigger);
  const dive = { p: 0 }, intro = { tilt: 0, spin: 0, s: 1 };
  ScrollTrigger.create({ trigger: '#hero', start: 'top top', end: 'bottom top', scrub: .6, onUpdate: s => { dive.p = s.progress; } });

  let visible = true, raf = 0;
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) kick(); }).observe(cv);
  const clock = new T.Clock(), v3 = new T.Vector3(), lw = new T.Vector3();
  let drift = 0;
  function loop() {
    raf = 0;
    const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime, m = RM ? 0 : 1;
    look.x += (lt.x - look.x) * .05; look.y += (lt.y - look.y) * .05;
    zring.rotation.z = st.z;
    arms[0].rotation.z = t * .05 * m; arms[1].rotation.y = t * .09 * m; arms[2].rotation.x = Math.PI / 2.6 + t * .07 * m; arms[3].rotation.z = -t * .02 * m;
    planets.forEach(o => { const a = o.ph + t * o.sp * .25 * m; o.p.position.set(Math.cos(a) * o.r, 0, Math.sin(a) * o.r); });
    sun.material.rotation = t * .04 * m;
    inst.rotation.y = look.x * .35 + intro.spin; inst.rotation.x = .42 + intro.tilt + look.y * .2 - dive.p * .35; inst.scale.setScalar(intro.s);
    cam.position.y = 1.2 - dive.p * 1.4; cam.lookAt(0, -dive.p * .6, 0);
    cam.zoom = 1 + dive.p * 1.6; cam.updateProjectionMatrix();
    stars.rotation.y = t * .004; sm.uniforms.t.value = t;

    // Lantern: follow the pointer over the instrument; otherwise drift slowly round the ring
    scene.updateMatrixWorld();
    let hitNow = null;
    if (pointerIn && !drag && performance.now() - lastMove < 4000) { ray.setFromCamera(ndc, cam); hitNow = ray.intersectObject(hidden, false)[0]; }
    if (hitNow) { lantern.tgt.copy(hitNow.uv); lantern.onT = 1; }
    else { drift += dt * (RM ? 0 : .22); lantern.tgt.set(.5 + Math.cos(drift) * .36, .5 + Math.sin(drift * 1.3) * .3); lantern.onT = .85; }
    lantern.hit.lerp(lantern.tgt, hitNow ? .2 : .05);
    lantern.on += (lantern.onT - lantern.on) * .08;
    hmat.uniforms.on.value = lantern.on;
    hidden.localToWorld(lw.set((lantern.hit.x * 2 - 1) * RO, (lantern.hit.y * 2 - 1) * RO, 0));

    renderer.render(scene, cam);

    // Planet and sun names: glass tags near the light
    const w = cv.clientWidth, h = cv.clientHeight;
    [...planets, sunTag].forEach(o => {
      o.p.getWorldPosition(v3);
      const near = v3.distanceTo(lw) < 1.15 && dive.p < .4;
      o.vis += ((near ? 1 : 0) - o.vis) * .12;
      v3.project(cam);
      o.tag.style.opacity = o.vis.toFixed(3);
      o.tag.style.transform = `translate(${((v3.x + 1) / 2 * w).toFixed(1)}px,${((1 - v3.y) / 2 * h).toFixed(1)}px)`;
    });

    if (visible && !document.hidden && (!RM || drag || gsap.isTweening(st) || gsap.isTweening(intro) || pointerIn)) raf = requestAnimationFrame(loop);
  }

  show(A.sunSign().index);
  drawRing(); drawHidden();
  const redraw = () => { drawRing(); drawHidden(); kick(); };
  Promise.all([document.fonts.load('700 64px "Cinzel Decorative"'), document.fonts.ready]).then(redraw, redraw);
  if (!RM) gsap.from(intro, { tilt: 1.1, spin: -.9, s: .55, duration: 2.8, ease: 'expo.out' });
  turnTo(cur, 3.2);
  kick();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
  addEventListener('pointermove', () => { if (RM) kick(); }, { passive: true });
  window.__turn = turnTo;
})();
