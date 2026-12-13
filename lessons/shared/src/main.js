// Boot: build the scene from the page's elements, then show the first screen (or skip it for ?mode=).
(function () {
  const $ = (id) => document.getElementById(id);
  function urlMode() {
    try {
      const m = new URLSearchParams(window.location.search).get('mode');
      return m === 'teach' || m === 'learn' ? m : null;
    } catch (e) { return null; }
  }
  // A phone held sideways is only 320-430 px tall, too short for the lessons' layouts. There the page widens its layout
  // viewport so the lesson lays out SIDE_H px tall (the short laptop every lesson is checked at), and the phone scales it to
  // the screen: about 0.7, which a phone held at reading distance makes about as big as a laptop's. The scale never drops
  // below MIN_SCALE, so with the browser's bar showing the words stay readable and the layout is a little shorter instead.
  const SIDE_H = 530, MIN_SCALE = 0.68;
  const meta = document.querySelector('meta[name=viewport]');
  const UPRIGHT = meta ? meta.content : '';
  function fitSideways() {
    if (!meta || !window.matchMedia) return;
    const land = matchMedia('(orientation: landscape)').matches, coarse = matchMedia('(pointer: coarse)').matches;
    const sw = land ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height);
    const realH = innerHeight * sw / innerWidth; // the visible height in the screen's own px, whatever the layout width now
    let want = UPRIGHT;
    if (land && coarse && realH < SIDE_H) {
      const s = Math.max(MIN_SCALE, realH / SIDE_H), w = Math.round(sw / s);
      if (meta.content !== UPRIGHT && Math.abs(innerWidth - w) <= 2) return; // already there (rounding moves it by a pixel)
      want = `width=${w}, initial-scale=${+s.toFixed(4)}, viewport-fit=cover`;
    }
    if (meta.content !== want) meta.content = want;
  }
  fitSideways();
  window.addEventListener('resize', fitSideways);
  window.addEventListener('orientationchange', fitSideways);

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
