/**
 * Format: Dezimalgrad. Vertrag: { id, label, convert(lat, lon) -> Daten, format(Daten) -> Text }.
 */
(function (global) {
  'use strict';

  function convert(lat, lon) {
    return { lat: Number(lat), lon: Number(lon) };
  }

  function format(data) {
    return 'Lat: ' + data.lat.toFixed(6) + ', Lon: ' + data.lon.toFixed(6);
  }

  const api = { id: 'dd', label: 'Decimal Degrees', convert: convert, format: format };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else (global.GeoParts = global.GeoParts || {}).dd = api;
})(typeof window !== 'undefined' ? window : this);
