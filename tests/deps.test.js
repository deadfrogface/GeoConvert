'use strict';
// Schutz gegen Rückfall: Abhängigkeiten nur nach innen.
// modules/geo darf weder Electron noch DOM, Dateien, Netz noch Ansicht (renderer, main) kennen;
// ein Format (formats/) darf nur shared/ nutzen, nicht andere Formate.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');

function files(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? files(path.join(dir, e.name)) : e.name.endsWith('.js') ? [path.join(dir, e.name)] : []);
}

test('modules/geo ist rein (kein DOM, Electron, fs, Netz, Ansicht)', () => {
  const list = files(path.join(root, 'modules'));
  assert.ok(list.length > 0);
  const verboten = /\b(document|localStorage|ipcRenderer|ipcMain|BrowserWindow|fetch|XMLHttpRequest)\b|require\(\s*['"](electron|fs|node:fs|http|https|net|child_process|\.\.\/\.\.\/(renderer|main))/;
  for (const f of list) {
    const code = fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    assert.doesNotMatch(code, verboten, path.relative(root, f));
  }
});

test('Formate kennen sich nicht untereinander und nicht den Einstieg', () => {
  for (const f of files(path.join(root, 'modules', 'geo', 'formats'))) {
    const reqs = [...fs.readFileSync(f, 'utf8').matchAll(/require\(\s*'([^']+)'/g)].map((m) => m[1]);
    for (const r of reqs) {
      assert.match(r, /^\.\.\/shared\//, path.relative(root, f) + ' -> ' + r);
    }
  }
});

test('Ansicht rechnet nicht selbst und kennt nur den Einstieg', () => {
  const code = fs.readFileSync(path.join(root, 'renderer.js'), 'utf8');
  assert.doesNotMatch(code, /Math\.(sin|cos|tan|sqrt)|require\(/);
});
