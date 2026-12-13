'use strict';

/*
  Setup wizard (src/renderer/setup-wizard.js): the performance recommendation,
  and that every element the wizard looks up is in index.html — a missing id
  would leave a step that silently does nothing.
*/

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

global.window = {};
require('../src/renderer/setup-wizard.js');
const W = global.window.SetupWizard;

test('a measured frame cost decides the profile', () => {
  assert.equal(W.recommendProfile({ costMs: 3, fps: 60, gpu: '' }), 'best');
  assert.equal(W.recommendProfile({ costMs: 3, fps: 40, gpu: '' }), 'balanced', 'cheap frames but few of them');
  assert.equal(W.recommendProfile({ costMs: 9, gpu: '' }), 'balanced');
  assert.equal(W.recommendProfile({ costMs: 20, gpu: 'NVIDIA GeForce RTX 4090' }), 'saver', 'the measurement beats the GPU name');
});

test('without a measurement, the GPU name is the fallback', () => {
  assert.equal(W.recommendProfile({ costMs: null, gpu: 'ANGLE (Google, Vulkan (SwiftShader Device))' }), 'saver');
  assert.equal(W.recommendProfile({ costMs: null, gpu: 'Microsoft Basic Render Driver' }), 'saver');
  assert.equal(W.recommendProfile({ costMs: null, gpu: 'NVIDIA GeForce GTX 1650 Ti' }), 'best');
  assert.equal(W.recommendProfile({ costMs: null, gpu: 'Intel(R) UHD Graphics 620' }), 'balanced');
});

test('on battery, never more than balanced', () => {
  assert.equal(W.recommendProfile({ costMs: 2, fps: 60, gpu: '', onBattery: true }), 'balanced');
  assert.equal(W.recommendProfile({ costMs: 20, gpu: '', onBattery: true }), 'saver');
});

test('every profile sets values the Settings controls accept', () => {
  const html = fs.readFileSync(path.join(__dirname, '../src/renderer/index.html'), 'utf8');
  const options = (id) => {
    const sel = html.match(new RegExp(`<select id="${id}"[\\s\\S]*?</select>`));
    assert.ok(sel, `${id} present`);
    return [...sel[0].matchAll(/value="([^"]+)"/g)].map((m) => m[1]);
  };
  const fps = options('keybox-fps-cap');
  const md = options('keybox-md-quality');
  for (const [id, p] of Object.entries(W.PROFILES)) {
    assert.ok(fps.includes(p.fpsCap), `${id}: fps cap ${p.fpsCap} offered`);
    assert.ok(md.includes(p.mdQuality), `${id}: MilkDrop quality ${p.mdQuality} offered`);
  }
});

test('every element the wizard uses exists', () => {
  const html = fs.readFileSync(path.join(__dirname, '../src/renderer/index.html'), 'utf8');
  const src = fs.readFileSync(path.join(__dirname, '../src/renderer/setup-wizard.js'), 'utf8');
  const ids = [...src.matchAll(/\$\('([a-z0-9-]+)'\)/g)].map((m) => m[1]);
  assert.ok(ids.length > 10);
  for (const id of ids) assert.match(html, new RegExp(`id="${id}"`), `#${id} in index.html`);
  // Each step the code enters is a step in the page.
  const steps = [...html.matchAll(/class="setup__step" data-step="([a-z]+)"/g)].map((m) => m[1]);
  assert.deepEqual(steps, ['welcome', 'perf', 'listen', 'ai', 'models', 'extras', 'done']);
  for (const s of src.match(/const ENTER = \{([\s\S]*?)\};/)[1].matchAll(/^\s{4}([a-z]+):/gm)) {
    assert.ok(steps.includes(s[1]), `ENTER.${s[1]} is a step`);
  }
});

test('model sizes read as a person would say them', () => {
  assert.equal(W.mb(79_358_446), '79 MB');
  assert.equal(W.mb(2_327_524), '2.3 MB');
});
