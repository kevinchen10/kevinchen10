// Version 1 of the daily game (play/v1/, a prebuilt bundle that is left exactly as built): its end
// screen gets a simulated rank and a way to play again. tools/build-site.mjs puts this file inline at
// the end of play/v1/index.html (so the page's CSP hashes it) with v1-rank.css in its <head>.
//
// The rank. The game's end screen draws a curve of today's scores, a normal curve (mean 350, sd 65,
// cut to 0..800, the bundle's BE()), and says "You did better than X% of players today!". There is no
// one to rank against yet, so the rank is against a simulated field: 300 to 500 totals drawn from that
// same curve, seeded by the day (the same field for everyone on a given day). The field is stratified
// (one total from each of n equal slices of the curve), so its share below a score is the curve's to
// within 1/n, and the percentage shown is the game's own (same formula), so the line agrees with the
// curve above it: "#N of M · better than X% of players".
//
// Play again. The end screen gets "Play again for practice". The first finished run of the day is
// today's run: before a practice run starts, it is kept under 'quantl:v1:run:<day>' and the game's
// own ?reset starts the day afresh. A practice run's end screen then says "Practice run. Today's run:
// T, #N of M". On a later day the kept run goes back under the game's own key, so the game's history
// ("You vs you") shows today's run, not the last practice run.
(function () {
  'use strict';
  var RUN = 'quantl:v1:run:';
  var DAYKEY = 'quantl:day:';
  var DATE = /^\d{4}-\d{2}-\d{2}$/;
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var localDay = function () { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var params = new URLSearchParams(location.search);
  var urlDay = function (k) { var v = params.get(k); return v && DATE.test(v) ? v : null; };
  // the day the game plays: an archive day (?play=), a set day (?day=), else today where the player is
  var dayShown = function () { return urlDay('play') || urlDay('day') || localDay(); };
  var store = null;
  try { store = window.localStorage; store.getItem('quantl:muted'); } catch (e) { store = null; }
  var get = function (k) { try { return store ? store.getItem(k) : null; } catch (e) { return null; } };
  var set = function (k, v) { try { if (store) store.setItem(k, v); } catch (e) { /* full or blocked */ } };
  var del = function (k) { try { if (store) store.removeItem(k); } catch (e) { /* blocked */ } };
  var parse = function (s) { try { return JSON.parse(s); } catch (e) { return null; } };

  // a finished day's total, as the game counts it (gC): the six scores, plus 5 for each link (two
  // rounds in a row of 70 or more). null unless all six rounds are done.
  function total(state) {
    if (!state || state.v !== 1 || !Array.isArray(state.rounds) || state.rounds.length !== 6) return null;
    var s = [];
    for (var i = 0; i < 6; i++) {
      var r = state.rounds[i];
      if (!r || typeof r.score !== 'number' || !isFinite(r.score)) return null;
      s.push(r.score);
    }
    var t = 0;
    for (var j = 0; j < 6; j++) t += s[j];
    for (var k = 1; k < 6; k++) if (s[k] >= 70 && s[k - 1] >= 70) t += 5;
    return t;
  }

  // the game's curve (RE(350, 65, 0, 800)) with its own erf, so the percentage is the game's to the digit
  function erf(x) {
    var s = x < 0 ? -1 : 1, a = Math.abs(x), t = 1 / (1 + 0.3275911 * a);
    return s * (1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a));
  }
  var PHI = function (z) { return 0.5 * (1 + erf(z / Math.SQRT2)); };
  var MEAN = 350, SD = 65, LO = 0, HI = 800;
  var P0 = PHI((LO - MEAN) / SD), PW = PHI((HI - MEAN) / SD) - P0;
  var cdf = function (x) { return x <= LO ? 0 : x >= HI ? 1 : (PHI((x - MEAN) / SD) - P0) / PW; };
  var better = function (x) { return Math.min(99, Math.max(1, Math.round(100 * cdf(x)))); };
  function quantile(p) {
    var a = LO, b = HI;
    for (var i = 0; i < 40; i++) { var m = (a + b) / 2; if (cdf(m) < p) a = m; else b = m; }
    return (a + b) / 2;
  }

  // the day's simulated field: FNV-1a of the day seeds mulberry32
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hash(s) {
    var h = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return h >>> 0;
  }
  var fields = {};
  function field(day) {
    if (fields[day]) return fields[day];
    var r = rng(hash('quantl:v1:sample|' + day)), n = 300 + Math.floor(r() * 201), out = [];
    for (var i = 0; i < n; i++) out.push(Math.round(quantile((i + r()) / n)));
    return (fields[day] = out);
  }
  function rank(day, t) {
    var f = field(day), above = 0;
    for (var i = 0; i < f.length; i++) if (f[i] > t) above++;
    return { rank: above + 1, of: f.length + 1, better: better(t) };
  }
  var n0 = function (x) { return x.toLocaleString('en-US'); };

  // a run kept for practice goes back under the game's key once its day is past (not the day being played)
  try {
    if (store) {
      var today = localDay(), keys = [];
      for (var i = 0; i < store.length; i++) { var k = store.key(i); if (k && k.indexOf(RUN) === 0) keys.push(k); }
      keys.forEach(function (k) {
        var d = k.slice(RUN.length), kept = parse(get(k));
        if (!DATE.test(d) || d >= today || d === urlDay('play') || d === urlDay('day')) return;
        if (kept && kept.state && total(kept.state) !== null) set(DAYKEY + d, JSON.stringify(kept.state));
        del(k);
      });
    }
  } catch (e) { /* storage blocked */ }

  // the end screen: the game's "Copy result" button, and its Monthly Teasers / More row
  function atEnd() {
    var p = document.getElementById('primary');
    return p && !p.hidden && /^(Copy result|Copied)/.test(p.textContent) && document.querySelector('#controls > .share-actions');
  }
  function add() {
    if (document.getElementById('quantl-v1-rank') || !atEnd()) return;
    var day = dayShown(), state = parse(get(DAYKEY + day)), t = total(state);
    if (t === null) return;
    var kept = parse(get(RUN + day)), keptT = kept ? total(kept.state) : null;
    var practice = keptT !== null;
    var runT = practice ? keptT : t, r = rank(day, runT);
    var line = document.createElement('p');
    line.id = 'quantl-v1-rank';
    line.className = 'quantl-rank';
    var num = '<span class="qr-n">#' + n0(r.rank) + '</span> of ' + n0(r.of);
    line.innerHTML = practice
      ? 'Practice run. Today’s run: ' + n0(runT) + ', ' + num
      : num + ' <span class="qr-sep">·</span> better than <span class="qr-n">' + r.better + '%</span> of players';
    var row = document.querySelector('#controls > .share-actions');
    row.parentNode.insertBefore(line, row);
    var again = document.createElement('button');
    again.id = 'quantl-v1-again'; again.type = 'button'; again.className = 'ghost';
    again.textContent = 'Play again for practice';
    again.addEventListener('click', function () {
      // keep today's run (the first finished one) before the game starts the day afresh
      if (!practice) set(RUN + day, JSON.stringify({ v: 1, day: day, state: state }));
      var q = location.search;
      location.assign(location.pathname + (params.has('reset') ? q : q ? q + '&reset' : '?reset') + location.hash);
    });
    row.insertBefore(again, row.firstChild);
  }
  new MutationObserver(add).observe(document.documentElement, { childList: true, subtree: true });
  add();
})();
