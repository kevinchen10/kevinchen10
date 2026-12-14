// summary-check's source test for a guess's option keys. A key passes when the lesson's source quotes it,
// or when the source plainly builds it in code: a number or a pair of numbers (ids from map indexes or
// String(v), or `${r}-${c}`), a word plus a number from a template (`c${i + 1}`), or an upper-case
// id the lesson lowers (id.toLowerCase()). Anything else is a key the lesson never makes: a typo.
export function keyInSource(key, src) {
  const k = String(key), quoted = (s) => [`'${s}'`, `"${s}"`, `\`${s}\``].some((x) => src.includes(x));
  if (quoted(k)) return true;
  if (/^\d+(-\d+)?$/.test(k)) return true;
  const m = k.match(/^([A-Za-z_]+)\d+$/);
  if (m && src.includes('`' + m[1] + '${')) return true;
  return k !== k.toUpperCase() && quoted(k.toUpperCase()) && src.includes('toLowerCase()');
}

// The guesses summary-check replays the lesson with: the right answer for each beat (the first one, when
// more than one is right), except the first guess, which is wrong when the beat has a wrong answer.
export function replayPicks(guesses) {
  return guesses.map((g, i) => {
    const rights = Array.isArray(g.right) ? g.right : [g.right], wrong = Object.keys(g.opts || {}).find((k) => !rights.includes(k));
    return { beat: g.beat, guess: i === 0 && wrong !== undefined ? wrong : rights[0] };
  });
}
