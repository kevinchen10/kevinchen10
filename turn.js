// The turn card. On a phone held upright, Learn, its timeline and the lessons ask to be turned sideways: a card
// covers the page with the Swing + protractor scene. The course line swings about Geometry so that it stays level
// with the ground as the phone turns, and a protractor fixed to the phone reads the turn, 0° up to a right angle.
// "Can't turn? Keep it upright" hides the card on that phone (the pages' upright layouts take over) until the phone
// is next seen sideways.
//
// A phone: a coarse pointer, a screen whose shorter side is at most 520 px and whose longer side is at least 700 px
// (phones narrower than 700 px sideways keep the upright site). Upright: the (orientation: portrait) media query.
//
// window.QuantLTurn:
//   isPhone(), upright(), applies()  (applies: a phone, and not kept upright)
//   setActive(on)   while on, the card covers the page whenever applies() and upright()
//   enter()         the Learn tap on home: the scene plays over home until the phone turns. Call it inside the click
//                   handler (it asks for the motion sensor first, where the browser asks). Resolves 'turned',
//                   'upright' (keep upright) or 'home' (the card's home link); the card is gone by then.
//   land(anchor)    after a turn: a quarter protractor at the anchor's center finishes the reading up to 90°, then goes.
// <script src=".../turn.js" data-turn="lesson"> calls setActive(true) at once; data-turn="site" leaves it to site.js.
(() => {
  'use strict';
  if (window.QuantLTurn) return;
  const KEY = 'quantl-keep-upright';
  const BLUE = '#58C4DD';
  const CAP_SENSOR = 'Turn your phone sideways: the protractor measures it.';
  const CAP_NONE = 'Turn your phone sideways.';
  const CAP_HINT = 'Rotation lock on? Switch it off, or keep it upright.';
  const kind = (document.currentScript && document.currentScript.dataset.turn) || 'site';

  const mq = q => { try { return matchMedia(q); } catch (e) { return { matches: false }; } };
  const portrait = mq('(orientation: portrait)'), coarse = mq('(pointer: coarse)'), reduce = mq('(prefers-reduced-motion: reduce)');
  const now = () => performance.now() / 1000;
  const seg = (a, t0, t1) => Math.min(1, Math.max(0, (a - t0) / (t1 - t0)));
  const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const f = n => (Math.round(n * 10) / 10).toString();

  /* ---- who it is for ---- */
  function isPhone() {
    const a = Math.min(screen.width, screen.height), b = Math.max(screen.width, screen.height);
    return !!coarse.matches && a > 0 && a <= 520 && b >= 700;
  }
  const upright = () => !!portrait.matches;
  // the keep-upright choice: on the phone (storage), or for this page when storage is refused
  let keptHere = false;
  function kept() { try { return localStorage.getItem(KEY) === '1' || keptHere; } catch (e) { return keptHere; } }
  function keep(on) { keptHere = on; try { if (on) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY); } catch (e) {} }
  const applies = () => isPhone() && !kept();

  /* ---- the motion sensor: the phone's turn in the plane of its screen ---- */
  let sensor = null;   // { v: 0..90, dir: 'ccw' | 'cw' } from the latest reading with numbers
  let asked = false;
  addEventListener('deviceorientation', e => {
    if (e.beta == null || e.gamma == null) return;
    const b = e.beta * Math.PI / 180, g = e.gamma * Math.PI / 180;
    // a phone lying flat (screen within 30° of level) has no turn in the plane of its screen: small tilts swing the angle wildly
    if (Math.hypot(Math.sin(b), Math.cos(b) * Math.sin(g)) < 0.5) return;
    const raw = Math.atan2(-Math.cos(b) * Math.sin(g), Math.sin(b)) * 180 / Math.PI;
    if (!Number.isFinite(raw)) return;
    sensor = { v: Math.min(90, Math.abs(raw)), dir: raw < 0 ? 'cw' : 'ccw' };
  });
  function ask() {
    if (asked) return;
    try {
      if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        asked = true;
        DeviceOrientationEvent.requestPermission().catch(() => {});
      }
    } catch (e) {}
  }

  /* ---- drawing (the glass is 390 by 844) ---- */
  const txt = (x, y, s, fs, fill, op = 1) => `<text x="${f(x)}" y="${f(y)}" font-size="${fs}" fill="${fill}" fill-opacity="${op.toFixed(3)}" text-anchor="middle">${s}</text>`;
  function phoneIcon(cx, cy, k) {
    const w = 40 * k, h = 70 * k;
    return `<path d="M${f(cx + 46 * k)} ${f(cy - 30 * k)}A${f(56 * k)} ${f(56 * k)} 0 0 1 ${f(cx + 30 * k)} ${f(cy + 46 * k)}" fill="none" stroke="${BLUE}" stroke-width="1.6" stroke-linecap="round"/>`
      + `<path d="M${f(cx + 24 * k)} ${f(cy + 38 * k)}L${f(cx + 30 * k)} ${f(cy + 46 * k)}L${f(cx + 39 * k)} ${f(cy + 41 * k)}" fill="none" stroke="${BLUE}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`
      + `<rect x="${f(cx - w / 2)}" y="${f(cy - h / 2)}" width="${f(w)}" height="${f(h)}" rx="${f(7 * k)}" fill="none" stroke="#fff" stroke-width="1.6"/>`
      + `<path d="M${f(cx - 6 * k)} ${f(cy - h / 2 + 5 * k)}H${f(cx + 6 * k)}" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>`;
  }
  // the scene at a turn of v degrees; cw mirrors it left to right (the words are placed, not mirrored)
  function scene(v, dir, intro, capOp) {
    const X = dir === 'cw' ? x => 390 - x : x => x;
    const g = v / 90, cx = 112 + 83 * g, cy = 380 - 158 * g, sp = 62 + 56 * g, end = (4.55 - 0.25 * g) * sp; // end: the arrow stops above the caption
    const R = (72 + 46 * g) * (0.55 + 0.45 * intro), e = v * Math.PI / 180;
    let shapes = '', words = '';
    // the protractor, under the line it measures: 0 where the line starts, 90 straight down
    shapes += `<path d="M${f(cx - R)} ${f(cy)}A${f(R)} ${f(R)} 0 0 0 ${f(cx + R)} ${f(cy)}" fill="none" stroke="#888" stroke-width="1.4"/><path d="M${f(cx - R)} ${f(cy)}H${f(cx + R)}" stroke="#888" stroke-width="1" stroke-opacity=".6"/>`;
    for (let a = 0; a <= 180; a += 10) {
      const q = a * Math.PI / 180, r1 = a % 30 ? R - 8 : R - 15;
      shapes += `<path d="M${f(cx + R * Math.cos(q))} ${f(cy + R * Math.sin(q))}L${f(cx + r1 * Math.cos(q))} ${f(cy + r1 * Math.sin(q))}" stroke="#888" stroke-width="1.2"/>`;
      if (a % 30 === 0) words += txt(X(cx + (R + 17) * Math.cos(q) + (a === 90 ? 14 : 0)), cy + (R + 17) * Math.sin(q) + 5, `${a}`, 13, '#888', intro);
    }
    const r0 = 0.56 * R;
    if (v > 0.5) shapes += `<path d="M${f(cx)} ${f(cy)}L${f(cx + r0)} ${f(cy)}A${f(r0)} ${f(r0)} 0 0 1 ${f(cx + r0 * Math.cos(e))} ${f(cy + r0 * Math.sin(e))}Z" fill="${BLUE}" fill-opacity=".16" stroke="${BLUE}" stroke-width="1.4"/>`;
    if (v >= 89.5) shapes += `<path d="M${f(cx + 16)} ${f(cy)}V${f(cy + 16)}H${f(cx)}" fill="none" stroke="#fff" stroke-width="1.4"/>`;
    words += txt(X(cx + 0.78 * R * Math.cos(e / 2)), cy + 0.78 * R * Math.sin(e / 2) + 7, `${Math.round(v)}°`, 22, BLUE, intro);
    // the course line, swung about Geometry
    shapes += `<g transform="translate(${f(cx)} ${f(cy)}) rotate(${f(v)})"><path d="M${f(-1.2 * sp)} 0H${f(end - 3)}M${f(end - 13)} -7L${f(end - 3)} 0L${f(end - 13)} 7" fill="none" stroke="#888" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`;
    for (let i = 0; i < 6; i++) {
      const x = (i - 1) * sp, r = 5.5 + 1.5 * g, geo = i === 1;
      shapes += `<path d="M${f(x)} -8V8" stroke="#888" stroke-width="1.5"/><circle cx="${f(x)}" cy="0" r="${f(r)}" fill="${geo ? BLUE : '#0e0e0e'}" stroke="${geo ? BLUE : '#777'}" stroke-width="1.5"/>`;
    }
    shapes += '</g>';
    const mirror = dir === 'cw' ? ' transform="matrix(-1 0 0 1 390 0)"' : '';
    return `<g opacity="${intro.toFixed(3)}"><g${mirror}>${shapes}</g>${words}</g><g opacity="${capOp.toFixed(3)}">${phoneIcon(330, 790, 0.62)}</g>`;
  }

  /* ---- the card ---- */
  let cardEl = null, cardMode = null, t0 = 0, highSince = null, lastV = 0, lastDir = 'ccw', raf = 0;
  let entering = null;   // { promise, resolve } while the Learn tap's scene plays
  let active = false;
  function homeHref() {
    if (kind === 'lesson') return /\/index\.html$/.test(location.pathname) ? '../../index.html' : '../../';
    return location.pathname + location.search;
  }
  function build() {
    const el = document.createElement('div');
    el.id = 'qt-card';
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'qt-cap');
    const home = document.createElement('a');
    home.id = 'qt-home'; home.href = homeHref(); home.textContent = '‹ QuantL home';
    home.addEventListener('click', e => { if (cardMode === 'enter') { e.preventDefault(); finish('home'); } });
    const glass = document.createElement('div'); glass.id = 'qt-glass';
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.id = 'qt-scene'; svg.setAttribute('viewBox', '0 0 390 844'); svg.setAttribute('preserveAspectRatio', 'xMidYMid meet'); svg.setAttribute('aria-hidden', 'true');
    glass.appendChild(svg);
    const foot = document.createElement('div'); foot.id = 'qt-foot';
    const cap = document.createElement('p'); cap.id = 'qt-cap';
    const up = document.createElement('button'); up.id = 'qt-upright'; up.type = 'button'; up.textContent = 'Can’t turn? Keep it upright';
    up.addEventListener('click', e => { e.stopPropagation(); keep(true); if (cardMode === 'enter') finish('upright'); else hide(); });
    foot.append(cap, up);
    el.append(glass, home, foot);
    // a tap on the card asks for the motion sensor, where the browser asks and has not been asked
    el.addEventListener('click', e => { if (!e.target.closest('a,button')) ask(); });
    return el;
  }
  function show(mode) {
    if (cardEl) { cardMode = mode; return; }
    cardEl = build(); cardMode = mode; t0 = now(); highSince = null;
    document.body.appendChild(cardEl);
    draw();
  }
  function hide() {
    if (cardEl) { cardEl.remove(); cardEl = null; cardMode = null; }
  }
  function finish(result) {
    hide();
    const e = entering; entering = null;
    if (e) e.resolve(result);
  }
  // the turn shown now: { v, dir, state }
  function reading(t) {
    if (reduce.matches) return { v: 90, dir: 'ccw', state: 'still' };
    if (sensor) {
      const T = now();
      if (sensor.v >= 80) { if (highSince == null) highSince = T; } else highSince = null;
      return { v: sensor.v, dir: sensor.dir, state: highSince != null && T - highSince >= 1.5 ? 'hint' : 'follow' };
    }
    highSince = null;
    const c = (t % 4) / 4;
    return { v: 90 * (ease(seg(c, 0.08, 0.45)) - ease(seg(c, 0.78, 0.98))), dir: 'ccw', state: 'swing' };
  }
  function draw() {
    raf = 0;
    if (cardEl) {
      const t = now() - t0, r = reading(t), intro = r.state === 'still' ? 1 : ease(seg(t, 0.05, 0.55));
      lastV = r.v; lastDir = r.dir;
      const capText = r.state === 'follow' ? CAP_SENSOR : r.state === 'hint' ? CAP_HINT : CAP_NONE;
      const capOp = r.state === 'follow' ? seg(t, 0.5, 0.9) * (1 - seg(r.v, 6, 22)) : r.state === 'still' ? 1 : seg(t, 0.4, 0.8);
      cardEl.dataset.state = r.state; cardEl.dataset.dir = r.dir; cardEl.dataset.angle = String(Math.round(r.v));
      const cap = cardEl.querySelector('#qt-cap');
      if (cap.textContent !== capText) cap.textContent = capText;
      cap.style.opacity = capOp.toFixed(3);
      cardEl.querySelector('#qt-scene').innerHTML = scene(r.v, r.dir, intro, capOp);
    }
    drawLand();
    if ((cardEl && !reduce.matches) || landEl) raf = requestAnimationFrame(draw);
  }

  /* ---- landing: a quarter protractor at Geometry finishes the reading ---- */
  let landEl = null, land0 = 0, landA0 = 70, landDir = 'ccw', landAnchor = null;
  function land(anchor) {
    stopLand();
    if (reduce.matches || !anchor) return;
    landAnchor = anchor; land0 = now();
    landEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    landEl.id = 'qt-land'; landEl.setAttribute('width', '200'); landEl.setAttribute('height', '200'); landEl.setAttribute('viewBox', '0 0 200 200'); landEl.setAttribute('aria-hidden', 'true');
    document.body.appendChild(landEl);
    if (!raf) raf = requestAnimationFrame(draw);
  }
  function stopLand() { if (landEl) { landEl.remove(); landEl = null; landAnchor = null; } }
  function drawLand() {
    if (!landEl) return;
    const k = now() - land0;
    if (k > 2.4 || !landAnchor.isConnected) { stopLand(); return; }
    const b = landAnchor.getBoundingClientRect();
    landEl.style.transform = `translate(${f(b.left + b.width / 2 - 100)}px,${f(b.top + b.height / 2 - 100)}px)`;
    const r = landA0 + (90 - landA0) * ease(seg(k, 0.45, 0.95)), op = seg(k, 0.25, 0.45) * (1 - seg(k, 1.9, 2.4));
    const s = landDir === 'cw' ? -1 : 1, cx = 100, cy = 100, R = 74, q = r * Math.PI / 180, r0 = 46;
    // the reading runs from straight up (where the phone's side was) round to the line
    let out = `<g opacity="${op.toFixed(3)}"><path d="M${cx} ${cy - R}A${R} ${R} 0 0 ${s > 0 ? 1 : 0} ${cx + s * R} ${cy}" fill="none" stroke="#888" stroke-width="1.4"/>`;
    for (let a = 0; a <= 90; a += 10) {
      const z = a * Math.PI / 180, r1 = a % 30 ? R - 8 : R - 14;
      out += `<path d="M${f(cx + s * R * Math.sin(z))} ${f(cy - R * Math.cos(z))}L${f(cx + s * r1 * Math.sin(z))} ${f(cy - r1 * Math.cos(z))}" stroke="#888" stroke-width="1.2"/>`;
    }
    out += `<path d="M${cx} ${cy}L${cx} ${cy - r0}A${r0} ${r0} 0 0 ${s > 0 ? 1 : 0} ${f(cx + s * r0 * Math.sin(q))} ${f(cy - r0 * Math.cos(q))}Z" fill="${BLUE}" fill-opacity=".16" stroke="${BLUE}" stroke-width="1.4"/>`;
    if (r >= 89.5) out += `<path d="M${cx} ${cy - 14}H${cx + s * 14}V${cy}" fill="none" stroke="#fff" stroke-width="1.4"/>`;
    out += `<text x="${f(cx + s * (62 * Math.sin(q / 2) + 6))}" y="${f(cy - 62 * Math.cos(q / 2) + 2)}" font-size="20" fill="${BLUE}" text-anchor="${s > 0 ? 'start' : 'end'}">${Math.round(r)}°</text></g>`;
    landEl.innerHTML = out;
  }

  /* ---- what shows when ---- */
  function sync() {
    if (cardMode === 'enter') return;
    if (active && applies() && upright()) show('card');
    else if (cardMode === 'card') hide();
  }
  function onOrientation() {
    if (!upright()) {
      if (isPhone()) keep(false);   // a phone that turns has shown it can: the card comes back next time it is upright
      if (cardMode === 'enter') {
        landA0 = sensor ? Math.min(90, sensor.v) : 70; landDir = sensor ? sensor.dir : lastDir;
        finish('turned');
      }
    } else stopLand();
    sync();
  }
  try { portrait.addEventListener('change', onOrientation); } catch (e) { try { portrait.addListener(onOrientation); } catch (e2) {} }
  if (isPhone() && !upright()) keep(false);

  function setActive(on) { active = !!on; sync(); }
  function enter() {
    if (entering) return entering.promise;
    ask();
    let resolve;
    const promise = new Promise(r => { resolve = r; });
    entering = { promise, resolve };
    show('enter');
    return promise;
  }

  window.QuantLTurn = Object.freeze({ isPhone, upright, applies, setActive, enter, land });
  if (kind === 'lesson') setActive(true);
})();
