// Boot: build the scene from the page's elements, then show the first screen (or skip it for ?mode=).
(function () {
  const $ = (id) => document.getElementById(id);
  function urlMode() {
    try {
      const m = new URLSearchParams(window.location.search).get('mode');
      return m === 'teach' || m === 'learn' ? m : null;
    } catch (e) { return null; }
  }
  function boot() {
    const lesson = window.LESSON;
    if (!lesson || !Array.isArray(lesson.beats) || !lesson.beats.length) return; // nothing to play yet
    const scene = new E.Scene({ svg: $('stage'), world: $('world'), hud: $('hud'), labels: $('labels') });
    window.scene = scene;
    const dom = {
      next: $('next'), back: $('back'), caption: $('caption'), direction: $('direction'), progress: document.querySelector('#progress i'),
      modeLabel: $('mode-label'), stageWrap: $('stage-wrap'),
    };
    const begin = (mode) => {
      for (const id of ['back', 'next', 'mode-label']) $(id).inert = false;
      P.modeStore.set(mode); P.start(lesson.beats, scene, dom, mode); };
    const fromUrl = urlMode();
    if (fromUrl) { begin(fromUrl); return; }
    // No mode in the link: always ask. The remembered mode only marks the button used last time.
    const last = P.modeStore.get();
    const buttons = [...document.querySelectorAll('#chooser button[data-mode]')];
    let started = false;
    const pick = (mode) => { if (started) return; started = true; begin(mode); };
    for (const b of buttons) {
      if (b.dataset.mode === last) b.classList.add('last');
      b.addEventListener('click', () => pick(b.dataset.mode));
    }
    // focus the last-used button (else Teach) so Enter picks it; a clicker's Page Down does too
    if (window.KEY) KEY.wire(document.getElementById('chooser'));
    const first = buttons.find((b) => b.dataset.mode === last) || buttons.find((b) => b.dataset.mode === 'teach') || buttons[0];
    if (first) first.focus();
    document.addEventListener('keydown', (e) => {
      if (started || (e.key !== 'PageDown' && e.key !== 'ArrowRight')) return;
      const b = buttons.includes(document.activeElement) ? document.activeElement : first;
      if (b) { e.preventDefault(); pick(b.dataset.mode); }
    });
  }
  const ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  Promise.race([ready, new Promise((r) => setTimeout(r, 800))]).then(boot);
})();
