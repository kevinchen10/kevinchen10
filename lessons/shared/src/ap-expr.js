// AP graph kit (expressions: parse, evaluate, compare): adds to window.AP. Inlined only into lessons whose lesson.config.json says "course": "ap".
(function (root) {
  const AP = root.AP || (root.AP = {});
  if (typeof module !== 'undefined' && module.exports) module.exports = AP;
})(typeof window !== 'undefined' ? window : globalThis);
