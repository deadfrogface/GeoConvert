/**
 * Einstieg des Systems "geo": Format-Register und Umrechnung.
 * Neues Format andocken: Datei in formats/ nach dem Vertrag
 * { id, label, convert(lat, lon), format(daten) } anlegen und hier eintragen.
 * Browser: Skripte der Teile zuerst laden, dann dieses; Ergebnis steht in window.GeoConvert.
 */
(function (global) {
  'use strict';

  const isNode = typeof module !== 'undefined' && module.exports;
  const parts = isNode ? null : global.GeoParts;
  const input = isNode ? require('./input') : parts.input;
  const list = isNode ? [require('./formats/dd'), require('./formats/utm')] : [parts.dd, parts.utm];

  const formats = {};
  list.forEach(function (f) { formats[f.id] = f; });

  function listFormats() {
    return list.map(function (f) { return { id: f.id, label: f.label }; });
  }

  /** Daten des Zielformats oder null, wenn es das Format nicht gibt. */
  function convert(id, lat, lon) {
    const f = formats[id];
    return f ? f.convert(lat, lon) : null;
  }

  /** Text des Zielformats; leer bei unbekanntem Format. */
  function formatAs(id, lat, lon) {
    const f = formats[id];
    return f ? f.format(f.convert(lat, lon)) : '';
  }

  const api = {
    parseNumber: input.parseNumber,
    validate: input.validate,
    listFormats: listFormats,
    convert: convert,
    formatAs: formatAs
  };
  if (isNode) module.exports = api;
  else global.GeoConvert = api;
})(typeof window !== 'undefined' ? window : this);
