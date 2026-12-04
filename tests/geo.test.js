'use strict';
const test = require('node:test');
const assert = require('node:assert');
const G = require('../modules/geo');
const golden = require('./golden.json'); // Werte aus der Umrechnung vor dem Umbau

test('Umrechnung gleich wie vor dem Umbau', () => {
  assert.ok(golden.length > 0);
  for (const g of golden) {
    assert.strictEqual(G.formatAs('dd', g.lat, g.lon), g.dd);
    assert.strictEqual(G.formatAs('utm', g.lat, g.lon), g.utm);
    assert.deepStrictEqual(G.convert('utm', g.lat, g.lon), g.obj);
  }
});

test('Formate: Liste und unbekanntes Format', () => {
  assert.deepStrictEqual(G.listFormats(), [
    { id: 'dd', label: 'Decimal Degrees' },
    { id: 'utm', label: 'UTM' }
  ]);
  assert.strictEqual(G.formatAs('gibtsnicht', 1, 2), '');
  assert.strictEqual(G.convert('gibtsnicht', 1, 2), null);
});

test('Jedes Format hält den Vertrag', () => {
  for (const f of G.listFormats()) {
    const out = G.formatAs(f.id, 10, 20);
    assert.strictEqual(typeof out, 'string');
    assert.ok(out.length > 0);
  }
});

test('Eingabe lesen', () => {
  assert.strictEqual(G.parseNumber('52,5'), 52.5);
  assert.strictEqual(G.parseNumber(' 13.4 '), 13.4);
  assert.ok(Number.isNaN(G.parseNumber('')));
  assert.ok(Number.isNaN(G.parseNumber(null)));
});

test('Eingabe prüfen', () => {
  assert.strictEqual(G.validate(0, 0), null);
  assert.match(G.validate(NaN, 0), /valid numbers/);
  assert.match(G.validate(91, 0), /Latitude/);
  assert.match(G.validate(0, -181), /Longitude/);
});

test('Browser-Einbindung: Skripte in index.html-Reihenfolge ergeben window.GeoConvert', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const vm = require('node:vm');
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const srcs = [...html.matchAll(/<script src="(modules\/[^"]+)"/g)].map((m) => m[1]);
  assert.ok(srcs.length >= 4);
  const win = {};
  win.window = win;
  vm.createContext(win);
  for (const s of srcs) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', s), 'utf8'), win);
  for (const g of golden) assert.strictEqual(win.GeoConvert.formatAs('utm', g.lat, g.lon), g.utm);
});
