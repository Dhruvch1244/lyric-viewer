'use strict';

/*
  Video FX — the music video, edited to the song like an editor would cut it.

  WHAT CHANGED, AND WHY. This used to be sixteen shader "modes" (kaleido,
  thermal, neon halftone, tunnel, ...), one at a time. They were toys: each
  one replaced the footage with a gimmick, none of them composed, and none of
  them is something a person editing a music video actually reaches for. What
  editors do reach for is a short, consistent list, stacked:

    GRADE      a film look (teal & orange, a Kodak print, bleach bypass, ...)
               rather than "saturate(3)"
    FINISH     grain, halation, vignette, a touch of chromatic aberration,
               letterbox bars
    BEAT EDITS punch-ins on the kick, shake and flash frames on the drop,
               stutter (beat-repeat) fills, a freeze frame, cuts on the bar
    TRANSITION something at each section change: a whip pan, a zoom-through,
               a flash, a glitch, a dip to black
    EFFECT     one creative pass, if any — the handful of the old modes that
               editors do use (RGB split, echo trails, datamosh, slit-scan,
               mirror, glitch) plus a time-offset split screen

  So the engine is now a pipeline that applies all five every frame, and a
  STYLE is a named setting of all of them (Cinematic, 16mm, Velocity edit,
  ...). The panel picks a style; tweaking any control turns it into Custom.

  WHERE EACH PART RUNS. The footage's pixels are readable only for a LOCAL
  video (music-video.js: a file or a yt-dlp download), so the grade, the
  pixel effects, stutter, freeze and halation run here, in one fragment
  shader. YouTube's player is a cross-origin frame: there, the same canvas is
  drawn in OVERLAY mode — transparent, carrying only what can sit on top of a
  picture (letterbox, grain, vignette, flashes, a dip to black) — and
  music-video.js approximates the grade with CSS filters and moves the frame
  for punch, shake and whips. One plan (plan() below) drives both.

  THE PLAN IS PURE. plan(style, clock, memory) turns the beat clock into this
  frame's numbers (zoom, shake offset, flash, stutter tile, whether to freeze,
  whether to cut) with no GPU and no DOM, so the editing rules are tested in
  node (test/video-fx.test.js) and the shader only draws what it is told.

  SAFETY. Flash frames and shake are large-area, rapid changes — the
  photosensitivity hazard WCAG 2.3.1 is about. With the OS "reduce motion"
  setting on, plan() drops flashes, shake, whips and stutter entirely and
  keeps only gentle punch-ins and the static finish.

  Exposed on window.VideoFX: { MODES, GRADES, STYLES, TRANSITIONS, LETTERBOX,
  CSS_GRADE, plan, newMemory, normalise, create(canvas) }.
*/

