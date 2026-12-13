'use strict';

/*
  Video FX (src/renderer/video-fx.js): the edit styles and the per-frame plan
  that turns the beat clock into punch-ins, flash frames, stutter, freezes,
  cuts and transitions. The shader needs a GPU (checked in a browser); what is
  pinned here is the editing logic, and that every name the panel or the
  Video Director uses is one the engine has — a mismatch would silently draw
  the plain video.
*/

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

global.window = {};
require('../src/renderer/video-fx.js');
const V = global.window.VideoFX;

const clock = (over = {}) => ({
  now: 10000, kick: 0, drop: 0, beatCount: 1, beatPhase: 0.5, beatPeriodMs: 500, section: 0, ...over,
});

test('every style is a complete, valid setting', () => {
  for (const [id, st] of Object.entries(V.STYLES)) {
    const n = V.normalise(st);
    for (const k of Object.keys(V.BASE)) assert.ok(k in st, `${id} sets ${k}`);
    assert.equal(n.grade, st.grade, `${id} grade ${st.grade} is known`);
    assert.equal(n.fx, st.fx, `${id} effect ${st.fx} is known`);
    assert.equal(n.transition, st.transition, `${id} transition ${st.transition} is known`);
    assert.equal(n.letterbox, st.letterbox, `${id} letterbox ${st.letterbox} is offered`);
    assert.equal(n.cuts, st.cuts, `${id} cuts ${st.cuts} is offered`);
  }
});

test('normalise clamps and repairs a bad saved setting', () => {
  const n = V.normalise({ grade: 'acid', grain: 7, punch: -1, fx: 'kaleido', letterbox: 3, cuts: 3, freeze: 'yes' });
  assert.equal(n.grade, 'none');
  assert.equal(n.grain, 1);
  assert.equal(n.punch, 0);
  assert.equal(n.fx, 'none');
  assert.equal(n.letterbox, 0);
  assert.equal(n.cuts, 0);
  assert.equal(n.freeze, true);
  assert.deepEqual(V.normalise(n), n, 'idempotent');
});

test('every grade has a CSS approximation, and strength 0 is no filter at all', () => {
  for (const g of V.GRADES) {
    assert.ok(Array.isArray(V.CSS_GRADE[g]), `${g} has a CSS chain`);
    assert.ok(V.GRADE_NAMES[g], `${g} has a name`);
    assert.match(V.cssGrade(g, 0), /^(?:[a-z-]+\((?:1|0)(?:deg|px)?\) ?)*$/, `${g} at 0 is identity`);
  }
  assert.match(V.cssGrade('mono', 1), /grayscale\(1\)/);
});

test('the Video Director only asks for styles that exist', () => {
  const src = fs.readFileSync(path.join(__dirname, '../src/renderer/music-video.js'), 'utf8');
  const block = src.match(/const SECTION_LOOK = \{[\s\S]*?\n {2}\};/);
  assert.ok(block, 'SECTION_LOOK present');
  const styles = [...block[0].matchAll(/style: '([^']+)'/g)].map((m) => m[1]);
  assert.equal(styles.length, 6, 'one style per section kind');
  for (const s of styles) assert.ok(V.STYLES[s], `Director asks for unknown style ${s}`);
  for (const s of Object.values(V.SECTION_STYLE)) assert.ok(V.STYLES[s]);
});

test('the panel has a control for every setting', () => {
  const html = fs.readFileSync(path.join(__dirname, '../src/renderer/index.html'), 'utf8');
  assert.match(html, /id="mv-style"/);
  for (const k of Object.keys(V.BASE)) assert.match(html, new RegExp(`id="mv-e-${k}"`), `control for ${k}`);
});

test('a drop flashes, shakes, punches and freezes for one beat', () => {
  const s = V.normalise(V.STYLES.velocity);
  const m = V.newMemory();
  V.plan(s, clock({ now: 1000, drop: 0 }), m);
  const at = V.plan(s, clock({ now: 1016, drop: 1 }), m);
  assert.ok(at.flash >= s.flash * 0.99, 'full-strength flash on the drop frame');
  assert.ok(at.freeze, 'frozen on the drop');
  assert.ok(at.zoom > 1.1, 'punched in');
  const mid = V.plan(s, clock({ now: 1016 + 250, drop: 0.6 }), m);
  assert.equal(mid.flash, 0, 'the flash is two-ish frames, not a strobe');
  assert.ok(mid.freeze, 'still frozen half a beat later');
  assert.ok(Math.abs(mid.shakeX) + Math.abs(mid.shakeY) > 0, 'shaking');
  const after = V.plan(s, clock({ now: 1016 + 520, drop: 0.3 }), m);
  assert.ok(!after.freeze, 'released after a beat');
});

test('a held drop value is one drop, not one per frame', () => {
  const s = V.normalise(V.STYLES.hype);
  const m = V.newMemory();
  V.plan(s, clock({ now: 0, drop: 1 }), m);
  const later = V.plan(s, clock({ now: 2000, drop: 0.95 }), m);
  assert.ok(later.flash < 0.3, 'no second drop flash');
});

test('reduced motion: no flash, shake, whip or stutter — only gentle movement', () => {
  const s = V.normalise({ ...V.STYLES.velocity, transition: 'whip' });
  const m = V.newMemory();
  V.plan(s, clock({ now: 0 }), m);
  const f = V.plan(s, clock({ now: 16, drop: 1, section: 1, beatCount: 15, beatPhase: 0.5, reducedMotion: true }), m);
  assert.equal(f.flash, 0);
  assert.equal(f.shakeX, 0);
  assert.equal(f.shakeY, 0);
  assert.equal(f.whip, 0);
  assert.equal(f.stutterBack, 0);
});

test('cuts land on the downbeat every N bars, once each', () => {
  const s = V.normalise({ ...V.BASE, cuts: 2 });
  const m = V.newMemory();
  const cuts = [];
  for (let beat = 0; beat < 32; beat += 1) {
    for (const phase of [0, 0.5]) {
      if (V.plan(s, clock({ beatCount: beat, beatPhase: phase }), m).cut) cuts.push(beat);
    }
  }
  assert.deepEqual(cuts, [0, 8, 16, 24]);
});

test('stutter loops only through the fill: the last beat of every 4th bar', () => {
  const s = V.normalise({ ...V.BASE, stutter: 1 });
  const m = V.newMemory();
  const fill = [];
  for (let beat = 0; beat < 32; beat += 1) {
    if (V.plan(s, clock({ beatCount: beat, beatPhase: 0.3 }), m).stutterBack > 0) fill.push(beat);
  }
  assert.deepEqual(fill, [15, 31]);
});

test('a section change fires the style\'s transition, then it clears', () => {
  for (const [tr, key] of [['whip', 'whip'], ['flash', 'flash'], ['glitch', 'glitch'], ['dip', 'dip']]) {
    const s = V.normalise({ ...V.BASE, transition: tr });
    const m = V.newMemory();
    V.plan(s, clock({ now: 0, section: 0 }), m);
    const f = V.plan(s, clock({ now: 5000, section: 1 }), m);
    assert.ok(f[key] > 0.5, `${tr} starts`);
    const g = V.plan(s, clock({ now: 6000, section: 1 }), m);
    assert.ok(!(g[key] > 0), `${tr} ends`);
  }
  const z = V.normalise({ ...V.BASE, transition: 'zoom', punch: 0 });
  const m = V.newMemory();
  V.plan(z, clock({ now: 0 }), m);
  assert.ok(V.plan(z, clock({ now: 5000, section: 1 }), m).zoom > 1.2, 'zoom through');
});
