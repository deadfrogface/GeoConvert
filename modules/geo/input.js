/**
 * Eingabe: Zahl lesen und Koordinaten prüfen (reine Logik, ohne DOM).
 */
(function (global) {
  'use strict';

  function parseNumber(value) {
    if (value === '' || value === null || value === undefined) {
      return NaN;
    }
    const str = String(value).trim().replace(',', '.');
    return parseFloat(str, 10);
  }

  /** Liefert eine Fehlermeldung oder null. */
  function validate(lat, lon) {
    if (Number.isNaN(lat) || Number.isNaN(lon)) {
      return 'Please enter valid numbers for latitude and longitude.';
    }
    if (lat < -90 || lat > 90) {
      return 'Latitude must be between \u221290 and +90.';
    }
    if (lon < -180 || lon > 180) {
      return 'Longitude must be between \u2212180 and +180.';
    }
    return null;
  }

  const api = { parseNumber: parseNumber, validate: validate };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else (global.GeoParts = global.GeoParts || {}).input = api;
})(typeof window !== 'undefined' ? window : this);
