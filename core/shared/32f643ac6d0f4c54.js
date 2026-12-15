/* src/keys.js */
// Key buttons: a black face drawn as a thin frame, standing on a base `d` px deep. A press drops the face onto the base at
// once; letting go springs it back up in 80 ms (--key-up in style.css). The lessons use the "always a key" look: the
// face and base are always drawn, there is no hover-only trace.
//
// FINAL API
//   KEY.html(labelHTML, cls?)   markup for a <button class="k ..."> (labelHTML is trusted, built by the shared code)
//   KEY.wire(root)              sizes every .k under root and keeps it sized (ResizeObserver)
//   KEY.down(els, dPx) / KEY.up(els)   move any elements (SVG or HTML) down by dPx and spring them back, with the CSS
//                               `translate` property, so an element's own transform (SVG attribute or style) is untouched.
//   HTML .k buttons are pressed by pointer and by Space/Enter on their own; scene widgets call down/up themselves.
(function (root) {
  const SVG = '<svg class="kf" aria-hidden="true" focusable="false"><path class="base"/><g class="face"><rect class="fr"/></g></svg>';
  const html = (labelHTML, cls) => `<button type="button" class="k${cls ? ' ' + cls : ''}"><span class="kl">${labelHTML}</span>${SVG}</button>`;
  const upMs = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--key-up')) || 80;

  // the face and the base in px, so the strokes stay one width at any size
  function size(b) {
    const svg = b.querySelector(':scope > .kf');
    if (!svg) return;
    const w = b.offsetWidth, h = b.offsetHeight, d = parseFloat(getComputedStyle(b).getPropertyValue('--d')) || 5;
    if (!w || !h) return;
    svg.setAttribute('viewBox', `0 0 ${w} ${h + d}`);
    const r = svg.querySelector('.fr'), x0 = 0.75, x1 = w - 0.75, y1 = h - 0.75;
    r.setAttribute('x', x0); r.setAttribute('y', 0.75);
    r.setAttribute('width', Math.max(0, w - 1.5)); r.setAttribute('height', Math.max(0, h - 1.5));
    svg.querySelector('.base').setAttribute('d', `M${x0} ${y1} V${y1 + d} H${x1} V${y1}`);
  }
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver((es) => { for (const e of es) size(e.target); }) : null;
  function wire(rootEl) {
    for (const b of (rootEl || document).querySelectorAll('.k')) {
      if (!b.querySelector(':scope > .kf')) b.insertAdjacentHTML('beforeend', SVG);
      size(b);
      if (ro) ro.observe(b);
    }
  }

  function down(els, d) {
    for (const el of els) {
      if (!el) continue;
      clearTimeout(el._keyT);
      el.style.setProperty('--kd', d + 'px');
      el.classList.remove('key-spring');
      el.classList.add('key-down');
    }
  }
  function up(els) {
    const ms = upMs();
    for (const el of els) {
      if (!el || !el.classList.contains('key-down')) continue;
      el.classList.remove('key-down');
      void el.getBoundingClientRect(); // restart the spring if it was already playing
      el.classList.add('key-spring');
      clearTimeout(el._keyT);
      el._keyT = setTimeout(() => el.classList.remove('key-spring'), ms + 40);
    }
  }

  // HTML keys press themselves
  const parts = (b) => [b.querySelector(':scope > .kf .face'), b.querySelector(':scope > .kl')];
  const depth = (b) => parseFloat(getComputedStyle(b).getPropertyValue('--d')) || 5;
  let held = null;
  const press = (b) => { if (b.disabled || b.getAttribute('aria-disabled') === 'true') return; held = b; b.classList.add('down'); down(parts(b), depth(b)); };
  const release = () => { if (!held) return; held.classList.remove('down'); up(parts(held)); held = null; };
  document.addEventListener('pointerdown', (e) => {
    const b = e.target && e.target.closest && e.target.closest('.k');
    if (b && (e.button === undefined || e.button === 0)) press(b);
  });
  document.addEventListener('pointerup', release);
  document.addEventListener('pointercancel', release);
  document.addEventListener('keydown', (e) => {
    const b = e.target && e.target.closest && e.target.closest('.k');
    if (b && (e.key === ' ' || e.key === 'Enter') && !e.repeat) press(b);
  });
  document.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') release(); });
  window.addEventListener('blur', release);

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { for (const b of document.querySelectorAll('.k')) size(b); });
  root.KEY = { html, wire, size, down, up };
})(window);

