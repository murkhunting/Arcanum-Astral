// Home tarot section: a floating 3D deck of the 22 Major Arcana. The first time it comes into view it is shuffled
// (two riffles and a square-up), then it floats. Tap (or Enter/Space) draws the top card: it lifts, flips and lands
// upright beside the deck, facing the viewer; its name and meaning appear under it. The full reading lives on /tarot/.
import * as THREE from 'three';
import { gsap } from 'gsap';
import { face, back, cardCanvas } from '../lib/art.js';

export function initDeck({ canvas, majors, lang, onDraw, hint }) {
  const T = THREE, RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 50);
  cam.position.set(0, .2, 7.4); cam.lookAt(0, 0, 0);

  const W = 1.6, H = 2.64, D = .014, GAP = .024;
  const tex = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t; };
  const backC = cardCanvas(back(), null, 512), backTex = tex(backC.canvas);
  backC.ready.then(() => { backTex.needsUpdate = true; kick(); });
  const edge = new T.MeshBasicMaterial({ color: 0x8C7142 }), backMat = new T.MeshBasicMaterial({ map: backTex });
  const geo = new T.BoxGeometry(W, H, D);

  // soft gold glow behind the deck
  const gc = document.createElement('canvas'); gc.width = gc.height = 256;
  const gx = gc.getContext('2d'), gr = gx.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(205,170,102,.45)'); gr.addColorStop(.45, 'rgba(120,98,214,.16)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  gx.fillStyle = gr; gx.fillRect(0, 0, 256, 256);
  const glow = new T.Sprite(new T.SpriteMaterial({ map: tex(gc), transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
  glow.scale.set(7, 7, 1); glow.position.set(-.2, 0, -1.5); scene.add(glow);

  const rig = new T.Group(); scene.add(rig);           // follows the pointer
  const deck = new T.Group(); deck.position.x = -.95; deck.rotation.set(0, .3, 0); rig.add(deck);
  const SPOT = new T.Vector3(1.25, -.05, .3);           // where the drawn card lands (rig space)
  const faceY = () => Math.PI - Math.atan2(SPOT.x, cam.position.z - SPOT.z);   // flipped and turned to face the camera square-on

  let order = [], cards = [], shown = null, busy = true;   // busy until the opening shuffle ends
  const build = () => {
    cards.forEach(m => deck.remove(m)); cards = [];
    order = majors.map((_, i) => i).sort(() => Math.random() - .5);
    for (let i = 0; i < order.length; i++) {
      const m = new T.Mesh(geo, [edge, edge, edge, edge, backMat, backMat]);
      m.position.set((Math.random() - .5) * .025, (Math.random() - .5) * .025, -i * GAP);
      m.rotation.z = (Math.random() - .5) * .03;
      deck.add(m); cards.push(m);
    }
  };
  build();

  const faceTex = c => {
    const card = { arcana: 'major', motif: c.motif, name: { [lang]: c.name }, numeral: { [lang]: c.numeral } };
    const fc = cardCanvas(face(card, lang, false), { numeral: c.numeral, name: c.name.toUpperCase() }, 512);
    const t = tex(fc.canvas); return { t, ready: fc.ready.then(() => { t.needsUpdate = true; }) };
  };

  const dur = s => RM ? 0 : s;
  function draw() {
    if (busy) return;
    if (!cards.length) build();
    busy = true; hint?.classList.add('gone');
    const m = cards.shift(), c = majors[order.shift()];
    const { t, ready } = faceTex(c);
    m.material = [edge, edge, edge, edge, backMat, new T.MeshBasicMaterial({ map: t })];
    // move the card from deck space to rig space so it can travel freely
    rig.attach(m);
    if (shown) {
      const old = shown;
      gsap.to(old.position, { x: 3.4, y: -2.2, z: -1, duration: dur(.7), ease: 'power2.in' });
      gsap.to(old.rotation, { z: -.6, duration: dur(.7), ease: 'power2.in', onComplete: () => { rig.remove(old); old.material[5].map?.dispose(); } });
    }
    shown = m;
    ready.then(() => {
      const tl = gsap.timeline({ onComplete: () => { busy = false; }, onUpdate: kick });
      tl.to(m.position, { y: m.position.y + .9, z: m.position.z + 1.1, duration: dur(.45), ease: 'power2.out' })
        .to(m.rotation, { x: 0, y: faceY(), z: 0, duration: dur(.8), ease: 'power3.inOut' }, dur(.25))
        .to(m.position, { x: SPOT.x, y: SPOT.y, z: SPOT.z, duration: dur(.8), ease: 'power3.inOut' }, dur(.25))
        .call(() => onDraw?.(c), null, dur(.6));
      // the remaining deck settles forward
      cards.forEach((k, i) => gsap.to(k.position, { z: -i * GAP, duration: dur(.5), delay: dur(.3), ease: 'power2.out' }));
      kick();
    });
  }

  // pointer: tilt the whole rig a little, hover cursor on the deck
  const ray = new T.Raycaster(), ndc = new T.Vector2(), look = { x: 0, y: 0, tx: 0, ty: 0 };
  let hover = false;
  canvas.addEventListener('pointermove', e => {
    const b = canvas.getBoundingClientRect();
    ndc.set((e.clientX - b.left) / b.width * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
    look.tx = ndc.x; look.ty = ndc.y;
    ray.setFromCamera(ndc, cam); hover = ray.intersectObjects(cards.slice(0, 3), false).length > 0;
    canvas.style.cursor = hover ? 'pointer' : 'default'; kick();
  });
  canvas.addEventListener('pointerleave', () => { look.tx = look.ty = 0; hover = false; kick(); });
  canvas.addEventListener('click', () => draw());
  canvas.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); draw(); } });

  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h;
    cam.position.z = w / h < 1.1 ? 10.5 : 7.4; cam.updateProjectionMatrix(); kick();
  };
  let visible = false, raf = 0;
  const kick = () => { if (!raf && visible) raf = requestAnimationFrame(loop); };
  addEventListener('resize', size); size();
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }).observe(canvas);

  // Opening shuffle, once, when the deck is well in view: split in two halves, riffle them back together, twice,
  // then square the stack up. The deck can be drawn from only afterwards.
  function shuffle() {
    if (RM) { busy = false; hint?.classList.remove('wait'); return; }
    const n = cards.length, tl = gsap.timeline({ onUpdate: kick, onComplete: () => { busy = false; hint?.classList.remove('wait'); kick(); } });
    // The deck moves to the centre of the stage and faces the viewer while it is shuffled, so both halves stay in
    // frame. Cards only ever move within their own layer (no turn out of the card plane) and each one keeps a depth
    // of its own, so no card passes through another.
    const home = { x: deck.position.x, ry: deck.rotation.y };
    tl.to(deck.position, { x: 0, duration: .6, ease: 'power2.inOut' }, 0).to(deck.rotation, { y: 0, duration: .6, ease: 'power2.inOut' }, 0);
    const riffle = (at, spread) => {
      // split: even cards to the left half, odd cards to the right; each half keeps the cards' order in depth
      cards.forEach((m, i) => {
        const side = i % 2 ? 1 : -1;
        tl.to(m.position, { x: side * spread, y: .1, z: -i * GAP, duration: .45, ease: 'power2.inOut' }, at);
        tl.to(m.rotation, { z: side * -.05, duration: .45, ease: 'power2.inOut' }, at);
      });
      // riffle: from the bottom up, the halves drop one card each in turn onto the middle pile
      cards.forEach((m, i) => {
        const t0 = at + .6 + (n - 1 - i) * .035;
        tl.to(m.position, { x: (Math.random() - .5) * .02, y: 0, duration: .22, ease: 'power2.in' }, t0);
        tl.to(m.rotation, { z: (Math.random() - .5) * .02, duration: .22, ease: 'power2.in' }, t0);
      });
      return at + .6 + n * .035 + .25;
    };
    let t = riffle(.35, 1); t = riffle(t + .1, 1);
    // square up, then back to its resting spot beside the space where drawn cards land
    tl.to(deck.scale, { x: 1.03, y: 1.03, duration: .14, ease: 'power2.out' }, t).to(deck.scale, { x: 1, y: 1, duration: .5, ease: 'elastic.out(1,.5)' })
      .to(deck.position, { x: home.x, duration: .8, ease: 'power3.inOut' }, t + .3).to(deck.rotation, { y: home.ry, duration: .8, ease: 'power3.inOut' }, t + .3);
  }
  hint?.classList.add('wait');
  const io = new IntersectionObserver(([e]) => { if (e.intersectionRatio >= .5) { io.disconnect(); shuffle(); } }, { threshold: [.5] });
  io.observe(canvas);
  const clock = new T.Clock();
  function loop() {
    raf = 0;
    const t = clock.getElapsedTime(), m = RM ? 0 : 1;
    look.x += (look.tx - look.x) * .06; look.y += (look.ty - look.y) * .06;
    rig.rotation.y = look.x * .12; rig.rotation.x = -look.y * .07;
    deck.position.y = Math.sin(t * .9) * .08 * m + (hover && !busy ? .06 : 0);
    if (cards[0] && !busy) cards[0].position.y += (((hover ? .12 : 0)) - cards[0].position.y) * .15;
    if (shown && !busy) shown.position.y = SPOT.y + Math.sin(t * 1.1 + 1) * .06 * m;
    glow.material.opacity = .85 + Math.sin(t * .7) * .15 * m;
    renderer.render(scene, cam);
    if (visible && !document.hidden && (!RM || busy || Math.abs(look.tx - look.x) > .001)) raf = requestAnimationFrame(loop);
  }
  document.addEventListener('visibilitychange', kick);
  return { draw };
}
