// The maths behind the lesson's four puzzles, kept apart from the drawing so tests can pin the numbers.
//   doors:    the lady-or-tiger signs and the king's rule (exactly one sign is true)
//   bridge:   13 cards, four suits, at most three of each suit
//   football: half-time 7 to 6 (Bears ahead), then points come 6 or 7 at a time, final 18 to 13
(function (root) {
  // ---------------------------------------------------------------- the two doors
  // Sign A: "A lady is in this room, and a tiger is in the other room."  True exactly when the lady is in room A.
  // Sign B: "One of these rooms holds a lady, and one holds a tiger."     True whichever room holds the lady.
  const signs = (lady) => ({ A: lady === 'A', B: true });
  const trueCount = (lady) => Object.values(signs(lady)).filter(Boolean).length;
  const fitsRule = (lady) => trueCount(lady) === 1; // the king: one sign is true and one is false
  const DOORS = ['A', 'B'];
  const ladyRooms = () => DOORS.filter(fitsRule);

  // ---------------------------------------------------------------- the bridge hand
  const BRIDGE = { cards: 13, suits: 4, perSuitCap: 3 };
  const bridgePlaces = () => BRIDGE.suits * BRIDGE.perSuitCap; // 12
  // deal the hand one card at a time into the first suit with room; returns the card number that has nowhere to go (or 0)
  const bridgeStuck = () => (BRIDGE.cards > bridgePlaces() ? bridgePlaces() + 1 : 0);

  // ---------------------------------------------------------------- the football game
  const GAME = { half: { bears: 7, packers: 6 }, final: [18, 13], steps: [6, 7] };
  // can n points be made from touchdowns (6) and touchdowns with a conversion (7)?
  function makeable(n, steps = GAME.steps) {
    if (n < 0) return false;
    for (let a = 0; a * steps[0] <= n; a++) if ((n - a * steps[0]) % steps[1] === 0) return true;
    return false;
  }
  // the whole numbers from 0 to hi that can be made, in order
  const makeableUpTo = (hi) => { const out = []; for (let n = 0; n <= hi; n++) if (makeable(n)) out.push(n); return out; };
  // if a team scored `total` in the game, how many second-half points did it need, and can that be made?
  const secondHalfNeeded = (team, total) => total - GAME.half[team];
  const canScore = (team, total) => makeable(secondHalfNeeded(team, total));
  // which team can have scored 18 (the larger final number)? exactly one answer
  function winner() {
    const big = Math.max(...GAME.final), small = Math.min(...GAME.final);
    const teams = Object.keys(GAME.half);
    return teams.filter((t) => canScore(t, big) && teams.filter((u) => u !== t).every((u) => canScore(u, small)));
  }

  const PUZ = { signs, trueCount, fitsRule, ladyRooms, BRIDGE, bridgePlaces, bridgeStuck, GAME, makeable, makeableUpTo, secondHalfNeeded, canScore, winner };
  if (typeof module !== 'undefined' && module.exports) module.exports = PUZ;
  else root.PUZ = PUZ;
})(typeof window !== 'undefined' ? window : globalThis);
