// The map of the lesson: the contiguous United States turned upside down (south up, east left), the cities in play,
// and the distances between them. Pure geometry: a test checks the six mileages against the latitudes and longitudes.
// Scale: one world unit is 100 miles. x = -(lon + 96) * cos 39deg * 0.6917, y = -(lat - 39) * 0.6917.
(function (root) {
  const COS39 = Math.cos((39 * Math.PI) / 180), KM = 0.6917, EARTH = 3958.8;
  const project = (lat, lon) => [-(lon + 96) * COS39 * KM, -(lat - 39) * KM];
  const rad = (d) => (d * Math.PI) / 180;
  // the shortest way over the globe, in miles
  function greatCircle(a, b) {
    const dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
    return 2 * EARTH * Math.asin(Math.sqrt(h));
  }

  // the cities in play (named on the map) and the grey ones that only give the map its texture
  const PLAY = {
    sf: { name: 'San Francisco', lat: 37.77, lon: -122.42 },
    lv: { name: 'Las Vegas', lat: 36.17, lon: -115.14 },
    sfe: { name: 'Santa Fe', lat: 35.69, lon: -105.94 },
    stl: { name: 'St. Louis', lat: 38.63, lon: -90.2 },
    min: { name: 'Minneapolis', lat: 44.98, lon: -93.27 },
    den: { name: 'Denver', lat: 39.74, lon: -104.99 },
  };
  const CONTEXT = [
    [47.61, -122.33], [45.52, -122.68], [40.76, -111.89], [34.05, -118.24], [33.45, -112.07], [41.88, -87.63], [42.33, -83.05],
    [35.15, -90.05], [25.76, -80.19], [38.91, -77.04], [40.44, -80.0], [39.95, -75.17], [40.71, -74.0], [42.36, -71.06],
  ];
  // the coast and borders, clockwise from Cape Flattery: (latitude, longitude)
  const OUTLINE_LL = [
    [48.4, -124.7], [46.3, -124.0], [42.0, -124.2], [40.4, -124.4], [38.0, -123.0], [36.6, -121.9], [34.5, -120.5], [34.0, -118.5],
    [32.5, -117.1], [32.7, -114.7], [31.3, -111.1], [31.3, -108.2], [31.8, -106.5], [29.6, -104.4], [29.1, -103.2], [29.8, -101.4],
    [27.5, -99.5], [25.9, -97.4], [27.8, -97.4], [29.4, -94.8], [29.7, -93.3], [29.5, -92.0], [29.1, -90.2], [29.0, -89.2],
    [30.3, -88.7], [30.4, -87.0], [29.7, -85.3], [30.0, -84.0], [29.0, -82.8], [27.8, -82.7], [26.1, -81.8], [25.2, -81.1],
    [25.8, -80.1], [27.0, -80.1], [28.5, -80.6], [30.3, -81.4], [32.0, -80.9], [32.8, -79.9], [33.9, -78.0], [35.2, -75.5],
    [36.9, -76.0], [38.9, -74.9], [40.5, -74.0], [41.2, -72.0], [41.7, -70.0], [42.7, -70.7], [43.6, -70.2], [44.4, -68.2],
    [44.8, -67.0], [47.1, -67.8], [47.4, -69.2], [45.0, -71.5], [45.0, -74.7], [43.6, -76.2], [43.3, -79.1], [42.5, -79.3],
    [41.7, -83.5], [42.3, -83.1], [43.0, -82.4], [46.5, -84.4], [47.5, -87.5], [48.0, -89.6], [48.6, -93.4], [49.0, -95.2],
    [49.0, -123.0], [48.4, -123.2],
  ];

  const cities = {};
  for (const id in PLAY) cities[id] = Object.assign({ id, p: project(PLAY[id].lat, PLAY[id].lon) }, PLAY[id]);
  const context = CONTEXT.map(([lat, lon]) => project(lat, lon));
  const outline = OUTLINE_LL.map(([lat, lon]) => project(lat, lon));
  const dist = (a, b) => Math.round(greatCircle(cities[a], cities[b]));
  // the trips of the lesson, in miles, rounded as the lesson prints them
  const MILES = {
    sfLv: dist('sf', 'lv'), lvSfe: dist('lv', 'sfe'), sfSfe: dist('sf', 'sfe'),
    stlMin: dist('stl', 'min'), minDen: dist('min', 'den'), stlDen: dist('stl', 'den'),
  };

  const api = { project, greatCircle, cities, context, outline, MILES, EARTH };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MAP = api;
})(typeof window !== 'undefined' ? window : globalThis);
