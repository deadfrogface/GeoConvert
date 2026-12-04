/**
 * Format: UTM (WGS84, Formeln nach USGS). Vertrag wie dd.js.
 */
(function (global) {
  'use strict';

  const W = typeof module !== 'undefined' && module.exports ? require('../shared/wgs84') : global.GeoParts.wgs84;
  const WGS84 = W.WGS84;
  const DEG2RAD = W.DEG2RAD;
  const UTM_K0 = 0.9996;
  const UTM_FE = 500000;
  const UTM_FN_NORTH = 0;
  const UTM_FN_SOUTH = 10000000;

  function toRad(deg) {
    return deg * DEG2RAD;
  }

  /** UTM-Zone aus Längengrad (1-60). */
  function getZone(lon) {
    return Math.floor((lon + 180) / 6) + 1;
  }

  /** Zentralmeridian der Zone in Grad. */
  function getCentralMeridian(zone) {
    return (zone - 1) * 6 - 180 + 3;
  }

  /** Meridianbogen vom Äquator bis lat (Meter). */
  function meridianArc(latRad) {
    const a = WGS84.a;
    const f = WGS84.f;
    const e2 = 2 * f - f * f;
    const e4 = e2 * e2;
    const e6 = e4 * e2;

    const c0 = 1 - e2 / 4 - (3 * e4) / 64 - (5 * e6) / 256;
    const c2 = (3 * e2) / 8 + (3 * e4) / 32 + (45 * e6) / 1024;
    const c4 = (15 * e4) / 256 + (45 * e6) / 1024;
    const c6 = (35 * e6) / 3072;

    return a * (c0 * latRad - c2 * Math.sin(2 * latRad) + c4 * Math.sin(4 * latRad) - c6 * Math.sin(6 * latRad));
  }

  /** Lat/Lon (Grad) -> { zone, hemisphere, easting, northing }. */
  function convert(lat, lon) {
    const zone = Math.max(1, Math.min(60, getZone(lon)));
    const lon0 = getCentralMeridian(zone) * DEG2RAD;
    const latRad = toRad(lat);
    const lonRad = toRad(lon);

    const a = WGS84.a;
    const f = WGS84.f;
    const e2 = 2 * f - f * f;
    const ep2 = e2 / (1 - e2);

    const sinLat = Math.sin(latRad);
    const cosLat = Math.cos(latRad);
    const tanLat = Math.tan(latRad);
    const N = a / Math.sqrt(1 - e2 * sinLat * sinLat);
    const T = tanLat * tanLat;
    const C = ep2 * cosLat * cosLat;
    const A = (lonRad - lon0) * cosLat;
    const A2 = A * A;
    const A3 = A2 * A;
    const A4 = A2 * A2;
    const A5 = A4 * A;
    const A6 = A3 * A3;

    const M = meridianArc(latRad);
    const M0 = 0;

    const x = UTM_K0 * N * (A + (1 - T + C) * A3 / 6 + (5 - 18 * T + T * T + 72 * C - 58 * ep2) * A5 / 120);
    const y = UTM_K0 * (M - M0 + N * tanLat * (A2 / 2 + (5 - T + 9 * C + 4 * C * C) * A4 / 24 + (61 - 58 * T + T * T + 600 * C - 330 * ep2) * A6 / 720));

    const easting = UTM_FE + x;
    let northing = y;
    const hemisphere = lat >= 0 ? 'N' : 'S';
    northing += lat < 0 ? UTM_FN_SOUTH : UTM_FN_NORTH;

    return {
      zone: zone,
      hemisphere: hemisphere,
      easting: Math.round(easting * 100) / 100,
      northing: Math.round(northing * 100) / 100
    };
  }

  function format(u) {
    return 'Zone ' + u.zone + u.hemisphere + '\nEasting: ' + u.easting + ' m\nNorthing: ' + u.northing + ' m';
  }

  const api = { id: 'utm', label: 'UTM', convert: convert, format: format };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else (global.GeoParts = global.GeoParts || {}).utm = api;
})(typeof window !== 'undefined' ? window : this);