(function () {
  /* Creative effects, in shader order (mode index = position). */
  const MODES = ['none', 'split', 'echo', 'mosh', 'slitscan', 'mirror', 'glitch', 'triptych'];
  const MODE_NAMES = {
    none: 'None', split: 'RGB split', echo: 'Echo trails', mosh: 'Datamosh',
    slitscan: 'Slit-scan', mirror: 'Mirror', glitch: 'Glitch', triptych: 'Split screen ×3',
  };
  const FEEDBACK = new Set(['echo', 'mosh']);
  const HISTORY = new Set(['mosh', 'slitscan', 'triptych']);

  /* Film looks, in shader order. Each is a few lines of colour science in
     grade() below — approximations of the stock or process it is named for,
     tuned by eye against reference stills, not LUTs (a LUT per look would
     need a 3D texture WebGL1 does not have, or a 512² atlas per look). */
  const GRADES = ['none', 'tealorange', 'kodak', 'eterna', 'bleach', 'crossprocess', 'daynight', 'mono', 'vintage', 'punchy', 'song'];
  const GRADE_NAMES = {
    none: 'None', tealorange: 'Teal & orange', kodak: 'Kodak 2383 print', eterna: 'Fuji Eterna',
    bleach: 'Bleach bypass', crossprocess: 'Cross-process', daynight: 'Day for night',
    mono: 'Silver mono', vintage: 'Warm vintage', punchy: 'Punchy', song: 'Song colours',
  };

  /* The same looks as CSS filters, for YouTube's frame, whose pixels cannot
     be graded. Coarser by nature (no split-toning, no curves), so each is
     the nearest a chain of filters gets. Scaled by strength in cssGrade(). */
  const CSS_GRADE = {
    none: [],
    tealorange: [['contrast', 1.12], ['saturate', 1.2], ['sepia', 0.18], ['hue-rotate', -10]],
    kodak: [['contrast', 1.15], ['saturate', 1.1], ['sepia', 0.22], ['brightness', 0.97]],
    eterna: [['contrast', 0.9], ['saturate', 0.75], ['brightness', 1.04]],
    bleach: [['contrast', 1.35], ['saturate', 0.45], ['brightness', 0.95]],
    crossprocess: [['contrast', 1.2], ['saturate', 1.4], ['hue-rotate', 18], ['sepia', 0.15]],
    daynight: [['brightness', 0.6], ['saturate', 0.5], ['hue-rotate', 190], ['sepia', 0.3], ['contrast', 1.1]],
    mono: [['grayscale', 1], ['contrast', 1.3], ['brightness', 0.95]],
    vintage: [['sepia', 0.45], ['contrast', 0.92], ['saturate', 1.15], ['brightness', 1.03]],
    punchy: [['contrast', 1.22], ['saturate', 1.35]],
    song: [['saturate', 0.7], ['contrast', 1.1]],
  };
  const FILTER_UNIT = { 'hue-rotate': 'deg', blur: 'px' };
  const FILTER_IDENTITY = { contrast: 1, saturate: 1, brightness: 1, sepia: 0, grayscale: 0, 'hue-rotate': 0, invert: 0 };

  /** The CSS filter for a grade at `amount` (0..1) — each step eased toward identity. */
  function cssGrade(name, amount) {
    const steps = CSS_GRADE[name] || [];
    const a = Math.max(0, Math.min(1, amount));
    return steps.map(([f, v]) => {
      const id = FILTER_IDENTITY[f] ?? 0;
      const x = id + (v - id) * a;
      return `${f}(${Math.round(x * 1000) / 1000}${FILTER_UNIT[f] || ''})`;
    }).join(' ');
  }

  const TRANSITIONS = ['cut', 'whip', 'zoom', 'flash', 'glitch', 'dip'];
  const TRANSITION_NAMES = { cut: 'Straight cut', whip: 'Whip pan', zoom: 'Zoom through', flash: 'Flash', glitch: 'Glitch', dip: 'Dip to black' };
  /** Letterbox aspect ratios offered; 0 is off. */
  const LETTERBOX = [0, 1.85, 2.39, 2.76];

  /*
    STYLES. Every key is set in every style — a style is a complete setting,
    so switching styles never leaves a previous one's stutter switched on.

      grade/gradeAmt   film look and how far toward it
      grain halation vignette chroma   finish, 0..1
      letterbox        aspect ratio of the bars, 0 = none
      weave            film gate weave (the frame drifting a pixel or two)
      punch            zoom-in on the kick, 0..1
      shake            camera shake on the drop, 0..1
      flash            flash frames on the drop (and lightly on bars), 0..1
      stutter          beat-repeat fill on the last beat of every 4th bar, 0..1
      freeze           freeze frame for a beat on the drop, on/off
      cuts             multicam cut every N bars, 0 = off (local video only)
      transition       what a section change does
      fx               creative effect
  */
  const BASE = {
    grade: 'none', gradeAmt: 0, grain: 0, halation: 0, vignette: 0, chroma: 0, letterbox: 0, weave: 0,
    punch: 0.3, shake: 0, flash: 0, stutter: 0, freeze: false, cuts: 0, transition: 'cut', fx: 'none',
  };
  const STYLES = {
    clean: { name: 'Clean', ...BASE },
    cinematic: {
      name: 'Cinematic', ...BASE, grade: 'tealorange', gradeAmt: 0.85, grain: 0.22, halation: 0.35,
      vignette: 0.35, chroma: 0.08, letterbox: 2.39, punch: 0.18, transition: 'dip',
    },
    film16: {
      name: '16mm film', ...BASE, grade: 'kodak', gradeAmt: 0.9, grain: 0.65, halation: 0.6, vignette: 0.5,
      chroma: 0.12, letterbox: 1.85, weave: 1, punch: 0.15, flash: 0.25, transition: 'flash',
    },
    velocity: {
      name: 'Velocity edit', ...BASE, grade: 'punchy', gradeAmt: 0.8, grain: 0.12, halation: 0.25,
      vignette: 0.3, chroma: 0.25, punch: 1, shake: 0.7, flash: 0.7, stutter: 0.8, freeze: true,
      cuts: 1, transition: 'whip',
    },
    hype: {
      name: 'Hype', ...BASE, grade: 'crossprocess', gradeAmt: 0.7, grain: 0.15, halation: 0.3, vignette: 0.25,
      chroma: 0.35, punch: 0.8, shake: 1, flash: 1, stutter: 0.5, cuts: 2, transition: 'glitch', fx: 'split',
    },
    vhs: {
      name: 'VHS camcorder', ...BASE, grade: 'vintage', gradeAmt: 0.8, grain: 0.55, halation: 0.2, vignette: 0.35,
      chroma: 0.7, weave: 1, punch: 0.25, transition: 'glitch', fx: 'glitch',
    },
    noir: {
      name: 'Noir', ...BASE, grade: 'mono', gradeAmt: 1, grain: 0.45, halation: 0.2, vignette: 0.6,
      letterbox: 2.39, punch: 0.15, freeze: true, transition: 'dip',
    },
    dreamy: {
      name: 'Dreamy', ...BASE, grade: 'eterna', gradeAmt: 0.85, grain: 0.15, halation: 0.9, vignette: 0.3,
      punch: 0.2, transition: 'zoom', fx: 'echo',
    },
  };
  /* What the 🎬 Director asks for per section, as styles. */
  const SECTION_STYLE = {
    intro: 'dreamy', verse: 'cinematic', build: 'velocity', drop: 'hype', break: 'noir', outro: 'dreamy',
  };

  /** A complete, valid setting from anything (a saved custom one, a style). */
  function normalise(s) {
    const o = { ...BASE, ...(s || {}) };
    const num = (v, lo, hi, d) => (Number.isFinite(Number(v)) ? Math.max(lo, Math.min(hi, Number(v))) : d);
    return {
      grade: GRADES.includes(o.grade) ? o.grade : 'none',
      gradeAmt: num(o.gradeAmt, 0, 1, 0),
      grain: num(o.grain, 0, 1, 0), halation: num(o.halation, 0, 1, 0),
      vignette: num(o.vignette, 0, 1, 0), chroma: num(o.chroma, 0, 1, 0),
      letterbox: LETTERBOX.includes(Number(o.letterbox)) ? Number(o.letterbox) : 0,
      weave: num(o.weave, 0, 1, 0),
      punch: num(o.punch, 0, 1, 0.3), shake: num(o.shake, 0, 1, 0), flash: num(o.flash, 0, 1, 0),
      stutter: num(o.stutter, 0, 1, 0), freeze: Boolean(o.freeze),
      cuts: [0, 1, 2, 4].includes(Number(o.cuts)) ? Number(o.cuts) : 0,
      transition: TRANSITIONS.includes(o.transition) ? o.transition : 'cut',
      fx: MODES.includes(o.fx) ? o.fx : 'none',
    };
  }

  /* ------------------------------------------------------------ the plan */

  /** Per-video state the plan carries between frames. */
  function newMemory() {
    return {
      lastDrop: 0, dropAt: -1e9, lastBeat: -1, lastBar: -1, cutIndex: 0,
      sectionAt: -1e9, sectionSeen: 0, whipDir: 1, seed: 1,
    };
  }

  const smooth = (x) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };

  /**
   * This frame's edit, from the beat clock.
   *
   * @param {object} s  a normalised setting
   * @param {{now:number, kick:number, drop:number, beatCount:number, beatPhase:number,
   *          beatPeriodMs:number, section:number, reducedMotion?:boolean,
   *          fps?:number}} c   clock; `section` increments on each section change
   * @param {object} m  memory from newMemory(), updated in place
   * @returns {{zoom:number, shakeX:number, shakeY:number, flash:number, dip:number,
   *            whip:number, whipDir:number, stutterBack:number, freeze:boolean,
   *            cut:boolean, cutIndex:number, glitch:number, chroma:number}}
   */
  function plan(s, c, m) {
    const now = c.now;
    const period = Math.max(200, c.beatPeriodMs || 500);
    const calm = Boolean(c.reducedMotion);
    const kick = Math.max(0, Math.min(1, c.kick || 0));

    // A drop is its rising edge: dropFlash jumps to ~1 and then decays.
    const drop = c.drop || 0;
    if (drop > 0.8 && m.lastDrop <= 0.8) m.dropAt = now;
    m.lastDrop = drop;
    const sinceDrop = now - m.dropAt;

    // A new section starts a transition.
    if (c.section !== m.sectionSeen) {
      m.sectionSeen = c.section;
      m.sectionAt = now;
      m.seed = (m.seed * 16807) % 2147483647;
      m.whipDir = m.seed % 2 ? 1 : -1;
    }
    const sinceSection = now - m.sectionAt;

    const beat = c.beatCount || 0;
    const bar = Math.floor(beat / 4);
    const beatInBar = ((beat % 4) + 4) % 4;
    const newBeat = beat !== m.lastBeat;
    m.lastBeat = beat;

    // Multicam cut on every Nth downbeat.
    let cut = false;
    if (s.cuts && newBeat && beatInBar === 0 && bar !== m.lastBar) {
      m.lastBar = bar;
      if (bar % s.cuts === 0) { m.cutIndex += 1; cut = true; }
    }

    // Punch-in on the kick; a drop punches harder, then settles over a beat.
    let zoom = 1 + s.punch * 0.07 * kick;
    zoom += s.punch * 0.12 * Math.max(0, 1 - sinceDrop / period);

    // Freeze: hold the frame for one beat from the drop, then let go with a push.
    const freeze = s.freeze && sinceDrop >= 0 && sinceDrop < period;
    if (s.freeze && sinceDrop >= period && sinceDrop < period * 1.5) zoom += 0.06 * (1 - (sinceDrop - period) / (period * 0.5));

    let shakeX = 0;
    let shakeY = 0;
    let flash = 0;
    let whip = 0;
    let glitch = 0;
    let stutterBack = 0;
    let dip = 0;

    if (!calm) {
      // Shake for a beat after the drop, decaying; seeded by time so it is
      // jittery rather than a smooth sway.
      const sh = s.shake * Math.max(0, 1 - sinceDrop / (period * 1.5));
      if (sh > 0) {
        const t = now / 1000;
        shakeX = sh * 0.018 * (Math.sin(t * 61.0) + Math.sin(t * 37.3) * 0.6);
        shakeY = sh * 0.014 * (Math.sin(t * 53.7 + 1.3) + Math.sin(t * 29.1) * 0.5);
      }
      // Flash frames: full on the drop (two frames' worth, ~80ms), a light
      // tick on each bar's downbeat.
      if (sinceDrop >= 0 && sinceDrop < 140) flash = s.flash * (1 - sinceDrop / 140);
      else if (beatInBar === 0 && (c.beatPhase || 0) < 0.08) flash = s.flash * 0.18 * (1 - (c.beatPhase || 0) / 0.08);
      // Stutter: beat-repeat on the last beat of every 4th bar — the fill.
      // Loops a slice of the last frames (an eighth of a beat, longer at
      // lower amounts) back over itself.
      if (s.stutter > 0 && bar % 4 === 3 && beatInBar === 3) {
        const fps = c.fps || 30;
        const slice = Math.max(2, Math.round((period / (s.stutter > 0.6 ? 8 : 4)) / (1000 / fps)));
        const phaseMs = (c.beatPhase || 0) * period;
        stutterBack = slice - (Math.floor(phaseMs / (1000 / fps)) % slice);
      }
    }

    // Transitions, over the first moments of a section.
    const tr = s.transition;
    if (sinceSection >= 0 && sinceSection < 600) {
      const x = sinceSection;
      if (tr === 'whip' && !calm) whip = Math.max(0, 1 - x / 260);
      else if (tr === 'zoom' && !calm) zoom += 0.35 * Math.max(0, 1 - x / 380) ** 2;
      else if (tr === 'flash' && !calm) flash = Math.max(flash, Math.max(0, 1 - x / 220));
      else if (tr === 'glitch' && !calm) glitch = Math.max(0, 1 - x / 420);
      else if (tr === 'dip' || calm) dip = x < 180 ? smooth(1 - x / 180) * (calm ? 0.5 : 1) : 0;
    }

    return {
      zoom, shakeX, shakeY, flash: Math.min(1, flash), dip, whip, whipDir: m.whipDir,
      stutterBack, freeze, cut, cutIndex: m.cutIndex, glitch,
      chroma: s.chroma * (0.5 + 0.5 * kick) + glitch * 0.6,
    };
  }

  /* ---------------------------------------------------------- the shader */

  const VERT = `
attribute vec2 pos;
varying vec2 uv;
void main() { uv = pos * 0.5 + 0.5; gl_Position = vec4(pos, 0.0, 1.0); }`;

  const FRAG = `
precision mediump float;
uniform sampler2D tex;
uniform vec2 res;      // canvas size
uniform vec2 vres;     // video size
uniform float time, kick, bass, hue;
uniform int mode;      // creative effect
uniform int grade;
uniform float gradeAmt, grain, halation, vignette, chroma, letterbox, weave;
uniform float zoom, flash, dip, whip, whipDir, glitch;
uniform vec2 shake;
uniform float stutterBack;
uniform float overlay; // 1 = YouTube: draw only what sits on top, transparent elsewhere
uniform sampler2D prev;   // last frame's OUTPUT (feedback effects)
uniform sampler2D hist;   // the last HN video frames, a 6x4 atlas of tiles
uniform float head;       // atlas tile holding the newest frame
varying vec2 uv;
const float HN = 24.0;

vec2 cover(vec2 p) {
  float sa = res.x / res.y;
  float va = vres.x / max(1.0, vres.y);
  vec2 s = sa > va ? vec2(1.0, va / sa) : vec2(sa / va, 1.0);
  return (p - 0.5) * s + 0.5;
}
vec3 histAt(vec2 p, float back) {
  float i = mod(head - floor(back) + HN, HN);
  vec2 tile = vec2(mod(i, 6.0), floor(i / 6.0));
  vec2 q = clamp(cover(p), 0.004, 0.996);
  return texture2D(hist, (tile + q) / vec2(6.0, 4.0)).rgb;
}
// The source picture at p: the live frame, or a slice of the past while a
// stutter loops.
vec3 src(vec2 p) {
  if (stutterBack > 0.5) return histAt(p, stutterBack);
  return texture2D(tex, clamp(cover(p), 0.001, 0.999)).rgb;
}
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
float hash(float n) { return fract(sin(n) * 43758.5453); }
float hash2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 hsv(float h, float s, float v) {
  vec3 k = clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
  return v * mix(vec3(1.0), k, s);
}
// Film-style S-curve: lifted blacks, rolled-off highlights.
vec3 scurve(vec3 c, float k) { return mix(c, c * c * (3.0 - 2.0 * c), k); }
vec3 sat(vec3 c, float s) { return mix(vec3(luma(c)), c, s); }

vec3 applyGrade(vec3 c) {
  float l = luma(c);
  vec3 g = c;
  if (grade == 1) {
    // Teal & orange: shadows to teal, skin and highlights to orange.
    g = scurve(c, 0.5);
    g = mix(g, g * vec3(0.78, 1.0, 1.08) + vec3(0.0, 0.02, 0.05), 1.0 - smoothstep(0.0, 0.55, l));
    g = mix(g, g * vec3(1.12, 1.0, 0.82), smoothstep(0.35, 1.0, l));
    g = sat(g, 1.15);
  } else if (grade == 2) {
    // Kodak 2383 print: dense blacks, warm mids, cyan-leaning shadows,
    // highlights that roll off instead of clipping.
    g = scurve(c, 0.7);
    g = pow(g, vec3(0.95, 1.0, 1.08));
    g = mix(g, g * vec3(0.92, 1.0, 1.04), 1.0 - smoothstep(0.0, 0.4, l));
    g = g * vec3(1.06, 1.0, 0.9);
    g = 1.0 - exp(-g * 1.6);
    g = sat(g, 1.05);
  } else if (grade == 3) {
    // Fuji Eterna: low contrast, low saturation, a cool-green cast.
    g = mix(vec3(0.06), vec3(0.94), c);
    g = sat(g, 0.72) * vec3(0.97, 1.02, 1.0);
  } else if (grade == 4) {
    // Bleach bypass: the silver left in — luma laid over the colour.
    vec3 lum = vec3(l);
    vec3 over = mix(2.0 * c * lum, 1.0 - 2.0 * (1.0 - c) * (1.0 - lum), step(0.5, l));
    g = mix(c, over, 0.85);
    g = sat(scurve(g, 0.6), 0.45);
  } else if (grade == 5) {
    // Cross-process: slide film in negative chemistry — yellow highs, blue
    // shadows, crunchy contrast.
    g = vec3(smoothstep(-0.05, 1.0, c.r), smoothstep(0.02, 1.0, c.g) * 1.05, c.b * 0.75 + 0.12);
    g = sat(scurve(g, 0.6), 1.3);
  } else if (grade == 6) {
    // Day for night: underexposed, desaturated, pushed blue.
    g = sat(c, 0.35) * vec3(0.45, 0.6, 0.95);
    g = pow(g, vec3(1.25));
  } else if (grade == 7) {
    // Silver mono: black-and-white weighted toward reds (skin reads bright),
    // a hard curve and a cool silver tone.
    float m = dot(c, vec3(0.4, 0.45, 0.15));
    g = scurve(vec3(m), 0.9) * vec3(0.98, 1.0, 1.04);
  } else if (grade == 8) {
    // Warm vintage: faded blacks, warm cast, softened greens.
    g = mix(vec3(0.08, 0.06, 0.05), vec3(1.0, 0.95, 0.86), c);
    g = vec3(g.r * 1.05, g.g * 0.98, g.b * 0.88);
    g = sat(g, 0.9);
  } else if (grade == 9) {
    // Punchy: contrast and saturation for footage that is flat.
    g = sat(scurve(c, 0.8), 1.35);
  } else if (grade == 10) {
    // Song colours: the footage toned in the app's live palette.
    vec3 t = hsv(hue, 0.75, 1.0);
    g = mix(vec3(l) * 0.9, t * l * 1.4, 0.6);
    g = scurve(g, 0.4);
  }
  return mix(c, clamp(g, 0.0, 1.0), gradeAmt);
}

void main() {
  // --- geometry: gate weave, shake, punch-in, whip.
  vec2 p = uv;
  vec2 wv = weave * vec2(sin(time * 7.1) + sin(time * 13.7) * 0.5, sin(time * 5.3 + 1.0)) * 0.0012;
  p = (p - 0.5) / zoom + 0.5 + shake + wv;

  if (overlay > 0.5) {
    // YouTube: nothing of the picture, only what lies over it. Alpha carries
    // the darkening; white flashes are added in rgb.
    float a = 0.0;
    vec3 rgb = vec3(0.0);
    vec2 d = (uv - 0.5) * vec2(res.x / res.y, 1.0);
    a = max(a, vignette * smoothstep(0.35, 1.05, length(d)) * 0.85);
    float g = hash2(floor(uv * res / 1.5) + floor(time * 24.0) * 7.31) - 0.5;
    rgb += vec3(0.5 + g) * grain * 0.12; a = max(a, grain * 0.12);
    if (letterbox > 0.0) {
      float barH = max(0.0, (1.0 - (res.x / res.y) / letterbox) * 0.5);
      if (uv.y < barH || uv.y > 1.0 - barH) { rgb = vec3(0.0); a = 1.0; }
    }
    a = max(a, dip);
    rgb = mix(rgb, vec3(1.0), flash); a = max(a, flash * 0.9);
    gl_FragColor = vec4(rgb * a, a);
    return;
  }

  // --- the picture, with the creative effect's own sampling.
  vec3 c;
  float ca = chroma * 0.006;
  if (whip > 0.0) {
    // Whip pan: a hard horizontal smear in the pan's direction.
    c = vec3(0.0);
    for (int i = 0; i < 12; i++) {
      float f = float(i) / 11.0;
      c += src(p + vec2(whipDir * whip * 0.25 * (f - 0.5), 0.0));
    }
    c /= 12.0;
  } else if (mode == 1) {
    // RGB split, rotating, harder on the kick.
    float ang = time * 0.7;
    vec2 o = vec2(cos(ang), sin(ang)) * (0.003 + kick * 0.014);
    c = vec3(src(p + o).r, src(p).g, src(p - o).b);
  } else if (mode == 5) {
    // Mirror: the left half reflected.
    vec2 q = p; q.x = q.x > 0.5 ? 1.0 - q.x : q.x;
    c = src(q);
  } else if (mode == 6 || glitch > 0.0) {
    // Glitch: blocks jump sideways and lose a channel; a tear rolls down.
    float g = mode == 6 ? max(0.35, glitch) : glitch;
    vec2 blk = floor(p * vec2(16.0, 9.0)) + floor(time * 9.0);
    float h = hash(blk.x * 13.0 + blk.y * 7.0);
    float on = step(0.92 - kick * 0.2 * g - g * 0.35, h);
    vec2 q = p;
    q.x += (hash(h * 91.0) - 0.5) * 0.16 * on;
    q.x += step(abs(fract(time * 0.37) - uv.y), 0.004 + kick * 0.008) * 0.04 * g;
    float o = (0.004 + on * 0.02) * g;
    c = vec3(src(q + vec2(o, 0.0)).r, src(q).g, src(q - vec2(o, 0.0)).b);
  } else if (mode == 4) {
    // Slit-scan: each row from a different moment of the last second.
    float b = clamp(uv.y + 0.1 * sin(uv.x * 5.0 + time * 1.3), 0.0, 1.0) * (HN - 2.0);
    c = mix(histAt(p, b), histAt(p, b + 1.0), fract(b));
  } else if (mode == 7) {
    // Split screen x3: three panels, each a few frames later than the last —
    // the same shot cascading across the frame.
    float panel = floor(uv.x * 3.0);
    vec2 q = vec2(fract(uv.x * 3.0) / 3.0 + 1.0 / 3.0, p.y);
    c = panel < 0.5 ? histAt(q, 0.0) : panel < 1.5 ? histAt(q, 6.0) : histAt(q, 12.0);
    float seam = step(abs(fract(uv.x * 3.0) - 0.5), 0.497);
    c *= seam;
  } else {
    c = src(p);
  }

  // Chromatic aberration: red and blue pulled apart toward the edges.
  if (ca > 0.0 && whip <= 0.0) {
    vec2 d = (p - 0.5);
    c.r = mix(c.r, src(p + d * ca * 2.0).r, 0.9);
    c.b = mix(c.b, src(p - d * ca * 2.0).b, 0.9);
  }

  // Feedback effects read their own last output.
  if (mode == 2) {
    // Echo trails: the last frame, slightly zoomed, kept where brighter.
    float z = 0.988 - kick * 0.02;
    vec3 old = texture2D(prev, (uv - 0.5) * z + 0.5).rgb * 0.9;
    c = max(c, old);
  } else if (mode == 3) {
    // Datamosh: last output smeared along the brightness gradient, refreshed
    // only where the footage changed, all of it on a kick.
    vec2 blk = (floor(uv * res / 12.0) + 0.5) * 12.0 / res;
    vec2 px = 3.0 / res;
    float gx = luma(src(blk + vec2(px.x, 0.0))) - luma(src(blk - vec2(px.x, 0.0)));
    float gy = luma(src(blk + vec2(0.0, px.y))) - luma(src(blk - vec2(0.0, px.y)));
    vec3 old = texture2D(prev, uv - vec2(gx, gy) * (0.02 + bass * 0.03)).rgb;
    float change = length(c - histAt(p, 2.0));
    float refresh = clamp(step(0.35, change) + step(0.85, kick) + 0.015, 0.0, 1.0);
    c = mix(old, c, refresh);
  }

  // Halation: highlights bleed a warm red-orange glow into their surroundings,
  // as light scattering back through film's base does.
  if (halation > 0.0) {
    vec3 h = vec3(0.0);
    for (int i = 0; i < 8; i++) {
      float a = float(i) * 0.785398;
      vec3 s = src(p + vec2(cos(a), sin(a)) * (6.0 + halation * 10.0) / res.y * vec2(res.y / res.x, 1.0));
      h += max(s - 0.72, 0.0);
    }
    c += h / 8.0 * vec3(1.0, 0.45, 0.2) * halation * 2.4;
  }

  c = applyGrade(clamp(c, 0.0, 1.0));

  // Vignette, grain, flashes, the dip, then the bars on top of everything.
  vec2 d = (uv - 0.5) * vec2(res.x / res.y, 1.0);
  c *= 1.0 - vignette * smoothstep(0.3, 1.05, length(d)) * 0.85;
  float gr = hash2(floor(uv * res / 1.5) + floor(time * 24.0) * 7.31) - 0.5;
  c += gr * grain * 0.16 * (1.0 - luma(c) * 0.6);   // grain shows most in the mids and shadows
  c = mix(c, vec3(1.0), flash * 0.85);
  c *= 1.0 - dip;
  if (letterbox > 0.0) {
    float barH = max(0.0, (1.0 - (res.x / res.y) / letterbox) * 0.5);
    if (uv.y < barH || uv.y > 1.0 - barH) c = vec3(0.0);
  }
  gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

  const COPY = `
precision mediump float;
uniform sampler2D src;
varying vec2 uv;
void main() { gl_FragColor = texture2D(src, uv); }`;

  function create(canvas) {
    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: false });
    if (!gl) return null;
    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) || 'compile failed');
      return sh;
    };
    const link = (fragSrc) => {
      const p = gl.createProgram();
      gl.attachShader(p, compile(gl.VERTEX_SHADER, VERT));
      gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fragSrc));
      gl.bindAttribLocation(p, 0, 'pos');
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link failed');
      return p;
    };
    let prog;
    let copyProg;
    try {
      prog = link(FRAG);
      copyProg = link(COPY);
    } catch (err) {
      console.warn('[video-fx] shader failed:', err && err.message);
      return null;
    }
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const makeTex = (w, h) => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (w) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      return t;
    };
    const makeTarget = (w, h) => {
      const texture = makeTex(w, h);
      const fb = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return { texture, fb, w, h };
    };
    const dropTarget = (t) => { if (t) { gl.deleteFramebuffer(t.fb); gl.deleteTexture(t.texture); } };
    const tex = makeTex();
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    const u = {};
    for (const n of ['tex', 'res', 'vres', 'time', 'kick', 'bass', 'hue', 'mode', 'grade', 'gradeAmt', 'grain',
      'halation', 'vignette', 'chroma', 'letterbox', 'weave', 'zoom', 'flash', 'dip', 'whip', 'whipDir', 'glitch',
      'shake', 'stutterBack', 'overlay', 'prev', 'hist', 'head']) u[n] = gl.getUniformLocation(prog, n);
    const copySrc = gl.getUniformLocation(copyProg, 'src');
    gl.useProgram(prog);
    gl.uniform1i(u.tex, 0);
    gl.uniform1i(u.prev, 1);
    gl.uniform1i(u.hist, 2);

    /* FRAME HISTORY. The last HN video frames at 320x180, as tiles of one
       6x4 atlas (~5.5 MB): stutter, slit-scan, split screen and datamosh read
       the past from it with one lookup. Written only when the video shows a
       NEW frame, and NOT while a stutter loops — the loop is replaying the
       atlas, and writing into it would overwrite what it is replaying.
       Allocated on first use, so a plain grade never pays for it. */
    const HN = 24;
    const TW = 320;
    const TH = 180;
    let atlas = null;
    let head = 0;
    let lastFrameTime = -1;
    let fbA = null;
    let fbB = null;
    let hasFrame = false;

    const drawCopy = (srcTex) => {
      gl.useProgram(copyProg);
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, srcTex);
      gl.uniform1i(copySrc, 3);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    function size() {
      const scale = Math.min(1, 1280 / Math.max(1, canvas.clientWidth)) * Math.min(1, window.devicePixelRatio || 1);
      const w = Math.max(2, Math.round(canvas.clientWidth * scale));
      const h = Math.max(2, Math.round(canvas.clientHeight * scale));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      return [w, h];
    }

    function setUniforms(w, h, vw, vh, s, f, q, overlay) {
      gl.useProgram(prog);
      gl.uniform2f(u.res, w, h);
      gl.uniform2f(u.vres, vw, vh);
      gl.uniform1f(u.time, q.time || 0);
      gl.uniform1f(u.kick, q.kick || 0);
      gl.uniform1f(u.bass, q.bass || 0);
      gl.uniform1f(u.hue, ((q.hue || 0) % 360) / 360);
      gl.uniform1i(u.mode, Math.max(0, MODES.indexOf(s.fx)));
      gl.uniform1i(u.grade, Math.max(0, GRADES.indexOf(s.grade)));
      gl.uniform1f(u.gradeAmt, s.gradeAmt);
      gl.uniform1f(u.grain, s.grain);
      gl.uniform1f(u.halation, s.halation);
      gl.uniform1f(u.vignette, s.vignette);
      gl.uniform1f(u.chroma, f.chroma);
      gl.uniform1f(u.letterbox, s.letterbox);
      gl.uniform1f(u.weave, s.weave);
      gl.uniform1f(u.zoom, Math.max(0.5, f.zoom));
      gl.uniform1f(u.flash, f.flash);
      gl.uniform1f(u.dip, f.dip);
      gl.uniform1f(u.whip, f.whip);
      gl.uniform1f(u.whipDir, f.whipDir);
      gl.uniform1f(u.glitch, f.glitch);
      gl.uniform2f(u.shake, f.shakeX, f.shakeY);
      gl.uniform1f(u.stutterBack, atlas ? f.stutterBack : 0);
      gl.uniform1f(u.overlay, overlay ? 1 : 0);
      gl.uniform1f(u.head, head);
    }

    /**
     * Draw one frame of `video` through setting `s` and frame plan `f`.
     * @returns {boolean} false when there was no frame to draw
     */
    function render(video, s, f, q) {
      if (!video || video.readyState < 2 || !video.videoWidth) return false;
      const [w, h] = size();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      // Freeze: keep the last uploaded frame — the texture already holds it.
      if (!(f.freeze && hasFrame)) {
        try {
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video);
          hasFrame = true;
        } catch {
          return false;
        }
      }
      const needHist = HISTORY.has(s.fx) || s.stutter > 0;
      if (needHist) {
        if (!atlas) { atlas = makeTarget(TW * 6, TH * 4); lastFrameTime = -1; }
        if (video.currentTime !== lastFrameTime && !(f.stutterBack > 0) && !f.freeze) {
          lastFrameTime = video.currentTime;
          head = (head + 1) % HN;
          gl.bindFramebuffer(gl.FRAMEBUFFER, atlas.fb);
          gl.viewport((head % 6) * TW, Math.floor(head / 6) * TH, TW, TH);
          drawCopy(tex);
        }
      }
      const feedback = FEEDBACK.has(s.fx);
      if (feedback && (!fbA || fbA.w !== w || fbA.h !== h)) {
        dropTarget(fbA); dropTarget(fbB);
        fbA = makeTarget(w, h);
        fbB = makeTarget(w, h);
      }
      setUniforms(w, h, video.videoWidth, video.videoHeight, s, f, q, false);
      // Re-bind the footage: allocating the atlas or the feedback targets
      // above binds each new texture to unit 0, and the first frame after
      // would otherwise sample an empty atlas instead of the video.
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, feedback ? fbB.texture : null);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, atlas ? atlas.texture : null);
      if (feedback) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbA.fb);
        gl.viewport(0, 0, w, h);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, w, h);
        drawCopy(fbA.texture);
        [fbA, fbB] = [fbB, fbA];
      } else {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, w, h);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      return true;
    }

    /** Draw only the overlay (letterbox, grain, vignette, flash, dip) — for YouTube. */
    function renderOverlay(s, f, q) {
      const [w, h] = size();
      setUniforms(w, h, w, h, s, f, q, true);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return true;
    }

    /** Forget the past: a cut or a new video must not stutter old footage. */
    function resetHistory() { lastFrameTime = -1; hasFrame = false; }

    function destroy() {
      gl.deleteTexture(tex);
      dropTarget(atlas); dropTarget(fbA); dropTarget(fbB);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteProgram(copyProg);
      const lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
    }

    return { render, renderOverlay, resetHistory, destroy };
  }

  window.VideoFX = {
    MODES, MODE_NAMES, GRADES, GRADE_NAMES, CSS_GRADE, TRANSITIONS, TRANSITION_NAMES, LETTERBOX,
    STYLES, SECTION_STYLE, BASE, cssGrade, normalise, plan, newMemory, create,
  };
})();
