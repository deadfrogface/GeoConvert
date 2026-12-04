/**
 * Ansicht: liest Felder, ruft das System "geo" (window.GeoConvert) und zeigt das Ergebnis.
 * Keine Rechenlogik hier.
 */
(function () {
  'use strict';

  const latInput = document.getElementById('lat');
  const lonInput = document.getElementById('lon');
  const targetSelect = document.getElementById('target');
  const convertBtn = document.getElementById('convert');
  const errorEl = document.getElementById('error');
  const resultEl = document.getElementById('result');

  GeoConvert.listFormats().forEach(function (f) {
    const opt = document.createElement('option');
    opt.value = f.id;
    opt.textContent = f.label;
    targetSelect.appendChild(opt);
  });

  function showError(message) {
    errorEl.textContent = message;
    errorEl.classList.add('visible');
    resultEl.textContent = '';
  }

  function hideError() {
    errorEl.textContent = '';
    errorEl.classList.remove('visible');
  }

  function onConvert() {
    hideError();

    const lat = GeoConvert.parseNumber(latInput.value);
    const lon = GeoConvert.parseNumber(lonInput.value);
    const err = GeoConvert.validate(lat, lon);
    if (err) {
      showError('Error: ' + err);
      return;
    }

    resultEl.textContent = GeoConvert.formatAs(targetSelect.value, lat, lon);
  }

  convertBtn.addEventListener('click', onConvert);
})();
