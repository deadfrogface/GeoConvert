/**
 * Gemeinsame Konstanten: WGS84-Ellipsoid. Kein UI, keine Dateien.
 */
(function (global) {
  'use strict';

  const WGS84 = { a: 6378137, f: 1 / 298.257223563 };
  const DEG2RAD = Math.PI / 180;

  const api = { WGS84: WGS84, DEG2RAD: DEG2RAD };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else (global.GeoParts = global.GeoParts || {}).wgs84 = api;
})(typeof window !== 'undefined' ? window : this);
