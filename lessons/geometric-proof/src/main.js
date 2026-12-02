// Boot: build the scene from the page's elements and start the player.
(function () {
  const $ = (id) => document.getElementById(id);
  function boot() {
    if (!Array.isArray(window.LESSON) || !window.LESSON.length) return; // nothing to play yet
    const scene = new E.Scene({ svg: $('stage'), world: $('world'), hud: $('hud'), labels: $('labels') });
    window.scene = scene;
    P.start(window.LESSON, scene, { next: $('next'), back: $('back'), caption: $('caption'), stageWrap: $('stage-wrap') });
  }
  const ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  Promise.race([ready, new Promise((r) => setTimeout(r, 800))]).then(boot);
})();
