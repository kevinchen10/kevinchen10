// The numbers of "The Protractor Postulate": the 3-degree landing on a scale drawing, degrees and minutes, and the
// difference of two coordinates. Pure maths: loads in the browser (window.LAND) and in Node (the tests).
(function (root) {
  const RAD = Math.PI / 180;
  const LAND = {};
  // the plane's height on a drawing where 1 inch stands for 1 mile: `miles` out at a descent of `deg`, in inches
  LAND.height = (miles, deg) => miles * Math.tan(deg * RAD);
  // inches on that drawing back to feet (1 inch = 1 mile = 5,280 feet)
  LAND.feet = (inches) => inches * 5280;
  // the measure of the angle between two rays, from their coordinates
  LAND.measure = (a, b) => Math.abs(a - b);
  // a measure in degrees as whole degrees and minutes (1 degree = 60 minutes)
  LAND.split = (deg) => { const t = Math.round(deg * 60 + 1e-9); return { d: Math.floor(t / 60), m: t % 60 }; };
  LAND.fmtFeet = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  if (typeof module !== 'undefined' && module.exports) module.exports = LAND;
  else root.LAND = LAND;
})(typeof window !== 'undefined' ? window : globalThis);
