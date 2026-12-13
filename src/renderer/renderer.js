'use strict';

/* Fullscreen transparent lyric player, Apple Music-style.
   - Tight scrolling column: active line centered, others fade with distance
     (no hard cut at the screen edge).
   - Scroll duration ADAPTS to lyric speed: fast lines push up quickly.
   - Word-level focus colour + capitalize.
   - Active line auto-enlarges on intense/fast bars.
   - Vibrant per-track background (whole screen recolours per song) + starfield.

   NOTE: real audio-reactive drops/beats need the WASAPI capture layer (not
   built). "Intensity" here is derived from lyric cadence. */

const els = {
  column: document.getElementById('column'),
  translation: document.getElementById('translation'),
  status: document.getElementById('status'),
  title: document.getElementById('np-title'),
  artist: document.getElementById('np-artist'),
  offset: document.getElementById('hud-offset'),
  fps: document.getElementById('hud-fps'),
  bpm: document.getElementById('hud-bpm'),
  work: document.getElementById('hud-work'),
  meters: document.getElementById('meters'),
  syncEarlierBtn: document.getElementById('btn-sync-earlier'),
  syncLaterBtn: document.getElementById('btn-sync-later'),
  progressFill: document.getElementById('hud-progress-fill'),
  scriptBtn: document.getElementById('btn-script'),
  translateBtn: document.getElementById('btn-translate'),
  ttScript: document.getElementById('tt-script'),
  ttTranslate: document.getElementById('tt-translate'),
  backdropBtn: document.getElementById('btn-backdrop'),
  presetBtn: document.getElementById('btn-preset'),
  lyricsBtn: document.getElementById('btn-lyrics'),
  spritesBtn: document.getElementById('btn-sprites'),
  audioBtn: document.getElementById('btn-audio'),
  perfBtn: document.getElementById('btn-perf'),
  keyBtn: document.getElementById('btn-key'),
  settingsCorner: document.getElementById('btn-settings-corner'),
  presyncBtn: document.getElementById('btn-presync'),
  presync: document.getElementById('presync'),
  presyncInput: document.getElementById('presync-input'),
  presyncRun: document.getElementById('presync-run'),
  presyncStatus: document.getElementById('presync-status'),
  presyncClose: document.getElementById('presync-close'),
  libraryBtn: document.getElementById('btn-library'),
  library: document.getElementById('library'),
  libraryGrid: document.getElementById('library-grid'),
  librarySearch: document.getElementById('library-search'),
  libraryAdd: document.getElementById('library-add'),
  libraryAddFolder: document.getElementById('library-add-folder'),
  libraryCount: document.getElementById('library-count'),
  libraryClose: document.getElementById('library-close'),
  libraryEmpty: document.getElementById('library-empty'),
  libraryWatchFolder: document.getElementById('library-watch-folder'),
  libraryWatchedList: document.getElementById('library-watched-list'),
  songInfoBtn: document.getElementById('btn-song-info'),
  songInfo: document.getElementById('song-info'),
  songInfoClose: document.getElementById('songinfo-close'),
  songInfoTitle: document.getElementById('songinfo-title'),
  songInfoThumb: document.getElementById('songinfo-thumb'),
  songInfoExtract: document.getElementById('songinfo-extract'),
  songInfoStatus: document.getElementById('songinfo-status'),
  songInfoAttribution: document.getElementById('songinfo-attribution'),
  similarBtn: document.getElementById('btn-similar'),
  similar: document.getElementById('similar'),
  similarClose: document.getElementById('similar-close'),
  similarStatus: document.getElementById('similar-status'),
  similarList: document.getElementById('similar-list'),
  transport: document.getElementById('transport'),
  trPrev: document.getElementById('tr-prev'),
  trPlay: document.getElementById('tr-play'),
  trNext: document.getElementById('tr-next'),
  trStop: document.getElementById('tr-stop'),
  trNow: document.getElementById('tr-now'),
  source: document.getElementById('hud-source'),
  mdBtn: document.getElementById('btn-milkdrop'),
  mdPanel: document.getElementById('milkdrop-panel'),
  mdSearch: document.getElementById('mdp-search'),
  mdList: document.getElementById('mdp-list'),
  mdStatus: document.getElementById('mdp-status'),
  mdPin: document.getElementById('mdp-pin'),
  mdRandom: document.getElementById('mdp-random'),
  mdClose: document.getElementById('mdp-close'),
  compactLine: document.getElementById('compact-line'),
  compactTranslation: document.getElementById('compact-translation'),
  ccEarlier: document.getElementById('cc-earlier'),
  ccLater: document.getElementById('cc-later'),
  ccTranslate: document.getElementById('cc-translate'),
  modeBtn: document.getElementById('btn-mode'),
  wallpaperBtn: document.getElementById('btn-wallpaper'),
  posterBtn: document.getElementById('btn-poster'),
  importLyricsBtn: document.getElementById('btn-import-lyrics'),
  poster: document.getElementById('poster'),
  posterGrid: document.getElementById('poster-grid'),
  posterStatus: document.getElementById('poster-status'),
  posterBusy: document.getElementById('poster-busy'),
  posterAuto: document.getElementById('poster-auto'),
  posterClose: document.getElementById('poster-close'),
  posterInput: document.getElementById('poster-input'),
  posterRun: document.getElementById('poster-run'),
  lyricSearchBtn: document.getElementById('btn-lyrics-search'),
  lyricSearch: document.getElementById('lyrics-search'),
  lyricSearchInput: document.getElementById('lyricsearch-input'),
  lyricSearchRun: document.getElementById('lyricsearch-run'),
  lyricSearchStatus: document.getElementById('lyricsearch-status'),
  lyricSearchBusy: document.getElementById('lyricsearch-busy'),
  lyricSearchList: document.getElementById('lyricsearch-list'),
  lyricSearchClose: document.getElementById('lyricsearch-close'),
  welcome: document.getElementById('welcome'),
  welcomeClose: document.getElementById('welcome-close'),
  whatsnew: document.getElementById('whatsnew'),
  whatsnewList: document.getElementById('whatsnew-list'),
  whatsnewVersion: document.getElementById('whatsnew-version'),
  whatsnewClose: document.getElementById('whatsnew-close'),
  modelConsentBackdrop: document.getElementById('model-consent-backdrop'),
  modelConsent: document.getElementById('model-consent'),
  hindiPack: document.getElementById('hindi-pack'),
  modelConsentBody: document.getElementById('model-consent-body'),
  modelConsentAsk: document.getElementById('model-consent-ask'),
  modelConsentYes: document.getElementById('model-consent-yes'),
  modelConsentLater: document.getElementById('model-consent-later'),
  modelConsentNever: document.getElementById('model-consent-never'),
  modelConsentLog: document.getElementById('model-consent-log'),
  cheatsheetBtn: document.getElementById('btn-shortcuts'),
  cheatsheetBackdrop: document.getElementById('cheatsheet-backdrop'),
  cheatsheet: document.getElementById('cheatsheet'),
  cheatsheetClose: document.getElementById('cheatsheet-close'),
  captureNudge: document.getElementById('capture-nudge'),
  nudgeEnable: document.getElementById('nudge-enable'),
  nudgeDismiss: document.getElementById('nudge-dismiss'),
  updatePill: document.getElementById('update-pill'),
  updateCard: document.getElementById('update-card'),
  updateVersion: document.getElementById('update-version'),
  updateInstall: document.getElementById('update-install'),
  updateLater: document.getElementById('update-later'),
  localcliCard: document.getElementById('localcli-card'),
  localcliText: document.getElementById('localcli-text'),
  localcliOptions: document.getElementById('localcli-options'),
  localcliDismiss: document.getElementById('localcli-dismiss'),
  keybox: document.getElementById('keybox'),
  keyClose: document.getElementById('keybox-close'),
  keyInput: document.getElementById('keybox-input'),
  keySave: document.getElementById('keybox-save'),
  keyStatus: document.getElementById('keybox-status'),
  acoustidInput: document.getElementById('keybox-acoustid'),
  acoustidSave: document.getElementById('keybox-acoustid-save'),
  acoustidStatus: document.getElementById('keybox-acoustid-status'),
  canvas: document.getElementById('backdrop'),
  swirl: document.getElementById('swirl'),
  milkdrop: document.getElementById('milkdrop'),
  shaderfx: document.getElementById('shaderfx'),
  hero: document.getElementById('np-hero'),
  heroTitle: document.getElementById('np-hero-title'),
  heroArtist: document.getElementById('np-hero-artist'),
};

/*
  Renderer-side crash visibility. The backend has had no way to see a JS
  error since forever — a thrown exception here just silently stopped
  whatever it was in the middle of, invisible to anyone but the person
  watching devtools. Forwarded into the same local crash.log a Rust panic
  lands in (see crashlog.rs), so a bug report has one file to attach instead
  of "well it broke, I don't know why." Local by default; sent anywhere only
  if the user turns on "Send crash reports", and then scrubbed of paths,
  usernames and media file names first (crashlog::scrub). Registered before anything else
  runs so it catches boot-time errors too.
*/
window.addEventListener('error', (e) => {
  if (!window.player || !window.player.reportClientError) return;
  const msg = e && e.error && e.error.stack ? e.error.stack : String((e && e.message) || e);
  window.player.reportClientError(msg).catch(() => {});
});
window.addEventListener('unhandledrejection', (e) => {
  if (!window.player || !window.player.reportClientError) return;
  const reason = e && e.reason;
  const msg = reason && reason.stack ? reason.stack : `unhandled rejection: ${String(reason)}`;
  window.player.reportClientError(msg).catch(() => {});
});

let cuesLatin = [];
let cuesDevanagari = null;
let cuesEnglish = null;
let cues = [];

let currentTrack = null;
let playbackStatus = 'Stopped';
let durationMs = 0;

/**
 * App version, filled from main once get-prefs resolves. Declared here
 * (rather than in onboarding-cards.js, which reads and shows it) because
 * this file's own getPrefs().then() callback writes it — and that callback
 * can fire before onboarding-cards.js's own <script> tag has even started
 * loading, since a rejected/resolved promise's microtask runs at the end of
 * THIS script's execution, before the parser moves on to the next one.
 */
let appVersion = null;

let script = 'latin';
let showTranslation = true;
let transliterationAvailable = false;
let translationAvailable = false;

let anchorPositionMs = 0;
let anchorAt = performance.now();

/** DOM line elements, one per cue, and the active one. */
let lineEls = [];
let activeIndex = -1;
/**
 * Word spans of the ACTIVE line only, with their timing bounds and last painted
 * state — `{el, startMs, endMs, state}`. Rebuilt by renderWords; read by
 * paintWords on every frame, which is why it holds numbers rather than making
 * the frame loop go back to the DOM for them.
 */
let activeWords = [];

/** How many lines either side of the active one are ever visible. */
const LINE_WINDOW = 2;
/**
 * Inclusive range of lines currently carrying inline styles. Everything outside
 * it is in the state buildColumn left it in, so only the boundary needs
 * touching when the window moves — see setActive.
 */
let styledFrom = 0;
let styledTo = -1;   // empty range

/**
 * Return a line to the hidden, unstyled state buildColumn creates.
 *
 * `visibility: hidden` rather than `display: none` because the column scrolls
 * by translating a fixed stack — removing a line from layout would shift every
 * position below it. `filter: none` rather than `blur(0)` because a filter of
 * any kind keeps the element on its own compositing layer.
 *
 * @param {HTMLElement} el
 */
function resetLineStyle(el) {
  if (!el) return;
  el.classList.remove('is-active');
  el.style.opacity = '0';
  el.style.visibility = 'hidden';
  el.style.filter = 'none';
}

/** True while in a long instrumental gap — the flickering song-name hero owns
    the centre and the lyric column is dimmed. Driven from the frame loop. */
let instrumentalGap = false;

/** Layout geometry, recomputed on resize. */
let slotPx = 0;
let targetCenterPx = 0;

const MAX_WORD_SPREAD_MS = 8000;

/* 24 per-word entrance animations (see styles.css). One is chosen per line, and
   the per-word stagger mode is randomised too, so words fire "at different
   times" and the look never repeats. Energetic lines draw from the punchy pool. */
const WORD_ANIMS = [
  'w-wave', 'w-pop', 'w-blur', 'w-glitch', 'w-spin', 'w-flip', 'w-fall', 'w-rise',
  'w-zoomout', 'w-slidel', 'w-slider', 'w-squash', 'w-swing', 'w-bounce', 'w-roll',
  'w-fold', 'w-type', 'w-neon', 'w-shake', 'w-tilt', 'w-jelly', 'w-fadescale',
  'w-zoomblur', 'w-skid',
];
const HYPE_WORD_ANIMS = ['w-pop', 'w-glitch', 'w-spin', 'w-bounce', 'w-shake', 'w-skid', 'w-zoomblur', 'w-flip', 'w-jelly'];
/* Gentle, non-translating entrances (fade / scale / flicker only) used for wordy
   lines — they never shift a word vertically, so a long line can't scatter into a
   second row while mid-cascade. */
const GENTLE_WORD_ANIMS = ['w-fadescale', 'w-zoomout', 'w-neon', 'w-pop'];
/* Continuous effects layered onto the active line. `lc-hue` is intentionally
   excluded: it animates `filter`, which would fight the active line's blur-in
   (also driven by `filter`). Only the text-shadow glow remains. */
const LINE_FX = ['lc-glow', 'lc-none', 'lc-none'];
/** 0 sequential · 1 reverse · 2 random · 3 centre-out — set per line. */
let wordDelayMode = 0;
/** Per-line base stagger step (ms), randomised so timing varies line to line. */
let wordDelayStep = 45;

/** Smoothed lyric energy (0..1); drives font size and star reactivity. */
let intensity = 0;
/** Short-lived kick on each new line, for the star/glow pulse. */
let pulse = 0;
/** Baseline energy from the song's sentiment (0..1) — sets overall motion. */
let baseEnergy = 0.35;
/** Current song mood label, for the status line. */
let currentMood = null;
/** Current song genre (genre.rs — MusicBrainz, LLM fallback); biases preset choice and shows as a library badge. */
let currentGenre = null;
/**
 * The visual profile derived from the song's mood + energy — motion character,
 * not just palette. Neutral until the sentiment pass lands. See mood.js.
 */
let moodProfile = { key: 'neutral', motion: 1, turbulence: 1, flicker: 1, warmth: 0 };

/* ---- build-up / drop engine (no audio yet — inferred from lyric gaps) ---- */
/** 0..1 ramp while an instrumental gap approaches its next lyric. */
let buildup = 0;
/** 0..1 flash that decays after a drop fires; punches colour through the glass. */
let dropFlash = 0;
/** Momentary hue rotation (deg) applied to the whole wash on a drop. */
let hueShift = 0;

const GAP_DROP_MS = 5000;   // a lyric arriving after this much silence = a "drop"
const BUILDUP_WINDOW = 3500; // ramp starts this long before the drop lands

/* "Lyrics paused" hero thresholds — how a long instrumental stretch between two
   sung lines hands the centre over to the flickering song-name hero. */
const GAP_HERO_MS = 4000;    // instrumental tail (after singing stops) must exceed this
const GAP_HERO_ENTER = 600;  // wait this long past the estimated sung-end before showing
const GAP_HERO_LEAD = 900;   // pull the hero back out this long before the next line lands

/* ---------------------------------------------------------- backdrop levels */
/* The overlay is transparent, so a faint wash is invisible over the desktop.
   These levels let the wash go from barely-there to fully opaque; a drop flash
   punches through regardless of level so colour change always reads. */
const BACKDROP_LEVELS = [
  // "faint", not "ghost": Ghost is a visual PRESET (lyrics + cloud, nothing
  // else) and having two chips offer the same word for different things was
  // confusing. This label is safe to rename — the choice persists as an index,
  // not a name — whereas the preset id is stored as a string in localStorage
  // and in the per-track overrides, so renaming that would silently discard
  // every look a user had pinned to a song.
  { name: 'faint', alpha: 0.34 },
  { name: 'tinted', alpha: 0.62 },
  { name: 'vivid', alpha: 0.84 },
  { name: 'solid', alpha: 1.0 },
];
let backdropLevel = 2; // default "vivid" — clearly visible, still lets video peek

/* ------------------------------------------------------------ artist sprites */
/** Dancing pixel actors for the current artist. */
let spriteActors = [];

/**
 * Per-line artist index for the current song, or null when nobody worked it out.
 * @type {number[]|null}
 */
let lineSingers = null;

/** Who is on the mic now, so a shared line keeps them there rather than jumping. */
let activeMicActor = -1;

/** The attribution as received, kept so it can be re-mapped when actors change. */
let attributionPayload = null;

/**
 * Bind the current cast to an attribution. The mapping itself lives in
 * sprites.js, next to the code that builds the cast and knows why the two
 * index spaces differ — and where it can be unit-tested.
 *
 * @param {{artists: string[], singers: number[]}|null} attribution
 * @returns {number[]|null} one actor index per line, or null to keep rotating
 */
function mapAttributionToActors(attribution) {
  if (!attribution) return null;
  return window.ArtistSprites.mapAttribution(
    spriteActors, attribution.artists, attribution.singers,
  );
}

/** Apply an attribution (or clear it) and refresh the mapping. */
function setAttribution(attribution) {
  attributionPayload = attribution || null;
  lineSingers = mapAttributionToActors(attributionPayload);
}
/** Transient dancers cloned from the troupe on a drop; fade out via their ttl. */
let spriteClones = [];
let spritesEnabled = true;
let lyricsVisible = true;
let artistLabel = '';

/* --------------------------------------------------------------- album art */
/** Decoded cover-art image + a pre-blurred offscreen copy used as the backdrop. */
let artImage = null;
let artBlurred = null;
let artReady = false;
let artFadeIn = 0; // 0..1 fade-in for a freshly-loaded artwork
/** Vibrant colours sampled from the current cover, used to recolour procedural dancers. */
let artPalette = null;

/* ----------------------------------------------------- audio-reactive state */
/** Whether system-audio capture is active. */
let audioEnabled = false;
/** Last sampled audio envelope (or null when capture is off). */
let audioEnv = null;

/* ---------------------------------------------------------- performance mode */
/* Lite mode trades the heaviest backdrop layers (phyllotaxis galaxy, parametric
   maths curves, constellation web, rotating rays, equalizer) and a lower canvas
   resolution for a much higher, steadier frame rate. Persisted in localStorage.
   The lyric column, wash, glows, stars, and sprites all stay on. */
let liteMode = false;

/* True while the CURRENT liteMode=true was switched on automatically by
   applyBatteryThrottle below, rather than by the user clicking the chip.
   Lets AC-restore revert what it auto-engaged without ever overriding a
   choice the user actually made — see the perfBtn click handler, which
   clears this on any manual click in either direction. */
let liteModeAutoBattery = false;

/*
  MilkDrop's internal render resolution, as a real quality tier rather than
  the old lite-only 0.55/1 binary.

  'high' renders at the ACTUAL device pixel ratio (capped at 2x) instead of
  this app's usual DPR-capped-at-1.0 rule (PERF-UX.md §0) — on any scaled
  Windows display (125%/150%, extremely common on laptops) the old fixed
  pixelRatio:1 backing store was a fraction of the physical pixels, then
  stretched, which reads as soft/washed-out. That tradeoff existed for perf
  headroom this app no longer needs to spend as carefully.

  'auto' (the default) drops to 'standard' only while transcription
  ('whisper') is actually running — the one background job heavy enough to
  be worth trading for — and holds 'high' the rest of the time, including
  for a song that needed no processing at all and has nothing competing for
  the CPU.
*/
const MD_QUALITY_SCALE = {
  performance: 0.55,
  standard: 1,
  high: Math.min(window.devicePixelRatio || 1, 2),
};
let mdQuality = 'auto';

function milkdropRenderScale() {
  if (liteMode) return MD_QUALITY_SCALE.performance; // battery/perf emergency always wins
  if (mdQuality === 'auto') return jobs.has('whisper') ? MD_QUALITY_SCALE.standard : MD_QUALITY_SCALE.high;
  return MD_QUALITY_SCALE[mdQuality] ?? MD_QUALITY_SCALE.high;
}

/*
  An explicit frame-rate cap, independent of the adaptive drawCostMs governor
  below. 'auto' is that existing governor, unchanged — cheap frames run
  uncapped (vsync), expensive ones back off. '60' is the new default: most
  displays exceed 60Hz today, and rendering faster than that burns GPU/battery
  for a difference nobody sees. Lite mode's own 30fps throttle always wins
  over this when it is active (see the throttleMs computation below).
*/
const FPS_CAP_MS = { auto: null, '60': 16, '30': 33 };
let fpsCap = '60';

/*
  How hard the visuals answer the music — one setting for every engine.

  "Intense" is the default because "the beat reactivity is very low" was the
  complaint, and it had two measurable causes:

    - MilkDrop got the raw system waveform. Butterchurn derives bass/mid/treb
      as the instant level over its own running average, so a mastered,
      side-chained track — loud all the time — barely rises above its average
      on a kick, and most presets key off exactly that ratio. `mdKick` now
      multiplies the waveform by (1 + mdKick * kick) on our own kick detector,
      which is what makes a kick stand out from the average again; `mdTarget`
      auto-gains it to a steady level first so a quiet master and a loud one
      start from the same place.
    - A preset could change only on a detected drop, at most every 42s. Plenty
      of songs never produce a drop the detector recognises, so one preset ran
      for the whole song. `beatSwitchMs` adds a change on a strong kick and
      `maxHoldMs` a ceiling with or without audio.
    - Shader scenes got the same flat levels: a mastered track sits at
      bass ~0.3-0.5 and most beams scale off that, so they barely moved.
      `shaderCurve`/`shaderGain` lift the band levels and the kick before they
      reach a shader (v^curve * gain, capped at 1): an input of 0.3 arrives as
      ~0.65 on Intense, ~0.82 on Max, 0.3 on Normal. Beat phase and hue are
      not touched. Max stops short of saturating: at 0.55 x 1.9 a level of 0.3
      already arrived as 0.98, every beat looked the same, and intensity
      without contrast reads as flat.

  `normal` is the pre-0.56 behaviour, kept exactly for anyone who liked it.

  `max` (the default since 0.59) is for "really very intense": a harder lift
  into the shaders and MilkDrop, faster preset changes, and `punch` — the
  whole visual zooms forward by up to that fraction on a kick (see
  applyKickPunch). Reduce Motion still scales every kick-driven effect down.
*/
const VIS_INTENSITY = {
  chill:   { mdTarget: 0.45, mdKick: 0.3, dropSwitchMs: 90000, beatSwitchMs: 0,     maxHoldMs: 0,     kickFloor: 0.16, flashGain: 0.7, pulseGain: 0.7,  shaderCurve: 1,   shaderGain: 0.75 },
  normal:  { mdTarget: 0.6,  mdKick: 0.8, dropSwitchMs: 42000, beatSwitchMs: 0,     maxHoldMs: 0,     kickFloor: 0.10, flashGain: 1,   pulseGain: 1,    shaderCurve: 1,   shaderGain: 1 },
  intense: { mdTarget: 0.85, mdKick: 1.8, dropSwitchMs: 8000,  beatSwitchMs: 14000, maxHoldMs: 30000, kickFloor: 0.06, flashGain: 1.3, pulseGain: 1.45, shaderCurve: 0.7, shaderGain: 1.5 },
  max:     { mdTarget: 0.95, mdKick: 2.8, dropSwitchMs: 5000,  beatSwitchMs: 9000,  maxHoldMs: 20000, kickFloor: 0.04, flashGain: 1.6, pulseGain: 1.8,  shaderCurve: 0.6, shaderGain: 1.7, punch: 0.06 },
};
let visIntensity = 'max';
function intensityCfg() { return VIS_INTENSITY[visIntensity] || VIS_INTENSITY.max; }

/**
 * Zoom a full-screen GPU layer forward on the kick: `scale(1 + punch * kick)`.
 * A CSS transform, so it is the compositor's job — no repaint, no extra pass
 * over the shader or MilkDrop. Not yet measured in the real app (the perf
 * harness, scripts/perf/, is the place to do that on the target machine).
 * Written only when the value moves, and reset to nothing when a tier without
 * punch is chosen.
 * @param {HTMLElement|null} el
 * @param {number} kick 0..1, already scaled by Reduce Motion
 */
function applyKickPunch(el, kick) {
  if (!el) return;
  const punch = intensityCfg().punch || 0;
  const scale = 1 + punch * Math.max(0, Math.min(1, kick));
  const prev = el._punch || 1;
  if (Math.abs(scale - prev) < 0.002 && !(scale === 1 && prev !== 1)) return;
  el._punch = scale;
  el.style.transform = scale === 1 ? '' : `scale(${scale.toFixed(4)})`;
}

/* ------------------------------------------------------------ reduced motion */
/*
  Honours the OS "reduce motion" / "reduce animations" setting for the CANVAS
  layer. styles.css already had three `prefers-reduced-motion` blocks, but CSS
  cannot reach anything drawn into a canvas — so the entire visual engine
  (fullscreen drop flashes, shockwaves, confetti) ignored the setting
  completely until this existed.

  That matters more than a preference here: the drop effect floods the WHOLE
  screen with a high-contrast flash and spikes a white core over it, repeatedly,
  driven by the music. Large-area rapid luminance change is the specific
  photosensitive-seizure hazard WCAG 2.3.1 is about, so a user who has asked
  their OS for less motion must not get it.

  Deliberately NOT a full stop: reduced motion should leave the app useful, not
  broken. Lyrics still sync, colour still drifts, the backdrop still lives —
  what goes away is the fullscreen strobing and the violent bursts. Live via a
  `change` listener so toggling the OS setting takes effect without a restart.
*/
const reducedMotionQuery = window.matchMedia
  ? window.matchMedia('(prefers-reduced-motion: reduce)')
  : null;
let reducedMotion = Boolean(reducedMotionQuery && reducedMotionQuery.matches);

function applyReducedMotion() {
  // Mirror it onto <body> so CSS rules can key off the same signal rather than
  // maintaining a second, independently-drifting media query.
  document.body.classList.toggle('reduced-motion', reducedMotion);
}

if (reducedMotionQuery) {
  const onChange = (e) => { reducedMotion = e.matches; applyReducedMotion(); };
  // addEventListener is the modern form; older WebViews only have addListener.
  if (reducedMotionQuery.addEventListener) reducedMotionQuery.addEventListener('change', onChange);
  else if (reducedMotionQuery.addListener) reducedMotionQuery.addListener(onChange);
}

/* --------------------------------------------------------- WebKitGTK (Linux) */
/*
  WebKitGTK re-rasterises every `backdrop-filter` region on each frame the
  animated backdrop underneath changes, and the chrome has ~17 of them (HUD
  pills, buttons, panels). Measured in the real app on Linux (GTX 1650 Ti +
  UHD 630, Hyprland, WebKitGTK 2.54, rAF over 3s windows, three interleaved
  runs each): 3 fps with the blurs, 54-55 fps with only the blurs removed —
  dropping the WebGL swirl or the 2D backdrop instead moved it to 3-4 fps.
  WebView2 composites the same blurs cheaply, so this stays Linux-only.

  Visually near-free: the blurred surfaces are already ~94% opaque
  (--chrome-surface), so the blur was barely visible through them anyway.
  Detected by UA — WebKitGTK's has "Linux" and no Chromium token — and set on
  <html> so styles.css can switch the blurs off in one rule.
*/
document.documentElement.classList.toggle(
  'webkitgtk',
  /\bLinux\b/.test(navigator.userAgent) && !/Chrome\//.test(navigator.userAgent),
);

/* Whether the overlay window is on screen. False after Ctrl+Alt+H or the tray's
   hide. Both render loops park on this — see the onVisibility handler. */
let overlayVisible = true;

/* Whether wallpaper mode has been auto-paused by the backend (on battery,
   screen locked, or another app has exclusive fullscreen — see
   start_power_watcher in lib.rs and the onWallpaperPower handler). Only ever
   true while actually in wallpaper mode; independent of overlayVisible so a
   manual Ctrl+Alt+H hide and an automatic power-triggered pause can't stomp
   on each other's state. */
let wallpaperSuspended = false;

/* Whether overlay mode (full/bar/strip) has been auto-paused by the backend:
   screen locked, another app has exclusive fullscreen, or this window itself
   is occluded (minimized / cloaked) — see start_power_watcher's overlay
   branch and the onOverlayPower handler. Independent of wallpaperSuspended,
   which only ever applies in wallpaper mode. */
let overlayPaused = false;

/* The single gate both render loops actually check. All three conditions
   have to allow rendering — any one being false must stop it. */
function canRender() { return overlayVisible && !wallpaperSuspended && !overlayPaused; }

/* Last progress width actually written, in tenths of a percent. -1 forces the
   next frame to write, which is what resets it on a track change. */
let lastProgressPct = -1;

/* Eased spectral centroid, 0..1 — the live "brightness" of the mix, which is
   what separates a filtered breakdown from a full-range drop at equal loudness.
   Starts at the value a mid-range mix settles on, so the first seconds of a
   track do not swing the hue while it converges. */
let brightness = 0.3;

/* --------------------------------------------------------------- sync core */

function estimatePosition() {
  if (playbackStatus !== 'Playing') return anchorPositionMs;
  return anchorPositionMs + (performance.now() - anchorAt);
}

function findCueIndex(positionMs) {
  let lo = 0;
  let hi = cues.length - 1;
  let found = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (cues[mid].timeMs <= positionMs) {
      found = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return found;
}

/**
 * Per-word timings for a line — syllable-weighted, see wordtiming.js.
 *
 * Kept as a thin wrapper so the renderer still works if that script fails to
 * load: the fallback is the old even split, which is worse but never blank.
 *
 * @param {string} text
 * @param {number} startMs
 * @param {number} endMs
 * @returns {Array<{word: string, startMs: number, endMs: number}>}
 */
function buildWordTimings(text, startMs, endMs) {
  if (window.WordTiming) return window.WordTiming.build(text, startMs, endMs);

  const words = String(text || '').split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const span = Math.max(0, Math.min(endMs - startMs, MAX_WORD_SPREAD_MS));
  const each = span / words.length;
  return words.map((word, i) => ({
    word,
    startMs: startMs + each * i,
    endMs: startMs + each * (i + 1),
  }));
}

/**
 * When a line stops being sung (ms).
 *
 * `endMs` is real data — the LRC gap marker that closes the line, parsed on
 * the Rust side (src-tauri/src/lyrics.rs). Only when a line has none do we fall
 * back to "it runs until the next line starts", which overstates every line
 * followed by an instrumental stretch.
 *
 * @param {number} index
 * @returns {number}
 */
function lineEndMs(index) {
  const cue = cues[index];
  if (!cue) return 0;
  if (Number.isFinite(cue.endMs) && cue.endMs > cue.timeMs) return cue.endMs;
  const next = cues[index + 1];
  return next ? next.timeMs : cue.timeMs + 3000;
}

/** On-screen duration of a line (ms). */
function lineDurationMs(index) {
  const cue = cues[index];
  if (!cue) return 3000;
  return Math.max(250, lineEndMs(index) - cue.timeMs);
}

/**
 * True when playback sits in a long instrumental stretch AFTER the active line
 * has finished — the "lyrics paused, music playing" state where the flickering
 * song-name hero should take over.
 *
 * The line's sung end comes from its `endMs` gap marker when the lyric source
 * provided one, and is otherwise estimated from its word count (capped at the
 * distance to the next line). The hero appears once that end has passed and
 * steps back out shortly before the next line arrives.
 *
 * @param {number} positionMs
 * @returns {boolean}
 */
function isInstrumentalGap(positionMs) {
  if (cues.length === 0 || activeIndex < 0) return false;
  const line = cues[activeIndex];
  const next = cues[activeIndex + 1];
  const nextStart = next ? next.timeMs : (durationMs > 0 ? durationMs : Infinity);

  let sungEnd;
  if (Number.isFinite(line.endMs) && line.endMs > line.timeMs) {
    sungEnd = Math.min(line.endMs, nextStart);
  } else {
    const words = (line.text || '').split(/\s+/).filter(Boolean).length;
    sungEnd = line.timeMs + Math.min(nextStart - line.timeMs, Math.max(1400, words * 360));
  }

  if (nextStart - sungEnd < GAP_HERO_MS) return false; // tail too short to bother
  return positionMs > sungEnd + GAP_HERO_ENTER && (nextStart - positionMs) > GAP_HERO_LEAD;
}

/**
 * Line energy from cadence: words per second. Fast, wordy bars score high.
 * @param {number} index
 * @returns {number} 0..1
 */
function lineEnergy(index) {
  const cue = cues[index];
  if (!cue) return 0;
  const words = cue.text.split(/\s+/).filter(Boolean).length;
  if (words === 0) return 0;
  const wps = words / (lineDurationMs(index) / 1000);
  return Math.max(0, Math.min(1, wps / 4.5));
}

/**
 * How hard the GPU swirl field should spiral right now, 0..1.
 *
 * The rule is "swirl into the space the lyrics aren't using". Big spirals are
 * gorgeous but they fight dense text for attention, so the field opens up when
 * there is visual headroom and pulls back when there is a lot to read:
 *
 *   - no lyrics at all / instrumental tail  -> fully open, nothing to compete with
 *   - a short line held for a long time     -> open, the screen is mostly empty
 *   - a long, fast, wordy bar               -> calm, keep the text legible
 *
 * Build-ups and drops override the calm-down, because a drop should always be
 * allowed to take over the screen.
 *
 * @param {number} positionMs current playback position
 * @returns {number} 0..1 target swirl strength
 */
function swirlTarget(positionMs) {
  // Energy floor: hyped songs keep more motion even mid-verse.
  const floor = 0.16 + baseEnergy * 0.30;

  // Nothing to read — either no synced lyrics, lyrics hidden, or an
  // instrumental stretch. This is the "swirl big" case.
  const noText = cues.length === 0 || activeIndex < 0 || !lyricsVisible || instrumentalGap;
  let target;
  if (noText) {
    target = 0.82;
  } else {
    const cue = cues[activeIndex];
    const chars = (cue && cue.text ? cue.text.trim().length : 0);
    if (chars === 0) {
      target = 0.82;
    } else {
      // Occupancy: how much of this line's on-screen time is actually spent
      // delivering text. ~14 chars/second is a normal sung cadence, so a line
      // at or above that reads as "dense" and damps the swirl toward the floor.
      const seconds = lineDurationMs(activeIndex) / 1000;
      const density = Math.min(1, (chars / 14) / Math.max(0.35, seconds));
      // Short lines (hooks, one-word ad-libs) get extra room on top.
      const brevity = 1 - Math.min(1, chars / 46);
      target = floor + (1 - density) * 0.55 + brevity * 0.20;
    }
  }

  // Musical surges always win over the text-density damping.
  target = Math.max(target, buildup * 0.95, dropFlash * 0.9);
  // A little continuous lift from overall loudness so quiet passages settle.
  target += intensity * 0.10;

  return Math.max(0, Math.min(1, target));
}

/**
 * Fire a "drop": a lyric just landed after a long instrumental gap. Punches the
 * background flash, spikes the pulse, rotates the hue, and shakes the stage.
 */
/*
  Beat typography (kinetic-type.js): the sung word takes each beat.

  `audioEnv.kick` is an envelope — it jumps on a kick and decays over the
  next frames — so testing it against a floor would fire on every frame of
  the decay. This fires on the ONSET only: a jump of 0.15 over the last
  frame's value.
*/
let kineticPrevKick = 0;
function kineticKick(kick, floor, now) {
  const onset = kick > floor && kick > kineticPrevKick + 0.15;
  kineticPrevKick = kick;
  if (onset) kineticBeat(kick, false, now);
}
function kineticBeat(strength, drop, now) {
  if (!window.KineticType || activeWords.length === 0) return;
  window.KineticType.onBeat(activeWords, strength, {
    mood: moodProfile && moodProfile.key, genre: currentGenre, reduced: reducedMotion, drop, now,
  });
}

function triggerDrop() {
  kineticBeat(1, true, performance.now());
  noteDirectionMoment('drop');
  dropFlash = 1;
  pulse = 2.2;               // harder body punch
  flicker = 1;               // hard strobe burst on the drop
  beatFlash = 1;
  hueShift = (Math.random() < 0.5 ? -1 : 1) * (25 + Math.random() * 35);
  bgHue = (bgHue + 40 + Math.random() * 80) % 360; // big colour jump on the drop
  // Force an energetic scene and fire the celebratory particles.
  scene.rays = true;
  scene.eq = true;
  // Triple concentric shockwave — a fast lead ring plus two staggered followers
  // read as a real detonation instead of a single hoop.
  spawnRipple(1.4);
  setTimeout(() => spawnRipple(1.0), 90);
  setTimeout(() => spawnRipple(0.7), 190);
  spawnConfetti(window.innerWidth, window.innerHeight, shiftHex((palette && palette[3]) || '#e94560', bgHue));
  // Re-appear the whole troupe with mixed entrance animations for a big "moment"
  // (corners fly-in, warp-slide, materialize, spiral, pop, teleport…), and
  // MULTIPLY them: transient clones burst across the screen and dance hard, then
  // fade out — the drop feels like the crowd doubling.
  if (spritesEnabled && spriteActors.length > 0) {
    const now = performance.now();
    for (const actor of spriteActors) actor.triggerSpawn(now, null);
    spawnCloneTroupe(now);
  }
  const stage = document.getElementById('stage');
  if (stage) {
    stage.classList.remove('fx-shake');
    void stage.offsetWidth; // restart the shake animation
    stage.classList.add('fx-shake');
  }
}

/**
 * Multiply the troupe on a drop: spawn short-lived clones of every dancer,
 * scattered across the lower screen, all set "active" so they dance the full
 * hype move set. Each clone fades out via its ttl. Capped so a run of drops
 * can't flood the stage.
 * @param {number} now performance.now()
 */
function spawnCloneTroupe(now) {
  if (!window.ArtistSprites || spriteActors.length === 0) return;
  const perActor = 2 + ((Math.random() * 2) | 0); // 2–3 clones each
  const CAP = 28;
  let made = 0;
  for (const base of spriteActors) {
    for (let k = 0; k < perActor && spriteClones.length < CAP; k += 1) {
      const clone = new window.ArtistSprites.SpriteActor(base.look, made, spriteActors.length * perActor);
      clone.active = true;                         // clones always dance hard
      clone.name = '';                             // no nameplates on clones — keeps it clean
      clone.ttl = 2400 + Math.random() * 2000;     // lifespan (ms)
      clone.x = 0.04 + Math.random() * 0.92;
      clone.y = 0.58 + Math.random() * 0.36;
      clone.scale *= 0.62 + Math.random() * 0.4;
      clone.triggerSpawn(now, null);
      spriteClones.push(clone);
      made += 1;
    }
  }
}

/* -------------------------------------------------------- column rendering */

/** Rebuild the whole column for the current cue set. */
/**
 * Scripts whose glyphs carry combining marks (matras, nuktas, viramas) that
 * must stay welded to their base consonant. Bebas Neue's Latin tracking and
 * the `overflow-wrap: anywhere` used for long Latin lines both break those
 * clusters apart, which shows up as vowel signs floating off their letters.
 * `.ln--complex` turns both off — see styles.css.
 *
 * Covers Devanagari, Bengali, Gurmukhi, Gujarati, Oriya, Tamil, Telugu,
 * Kannada, Malayalam, Sinhala, Thai, Arabic and Hebrew.
 */
const COMPLEX_SCRIPT_RE = new RegExp(
  '[' +
  '\\u0590-\\u05FF' +   // Hebrew
  '\\u0600-\\u06FF' +   // Arabic
  '\\u0900-\\u0DFF' +   // Devanagari … Sinhala (incl. Gurmukhi, Bengali, Tamil)
  '\\u0E00-\\u0E7F' +   // Thai
  ']'
);

/**
 * Whether a lyric line needs complex-script text shaping.
 * @param {string} text
 * @returns {boolean}
 */
function needsComplexShaping(text) {
  return COMPLEX_SCRIPT_RE.test(text || '');
}

function buildColumn() {
  els.column.textContent = '';
  lineEls = cues.map((cue) => {
    const el = document.createElement('div');
    // Tagged per line, not per track, so a code-switched song (a Hindi hook
    // over English bars) shapes each line correctly.
    el.className = needsComplexShaping(cue.text) ? 'ln ln--complex' : 'ln';
    el.textContent = cue.text || ' ';
    // The `.ln` rule carries `filter: blur(4px)` for the sharpen-in effect,
    // which would promote every line in the song to its own compositing layer
    // the moment the column is built. Start hidden and unfiltered; setActive()
    // reveals and blurs only the two lines either side of the active one.
    el.style.visibility = 'hidden';
    el.style.filter = 'none';
    els.column.appendChild(el);
    return el;
  });
  activeIndex = -1;
  activeWords = [];   // the old line's spans are gone with the old column
  styledFrom = 0; styledTo = -1;   // fresh elements carry no inline styling yet
}

/** Render a cue's words (interpolated per-word timing) into an element. */
function renderWords(el, index) {
  const cue = cues[index];
  /*
    Measured timings win. `cue.words` is present when a Whisper transcription
    anchored this line directly AND the real line's word count matched the
    transcribed one exactly (see align::align_lyrics on the Rust side) —
    otherwise falls back to estimating the split from syllables (wordtiming.js).
  */
  const timings = Array.isArray(cue.words) && cue.words.length > 0
    ? cue.words
    : buildWordTimings(cue.text, cue.timeMs, lineEndMs(index));

  el.textContent = '';
  activeWords = [];
  const n = timings.length;
  timings.forEach((timing, i) => {
    const span = document.createElement('span');
    span.className = 'word';
    span.textContent = timing.word;
    // Bounds are kept alongside the element (see paintWords) rather than read
    // back out of the DOM every frame.
    activeWords.push({ el: span, startMs: timing.startMs, endMs: timing.endMs, state: -1 });
    // Stagger the entrance so words fire at different times; the mode is picked
    // per line (sequential / reverse / random / centre-out).
    let d;
    switch (wordDelayMode) {
      case 1: d = (n - 1 - i) * wordDelayStep; break;
      case 2: d = Math.random() * n * wordDelayStep; break;
      case 3: d = Math.abs(i - (n - 1) / 2) * wordDelayStep; break;
      default: d = i * wordDelayStep;
    }
    span.style.animationDelay = `${Math.round(d)}ms`;
    el.appendChild(span);
  });
}

/**
 * Advance the active line: scroll the column so it stays centered, fade lines
 * by distance, and adapt the scroll duration to how fast the lyrics move.
 * @param {number} index
 */
function setActive(index) {
  if (index === activeIndex) return;

  const prev = activeIndex;

  // Revert the old active line to plain text.
  if (activeIndex >= 0 && lineEls[activeIndex]) {
    lineEls[activeIndex].textContent = cues[activeIndex].text || ' ';
  }
  activeIndex = index;

  /* The compact modes have no scrolling column, so this one element is the
     whole lyric display. Written here rather than every frame — the line only
     changes when the active cue does. */
  if (els.compactLine) {
    els.compactLine.textContent = index >= 0 && cues[index] ? (cues[index].text || '') : '';
  }

  /*
    Which dancer is "on the mic".

    Until 0.21.0 this was `index % spriteActors.length` — collaborators took
    turns as the line advanced, because no lyric source carries per-line
    attribution and none can be bought. On a three-artist track that is right
    one line in three by accident.

    When an attribution has been worked out for the song (see attribute.js) it
    names the artist per line instead, and the rotation stays as the fallback
    for everything else: no provider, a solo artist, a line the model marked
    shared. -1 means shared or unknown, and keeps whoever was already up rather
    than picking someone arbitrary for a chorus.
  */
  if (spriteActors.length > 0) {
    let on = index >= 0 ? index % spriteActors.length : 0;
    if (lineSingers && index >= 0 && index < lineSingers.length) {
      const named = lineSingers[index];
      if (named >= 0 && named < spriteActors.length) on = named;
      else if (activeMicActor >= 0) on = activeMicActor;
    }
    activeMicActor = on;
    const now = performance.now();
    for (let i = 0; i < spriteActors.length; i += 1) {
      const actor = spriteActors[i];
      const takingMic = i === on && !actor.active;
      actor.active = i === on;
      if (takingMic) actor.triggerSpawn(now, 'teleport');
    }
  }

  // A lyric arriving after a long instrumental gap is a "drop" — but only when
  // we advanced one line naturally (not on a seek/jump), to avoid false fires.
  // The gap is measured from where the previous line STOPPED being sung, not
  // where it started; measuring from the start counts the line's own length as
  // silence and fires drops that aren't there.
  if (index >= 0 && index === prev + 1) {
    const prevTime = index > 0 ? lineEndMs(index - 1) : 0;
    if (cues[index].timeMs - prevTime > GAP_DROP_MS) triggerDrop();
  }

  if (index < 0) {
    // No line is active, so the cached spans above now point at detached
    // elements — drop them rather than let paintWords keep styling orphans.
    activeWords = [];
    els.column.style.transform = `translateY(${targetCenterPx}px)`;
    updateTranslation(index);
    updateHero();
    return;
  }

  // Intensity → active line scale (auto-enlarge on fast/intense bars), but
  // capped by line length so long lines stay inside the 80% container.
  const energy = lineEnergy(index);
  intensity = intensity * 0.4 + energy * 0.6;
  pulse = 1;
  spawnRipple(energy); // an expanding ring pings out on every new line

  // Re-estimate the beat period from this line's cadence so every reactive layer
  // pulses in time with the song. Wordy/fast lines imply a quicker tempo; clamp
  // to a musical range (~80–180 BPM). Realign the clock so a beat lands now.
  const words = (cues[index].text || '').split(/\s+/).filter(Boolean).length;
  const perWord = words > 0 ? lineDurationMs(index) / words : 500;
  beatPeriodMs = Math.max(333, Math.min(750, perWord * 1.6));
  beatClockMs = 0;
  beatFlash = 1;
  // Shrink long lines so they fit the 80% box on ONE row where possible (a lower
  // floor than before — very long lines were still overflowing and colliding with
  // the neighbouring lines). The line wraps cleanly if it still can't fit.
  const chars = (cues[index].text || '').length;
  const fit = Math.max(0.5, Math.min(1, 24 / Math.max(1, chars)));
  // Larger centre line than before, so it towers over its (now much smaller at
  // 0.62, blurred) neighbours — a strong size hierarchy. `fit` is the overflow
  // guard: it divides the scale down for long lines so a bigger base can't push
  // wide lyrics past the 80% box (the earlier overflow/collision regression).
  const activeScale = Math.min(2.5, (1.95 + intensity * 0.6) * fit);

  // Adaptive scroll duration: fast lyrics push up quickly, slow lyrics glide.
  const dur = Math.max(150, Math.min(460, lineDurationMs(index) * 0.28));
  els.column.style.transitionDuration = `${dur}ms`;

  // Scroll so the active line's center sits at the target Y.
  const shift = targetCenterPx - (index + 0.5) * slotPx;
  els.column.style.transform = `translateY(${shift}px)`;

  /*
    Per-line state, applied ONLY to the lines that can be seen.

    This used to walk every line in the song on each change. The window is five
    lines wide, so on a 90-line track that was ~85 elements per line change
    being written four style properties each to set them to values they already
    held — and every one of those writes dirties the column's style tree, so
    the recalculation lands exactly on the frame the lyric advances, which is
    the most visible moment there is.

    Lines are now touched when they ENTER the window and reset when they LEAVE
    it, so the work is proportional to the view rather than the song.
  */
  const from = Math.max(0, index - LINE_WINDOW);
  const to = Math.min(lineEls.length - 1, index + LINE_WINDOW);

  for (let i = styledFrom; i <= styledTo; i += 1) {
    if (i < from || i > to) resetLineStyle(lineEls[i]);
  }
  styledFrom = from;
  styledTo = to;

  for (let i = from; i <= to; i += 1) {
    const el = lineEls[i];
    const d = Math.abs(i - index);
    if (i === index) {
      el.classList.add('is-active');
      el.style.setProperty('--active-scale', activeScale.toFixed(3));
      el.style.opacity = '1';
      // Must be set explicitly, not inherited from having been a neighbour a
      // moment ago: lines start hidden, so a line reached WITHOUT passing
      // through the neighbour state — the first line of a song, or any line
      // landed on by a seek — would otherwise go active while still hidden.
      el.style.visibility = '';
      // Clear the inline blur → the CSS `.is-active { filter: blur(0) }` takes
      // over and the line "sharpens in" from its previous neighbour blur.
      el.style.filter = '';
    } else {
      el.classList.remove('is-active');
      const op = d === 1 ? 0.34 : d === 2 ? 0.07 : 0;
      el.style.opacity = String(op);

      /*
        Only the two lines either side are ever visible, so only they get a
        blur.

        This used to blur EVERY line in the song, including the dozens sitting
        at opacity 0. A CSS filter promotes each element to its own compositing
        layer, so a 60-line track had Chromium rasterising 60 blur layers per
        frame with ~55 of them invisible — which is why the frame rate
        collapsed as soon as lyrics were on screen and recovered the moment
        only the hero showed. Measured on a real device: 15-20fps with lyrics
        against 27-28fps without.

        `visibility: hidden` keeps the element in layout — the column scrolls
        by translating a fixed stack, so removing lines with `display: none`
        would shift every position — while taking it out of paint entirely.
      */
      el.style.visibility = '';
      el.style.filter = `blur(${d === 1 ? 3.5 : 6}px)`;
    }
  }

  updateHero();

  // Vary the text "moment": pick a random per-word entrance (punchier pool when
  // the line is energetic), a random stagger mode + step, and a random
  // continuous line effect — so no two lines animate the same way.
  //
  // Wordy lines use a GENTLE, non-translating entrance and a much tighter
  // cascade: a large per-word stagger on a long line left half the words frozen
  // mid-animation (shifted/scaled), which spread the line into a scattered,
  // overlapping "two-row" mess. Capping the total cascade time keeps every word
  // settling almost together, so the line always reads cleanly.
  const gentle = words > 9;
  const pool = gentle ? GENTLE_WORD_ANIMS : (energy > 0.55 ? HYPE_WORD_ANIMS : WORD_ANIMS);
  const animCls = pool[(Math.random() * pool.length) | 0];
  wordDelayMode = gentle ? 0 : (Math.random() * 4) | 0;
  const maxCascadeMs = gentle ? 150 : 260;
  wordDelayStep = Math.min(28 + Math.random() * 45, maxCascadeMs / Math.max(1, words));
  const line = lineEls[index];
  WORD_ANIMS.forEach((c) => line.classList.remove(c));
  LINE_FX.forEach((c) => line.classList.remove(c));
  void line.offsetWidth; // restart animations even on the same class
  line.classList.add(animCls);
  const lfx = LINE_FX[(Math.random() * LINE_FX.length) | 0];
  if (lfx !== 'lc-none') line.classList.add(lfx);

  renderWords(line, index);
  updateTranslation(index);
}

/* Word states, cheap to compare. */
const WORD_PENDING = 0;
const WORD_SINGING = 1;
const WORD_SUNG = 2;

/**
 * Highlight the word being sung.
 *
 * Runs every frame, so it does no DOM *reading* at all: the spans and their
 * numeric bounds are captured once in renderWords, and each word remembers the
 * state it is already in so the class list is only touched on a transition —
 * roughly once per word per line instead of once per word per frame.
 *
 * The previous version called querySelectorAll and re-parsed two dataset
 * attributes (string → number) for every word on every frame: for a 10-word
 * line that was 600 queries and 1200 string parses a second, to produce about
 * ten actual changes.
 *
 * @param {number} positionMs
 */
function paintWords(positionMs) {
  for (let i = 0; i < activeWords.length; i += 1) {
    const w = activeWords[i];
    const state = positionMs >= w.endMs ? WORD_SUNG
      : positionMs >= w.startMs ? WORD_SINGING
        : WORD_PENDING;

    if (state !== w.state) {
      w.state = state;
      const cl = w.el.classList;
      cl.toggle('word--active', state === WORD_SINGING);
      cl.toggle('word--sung', state === WORD_SUNG);
      // Leaving the active state: clear the fill so a re-entry starts clean and
      // a sung word is not left mid-wipe.
      if (state !== WORD_SINGING) w.el.style.removeProperty('--fill');
    }

    /*
      Karaoke-grade fill. The active word is wiped left→right over its own
      duration, the way karaoke has always coloured the syllable being sung —
      not the old all-at-once highlight. This is the ONE per-frame style write
      in the lyric loop, on a single element, and it is quantised to ~40 steps
      so a word only re-paints when the wipe visibly advances.
    */
    if (state === WORD_SINGING) {
      const dur = w.endMs - w.startMs;
      const p = dur > 0 ? (positionMs - w.startMs) / dur : 1;
      const step = Math.max(0, Math.min(1, Math.round(p * 40) / 40));
      if (step !== w.fill) {
        w.fill = step;
        w.el.style.setProperty('--fill', String(step));
      }
    }
  }
}

/**
 * Why the translation line is not showing, or '' when it is fine.
 *
 * Translations are looked up BY INDEX, so a list of a different length is
 * unusable and gets hidden — correct, but until now completely silent, which
 * left "does translation work with sync?" unanswerable from the UI. The honest
 * answer is that they work together until the line counts disagree, and that
 * now says so.
 *
 * @returns {string}
 */
function translationBlockedReason() {
  if (!cuesEnglish) return '';
  if (cuesEnglish.length !== cues.length) {
    return `${cues.length} lyric lines, ${cuesEnglish.length} translated — can't line them up`;
  }
  return '';
}

function updateTranslation(index) {
  // The translation is looked up BY INDEX, so it is only meaningful against the
  // exact list it was produced from. A Devanagari track fetched as its own
  // LRCLIB entry can have a different line count from the Latin one, which
  // would otherwise caption each line with a neighbour's translation.
  const aligned = Boolean(cuesEnglish) && cuesEnglish.length === cues.length;
  if (!showTranslation || !aligned || index < 0 || index >= cuesEnglish.length) {
    els.translation.classList.remove('is-visible');
    els.translation.textContent = '';
    if (els.compactTranslation) els.compactTranslation.textContent = '';
    return;
  }
  const text = (cuesEnglish[index] && cuesEnglish[index].text) || '';
  els.translation.textContent = text;
  els.translation.classList.toggle('is-visible', Boolean(text.trim()));
  // The compact modes hide the stage, so the normal translation element goes
  // with it; this is the same text in the one place still on screen.
  if (els.compactTranslation) els.compactTranslation.textContent = text;
}

/* ---------------------------------------------------------------- main loop */

function frame() {
  try {
    // Hidden overlay, or wallpaper mode auto-paused (battery/lock/fullscreen):
    // nothing here has a visible effect, and the DOM writes below are the
    // expensive kind. Position is derived from a timestamp, not accumulated,
    // so skipping frames loses nothing.
    if (!canRender()) return;

    const positionMs = estimatePosition();
    if (cues.length > 0) {
      setActive(findCueIndex(positionMs));
      paintWords(positionMs);
    }

    // "Lyrics paused" hero: during a long instrumental stretch, dim the lyric
    // column (via body.is-instrumental) and let the flickering song-name hero
    // take the centre; it pulls back before the next line lands.
    const gapNow = cues.length > 0 && isInstrumentalGap(positionMs);
    if (gapNow !== instrumentalGap) {
      instrumentalGap = gapNow;
      document.body.classList.toggle('is-instrumental', gapNow);
      updateHero();
    }

    // Progress bar, quantised to 0.1% rather than written every vsync. The bar
    // is a few hundred pixels wide, so a full-precision 60Hz write is ~50 style
    // invalidations a second that resolve to the same pixels — on a surface
    // whose compositing is already the dominant cost. Quantising is the whole
    // throttle: 0.1% of a 3-minute track is 180ms, so this settles at ~5
    // writes/s and scales with the track rather than needing a second timer.
    if (durationMs > 0) {
      const pct = Math.max(0, Math.min(100, (positionMs / durationMs) * 100));
      const step = Math.round(pct * 10) / 10;
      if (step !== lastProgressPct) {
        lastProgressPct = step;
        els.progressFill.style.width = `${step}%`;
      }
    }

    // Build-up ramp: while a long instrumental gap approaches its next lyric,
    // ramp 0→1 over the final BUILDUP_WINDOW ms so the wash swells before a drop.
    let targetBuildup = 0;
    if (cues.length > 0) {
      const nextIdx = activeIndex + 1;
      const gapStart = activeIndex >= 0 ? lineEndMs(activeIndex) : 0;
      if (nextIdx < cues.length && cues[nextIdx].timeMs - gapStart > GAP_DROP_MS) {
        const toNext = cues[nextIdx].timeMs - positionMs;
        if (toNext > 0 && toNext < BUILDUP_WINDOW) targetBuildup = 1 - toNext / BUILDUP_WINDOW;
      }
    }
    buildup += (targetBuildup - buildup) * 0.08;

    intensity *= 0.997;
    pulse *= 0.92;
    dropFlash *= 0.94;
    hueShift *= 0.95;
  } catch (err) {
    console.error('[frame]', err);
  } finally {
    // Hidden or auto-paused: stop rescheduling entirely rather than waking up
    // every vsync just to hit the early return above. onVisibility/
    // onWallpaperPower restart the loop when either condition clears.
    if (canRender()) requestAnimationFrame(frame);
  }
}

/* --------------------------------------------------------------- starfield */

const ctx = els.canvas.getContext('2d');

/* GPU swirl field (src/renderer/swirl.js). When it initialises, it owns the
   fluid colour base and the 2D flat wash below is thinned right down so the
   shader shows through; when WebGL2 is missing this stays false and the
   original wash is painted at full strength. */
const swirlOn = (() => {
  try {
    return Boolean(window.SwirlField && window.SwirlField.init(els.swirl));
  } catch (err) {
    console.warn('[swirl] init threw, using the 2D wash:', err && err.message);
    return false;
  }
})();

/* Smoothed 0..1 swirl drive. Eased rather than set directly so the spiral
   accelerates and unwinds over ~a second instead of snapping between lines. */
let swirlDrive = 0;

let stars = [];
let glows = [];
let palette = ['#0d0d1a', '#4361ee', '#7209b7', '#4cc9f0'];
let baseTint = '#0d0d1a';
let vignette = null; // cached gradient, rebuilt on resize

/* The palette exactly as delivered (artwork hash, then mood), before the key
   tint below. Kept because the key usually arrives AFTER the palette does —
   they come from different passes — so the tint has to be re-applied to the
   original rather than compounded onto an already-tinted one. */
let rawPalette = null;
/* The current song's musical key (key.rs), or null when nothing was decisive
   enough to name. Cleared on every track change. */
let songKey = null;

/* Hue targets for the key tint: minor pulls toward blue, major toward amber —
   the "minor cool, major warm" of JOB-ENGINE §5.5. Applied as a partial nudge
   TOWARD the target rather than a fixed rotation, because a fixed rotation
   warms a blue palette and cools a red one. */
const KEY_HUE_MINOR = 215;
const KEY_HUE_MAJOR = 35;
/* How far toward that target. Small on purpose: this biases the artwork's own
   colours, it does not replace them with two fixed schemes. */
const KEY_HUE_AMOUNT = 0.18;

/**
 * Set the palette, tinted by the song's key when one is known.
 *
 * The single place `palette`, `baseTint`, the glow seeds and the `--accent`
 * CSS variable are assigned. There used to be two identical copies of this —
 * one for the artwork palette, one for the mood palette — and a key tint
 * applied to only one of them would recolour the app differently depending on
 * which pass answered last.
 *
 * @param {string[]|null|undefined} colours four hex colours, or anything else
 *   (ignored, so a caller need not check)
 */
function applyPalette(colours) {
  if (Array.isArray(colours) && colours.length >= 4) rawPalette = colours;
  if (!rawPalette) return;
  const target = !songKey ? null : songKey.major ? KEY_HUE_MAJOR : KEY_HUE_MINOR;
  palette = target === null
    ? rawPalette.slice()
    : rawPalette.map((c) => {
      const to = window.SongAnalysis.hueTowards(hueOf(c), target, KEY_HUE_AMOUNT);
      return shiftHex(c, to - hueOf(c));
    });
  baseTint = palette[0];
  seedGlows([palette[1], palette[2], palette[1]]);
  document.documentElement.style.setProperty('--accent', palette[3]);
}

/* Extra reactive background layers. Everything below scales with the energy
   envelope (intensity/pulse/buildup/drop) and a slowly drifting global hue, so
   the backdrop keeps changing instead of settling. */
let bokeh = [];      // soft floating orbs
let ripples = [];    // expanding rings, one per lyric line + drops
let confetti = [];   // particle burst on drops
let bars = [];       // equalizer bar seeds
let bgHue = 0;       // global hue drift (deg) added to live-coloured layers
let lastBackNow = 0; // for per-frame dt in the backdrop loop
let sceneTimer = 0;  // countdown to the next random scene shuffle
/* Which optional layers are currently on. Reshuffled every few seconds so the
   background composition itself keeps changing. `math` and `web` are the new
   parametric maths layers; kept on most of the time since they're the headline. */
/* Which 2D layers are drawn this frame. Owned by the active preset (see
   src/renderer/presets.js) — never assigned at random any more. */
let scene = { aurora: true, bokeh: true, eq: false, rays: false, math: true, web: true, galaxy: true };

/** The user's chosen preset id; persisted. */
let presetId = 'liquid';

/** The preset actually on screen, which may be a cheaper substitute. */
let renderedPresetId = '';

/** When the on-screen preset last changed, for the cross-fade. */
let presetFadeAt = 0;

/* ---- complex-maths visualizers (parametric "moments") ----
   A morphing family of parametric curves — Lissajous, rose (rhodonea), and
   epicycloid/spirograph — whose coefficients drift over time and swell with the
   energy envelope. `mathMorph` slowly interpolates between curve types so the
   figure continuously reshapes. */
let mathMorph = 0;          // 0..N, fractional index into the curve family
let mathRot = 0;            // slow global rotation of the whole figure
const MATH_CURVES = ['lissajous', 'rose', 'spiro'];

/* Constellation "web": nodes on parametric orbits, linked when close — a live
   force-graph look that pulses on the beat. Seeded per-resize. */
let webNodes = [];

/* Golden-angle phyllotaxis galaxy: a slowly rotating spiral of points seeded
   with the sunflower/Fibonacci packing (137.5°). Set on resize. */
let galaxy = [];

/* ---- beat / timing estimator ----
   No audio FFT yet, so we synthesise a musical pulse from lyric cadence: each
   active line sets an expected inter-beat interval and the phase clock advances
   so `beatPhase` sweeps 0→1 every beat. `beatFlash` kicks on each downbeat. */
/* Measured tempo (see tempo.js). While locked, the beat clock runs in real time
   and is phase-aligned to the kick onsets, so the visuals land ON the beat
   rather than near it. Hysteresis: lock in high, release low, so a breakdown
   with no percussion doesn't flap the clock in and out. */
let tempoLocked = false;
let tempoBpm = 0;
let lastTempoCheckAt = 0;
/** Previous confident estimate, so a lock needs two that agree. */
let lastTempoBpm = 0;
const TEMPO_LOCK_IN = 0.62;
const TEMPO_LOCK_OUT = 0.40;
/** Onsets required before the clock is handed over — a couple of bars. */
const TEMPO_LOCK_ONSETS = 24;

/* ------------------------------------------------------------ anticipation */

/* How far ahead the learned heat map is read. Long enough to cover a build-up
   (they run four to eight bars), short enough that a rise forty seconds out
   does not colour the present. */
const ANTICIPATION_WINDOW_MS = 6000;

/** Expectation of a rise, 0..1, from the stored map. Zero on an unheard song. */
let anticipation = 0;
/** Time to the expected peak (ms), for the countdown on the timeline. */
let anticipationToPeakMs = 0;

let beatPeriodMs = 500;     // current estimated beat length
let beatClockMs = 0;        // accumulates dt, wraps every beatPeriodMs
/*
  The measured beat grid for the current song (ms from its start), from the
  native offline pass (beats.rs via analyze_local_file). Null for anything not
  played locally, and cleared on every track change — a previous song's grid
  applied to this one is worse than none.

  Held rather than reduced to a BPM because it also supplies the PHASE: the
  live phase tracker needs ♫ capture, and without it the clock free-runs and
  drifts against the music even when the period is exactly right.
*/
let songBeatsMs = null;
let beatPhase = 0;          // 0..1 within the current beat
let beatCount = 0;          // beats elapsed — the Director cuts on bar lines (every 4th)
let beatFlash = 0;          // decays after each beat, drives pulses/flicker
/* Screen flicker/strobe (0..1). Rises on drops + high energy, and micro-strobes
   on the beat, then decays. Applied as a brief white veil + hue jitter. */
let flicker = 0;
/* Last quantised hue pushed to the lyric CSS var, to skip redundant style sets. */
let lastLyricHue = -999;

/** Last --beat value written to the DOM, to avoid redundant style writes. */
let lastBeatVar = -1;

/* ---- adaptive quality governor (keeps the frame rate near 60) ----
   An EMA of instantaneous FPS. When frames run long, `quality` eases toward 0.5
   and the heaviest maths layers subsample (draw fewer points/links); when there's
   headroom it eases back to 1.0. This trades detail for smoothness automatically
   so the overlay stays fluid on weaker GPUs. */
let fpsEMA = 60;
let quality = 1;
/** Throttle for the on-screen FPS readout. */
let lastFpsShownAt = 0;
/** Timestamp of the last *drawn* backdrop frame, for adaptive frame-skipping. */
let lastDrawnAt = 0;

/*
  Smoothed cost of ONE backdrop frame, in ms — the governor's input.

  This used to be driven by fpsEMA, which latched: `rawDt` is the interval
  between *drawn* frames, so once the throttle engaged the app only ever
  measured its own throttled output. Falling under 30fps set a 32ms throttle,
  which produced ~31fps, which kept fpsEMA under 45 forever. The app could not
  discover it had headroom again, so it stayed frame-skipped with `quality`
  dragged down to 0.45 long after whatever caused the dip had passed — on a
  machine that could have run at full rate.

  Frame COST does not have that feedback path: it measures the work, not the
  pace we chose to do it at, so recovery is immediate when the load drops.
*/
let drawCostMs = 8;

/*
  Dev-only per-section frame-budget guardrail. `drawCostMs` above already
  tracks the WHOLE backdrop frame for the adaptive throttle, but it can't say
  WHICH layer is expensive — that took a live bug report each time (the
  0.31.0 emoji burst shipped, then needed a follow-up release measuring it at
  58ms/frame, then a third release just to rip it out). This buckets the
  heaviest always-on layers individually and warns in the console once one
  holds an over-budget smoothed cost for 30 straight frames, so the same
  regression shows up on the next local run instead of three releases later.

  Off by default — zero cost beyond a boolean check per call site. Enable
  with `localStorage.setItem('perfDebug','1')` and reload.
*/
const PERF_DEBUG = (() => {
  try { return localStorage.getItem('perfDebug') === '1'; } catch { return false; }
})();
const PERF_BUDGET_MS = { galaxy: 4, bokeh: 1.5, glows: 2, sprites: 4, confetti: 2, mathCurves: 2, constellation: 2 };
const perfCost = Object.fromEntries(Object.keys(PERF_BUDGET_MS).map((k) => [k, 0]));
const perfOverBudgetFrames = Object.fromEntries(Object.keys(PERF_BUDGET_MS).map((k) => [k, 0]));
let perfReportAt = 0;

function perfStart() {
  return PERF_DEBUG ? performance.now() : 0;
}

function perfEnd(key, t0) {
  if (!PERF_DEBUG) return;
  const dt = performance.now() - t0;
  perfCost[key] += (dt - perfCost[key]) * 0.1;
}

function perfReport(now) {
  if (!PERF_DEBUG) return;
  for (const key of Object.keys(PERF_BUDGET_MS)) {
    if (perfCost[key] > PERF_BUDGET_MS[key]) {
      perfOverBudgetFrames[key] += 1;
      if (perfOverBudgetFrames[key] === 30) {
        console.warn(`[perf] "${key}" has held ${perfCost[key].toFixed(1)}ms/frame for 30 frames — over its ${PERF_BUDGET_MS[key]}ms budget`);
      }
    } else {
      perfOverBudgetFrames[key] = 0;
    }
  }
  if (now - perfReportAt > 5000) {
    perfReportAt = now;
    console.table(Object.fromEntries(Object.keys(PERF_BUDGET_MS).map((k) => [
      k, { ms: +perfCost[k].toFixed(2), budget: PERF_BUDGET_MS[k] },
    ])));
  }
}

/*
  Smoothed interval between animation-frame callbacks (ms) — how fast frames are
  actually being PRESENTED, as opposed to how long our own work takes.

  These are different numbers and the difference is the whole point. Measured on
  this app: the full "concert" look costs ~5-6ms of JavaScript, Ghost mode costs
  0.1ms, and the presented frame rate barely moves between them — the time goes
  to GPU raster and to compositing a full-screen transparent window, both of
  which happen after our code has returned. So CPU cost is the wrong signal for
  "are we struggling"; the presented interval is the right one.

  Sampled on EVERY callback, including ones where drawing is skipped, so it
  measures the compositor rather than our own throttle.
*/
let frameIntervalMs = 16.7;
let lastFrameAt = 0;

/*
  The display's own frame interval — the fastest cadence frames have been
  presented at, tracked downward only (a load spike can make frames slower than
  vsync, never faster).

  The resolution ladders below used to climb only below 13ms (~77fps), which a
  60Hz display can never reach — and WebKitGTK caps every display at 60fps. So
  on Linux, and on any 60Hz screen, the swirl sat at its 0.55 starting rung for
  good and the 2D canvas never recovered from a single dip: measured in the
  live app at 945x1025, a 519x563 swirl stretched to fill it, with frames at a
  steady 16.7ms and 0.3ms of draw cost — all of the blur, none of the load.
  "Holding the display's rate" is the headroom signal that works at any
  refresh rate.
*/
let vsyncMs = 16.7;

/*
  How vsyncMs is measured: the MEDIAN of each 60-frame window, tracked
  downward. The first version eased toward any gap shorter than the estimate,
  and WebKitGTK fires two callbacks back-to-back after every stall — measured in
  the live app, that walked the estimate on a 60Hz screen down to 7.9ms, the
  headroom test then needed 13ms frames, and the shader canvas never left its
  starting rung. A window median ignores those pairs; the running minimum of
  medians still refuses to mistake a sustained load-limited rate for the
  display's own.
*/
const gapWindow = new Float32Array(60);
let gapCount = 0;

function noteFrameGap(gap) {
  if (gap <= 2 || gap >= 100) return;
  gapWindow[gapCount++] = gap;
  if (gapCount < gapWindow.length) return;
  gapCount = 0;
  const median = Float32Array.from(gapWindow).sort()[gapWindow.length >> 1];
  if (median < vsyncMs) vsyncMs = median;
}

/**
 * Whether frames are arriving at the display's full rate — room to spend on
 * more pixels. The 13ms floor keeps the old behaviour on high-refresh displays,
 * where 77fps on a 144Hz screen was always reason enough to climb.
 */
function hasFrameHeadroom() {
  return frameIntervalMs < Math.max(13, vsyncMs * 1.25);
}

/*
  Drawing-buffer scale currently applied to the swirl field.

  The field renders below CSS resolution and is stretched back up by the
  compositor; because it is a soft, blurred cloud the upscale is invisible,
  which makes resolution the cheapest quality lever the app has — fill cost
  falls with the SQUARE of the scale, so 0.7 → 0.4 is roughly a third of the
  pixels for a barely perceptible change in softness. See applySwirlScale.
*/
let swirlScale = 0;
/** Resolution ladder, coarse on purpose — see applySwirlScale. The 1.0 rung is
    new with the headroom fix: at 0.70 the field was still visibly soft on a
    1080p screen, and in the live app 1.0 held 60fps with the same 18-19ms
    worst frame as 0.55. The governor still sheds it the moment frames run long. */
const SWIRL_SCALES = [0.30, 0.40, 0.55, 0.70, 1.0];
/** When the swirl resolution last changed, so climbing back up is rate-limited. */
let lastSwirlScaleAt = 0;
/** Per rung, when climbing back to it is allowed again — see applySwirlScale. */
const swirlRungBlockedUntil = [];
/** Whether the 2D backdrop canvas is currently out of the page (Ghost mode). */
let canvasHidden = false;

/* Whether the GPU field's canvas is currently out of the page. Presets that ask
   for a transparent background take it out entirely rather than rendering it at
   alpha 0 — an untouched full-screen WebGL canvas is still a compositor layer,
   and on this app compositing is the dominant cost. */
let swirlHidden = false;

/* ------------------------------------------------------------ visual engine */
/*
  Two engines, never both. The swirl field is the signature look and the
  default; Butterchurn (MilkDrop presets) is the variety answer — see
  milkdrop.js for why it exists and what it must not become.

  They are mutually exclusive because each is a full-screen WebGL2 context, and
  two alive at once doubles GPU cost for no benefit on an app whose dominant
  cost is already compositing. Switching tears the idle one down.
*/
let activeEngine = 'swirl';

/** The MilkDrop preset currently loaded, so a cycle can advance from it. */
let milkdropName = null;

/** Guards the beat-synced transition against firing repeatedly in one drop. */
let lastMilkdropSwitchAt = 0;

/** Last size sent across the frame boundary, so resizes are not sent per frame. */
let milkdropSize = '';

/* Which preset SHOULD be showing, and why. See the precedence note in
   applyEngine — one place owns this, or the engine fights itself every frame.
   `milkdropChosen` is a session choice (a click or the dice) and is not
   persisted; a pin is. */
let milkdropWanted = null;
let milkdropChosen = null;
/** The visual preset id + track `milkdropWanted` was seeded from. */
let milkdropSeededFor = null;
/** Whether a fatal MilkDrop init failure has already been routed to a swirl look. */
let milkdropFailHandled = false;

/* ------------------------------------------------------------ display mode */
/*
  'full' is the overlay this app has always been. 'bar' is a small floating
  panel and 'strip' is a click-through line along the bottom edge — both exist
  because taking over the screen is the single biggest reason someone tries the
  app once and stops.

  Neither compact mode draws a visualiser. That is not a simplification for its
  own sake: the whole saving is compositing fewer pixels, and a full-screen
  WebGL context inside a 54px window would compose the same surface it always
  did while showing almost none of it.
*/
let displayMode = 'full';

/**
 * Whether the current mode is too small to draw a backdrop.
 *
 * Named modes, not "anything but full". Wallpaper mode fills the whole display
 * and wants every layer; a `!== 'full'` test would have classed it as compact
 * and torn both GPU surfaces out of the page, leaving the desktop showing a
 * lyric line on a flat colour.
 */
function isCompact() {
  return displayMode === 'bar' || displayMode === 'strip';
}

/* Minimum time between beat-synced preset changes: per intensity now, see
   VIS_INTENSITY (`dropSwitchMs`/`beatSwitchMs`/`maxHoldMs`). The old fixed
   42s is `normal`. A preset still needs a few seconds to develop, so even
   `intense` never cuts faster than every 8s. */

/* Whether drops are allowed to change the MilkDrop preset (PERF-UX.md U6b).
   Defaults ON because that IS the behaviour the app has always had — this
   makes it visible and switchable rather than something inferred from whether
   you happen to have picked a preset. */
let milkdropShuffle = localStorage.getItem('milkdropShuffle') !== '0';

/*
  Resolution ladder for the 2D backdrop, mirroring the swirl's.

  The swirl could already shed pixels under load; the 2D canvas could not, so
  when the machine struggled only half the fill cost was adjustable. Compositing
  these two full-screen layers is by far the largest single cost in any profile
  (`(program)` sits near 850ms/s against ~50ms/s for all app JavaScript), and
  backing-store size is the only lever we have on it.

  Deliberately shallower than the swirl's ladder and it only engages under real
  pressure. The swirl is soft and upscales invisibly; this canvas carries the
  pixel-art dancers and the timeline, which soften visibly when downscaled. A
  slightly soft dancer beats a dropped frame, but only when frames are actually
  being dropped.
*/
const CANVAS_SCALES = [0.70, 0.85, 1.0];
let canvasScale = 1.0;
let lastCanvasScaleAt = 0;
const canvasRungBlockedUntil = [];

/**
 * Move the 2D canvas up or down a rung based on presented frame cadence.
 * Uses the same signal and hysteresis as applySwirlScale — resolution is a GPU
 * lever and needs a GPU signal, not our JavaScript cost.
 * @param {number} now
 */
function applyCanvasScale(now) {
  let rung = CANVAS_SCALES.indexOf(canvasScale);
  if (rung < 0) rung = CANVAS_SCALES.length - 1;

  /*
    Rate-limited and rung-blocked exactly like applySwirlScale (see its 0.21.0
    note). This one never got that fix: every frame over 24ms dropped a rung,
    and the drop itself — a backing-store reallocation — made the next frame
    long too, so one hitch walked the canvas from full scale to the floor in
    consecutive frames, then climbed back and repeated.
  */
  if (frameIntervalMs > 24 && rung > 0 && now - lastCanvasScaleAt > 300) {
    canvasRungBlockedUntil[rung] = now + 30000;
    rung -= 1;
    lastCanvasScaleAt = now;
  } else if (hasFrameHeadroom() && rung < CANVAS_SCALES.length - 1
    && now - lastCanvasScaleAt > 1500 && !(now < (canvasRungBlockedUntil[rung + 1] || 0))) {
    rung += 1;
    lastCanvasScaleAt = now;
  }

  const next = CANVAS_SCALES[rung];
  if (next === canvasScale) return;
  canvasScale = next;
  /*
    Only the backing store — NOT the full resizeCanvas, which also reseeds the
    stars, bokeh, web, galaxy and wormhole. Reseeding on a rung change would
    visibly reshuffle every particle layer, so a frame-rate dip would announce
    itself as the starfield jumping. Everything cached by CSS-pixel dimensions
    (the timeline bitmap, the vinyl platter, the stage gradients) stays valid,
    because setTransform keeps drawing in CSS pixels either way.
  */
  sizeBackdropCanvas();
}

/** Size the 2D backing store for the current DPR cap and governor rung. */
function sizeBackdropCanvas() {
  // Cap DPR at 1.0: the backdrop is soft glows, gradients and blur, so native
  // hi-DPI is pure wasted fill-rate (the single biggest cause of lag on 4K).
  // Lyrics stay crisp regardless — they are DOM, not canvas.
  const dpr = Math.min(window.devicePixelRatio || 1, 1.0) * canvasScale;
  const w = Math.floor(window.innerWidth * dpr);
  const h = Math.floor(window.innerHeight * dpr);
  // Assigning width/height clears and reallocates the backing store even when
  // the value is unchanged; a resize event that did not change the size (a
  // fullscreen toggle settling, a DPR re-report) need not pay for that.
  if (els.canvas.width !== w || els.canvas.height !== h) {
    els.canvas.width = w;
    els.canvas.height = h;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function resizeCanvas() {
  // Cap DPR at 1.0 for the backdrop canvas: it is all soft glows, gradients and
  // blur, so rendering at native hi-DPI resolution is pure wasted fill-rate (the
  // single biggest cause of lag on 4K screens). Lyrics stay crisp — they're DOM,
  // unaffected by the canvas backing-store resolution.
  sizeBackdropCanvas();

  const w = window.innerWidth;
  const h = window.innerHeight;

  // The swirl field is soft and upscaled by the compositor, so it renders at a
  // fraction of CSS resolution — the cheapest quality lever it has. Lite mode
  // halves it again.
  // Re-size the field to the new window at whatever rung the governor has us on
  // (applySwirlScale owns the scale itself; this only follows the dimensions).
  if (swirlOn) {
    if (!swirlScale) swirlScale = liteMode ? SWIRL_SCALES[0] : SWIRL_SCALES[2];
    window.SwirlField.resize(w, h, swirlScale);
  }
  vignette = ctx.createRadialGradient(w / 2, h * 0.5, 0, w / 2, h * 0.5, Math.max(w, h) * 0.8);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(0,0,0,0.45)');

  slotPx = window.innerHeight * 0.11;
  targetCenterPx = window.innerHeight * 0.44;
  document.documentElement.style.setProperty('--slot', `${slotPx}px`);
  seedStars();
  seedBokeh();
  seedBars();
  seedWeb();
  seedGalaxy();
  seedWormhole();

  // Re-center after a resize.
  const idx = activeIndex;
  activeIndex = -1;
  if (idx >= 0) setActive(idx);
}

function seedStars() {
  // Fewer stars than before — the previous density was a needless cost. Lite
  // mode thins them further (denser fields cost more fill + arc calls per frame).
  const cap = liteMode ? 80 : 130;
  const div = liteMode ? 24000 : 16000;
  const count = Math.min(cap, Math.round((window.innerWidth * window.innerHeight) / div));
  stars = Array.from({ length: count }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    r: Math.random() * 1.4 + 0.3,
    baseAlpha: Math.random() * 0.5 + 0.25,
    twPhase: Math.random() * Math.PI * 2,
    twSpeed: Math.random() * 0.0018 + 0.0006,
    drift: Math.random() * 0.015 + 0.004,
  }));
}

/**
 * Pre-render a soft radial glow into an offscreen canvas once, so the draw loop
 * can `drawImage` it (cheap) instead of building a gradient every frame (costly).
 * @param {string} color hex
 * @returns {HTMLCanvasElement}
 */
function makeGlowSprite(color) {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, `${color}66`);
  grad.addColorStop(0.5, `${color}22`);
  grad.addColorStop(1, `${color}00`);
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

/** #rrggbb + alpha → rgba() string. */
function hexA(hex, alpha) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, alpha))})`;
}

/** Cached accent glow sprite, rebuilt only when the accent colour changes. */
let accentGlowSprite = null;
let accentGlowColor = null;
function accentGlow(color) {
  if (color !== accentGlowColor) {
    accentGlowSprite = makeGlowSprite(color);
    accentGlowColor = color;
  }
  return accentGlowSprite;
}

function seedGlows(colors) {
  glows = colors.map((color, i) => ({
    sprite: makeGlowSprite(color),
    x: Math.random(),
    y: Math.random(),
    r: 0.55 + Math.random() * 0.35,
    // Faster linear drift so the wash is always visibly moving within a song.
    vx: (Math.random() - 0.5) * 0.00035,
    vy: (Math.random() - 0.5) * 0.00035,
    // Independent orbital sway on top of the drift, so it never looks frozen.
    orbR: 0.05 + Math.random() * 0.06,
    orbSpeed: (0.00008 + Math.random() * 0.00012) * (i % 2 ? 1 : -1),
    orbPhase: Math.random() * Math.PI * 2,
    phase: i * 1.7,
  }));
}

/* ------------------------------------------------- colour + layer utilities */

/** HSL (s,l in %) → #rrggbb. */
function hslToHex(h, s, l) {
  const sf = s / 100;
  const lf = l / 100;
  const a = sf * Math.min(lf, 1 - lf);
  const f = (n) => {
    const k = (n + h / 30) % 12;
    const c = lf - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * Math.max(0, Math.min(1, c))).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

/** Rotate a hex colour's hue by `deg`, preserving saturation/lightness. */
/**
 * Hue of a hex colour, in degrees. The same extraction `shiftHex` does
 * internally, exposed because the key tint needs to know where a colour
 * currently is before deciding how far to move it.
 * @param {string} hex
 * @returns {number} 0..360
 */
function hueOf(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  if (d === 0) return 0;
  let h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h *= 60;
  return h < 0 ? h + 360 : h;
}

function shiftHex(hex, deg) {
  const n = parseInt(hex.slice(1), 16);
  let r = ((n >> 16) & 255) / 255;
  let g = ((n >> 8) & 255) / 255;
  let b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  const l = (max + min) / 2;
  const d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return hslToHex((h + deg) % 360, s * 100, l * 100);
}

/** Seed floating bokeh orbs, scaled to the viewport. */
function seedBokeh() {
  const count = Math.min(liteMode ? 12 : 28, Math.round((window.innerWidth * window.innerHeight) / 80000));
  bokeh = Array.from({ length: count }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.01 + Math.random() * 0.03,
    spd: 0.0005 + Math.random() * 0.001,
    drift: (Math.random() - 0.5) * 0.0006,
    hue: Math.random() * 60 - 30,
    a: 0.05 + Math.random() * 0.12,
  }));
}

/** Seed equalizer bar phases across the bottom. */
function seedBars() {
  const n = 40;
  bars = Array.from({ length: n }, (_, i) => ({
    f: 0.6 + (i / n) * 3.2,       // pseudo-frequency
    ph: Math.random() * Math.PI * 2,
    j: 0.5 + Math.random() * 0.5, // per-bar jitter weight
  }));
}

/** Seed constellation nodes; each rides its own slow parametric orbit. */
function seedWeb() {
  const count = Math.min(28, Math.round((window.innerWidth * window.innerHeight) / 90000) + 12);
  webNodes = Array.from({ length: count }, () => ({
    // Orbit centre + radii + angular speeds → a smooth Lissajous-like wander.
    cx: Math.random(), cy: Math.random(),
    rx: 0.06 + Math.random() * 0.22, ry: 0.06 + Math.random() * 0.22,
    wx: (0.00006 + Math.random() * 0.00016) * (Math.random() < 0.5 ? 1 : -1),
    wy: (0.00006 + Math.random() * 0.00016) * (Math.random() < 0.5 ? 1 : -1),
    ph: Math.random() * Math.PI * 2,
    x: 0, y: 0,
  }));
}

/**
 * Seed a golden-angle phyllotaxis spiral (sunflower packing). Point i sits at
 * angle i·137.507° and radius √i, giving the classic Fibonacci galaxy. Stored in
 * polar form so the draw loop can rotate + scale it cheaply.
 */
function seedGalaxy() {
  const GOLDEN = Math.PI * (3 - Math.sqrt(5)); // ≈ 137.5° in radians
  const count = 260;
  galaxy = Array.from({ length: count }, (_, i) => ({
    ang: i * GOLDEN,
    rad: Math.sqrt(i / count),      // normalised 0..1
    tw: Math.random() * Math.PI * 2, // twinkle phase
    hue: (i / count) * 90 - 45,
    // Index into the bucketed colour table, resolved once at seed time so the
    // draw loop never computes a colour.
    bucket: Math.min(GALAXY_HUE_BUCKETS - 1,
      Math.floor((i / count) * GALAXY_HUE_BUCKETS)),
  }));
}

/**
 * Drop elements failing `keep` from `arr` in place, preserving relative
 * order. Same result as `arr = arr.filter(keep)` without allocating a new
 * array — these particle/clone lists get filtered every animation frame,
 * and most frames drop nothing at all.
 * @template T
 * @param {T[]} arr @param {(item: T) => boolean} keep
 */
function compactInPlace(arr, keep) {
  let w = 0;
  for (let r = 0; r < arr.length; r += 1) {
    if (keep(arr[r])) {
      arr[w] = arr[r];
      w += 1;
    }
  }
  arr.length = w;
}

/** Spawn an expanding ring from screen centre. */
function spawnRipple(strength) {
  ripples.push({
    r: 0,
    a: Math.min(0.75, 0.25 + strength * 0.5),
    v: 6 + strength * 12,
    lw: 2 + strength * 4, // thicker rings for stronger hits
  });
  if (ripples.length > 12) ripples.shift();
}

/** Burst confetti from centre-top on a drop. */
function spawnConfetti(w, h, accent) {
  const n = liteMode ? 60 : 120; // denser burst for a bigger drop (trimmed in Lite)
  for (let i = 0; i < n; i += 1) {
    const ang = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
    const sp = 7 + Math.random() * 16; // wider spread + faster launch
    const streamer = Math.random() < 0.3; // some long ribbons among the squares
    confetti.push({
      x: w / 2, y: h * 0.42,
      vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
      s: 3 + Math.random() * 6, life: 1,
      streamer,
      col: Math.random() < 0.5 ? accent : shiftHex(accent, 40 + Math.random() * 280),
      rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.4,
    });
  }
  if (confetti.length > 500) confetti.splice(0, confetti.length - 500);
}

/* Wavy horizontal aurora bands, hue-shifted live so the wash keeps changing. */
function drawAurora(now, w, h, life) {
  ctx.globalCompositeOperation = 'lighter';
  const bands = 3;
  for (let bi = 0; bi < bands; bi += 1) {
    const baseY = h * (0.3 + bi * 0.22);
    const amp = h * (0.05 + 0.05 * life) * (bi + 1) * 0.5;
    const col = shiftHex(palette[1 + (bi % 2)] || '#4361ee', bgHue + bi * 30);
    ctx.fillStyle = hexA(col, 0.06 + 0.05 * life);
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += w / 24) {
      const y = baseY + Math.sin(x / w * Math.PI * 3 + now / 1400 + bi) * amp
        + Math.sin(x / w * Math.PI * 7 - now / 900) * amp * 0.3;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
  }
}

/* Soft drifting orbs. */
function drawBokeh(now, w, h, motion, life) {
  ctx.globalCompositeOperation = 'lighter';
  for (const o of bokeh) {
    const k = 0.6 + motion * 0.4;
    o.y -= o.spd * k;
    o.x += o.drift * k;
    if (o.y < -0.05) { o.y = 1.05; o.x = Math.random(); }
    const col = shiftHex(palette[3] || '#4cc9f0', bgHue + o.hue);
    ctx.fillStyle = hexA(col, o.a * (0.6 + life));
    ctx.beginPath();
    ctx.arc(o.x * w, o.y * h, o.r * Math.max(w, h) * (0.8 + life * 0.4), 0, Math.PI * 2);
    ctx.fill();
  }
}

/* Bottom equalizer that reacts to the energy envelope (fake spectrum). */
function drawEqualizer(now, w, h, life) {
  ctx.globalCompositeOperation = 'lighter';
  const n = bars.length;
  const bw = w / n;
  for (let i = 0; i < n; i += 1) {
    const bar = bars[i];
    const v = (0.5 + 0.5 * Math.sin(now / 240 * bar.f + bar.ph)) * bar.j;
    const bh = h * (0.02 + v * (0.05 + life * 0.22));
    const col = shiftHex(palette[3] || '#4cc9f0', bgHue + (i / n) * 120 - 60);
    ctx.fillStyle = hexA(col, 0.12 + life * 0.18);
    ctx.fillRect(i * bw + bw * 0.15, h - bh, bw * 0.7, bh);
  }
}

/* Rotating light rays from centre — reserved for high-energy/drop scenes. */
function drawRays(now, w, h, life) {
  ctx.globalCompositeOperation = 'lighter';
  const cx = w / 2;
  const cy = h * 0.42;
  const rays = 14;
  const R = Math.max(w, h);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(now / 6000);
  const col = shiftHex(palette[2] || '#7209b7', bgHue);
  for (let i = 0; i < rays; i += 1) {
    ctx.rotate((Math.PI * 2) / rays);
    ctx.fillStyle = hexA(col, 0.04 + life * 0.05);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(R, -R * 0.03);
    ctx.lineTo(R, R * 0.03);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/* ---- complex-maths parametric figure ("moment" centrepiece) ----
   Traces one of three curve families and morphs continuously between them. The
   figure breathes with the energy envelope and spins slowly, so it reads as a
   living mathematical object rather than a static logo. */
function drawMathCurves(now, w, h, life, motion) {
  const cx = w / 2;
  const cy = h * 0.44;
  const R = Math.min(w, h) * (0.16 + life * 0.20 + beatFlash * 0.06);
  // Morph continuously through the curve family; blend the two nearest types.
  const idx = Math.floor(mathMorph) % MATH_CURVES.length;
  const nextIdx = (idx + 1) % MATH_CURVES.length;
  const blend = mathMorph - Math.floor(mathMorph);
  ctx.globalCompositeOperation = 'lighter';
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(mathRot);

  // Three concentric passes in accent-shifted hues → a layered, ribboned look.
  for (let pass = 0; pass < 3; pass += 1) {
    const scale = R * (0.55 + pass * 0.28);
    const col = shiftHex(palette[1 + (pass % 3 === 0 ? 2 : pass % 3)] || '#4cc9f0', bgHue + pass * 40);
    ctx.strokeStyle = hexA(col, 0.14 + life * 0.22 + beatFlash * 0.18);
    ctx.lineWidth = 1.4 + life * 1.6 + beatFlash * 1.2;
    ctx.beginPath();
    const STEP = 0.06 / Math.max(0.4, quality); // coarser sampling when GPU-bound
    for (let a = 0; a <= Math.PI * 2 + STEP; a += STEP) {
      const r1 = mathRadius(MATH_CURVES[idx], a, now, pass);
      const r2 = mathRadius(MATH_CURVES[nextIdx], a, now, pass);
      const r = (r1 * (1 - blend) + r2 * blend) * scale;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (a === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

/** Polar radius (normalised ~0..1.2) for a given curve family at angle `a`. */
function mathRadius(kind, a, now, pass) {
  const t = now / 1000;
  switch (kind) {
    case 'rose': {
      // Rhodonea r = cos(kθ); petal count drifts slowly over time.
      const k = 3 + pass + Math.floor((Math.sin(t * 0.11) + 1) * 2);
      return 0.35 + 0.65 * Math.abs(Math.cos(k * a));
    }
    case 'spiro': {
      // Epicycloid-ish sum of harmonics → a spirograph rosette that wobbles.
      return 0.6 + 0.22 * Math.cos((5 + pass) * a + t * 0.7)
        + 0.14 * Math.sin((8 + pass) * a - t * 0.5);
    }
    case 'lissajous':
    default: {
      // Lissajous rendered radially: two beating frequencies fold the ring.
      return 0.7 + 0.2 * Math.sin((3 + pass) * a + t) * Math.cos((2 + pass) * a - t * 0.6);
    }
  }
}

/* Opacity steps the constellation's links are grouped into. Eight is enough
   that a 1px line at these alphas reads as a continuous falloff. */
const WEB_ALPHA_BUCKETS = 8;

/* ---- constellation web ----
   Nodes ride smooth parametric orbits; any two within a threshold are linked by
   a line whose opacity falls with distance. The link threshold widens on the
   beat, so the whole graph "inhales" rhythmically — a live force-graph moment. */
function drawConstellation(now, w, h, life) {
  ctx.globalCompositeOperation = 'lighter';
  const maxDim = Math.max(w, h);
  // Subsample the node set when GPU-bound (the link pass is O(n²)).
  const nUsed = Math.max(10, Math.round(webNodes.length * quality));
  // Advance node positions along their orbits.
  for (let k = 0; k < nUsed; k += 1) {
    const n = webNodes[k];
    n.x = (n.cx + Math.cos(now * n.wx + n.ph) * n.rx) * w;
    n.y = (n.cy + Math.sin(now * n.wy + n.ph) * n.ry) * h;
  }
  const linkDist = maxDim * (0.14 + life * 0.06 + beatFlash * 0.05);
  const linkCol = shiftHex(palette[3] || '#4cc9f0', bgHue);
  ctx.lineWidth = 1;

  /*
    Links are batched by opacity rather than stroked one at a time.

    At 28 nodes the pair loop reaches 378 links, and each one used to cost a
    `hexA` string build plus its own beginPath/moveTo/lineTo/stroke — the
    heaviest stroke load in the app. Opacity is the only thing that varied, so
    the segments are collected into a handful of buckets and each bucket is
    stroked once. Eight steps of alpha on a 1px line at these opacities is not
    distinguishable from continuous.

    Path2D has no clear operation, so the buckets are reallocated each frame —
    eight small objects against the 378 strings and 378 stroke calls removed.
  */
  const paths = [];
  for (let k = 0; k < WEB_ALPHA_BUCKETS; k += 1) paths.push(new Path2D());

  const linkBase = 0.16 + life * 0.22 + beatFlash * 0.2;
  for (let i = 0; i < nUsed; i += 1) {
    const a = webNodes[i];
    for (let j = i + 1; j < nUsed; j += 1) {
      const b = webNodes[j];
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const d = Math.hypot(dx, dy);
      if (d < linkDist) {
        const t = 1 - d / linkDist;
        const bucket = Math.min(WEB_ALPHA_BUCKETS - 1, Math.floor(t * WEB_ALPHA_BUCKETS));
        const path = paths[bucket];
        path.moveTo(a.x, a.y);
        path.lineTo(b.x, b.y);
      }
    }
  }

  ctx.strokeStyle = linkCol;
  for (let k = 0; k < WEB_ALPHA_BUCKETS; k += 1) {
    // Bucket centre, so a bucket reads as the average of the links it holds.
    const t = (k + 0.5) / WEB_ALPHA_BUCKETS;
    ctx.globalAlpha = Math.min(1, t * linkBase);
    ctx.stroke(paths[k]);
  }

  // Node dots, pulsing on the beat. fillRect for the same reason as the galaxy.
  ctx.globalAlpha = Math.min(1, 0.5 + beatFlash * 0.4);
  ctx.fillStyle = linkCol;
  const nd = (1.4 + life * 1.8 + beatFlash * 2.2) * DOT_SQUARE_SCALE;
  for (let i = 0; i < nUsed; i += 1) {
    const a = webNodes[i];
    ctx.fillRect(a.x - nd / 2, a.y - nd / 2, nd, nd);
  }
  ctx.globalAlpha = 1;
}

/* ---- phyllotaxis galaxy ----
   The golden-angle spiral of stars, rotated slowly and pulsing on the beat. The
   sunflower packing gives it real mathematical structure while staying organic. */
/*
  Colour buckets for the galaxy.

  Each particle carries its own hue offset spanning 90°, and the old code turned
  that into a colour PER PARTICLE PER FRAME: `shiftHex` is a full RGB→HSL→hex
  round trip ending in a string build, and `hexA` added a second one. At 260
  particles that was ~31,000 string-building colour operations a second — the
  single most expensive thing in Concert, and invisible to a draw-call probe
  because none of it is a canvas call.

  Twelve buckets across 90° is 7.5° apart, which is not perceptible on a 2px
  twinkling dot. Rebuilt only when the snapped hue or the palette changes.
*/
const GALAXY_HUE_BUCKETS = 12;

/* Square side that covers the same area as a circle of radius r, doubled for
   diameter: 2·r·√π/2. Keeps a dot's visual weight unchanged when it is drawn
   with fillRect instead of arc+fill. */
const DOT_SQUARE_SCALE = Math.sqrt(Math.PI);
/** @type {{key: string, colours: string[]}|null} */
let galaxyPalette = null;

/**
 * The bucketed colour table for the galaxy.
 * @returns {string[]} GALAXY_HUE_BUCKETS colours, dim → bright hue offset
 */
function galaxyColours() {
  const hq = Math.round(bgHue / TIMELINE_HUE_STEP) * TIMELINE_HUE_STEP;
  const base = palette[2] || '#7209b7';
  const key = `${hq}|${base}`;
  if (galaxyPalette && galaxyPalette.key === key) return galaxyPalette.colours;
  const colours = [];
  for (let i = 0; i < GALAXY_HUE_BUCKETS; i += 1) {
    // Mirrors the particle hue spread: (i/count)*90 - 45.
    const hue = (i / (GALAXY_HUE_BUCKETS - 1)) * 90 - 45;
    colours.push(shiftHex(base, hq + hue));
  }
  galaxyPalette = { key, colours };
  return colours;
}

function drawGalaxy(now, w, h, life) {
  ctx.globalCompositeOperation = 'lighter';
  const cx = w / 2;
  const cy = h * 0.44;
  const spin = now * 0.00006 + beatFlash * 0.05;
  const spread = Math.min(w, h) * (0.42 + life * 0.10 + beatFlash * 0.04);
  const step = Math.max(1, Math.round(1 / Math.max(0.4, quality))); // thin out when slow
  const colours = galaxyColours();
  const twBase = 0.10 + life * 0.16;
  // p.bucket is non-decreasing in seed order (assigned from i/count in
  // seedGalaxy), so walking the array in order only crosses a bucket
  // boundary ~GALAXY_HUE_BUCKETS times total. Skipping the redundant
  // fillStyle writes cuts colour-string reparses from up to 260/frame to ~12.
  let lastBucket = -1;
  for (let gi = 0; gi < galaxy.length; gi += step) {
    const p = galaxy[gi];
    const a = p.ang + spin;
    const r = p.rad * spread;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r * 0.72; // slight tilt → disc, not flat ring
    const tw = 0.5 + 0.5 * Math.sin(now * 0.002 + p.tw);
    // Alpha rides globalAlpha instead of being baked into a fresh colour string.
    ctx.globalAlpha = Math.min(1, twBase * tw + beatFlash * 0.12);
    if (p.bucket !== lastBucket) {
      ctx.fillStyle = colours[p.bucket];
      lastBucket = p.bucket;
    }
    // fillRect over beginPath+arc+fill, the same trade the stars layer already
    // makes below — these dots are a few px and the shape is not readable.
    // Sized by EQUAL AREA, not equal width: a square of side 2r covers 27% more
    // than the circle it replaces, which made the galaxy read heavier than it
    // used to. sqrt(pi)/2 ≈ 0.886 restores the original weight.
    const d = (0.8 + p.rad * 1.6 + beatFlash * 1.2) * DOT_SQUARE_SCALE;
    ctx.fillRect(x - d / 2, y - d / 2, d, d);
  }
  ctx.globalAlpha = 1;
}

/* ---- wormhole ----

   A tunnel flying toward the viewer: rings travel from a vanishing point out
   past the corners, each one rotated a little further than the last so the
   whole thing reads as twisting.

   The perspective is what sells it. Radius goes as z², so rings bunch up near
   the throat and accelerate as they approach the edge — linear spacing looks
   like concentric circles expanding, not like travel.

   Geometry is seeded once and recycled (z wraps past 1), so the draw loop
   allocates nothing. Cost is one ellipse stroke per ring.

   This is also where anticipation pays off best: the tunnel tightens and speeds
   up before a drop the stored heat map already knows about, so the acceleration
   leads the music instead of reacting to it. */
const WORMHOLE_RINGS = 26;

/** Vapour blobs drifting inside the tunnel — what gives it volume. */
const WORMHOLE_WISPS = 22;

/** @type {Array<{z: number, twist: number, squash: number, band: number}>} */
let wormholeRings = [];
/** @type {Array<{z: number, angle: number, spin: number, radial: number, scale: number}>} */
let wormholeWisps = [];
/** Accumulated tunnel roll (radians), kept across frames so it never jumps. */
let wormholeSpin = 0;

function seedWormhole() {
  wormholeRings = Array.from({ length: WORMHOLE_RINGS }, (_, i) => ({
    // Evenly spaced in depth, so the tunnel is continuous from the first frame.
    z: i / WORMHOLE_RINGS,
    twist: (i / WORMHOLE_RINGS) * Math.PI * 2,
    // A little per-ring variation, so it reads as a rough tunnel not a machine.
    squash: 0.78 + Math.random() * 0.10,
    // Which of the pre-rendered vapour bands this ring wears. Three distinct
    // shapes recycling through the tunnel is enough to stop the eye finding the
    // repeat, and costs three bitmaps instead of twenty-six.
    band: i % SMOKE_BANDS,
  }));
  wormholeWisps = Array.from({ length: WORMHOLE_WISPS }, () => ({
    z: Math.random(),
    angle: Math.random() * Math.PI * 2,
    // Own slow roll, so the smoke inside the tunnel does not turn as one rigid
    // body with the walls.
    spin: (Math.random() - 0.5) * 0.00022,
    // How far out toward the wall it sits. Kept off both the centre and the
    // rim: on the axis it would just thicken the throat glow, and on the rim it
    // would read as a lumpy ring rather than as something floating inside.
    radial: 0.34 + Math.random() * 0.5,
    scale: 0.5 + Math.random() * 0.85,
  }));
}

/* -------------------------------------------------------- smoke ring sprites */
/*
  The tunnel used to be drawn as ellipse strokes, which is why it read as a
  stack of neon hoops rather than as something you are flying through. Smoke
  cannot be stroked: it has no edge, and softening a stroke by widening and
  dimming it (what the previous version did) only fades the line — it does not
  make it volumetric.

  So each band is pre-rendered once into a bitmap, with real Gaussian blur, and
  blitted per ring. Three wins at once:

    - it is genuinely soft, because `filter: blur()` is affordable when it runs
      three times per colour instead of twenty-six times per frame;
    - scaling a 256px bitmap up to a near ring is *itself* a blur, so the rings
      that fill the screen are the softest ones — which is exactly how depth of
      field behaves and the opposite of what a stroke does;
    - it is one `drawImage` per ring against one large ellipse path + stroke,
      so the layer got cheaper while getting denser.

  Irregular arc segments rather than a closed ring are what keep it from
  reading as a donut: gaps let the band behind show through the one in front.
*/
const SMOKE_BANDS = 3;
const SMOKE_SIZE = 256;

/** @type {{key: string, bands: HTMLCanvasElement[]}|null} */
let smokeCache = null;

/**
 * Pre-render the vapour bands for one colour pair.
 *
 * Keyed on the *quantised* colours, never on `accentLive`/`tintLive` — those
 * are `shiftHex(...)` of a hue that moves every frame, so keying on them would
 * rebuild the cache continuously and save nothing. This trap has been hit
 * before in this file; see `quantisedColours()`.
 *
 * @param {string} accent hex
 * @param {string} tint hex
 * @returns {HTMLCanvasElement[]} one canvas per band
 */
function smokeBands(accent, tint) {
  const key = `${accent}|${tint}`;
  if (smokeCache && smokeCache.key === key) return smokeCache.bands;

  const mid = SMOKE_SIZE / 2;
  const bands = [];
  for (let b = 0; b < SMOKE_BANDS; b += 1) {
    const c = document.createElement('canvas');
    c.width = c.height = SMOKE_SIZE;
    const g = c.getContext('2d');
    const colour = b % 2 === 0 ? accent : tint;

    // Heavy blur on the wide, faint underlayer and a lighter one on the wisps
    // that ride on top. The two-pass split is what stops it looking like a
    // uniformly fogged circle: there is still structure inside the softness.
    for (let pass = 0; pass < 2; pass += 1) {
      g.filter = pass === 0 ? 'blur(9px)' : 'blur(4px)';
      // The detail pass carries most of the *shape*; the wide pass is only the
      // haze it sits in. Weighting them the other way round reads as fog with a
      // circle in it rather than as smoke with structure.
      g.strokeStyle = hexA(colour, pass === 0 ? 0.19 : 0.17);
      g.lineCap = 'round';

      const arcs = pass === 0 ? 5 : 9;
      for (let i = 0; i < arcs; i += 1) {
        // Deterministic per band so a rebuild after a colour change does not
        // reshuffle the tunnel's shape in front of the user.
        const seed = (b * 37 + i * 61 + pass * 13) % 100 / 100;
        const start = seed * Math.PI * 2;
        const extent = (0.5 + seed * 1.6) * (pass === 0 ? 1.5 : 0.8);
        /*
          Vapour sits well out toward the sprite's rim, and the band is narrow.
          The first version put it at 0.62 with a 30px band and 13px of blur:
          once a near ring is scaled to ~1300px across, that inward spill covers
          the middle of the screen, and with `lighter` compositing a dozen rings
          doing it at once saturated the whole viewport into a flat wall of
          colour. The tunnel needs its hole to stay open — that hole IS the
          tunnel.
        */
        const radius = mid * (0.76 + seed * 0.12);
        g.lineWidth = (pass === 0 ? 19 : 8) * (0.7 + seed * 0.7);
        g.beginPath();
        g.arc(mid, mid, radius, start, start + extent);
        g.stroke();
      }
    }
    g.filter = 'none';
    bands.push(c);
  }

  smokeCache = { key, bands };
  return bands;
}

/**
 * Draw the wormhole.
 * @param {number} w @param {number} h @param {number} dt frame delta (ms)
 * @param {number} life overall energy 0..1
 */
function drawWormhole(w, h, dt, life) {
  if (wormholeRings.length === 0) seedWormhole();

  const cx = w / 2;
  const cy = h * 0.44;
  // Past the corners, so rings leave the screen rather than stopping at it.
  const maxR = Math.hypot(w, h) * 0.62;

  /*
    Travel speed. The beat gives it a pulse, a drop punches it, and
    anticipation winds it up BEFORE the drop — the tunnel is leaning into
    something that has not happened yet.
  */
  const speed = (0.00011 + baseEnergy * 0.00009 + life * 0.00010)
    * (1 + beatFlash * 0.8 + dropFlash * 2.4 + anticipation * 1.6);
  wormholeSpin += dt * 0.00006 * (1 + anticipation * 2.2 + dropFlash * 1.5);

  // Anticipation also narrows the throat, so the tunnel visibly constricts.
  const squeeze = 1 - anticipation * 0.22;

  const q = quantisedColours();
  const bands = smokeBands(q.accent, q.tint);
  ctx.globalCompositeOperation = 'lighter';

  for (let i = 0; i < wormholeRings.length; i += 1) {
    const ring = wormholeRings[i];
    ring.z += dt * speed;
    if (ring.z >= 1) ring.z -= 1;

    const z = ring.z;
    const r = maxR * z * z * squeeze;
    if (r < 1) continue;

    /*
      Near rings must be the brightest and heaviest thing on screen — that
      contrast against the dim throat IS the depth cue. An earlier version faded
      them out as they grew, which flattened the whole tunnel into a target.

      They need almost no fade-out, because `maxR` is past the corners: a ring
      leaves the viewport at about z = 0.9, so fading only over the last tenth
      removes the recycle pop without ever dimming a ring you can still see.
    */
    /*
      Fading starts much earlier than the stroke version needed (z ≈ 0.72 rather
      than 0.9). A stroke that big is a thin line mostly off screen and costs
      nothing to leave at full brightness; a vapour band that big is a
      screen-filling cloud, and a stack of them on `lighter` reaches saturation
      long before they leave the viewport.
    */
    const fade = Math.min(1, z * 6) * Math.min(1, (1 - z) * 3.6);
    // Brighter than the transparent-background version needed. Over a bare
    // desktop the smoke only had to exist; over the (thinned) field it has to
    // win, and `lighter` compositing against a lit background costs contrast.
    const alpha = (0.10 + z * 0.44) * fade * (0.55 + life * 0.6);
    if (alpha < 0.01) continue;

    /*
      One blit per band, scaled to the ring's radius and rotated with depth —
      the rotation growing with z is what makes the tunnel look twisted rather
      than like a stack of hoops.

      The sprite is drawn at 1.55× the ring radius on purpose. The vapour in it
      sits at ~0.62 of the sprite's half-width, so this puts the *dense part* of
      the band on the ring's radius and lets the soft falloff spill inside and
      outside it, which is where the sense of depth in the fog comes from.
    */
    const draw = r * 1.55;
    ctx.globalAlpha = Math.min(1, alpha);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ring.twist + wormholeSpin + z * 2.6);
    ctx.scale(1, ring.squash);
    ctx.drawImage(bands[ring.band], -draw, -draw, draw * 2, draw * 2);
    ctx.restore();
  }

  /*
    Vapour inside the tunnel.

    Rings alone — however soft — still describe a *surface*. The wisps are what
    make the space between the walls look occupied, and they are what separates
    "a smoky tunnel" from "a soft tunnel". They travel on the same z² curve as
    the rings so they share the perspective, and they use the glow sprite that
    is already cached for the throat, so the whole effect adds one blit each.
  */
  const glowSprite = accentGlow(q.accent);
  for (let i = 0; i < wormholeWisps.length; i += 1) {
    const wisp = wormholeWisps[i];
    wisp.z += dt * speed * 0.86;   // slightly slower than the walls: parallax
    if (wisp.z >= 1) wisp.z -= 1;
    wisp.angle += dt * wisp.spin * (1 + dropFlash * 2);

    const z = wisp.z;
    const r = maxR * z * z * squeeze;
    const fade = Math.min(1, z * 5) * Math.min(1, (1 - z) * 3.2);
    const alpha = (0.04 + z * 0.14) * fade * (0.5 + life * 0.7);
    if (alpha < 0.01) continue;

    const a = wisp.angle + wormholeSpin + z * 2.6;
    const px = cx + Math.cos(a) * r * wisp.radial;
    const py = cy + Math.sin(a) * r * wisp.radial * 0.82;
    // Capped against the viewport, not just scaled with r: a near wisp sized off
    // an off-screen radius becomes a 350px blob and stops reading as something
    // floating inside the tunnel.
    const size = Math.min(Math.max(6, r * 0.20 * wisp.scale), Math.min(w, h) * 0.16);

    ctx.globalAlpha = Math.min(1, alpha);
    ctx.drawImage(glowSprite, px - size, py - size, size * 2, size * 2);
  }

  // The throat: a bright core so the vanishing point reads as somewhere the
  // tunnel is coming FROM. Uses the cached glow sprite, so it is one blit.
  const glowR = Math.min(w, h) * (0.08 + beatFlash * 0.03 + anticipation * 0.06);
  ctx.globalAlpha = Math.min(1, 0.20 + beatFlash * 0.22 + anticipation * 0.3);
  ctx.drawImage(accentGlow(q.accent), cx - glowR, cy - glowR, glowR * 2, glowR * 2);

  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
}

/* Expanding rings (per lyric line + drops) and confetti (drops). */
function drawRipples(w, h) {
  ctx.globalCompositeOperation = 'lighter';
  const cx = w / 2;
  const cy = h * 0.44;
  // shiftHex only depends on palette/bgHue, both constant for this whole
  // pass — hoisted out so it runs once per frame instead of once per ripple.
  const ringHue = shiftHex(palette[3] || '#4cc9f0', bgHue);
  for (const rp of ripples) {
    rp.r += rp.v;
    rp.a *= 0.96;
    ctx.strokeStyle = hexA(ringHue, rp.a);
    ctx.lineWidth = rp.lw || 2;
    ctx.beginPath();
    ctx.arc(cx, cy, rp.r, 0, Math.PI * 2);
    ctx.stroke();
  }
  compactInPlace(ripples, (rp) => rp.a > 0.02);
}

function drawConfetti() {
  ctx.globalCompositeOperation = 'source-over';
  for (const c of confetti) {
    c.x += c.vx;
    c.y += c.vy;
    c.vy += 0.35;          // gravity
    c.vx *= 0.99;
    c.life -= 0.012;
    c.rot += c.vr;
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    ctx.globalAlpha = Math.max(0, c.life);
    ctx.fillStyle = c.col;
    if (c.streamer) ctx.fillRect(-c.s / 4, -c.s * 1.6, c.s * 0.5, c.s * 3.2); // ribbon
    else ctx.fillRect(-c.s / 2, -c.s / 2, c.s, c.s * 0.6);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  compactInPlace(confetti, (c) => c.life > 0);
}

let shootTimer = 0;
let shooting = null;

/**
 * Pick a drawing-buffer scale for the swirl field from what the last frames
 * actually cost, and apply it if it changed.
 *
 * Resizing a WebGL drawing buffer reallocates it, so this must not chase the
 * cost signal continuously. Two things prevent thrashing: a coarse ladder (four
 * rungs, not a continuum) and asymmetric thresholds — drop a rung as soon as
 * frames run long, climb back only when there is real headroom, never faster
 * than once a second.
 *
 * This is what lets the field stay big and fluid during a drop: instead of
 * cutting the effect, the same effect is rendered into fewer pixels and blown
 * back up. On a soft field that reads as slightly softer, not as "the visuals
 * turned off".
 *
 * @param {number} now
 */
function applySwirlScale(now) {
  const ceiling = liteMode ? 1 : SWIRL_SCALES.length - 1;
  let rung = SWIRL_SCALES.indexOf(swirlScale);
  if (rung < 0) rung = ceiling;

  /*
    Driven by the PRESENTED frame interval, not by how long our JavaScript took.
    An earlier version of this used the CPU cost and never fired once: the whole
    backdrop costs ~5ms, so a ">15ms" trigger could not be reached even while
    the app was visibly dropping frames. Resolution is a GPU lever and needs a
    GPU signal.

    22ms is ~45fps (shed pixels), 13ms is ~77fps (enough headroom to earn one
    back). The asymmetry plus the one-second floor stops it hunting.
  */
  /*
    0.21.0: the drop is rate-limited too, which the comment above always
    claimed and the code never did. Profiling a real song put `resize` at
    289ms of self time — for a function that reallocates a WebGL drawing
    buffer and should fire a handful of times a session. Unguarded, one long
    frame dropped a rung, the reallocation cost another long frame, and that
    dropped the next rung: the governor was feeding itself, and each round
    trip was a visible hitch. 300ms still sheds pixels within a few frames of
    a genuine sag, while one bad frame now costs one reallocation instead of
    three.
  */
  /*
    A rung that had to be shed is not retried for 30s. A 60fps-capped display
    cannot show "comfortably 60" apart from "only just 60", so the climb is a
    probe — and without this, a rung one step too heavy would be climbed,
    dropped and reallocated every second or so.
  */
  if (frameIntervalMs > 22 && rung > 0 && now - lastSwirlScaleAt > 300) {
    swirlRungBlockedUntil[rung] = now + 30000;
    rung -= 1;
    lastSwirlScaleAt = now;
  } else if (hasFrameHeadroom() && rung < ceiling && now - lastSwirlScaleAt > 1000
    && !(now < (swirlRungBlockedUntil[rung + 1] || 0))) {
    rung += 1;
    lastSwirlScaleAt = now;
  }

  const next = SWIRL_SCALES[Math.min(rung, ceiling)];
  if (next === swirlScale) return;
  swirlScale = next;
  window.SwirlField.resize(window.innerWidth, window.innerHeight, next);
}

/**
 * Render the GPU cloud. Shared by the full backdrop and by Ghost mode, which
 * draws nothing else at all.
 *
 * @param {number} now
 * @param {number} dt frame delta (ms)
 * @param {number} life 0..1 energy envelope
 * @param {number} alpha field opacity, already thinned for any cover photo
 * @param {object} style per-preset shader biases
 * @param {number} bass 0..1 live bass envelope (0 when capture is off)
 * @param {string} tintLive base tint for this frame
 * @param {string} accentLive accent for this frame
 */
/**
 * Which MilkDrop preset should be showing for this visual look — the ONE place
 * that decides, so the engine-init path and the steady-state path cannot
 * disagree.
 *
 * Precedence: a pin (this song, persisted) beats a session choice (a click or
 * the dice) beats a random preset from the whole catalogue, rolled once per
 * song. The look's own `milkdrop` name is only the fallback for a catalogue
 * that has not loaded any names.
 *
 * THE BUG THIS FIXES. A session choice must survive an *engine bounce*. The
 * FPS governor swaps MilkDrop for the cheap swirl preset whenever the frame
 * rate dips below 24 — which happens constantly, because MilkDrop is
 * GPU-heavy — and swaps back when it recovers. The old init path cleared
 * `milkdropChosen` on every such re-entry, so a preset you picked reverted to
 * the look's seed a second or two later, for no reason you could see. The reset
 * now happens ONLY when the visual look or the song changes, not when the same
 * look's engine restarts.
 *
 * @param {object} preset the visual look being rendered
 * @returns {string|null} the preset name to show
 */
function milkdropTargetFor(preset) {
  // Keyed on the song as well as the look: MilkDrop is the default look for
  // every new song, so keyed on `preset.id` alone it would never reseed and
  // the whole session would open on one preset.
  const seedKey = `${preset.id}|${currentTrack ? trackLookKey(currentTrack) : ''}`;
  if (seedKey !== milkdropSeededFor) {
    // A genuinely new look or song: any session choice belonged to the
    // previous one, and the start is a fresh random roll below.
    milkdropSeededFor = seedKey;
    milkdropChosen = null;
    milkdropWanted = null;
  }
  let seed = (milkdropWanted && window.MilkDrop.names().includes(milkdropWanted)) ? milkdropWanted : null;
  if (!seed) {
    // `milkdropDefault` is random, and this function runs every frame —
    // so the answer has to be recorded as the current intent, not re-rolled.
    // Exactly what the drop-triggered cycle below does with its own pick, and
    // for the same reason: without it the next frame disagrees and the preset
    // changes at the frame rate.
    seed = milkdropDefault() || preset.milkdrop;
    milkdropWanted = seed;
  }
  return pinnedMilkdrop() || milkdropChosen || seed;
}

/* ------------------------------------------------------- shader engine */
/*
  The ISF engine's side of the loop (shaders.js is the engine itself). Kept
  next to applyEngine because it is the same decision: which engine owns the
  screen, what it shows, when that changes.
*/

/** The live accent as a 0..1 hue, set by the backdrop loop each frame. */
let shaderHue = 0;
/** Which shader is loaded, and which one should be. */
let shaderName = null;
let shaderWanted = null;
let shaderSeededFor = null;
let lastShaderSwitchAt = 0;
let shaderLoading = false;
let shaderFailHandled = false;
/** Resolution ladder for the shader canvas — same signal and probing as the swirl's. */
const SHADER_SCALES = [0.5, 0.66, 0.85, 1.0];
let shaderScale = 0.85;
let lastShaderScaleAt = 0;
const shaderRungBlockedUntil = [];
let shaderSize = '';

/** '#rrggbb' -> hue 0..1, for feeding the palette to shaders. */
function hexHue(hex) {
  const n = parseInt(String(hex).slice(1), 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  if (d === 0) return 0;
  let h;
  if (max === r) h = ((g - b) / d) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return ((h / 6) % 1 + 1) % 1;
}

function startShaderEngine(w, h) {
  // Re-queried, not cached: ShaderFX.destroy() replaces the element.
  els.shaderfx = document.getElementById('shaderfx');
  if (!window.ShaderFX || !els.shaderfx) return;
  els.shaderfx.hidden = false;
  window.ShaderFX.init(els.shaderfx);
  shaderName = null;
  shaderSize = '';
  window.ShaderFX.resize(w, h, liteMode ? 0.5 : shaderScale);
}

function stopShaderEngine() {
  if (!window.ShaderFX || !els.shaderfx) return;
  window.ShaderFX.destroy();
  els.shaderfx = document.getElementById('shaderfx');
  els.shaderfx.hidden = true;
  // destroy() swaps in a clone, which copies the inline style: drop the kick
  // punch's transform so the next shader look does not start zoomed.
  els.shaderfx.style.transform = '';
  shaderName = null;
}

/*
  What the Shaders and Prism browsers chose (looks-browser.js). `shaderPick`
  is a shader name for the Shaders look, or null for Mix; `prismModeId` is a
  PrismLibrary id. Global rather than per song: the per-song choice is which
  mode (presetId), and these are "which one in it" — the way MilkDrop's
  shuffle preference is global too.
*/
let shaderPick = (() => { try { return localStorage.getItem('shaderPick') || null; } catch { return null; } })();
let prismModeId = (() => { try { return localStorage.getItem('prismMode') || '0-0-0'; } catch { return '0-0-0'; } })();

/*
  🎬 Director (director.js) and Prism Remix (prism.js createRemix).

  Both follow the song's sections (heatmap.js) and its drops. The Director
  puts a look on screen per section WITHOUT saving it — presetId changes, the
  per-song override does not — so switching it off brings the song's own look
  straight back, and picking a look yourself switches it off. Remix is a
  Prism mode of its own (PrismLibrary.REMIX_ID) that morphs to a related mode
  on every drop and section change.
*/
let directorOn = (() => { try { return localStorage.getItem('director') === '1'; } catch { return false; } })();
let directed = null;           // the Director's current plan: { look, shader?, prism?, label }
let directedSectionAt = NaN;   // start of the section it was planned for
let lookBeforeDirector = null; // the look the Director took over from, put back when it stops
let prismRemix = null;
let prismRemixFor = '';
let remixSectionAt = NaN;

function remixFor(track) {
  const key = track ? trackLookKey(track) : '';
  if (!prismRemix || prismRemixFor !== key) {
    prismRemix = window.PrismLibrary.createRemix(key);
    prismRemixFor = key;
  }
  return prismRemix;
}

const remixOn = () => Boolean(window.PrismLibrary) && prismModeId === window.PrismLibrary.REMIX_ID;

/*
  How the Director moves (Director 2.0).

  WHEN. A section's look is SCHEDULED, not applied: it lands on the next bar
  line while the tempo is locked (the next beat otherwise), so a scene change
  arrives with the music instead of on whatever frame the boundary was
  noticed. A drop goes at once — it is already on the beat.

  HOW. Every cut is covered by the veil (#cut-veil, above the visuals, below
  the lyrics): a white hit into a drop, a dip to black into a quiet part, a
  bloom in the song's colour otherwise. The look switches at the veil's peak,
  where nothing underneath is visible — which also hides a GPU engine's cold
  start (a shader compile is a black or frozen frame or two). Before this,
  every switch was a raw cut: presetFadeAt is recorded but nothing ever
  faded.

  WHAT. Learned sections (heatmap.js) when the song has been heard; otherwise
  Director.createLive() reads them off the audio as it plays, so a first
  listen is directed too. A drop cuts in at most once per section and never
  inside a quiet one — one false drop used to slam a laser scene into a verse
  and leave it there.
*/
const QUIET_KINDS = new Set(['intro', 'outro', 'break']);
let directorLive = null;        // Director.createLive() for the song below
let directorFor = '';           // track key the Director state belongs to
let directedDropAt = NaN;       // section start that already had its drop cut
let pendingCut = null;          // { plan, at } — applied at the veil's peak
let liveDropPending = false;    // a drop landed since the live tracker last ran
let directorFrameAt = 0;
let veilAnim = null;

function directorPlan(kind, startMs) {
  const plan = window.Director.plan({
    trackKey: trackLookKey(currentTrack), kind, startMs,
    mood: moodProfile && moodProfile.key, genre: currentGenre,
  });
  plan.kind = kind;
  return plan;
}

/** Put a planned scene on screen now (not saved). */
function applyDirected(plan) {
  directed = plan;
  presetId = window.VisualPresets.byId(plan.look).id;
  applyPresetLabel();
  window.dispatchEvent(new CustomEvent('director-scene', { detail: { kind: plan.kind, label: plan.label } }));
}

/** Run the veil so that it peaks `delayMs` from now. */
function playVeil(style, delayMs, leadMs, tailMs) {
  const veil = document.getElementById('cut-veil');
  if (!veil || typeof veil.animate !== 'function') return;
  if (veilAnim) veilAnim.cancel();
  const s = reducedMotion ? 'dip' : style;
  veil.className = `cut-veil cut-veil--${s}`;
  const total = delayMs + tailMs;
  const peak = delayMs / total;
  const rise = Math.max(0, (delayMs - leadMs) / total);
  const top = s === 'flash' ? 0.92 : s === 'dip' ? 1 : 0.8;
  const hold = s === 'dip' ? Math.min(0.999, peak + 90 / total) : peak;
  veilAnim = veil.animate([
    { offset: 0, opacity: 0 },
    { offset: rise, opacity: 0, easing: s === 'flash' ? 'ease-out' : 'ease-in' },
    { offset: peak, opacity: top },
    { offset: hold, opacity: top, easing: 'ease-out' },
    { offset: 1, opacity: 0 },
  ], { duration: total, fill: 'none' });
}

/** Cue a section's scene: the veil starts now, the look switches at its peak. */
function scheduleCut(kind, startMs, now) {
  if (!window.Director || !currentTrack) return;
  const plan = directorPlan(kind, startMs);
  if (!directed) { applyDirected(plan); return; } // the first look of a song just appears
  const t = window.Director.transitionFor(kind);
  const delay = window.Director.cutDelay({
    beatPeriodMs, beatClockMs, beatCount, locked: tempoLocked, leadMs: t.leadMs, kind,
  });
  pendingCut = { plan, at: now + delay };
  playVeil(t.style, delay, t.leadMs, t.tailMs);
}

function resetDirector() {
  directed = null;
  directedSectionAt = NaN;
  directedDropAt = NaN;
  pendingCut = null;
  liveDropPending = false;
  directorLive = null;
  if (veilAnim) { veilAnim.cancel(); veilAnim = null; }
}

/** A drop landed: Remix morphs, the Director cuts to a drop scene. */
function noteDirectionMoment(kind) {
  if (remixOn() && prismRemix) prismRemix.trigger(performance.now(), kind);
  if (!directorOn || kind !== 'drop' || !currentTrack) return;
  const sec = window.HeatMap ? window.HeatMap.sectionAt(estimatePosition()) : null;
  if (!sec) { liveDropPending = true; return; } // the live tracker decides
  if (QUIET_KINDS.has(sec.kind) || directedDropAt === sec.startMs) return;
  if ((pendingCut && pendingCut.plan.kind === 'drop') || (directed && directed.kind === 'drop')) return;
  directedDropAt = sec.startMs;
  scheduleCut('drop', estimatePosition(), performance.now());
}

/** Every frame: notice a new section. */
function followSections(now) {
  const dt = directorFrameAt ? now - directorFrameAt : 0;
  directorFrameAt = now;
  if (!window.HeatMap || !currentTrack) return;
  const pos = estimatePosition();
  const sec = window.HeatMap.sectionAt(pos);
  if (directorOn && window.Director) {
    const key = trackLookKey(currentTrack);
    if (key !== directorFor) { resetDirector(); directorFor = key; }
    if (pendingCut && now >= pendingCut.at) { applyDirected(pendingCut.plan); pendingCut = null; }
    if (sec) {
      if (sec.startMs !== directedSectionAt) {
        directedSectionAt = sec.startMs;
        scheduleCut(sec.kind, sec.startMs, now);
      }
    } else if (playbackStatus === 'Playing') {
      if (!directorLive) directorLive = window.Director.createLive();
      const live = directorLive.step({
        dt, posMs: pos, durationMs,
        level: audioEnv && audioEnv.active ? audioEnv.level : intensity,
        build: buildup, anticipation, drop: liveDropPending,
      });
      liveDropPending = false;
      if (!directed && !pendingCut) applyDirected(directorPlan(live.kind, live.startMs));
      else if (live.changed) scheduleCut(live.kind, live.startMs, now);
    } else if (!directed && !pendingCut) {
      applyDirected(directorPlan('intro', 0));
    }
  }
  if (sec && sec.startMs !== remixSectionAt) {
    const first = Number.isNaN(remixSectionAt);
    remixSectionAt = sec.startMs;
    if (!first && remixOn() && prismRemix) prismRemix.trigger(now, 'section');
  }
}

/** Switch the Director on or off. Off restores the song's own look. */
function setDirector(on) {
  if (directorOn === Boolean(on)) return;
  directorOn = Boolean(on);
  try { localStorage.setItem('director', directorOn ? '1' : '0'); } catch { /* ignore */ }
  const wasDirected = directed;
  resetDirector();
  directorFor = '';
  if (!directorOn) window.dispatchEvent(new CustomEvent('director-scene', { detail: { kind: null } }));
  if (directorOn) lookBeforeDirector = presetId;
  else if (wasDirected) presetId = window.VisualPresets.byId(lookBeforeDirector || presetId).id;
  const btn = document.getElementById('btn-director');
  if (btn) btn.setAttribute('aria-pressed', String(directorOn));
  applyPresetLabel();
  setStatus(directorOn ? 'Director on — the look follows the song' : 'Director off');
}

/** Prism's three-or-seven inputs for this frame. */
function prismParams(now) {
  const L = window.PrismLibrary;
  if (directorOn && directed && directed.prism) return L.byId(directed.prism).params;
  if (remixOn()) return remixFor(currentTrack).params(now);
  return L.byId(prismModeId).params;
}

/**
 * Which shader this look shows. Prism is its one shader; the Shaders look is
 * the shader picked in its browser, or on Mix, a random one per song that
 * moves on with the same drop/beat/ceiling rules as MilkDrop's shuffle
 * (VIS_INTENSITY).
 */
function shaderTargetFor(preset) {
  if (preset.shader) return preset.shader;
  if (directorOn && directed && directed.shader) return directed.shader;
  if (shaderPick) return shaderPick;
  const key = `${preset.id}|${currentTrack ? trackLookKey(currentTrack) : ''}`;
  const names = window.ShaderFX.names();
  if (key !== shaderSeededFor && names.length) {
    shaderSeededFor = key;
    shaderWanted = names[Math.floor(Math.random() * names.length)];
  }
  return shaderWanted;
}

function loadShader(name, now) {
  if (!name || shaderLoading) return;
  shaderLoading = true;
  lastShaderSwitchAt = now;
  window.ShaderFX.load(name).then((loaded) => {
    shaderLoading = false;
    // A shader that will not compile is skipped, not retried every frame.
    shaderName = loaded || name;
    if (loaded) setStatus(`Shader — ${loaded}`);
  });
}

/** Swirl-style resolution governor for the shader canvas. */
function applyShaderScale(now) {
  const ceiling = liteMode ? 0 : SHADER_SCALES.length - 1;
  let rung = SHADER_SCALES.indexOf(shaderScale);
  if (rung < 0) rung = 2;
  if (frameIntervalMs > 22 && rung > 0 && now - lastShaderScaleAt > 300) {
    shaderRungBlockedUntil[rung] = now + 30000;
    rung -= 1;
    lastShaderScaleAt = now;
  } else if (hasFrameHeadroom() && rung < ceiling && now - lastShaderScaleAt > 1000
    && !(now < (shaderRungBlockedUntil[rung + 1] || 0))) {
    rung += 1;
    lastShaderScaleAt = now;
  }
  shaderScale = SHADER_SCALES[Math.min(rung, ceiling)];
}

/*
  The cover looks' pictures (Cover 3D, Cover Earth, Cover Glass): the cover,
  its depth map (cover3d.js) and a soft, blurred copy, built once per cover —
  the depth pass reads the image back (getImageData), which is a few
  milliseconds on a 128px copy and must not happen per frame. A song with no
  art gets a placeholder in the accent hue until its cover arrives.

  The soft copy is the cover drawn down to 12px and back up to 128: the
  bilinear passes do the blurring, so no canvas `filter` (whose support
  varies across WebView2/WebKitGTK versions) and no per-pixel loop.
*/
let cover3dSource = null;
function softCover(src) {
  const tiny = document.createElement('canvas');
  tiny.width = tiny.height = 12;
  tiny.getContext('2d').drawImage(src, 0, 0, 12, 12);
  const soft = document.createElement('canvas');
  soft.width = soft.height = 128;
  const g = soft.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.drawImage(tiny, 0, 0, 128, 128);
  return soft;
}
function feedCoverArt(fx) {
  if (!window.Cover3D || !fx.setImage) return;
  const key = artImage || `none|${currentTrack ? trackLookKey(currentTrack) : ''}`;
  if (key === cover3dSource) return;
  cover3dSource = key;
  const pics = window.Cover3D.prepare(artImage, Math.round(bgHue));
  fx.setImage('cover', pics.cover);
  fx.setImage('depthMap', pics.depth);
  fx.setImage('soft', softCover(pics.cover));
}

/*
  Cover Earth's dive, integrated frame to frame so it never jumps: about one
  nested copy every eight beats at rest (tempo-locked when the beat is
  known), surging on each kick, and on a drop thrown into reverse — the pull
  back out to orbit — before easing back into the dive.
*/
let earthZoom = 0;
let earthSpeed = 0;
let earthAt = 0;
function coverEarthParams(now, kick) {
  const dt = earthAt ? Math.min(0.1, (now - earthAt) / 1000) : 0;
  earthAt = now;
  const beatSec = beatPeriodMs > 0 ? beatPeriodMs / 1000 : 0.5;
  const cruise = 1 / (8 * beatSec);              // levels per second
  let want = cruise * (1 + kick * 2.5);
  if (dropFlash > 0.5) want = -cruise * 6 * dropFlash;
  earthSpeed += (want - earthSpeed) * Math.min(1, dt * (want < earthSpeed ? 6 : 2.5));
  earthZoom += earthSpeed * dt;
  if (Math.abs(earthZoom) > 500) earthZoom %= 1; // keep the float precise
  return { zoom: earthZoom, speed: earthSpeed / Math.max(0.05, cruise) };
}

function drawShaderEngine(preset, now, w, h) {
  const fx = window.ShaderFX;
  if (!fx) return;
  if (fx.failed() && !shaderFailHandled) {
    // No WebGL / the bundle did not load: same rescue as MilkDrop's.
    shaderFailHandled = true;
    presetId = defaultLookFor(currentTrack || {});
    applyPresetLabel();
    return;
  }
  const want = shaderTargetFor(preset);
  if (want && want !== shaderName) loadShader(want, now);

  // Shader Mix moves on like MilkDrop's shuffle.
  if (!preset.shader && !shaderPick && milkdropShuffle && shaderName && !shaderLoading) {
    const vi = intensityCfg();
    const held = now - lastShaderSwitchAt;
    const kickNow = audioEnv && audioEnv.active ? audioEnv.kick : 0;
    if ((dropFlash > 0.6 && held > vi.dropSwitchMs)
        || (vi.beatSwitchMs > 0 && kickNow > 0.5 && held > vi.beatSwitchMs)
        || (vi.maxHoldMs > 0 && held > vi.maxHoldMs)
        || (!vi.maxHoldMs && held > 60000)) {
      const names = fx.names().filter((n) => n !== shaderName);
      if (names.length) shaderWanted = names[Math.floor(Math.random() * names.length)];
    }
  }

  applyShaderScale(now);
  const scale = liteMode ? 0.5 : shaderScale;
  const size = `${Math.floor(w)}x${Math.floor(h)}:${scale}`;
  if (size !== shaderSize) { shaderSize = size; fx.resize(w, h, scale); }

  const live = audioEnv && audioEnv.active;
  // Reduce Motion: the strobe and the kick punches are the part that hurts.
  const calm = reducedMotion ? 0.3 : 1;
  const vi = intensityCfg();
  const punch = (v) => Math.min(1, Math.pow(Math.max(0, v), vi.shaderCurve) * vi.shaderGain);
  // Prism's mode is three shader inputs, not a shader of its own.
  if (preset.id === 'prism' && window.PrismLibrary) fx.setParams(prismParams(now));
  if (preset.coverArt) feedCoverArt(fx);
  if (preset.id === 'coverearth') {
    fx.setParams(coverEarthParams(now, (live ? audioEnv.kick : Math.min(1, beatFlash * 0.7)) * calm));
  }
  fx.render({
    bass: punch(live ? audioEnv.bass : 0.25 + intensity * 0.3),
    mid: punch(live ? audioEnv.mid : 0.2),
    treble: punch(live ? audioEnv.treble : 0.2),
    level: punch(live ? Math.min(1, audioEnv.level * 1.6) : intensity * 0.6),
    // Without capture the lyric-driven beat flash is the best beat there is.
    // Calm applies after the punch, so Reduce Motion still caps the strobe.
    kick: punch(live ? audioEnv.kick : Math.min(1, beatFlash * 0.7)) * calm,
    beat: beatPeriodMs > 0 ? (beatClockMs % beatPeriodMs) / beatPeriodMs : 0,
    drop: dropFlash * calm,
    hue: shaderHue,
  });
  applyKickPunch(els.shaderfx, (live ? audioEnv.kick : Math.min(1, beatFlash * 0.7)) * calm);
}

/**
 * Put the right engine on screen, and draw it if it is the MilkDrop one.
 *
 * The swirl field is rendered further down the backdrop loop, where it can be
 * thinned against a cover photo and a solo look. MilkDrop has nothing to thin
 * against — it owns the screen — so it is simplest to draw it here, next to the
 * decision that selects it.
 *
 * @param {object} preset the preset actually being rendered
 * @param {number} now rAF timestamp
 * @param {number} dt frame delta (ms)
 * @param {number} w @param {number} h CSS pixels
 */
function applyEngine(preset, now, dt, w, h) {
  if (!window.MilkDrop || !els.milkdrop) return;
  const wanted = preset.engine === 'milkdrop' || preset.engine === 'isf' ? preset.engine : 'swirl';

  if (wanted !== activeEngine) {
    const leaving = activeEngine;
    activeEngine = wanted;
    document.body.classList.toggle('engine-milkdrop', wanted === 'milkdrop');
    // Both GPU engines get the same text scrim (styles.css): a bright shader is
    // as unreadable behind white lyrics as a bright MilkDrop preset.
    document.body.classList.toggle('engine-gpu', wanted !== 'swirl');
    if (leaving === 'isf') stopShaderEngine();
    if (wanted === 'isf') {
      startShaderEngine(w, h);
      if (leaving === 'milkdrop') {
        window.MilkDrop.destroy();
        els.milkdrop.hidden = true;
        closeMilkdropPanel();
        updateMilkdropLiveChips();
      }
    } else if (wanted === 'milkdrop') {
      els.milkdrop.hidden = false;
      window.MilkDrop.init(els.milkdrop);
      window.MilkDrop.resize(w, h, milkdropRenderScale());
      milkdropSize = `${Math.floor(w)}x${Math.floor(h)}:${liteMode ? 1 : 0}`;
      // Cut rather than blend on the way in: there is nothing to blend FROM,
      // and a fade from black reads as the app being slow to start. The target
      // respects a pin and a session choice — see milkdropTargetFor for why
      // that matters here specifically.
      milkdropName = window.MilkDrop.loadPreset(milkdropTargetFor(preset), 0);
      lastMilkdropSwitchAt = now;
      updateMilkdropLiveChips();
    } else if (leaving === 'milkdrop') {
      // Only when MilkDrop was actually up: destroy() reloads its frame, which
      // is wasted work coming back from a shader look.
      window.MilkDrop.destroy();
      els.milkdrop.hidden = true;
      closeMilkdropPanel();
      updateMilkdropLiveChips();
    }
  }

  if (activeEngine === 'isf') { drawShaderEngine(preset, now, w, h); return; }
  if (activeEngine !== 'milkdrop') return;

  // MilkDrop is the default look for new songs (defaultLookFor), so a frame
  // that turns out unable to run must hand this song back to a swirl look
  // rather than leave lyrics on a blank screen. Once: an explicit override to
  // MilkDrop stays the user's call.
  if (window.MilkDrop.failed() && !milkdropFailHandled) {
    milkdropFailHandled = true;
    applyLookForTrack(currentTrack);
  }

  /*
    The engine reports whether it is actually alive only once its frame has
    loaded and parsed the preset packs — WebGL2 support, a bundle that failed to
    load and a pack that would not parse are all invisible from out here. Until
    then, draw nothing and keep the frame hidden-but-present so it can finish
    starting. It settles within a second of the first switch.
  */
  if (!window.MilkDrop.isSupported()) return;

  const pinned = pinnedMilkdrop();
  const want = milkdropTargetFor(preset);

  if (want && want !== milkdropName && now - lastMilkdropSwitchAt > 500) {
    // An explicit choice cuts; an automatic one blends.
    milkdropName = window.MilkDrop.loadPreset(want, (pinned || milkdropChosen) ? 0 : 2.7);
    lastMilkdropSwitchAt = now;
    updateMilkdropLiveChips();
  }

  /*
    Beat-synced transitions, borrowed from Plane9 — cutting on a drop rather
    than on a timer is most of why a visualiser feels alive rather than like a
    screensaver on shuffle.

    Gated on a real drop AND a long cooldown. A MilkDrop preset needs time to
    develop, so cutting on every drop in a four-on-the-floor track would be a
    strobe rather than a sequence.
  */
  /*
    `milkdropShuffle` replaced an implicit `!milkdropChosen` here, and that is
    the whole point of U6b. Presets used to cycle on drops until the moment you
    picked one, and then stop — silently, with nothing on screen having said
    they were cycling in the first place or that they had stopped. Choosing a
    preset reading as "turn the feature off forever" is exactly what made this
    feel broken.

    Now it is a mode with a visible chip. Picking a preset sets what is playing
    NOW and shuffle carries on from it; turning shuffle off is how you keep
    one. A per-track pin still wins, because a pin is an explicit "always this,
    for this song" and outranks a global mode.
  */
  const vi = intensityCfg();
  const held = now - lastMilkdropSwitchAt;
  const kickNow = audioEnv && audioEnv.active ? audioEnv.kick : 0;
  const switchDue = (dropFlash > 0.6 && held > vi.dropSwitchMs)
    || (vi.beatSwitchMs > 0 && kickNow > 0.5 && held > vi.beatSwitchMs)
    || (vi.maxHoldMs > 0 && held > vi.maxHoldMs);
  if (milkdropShuffle && !pinned && switchDue) {
    /* Hidden presets are excluded here, not only from the browser. This is
       where an unwanted preset actually turns up, so a veto that did not reach
       it would be a bookmark rather than a veto.

       A random pick from the whole catalogue, not the next favourite: with
       two hearts, the old favourites-only pool alternated between exactly
       those two (see milkdropCyclePool). */
    const pick = milkdropRandomOther(milkdropName);
    if (pick && pick !== milkdropName) {
      // Recorded as the new intent, not just loaded — otherwise the block above
      // reverts it on the next frame.
      milkdropWanted = pick;
      // Cross-fade over a musical phrase, not a fixed 2.7s. Fading across four
      // beats lands the transition on a bar boundary, so the new preset arrives
      // *with* the music rather than at an arbitrary wall-clock offset. The
      // beat clock is always running (estimated or tempo-locked), so this
      // scales from slow to fast tracks. Clamped so a half/double-time estimate
      // cannot produce an instant cut or a fade that outlives the cooldown.
      const phraseBlend = Math.max(1.2, Math.min(3.2, (beatPeriodMs * 4) / 1000));
      milkdropName = window.MilkDrop.loadPreset(milkdropWanted, phraseBlend);
      lastMilkdropSwitchAt = now;
      markMilkdropSeen(milkdropWanted);
      updateMilkdropLiveChips();
      setStatus(`MilkDrop — ${milkdropName}`);
    }
  }

  // Resize crosses a frame boundary, so it is sent only on a real change rather
  // than every frame — the CSS already stretches the frame itself. The
  // computed render scale is folded into the same key (not just w/h) so
  // Lite mode, a manual quality change, or 'auto' quality reacting to
  // transcription starting/stopping all re-fire this exactly like a real
  // size change, dropping (or restoring) MilkDrop's render resolution.
  const scale = milkdropRenderScale();
  const size = `${Math.floor(w)}x${Math.floor(h)}:${scale}`;
  if (size !== milkdropSize) {
    milkdropSize = size;
    window.MilkDrop.resize(w, h, scale);
  }

  window.MilkDrop.render(dt / 1000, {
    kick: audioEnv && audioEnv.active ? audioEnv.kick : 0,
    target: vi.mdTarget,
    kickGain: vi.mdKick,
  });
  applyKickPunch(els.milkdrop, (audioEnv && audioEnv.active ? audioEnv.kick : 0) * (reducedMotion ? 0.3 : 1));
}

function renderSwirl(now, dt, life, alpha, style, bass, tintLive, accentLive) {
  if (!swirlOn) return;

  // Ease the drive toward its target so spirals wind up and unwind smoothly.
  // Opening up is slower than calming down: a drop should be able to snap the
  // field shut, but the big swirl should bloom in, not pop.
  const target = swirlTarget(estimatePosition());
  const rate = target > swirlDrive ? 0.020 : 0.055;
  swirlDrive += (target - swirlDrive) * (1 - Math.pow(1 - rate, dt / 16));

  applySwirlScale(now);
  window.SwirlField.setQuality(liteMode ? 0.5 : quality);

  /*
    Per-preset percussion gain. A look that draws nothing else (Ghost) needs the
    field itself to carry the drums, because every other reactive element lives
    on the 2D canvas it switched off. Looks that keep those layers stay at 1 so
    the field does not fight them.

    Values above 1 are safe: every term the shader feeds these into is either
    additive or a small subtraction from a scale factor.
  */
  const kick = style && style.kick ? style.kick : 1;

  window.SwirlField.render({
    timeMs: now,
    palette: [tintLive, palette[1], palette[2], accentLive],
    alpha,
    life,
    swirl: swirlDrive,
    buildup,
    drop: dropFlash * kick,
    beat: beatFlash * kick,
    bass: bass * kick,
    /*
      Deep-space starfield, rendered on the GPU inside the swirl shader — a new
      depth layer that costs the CPU nothing, where the old star/galaxy layers
      cost one draw call per point. Kept subtle and lifted by energy so it reads
      as depth behind the liquid, and pulled back hard for a solo/bare look that
      wants the field and nothing else. (The phyllotaxis galaxy on the 2D canvas
      is untouched; porting that faithfully is the larger remaining half of the
      GPU-layer move — see NEXT_STEPS.)
    */
    stars: (style && style.bare) ? 0 : Math.min(1, 0.4 + life * 0.45),
    /*
      The phyllotaxis galaxy, now drawn on the GPU. Only for looks that asked
      for it (scene.galaxy) — the same gate the CPU version had — so nothing
      changes about WHICH presets show it, only where it is computed.
    */
    galaxy: scene.galaxy ? 1 : 0,
    // Per-preset character, so the field changes with the look instead of
    // staying identical underneath every one of them.
    style,
  });
}

/* ------------------------------------------------- the learned song, drawn */

/*
  Timeline geometry, in viewport fractions.

  The song reads as a skyline along the bottom edge rather than a ring around
  the lyrics. A ring puts the loudest part of the song at whatever angle the
  clock happens to point at, which is a poor way to compare two moments, and it
  competes with the text for the middle of the screen. Left-to-right is how
  everyone already reads a track, and the bottom strip is space the lyrics were
  never using.

  The dancers roam down to 0.96, so they stand in front of the skyline. That is
  deliberate: the bar becomes the floor they dance on.
*/
const TIMELINE_BASE_Y = 0.965;
const TIMELINE_MAX_H = 0.10;
const TIMELINE_LEFT = 0.04;
const TIMELINE_RIGHT = 0.96;

/** A `drop` section closer than this gets a countdown on the timeline. */
const COUNTDOWN_WINDOW_MS = 8000;

/** Last measured structure-label width, keyed by the string it belongs to. */
let labelWidthCache = { text: '', width: 0 };

/**
 * The live accent/tint, snapped to a hue bucket.
 *
 * Everything cached by colour has to key on a value that actually holds still.
 * `accentLive` does not — it is `shiftHex(accent, bgHue)` and the hue drifts
 * continuously, so keying on it rebuilt every few frames and cached almost
 * nothing. (Measured: the timeline bitmap was being rebuilt on ~20% of frames.)
 *
 * Snapping the hue first is the same trade the lyric CSS variable already makes
 * at 3°: the cached art's hue lags by up to one bucket, which is invisible on a
 * soft fade and worth 60× fewer rebuilds. Live colours are still used for the
 * crisp elements drawn on top — the playhead, the label, the tonearm.
 *
 * @returns {{key: string, accent: string, tint: string}}
 */
function quantisedColours() {
  const hq = Math.round(bgHue / TIMELINE_HUE_STEP) * TIMELINE_HUE_STEP;
  const base = (palette && palette[3]) || '#e94560';
  return {
    key: `${hq}|${base}|${baseTint}`,
    accent: shiftHex(base, hq),
    tint: shiftHex(baseTint, hq * 0.5),
  };
}

/**
 * Draw the song as a timeline of cells along the bottom edge.
 *
 * Each cell is one slice of the track, so the whole song is visible at once:
 * the played part is lit and the part still to come is drawn from what was
 * learned on an earlier listen. That is the point of the mode — on a replay you
 * can see the drop coming.
 *
 * Cells never heard are drawn as a faint stub rather than skipped, so a song
 * heard once reads as "not known yet" instead of broken. A song never heard at
 * all draws nothing, because a row of 96 identical stubs is not information.
 *
 * @param {number} w @param {number} h
 * @param {string} accent @param {string} tint
 */
/*
  The timeline is pre-rendered to a bitmap and blitted, the same idiom the glow
  sprites and the vignette already use in this file.

  Drawing it live cost 96 fillRects every frame — measured at 164 per frame in
  Heatmap against Liquid's 69 — to produce a picture that changes only when a
  bin is learned or the window resizes.

  The played/unplayed split does NOT go in the bitmap. Dimming is a single
  uniform multiplier on alpha, so one bitmap drawn at full strength and blitted
  twice — the played part at 1.0, the rest at DIM — is pixel-identical to
  baking two variants, and keeps the playhead out of the cache key.

  The hue is quantised because `accentLive` drifts continuously with `bgHue`;
  keying the cache on the exact colour would rebuild every frame and cache
  nothing. 12° is about one rebuild a second at normal drift, against 60.
*/
const TIMELINE_DIM = 0.44;
const TIMELINE_HUE_STEP = 12;

/** @type {{canvas: HTMLCanvasElement, key: string, left: number, baseY: number, span: number, maxH: number}|null} */
let timelineSprite = null;

/**
 * Build (or reuse) the timeline bitmap for the current map, size and colour.
 * @param {Array} cells @param {number} w @param {number} h
 * @returns {{canvas: HTMLCanvasElement, left: number, baseY: number, span: number, maxH: number}}
 */
function timelineBitmap(cells, w, h) {
  const q = quantisedColours();
  const key = `${window.HeatMap.revision()}|${w}|${h}|${q.key}`;
  if (timelineSprite && timelineSprite.key === key) return timelineSprite;
  const { accent, tint } = q;

  const n = cells.length;
  const left = w * TIMELINE_LEFT;
  const span = w * (TIMELINE_RIGHT - TIMELINE_LEFT);
  const maxH = h * TIMELINE_MAX_H;
  const baseY = h * TIMELINE_BASE_Y;
  const cellW = span / n;
  const gap = Math.min(2.5, cellW * 0.24);

  const canvas = (timelineSprite && timelineSprite.canvas) || document.createElement('canvas');
  canvas.width = Math.max(1, Math.ceil(span));
  canvas.height = Math.max(1, Math.ceil(maxH));
  const g = canvas.getContext('2d');
  g.clearRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < n; i += 1) {
    const c = cells[i];
    // Height carries energy; brightness (applied at blit time) carries how far
    // the playhead has reached — so the strip reads as a shape AND a position.
    const barH = c.known ? Math.max(2, maxH * (0.05 + c.level * 0.95)) : 2;
    const alpha = c.known ? 0.22 + c.level * 0.62 : 0.08;
    // Bass-heavy slices lean to the accent, bright ones to the secondary tint.
    g.fillStyle = hexA(c.bass >= c.treble ? accent : tint, alpha);
    g.fillRect(i * cellW + gap / 2, maxH - barH, Math.max(1, cellW - gap), barH);
  }

  timelineSprite = { canvas, key, left, baseY, span, maxH };
  return timelineSprite;
}

function drawHeatmap(w, h, accent, tint) {
  if (!window.HeatMap) return;
  const cells = window.HeatMap.cells();
  if (cells.length === 0) return;
  if (window.HeatMap.coverage() <= 0) return;   // nothing learned; say nothing

  const sprite = timelineBitmap(cells, w, h);
  const { canvas, left, baseY, span, maxH } = sprite;

  const played = durationMs > 0
    ? Math.max(0, Math.min(1, estimatePosition() / durationMs))
    : 0;
  const headX = left + played * span;
  const headPx = Math.round(played * canvas.width);
  const top = baseY - maxH;

  ctx.globalCompositeOperation = 'lighter';
  // Played: full strength.
  if (headPx > 0) {
    ctx.drawImage(canvas, 0, 0, headPx, canvas.height, left, top, headPx, maxH);
  }
  // Still to come: the same pixels, dimmed.
  const restPx = canvas.width - headPx;
  if (restPx > 0) {
    ctx.globalAlpha = TIMELINE_DIM;
    ctx.drawImage(canvas, headPx, 0, restPx, canvas.height,
      left + headPx, top, restPx, maxH);
    ctx.globalAlpha = 1;
  }

  // The playhead: a bright tick standing clear of the tallest cell.
  ctx.strokeStyle = hexA(accent, 0.9);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(headX, baseY + 3);
  ctx.lineTo(headX, baseY - maxH * 1.12);
  ctx.stroke();

  ctx.globalCompositeOperation = 'source-over';
  drawSongStructure(headX, left, span, baseY, maxH, accent);
}

/**
 * Name the part of the song being played, and count down to the next drop.
 *
 * Only drawn once enough of the track has been heard for the sections to mean
 * anything — `HeatMap.sections()` returns nothing before then, so a half-learned
 * song stays quiet rather than labelling a guess.
 *
 * @param {number} headX playhead x (px)
 * @param {number} left @param {number} span @param {number} baseY @param {number} maxH
 * @param {string} accent
 */
function drawSongStructure(headX, left, span, baseY, maxH, accent) {
  const sections = window.HeatMap.sections();
  if (sections.length === 0 || durationMs <= 0) return;

  const pos = estimatePosition();
  const toX = (ms) => left + Math.max(0, Math.min(1, ms / durationMs)) * span;

  // Boundary ticks, so the shape reads as sections rather than one long graph.
  ctx.strokeStyle = hexA(accent, 0.28);
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 1; i < sections.length; i += 1) {
    const x = toX(sections[i].startMs);
    ctx.moveTo(x, baseY + 2);
    ctx.lineTo(x, baseY - maxH * 0.28);
  }
  ctx.stroke();

  const here = sections.find((s) => pos >= s.startMs && pos < s.endMs);
  const nextDrop = sections.find((s) => s.kind === 'drop' && s.startMs > pos);
  const toDropMs = nextDrop ? nextDrop.startMs - pos : Infinity;

  // A countdown outranks the label: knowing a drop is four seconds away is
  // worth more than being told the current bar is a verse.
  const text = toDropMs < COUNTDOWN_WINDOW_MS
    ? `drop in ${(toDropMs / 1000).toFixed(1)}s`
    : (here ? here.kind : '');
  if (!text) return;

  const labelY = baseY - maxH * 1.12 - 10;
  ctx.font = '600 11px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  /*
    Keep the label on screen when the playhead is near either end. The width is
    cached against the string: `measureText` forces a text-shaping pass, and the
    countdown only ever shows one decimal, so this label takes at most ten
    distinct values a second while being drawn sixty times.
  */
  if (text !== labelWidthCache.text) {
    labelWidthCache = { text, width: ctx.measureText(text).width };
  }
  const tw = labelWidthCache.width;
  const x = Math.max(left + tw / 2, Math.min(left + span - tw / 2, headX));
  ctx.fillStyle = hexA(accent, toDropMs < COUNTDOWN_WINDOW_MS ? 0.95 : 0.5);
  ctx.fillText(text.toUpperCase(), x, labelY);
  ctx.textAlign = 'start';
}

/*
  Vinyl — the cover art as a record on a deck.

  It turns the whole time the song plays, at a rate the music sets: one
  revolution every four beats once the tempo has locked, which at ordinary
  tempos lands near a real platter's 33⅓ rpm. That is the difference between a
  record and a progress dial — it is moving because the music is, not because
  the song is a certain fraction done. The timeline along the bottom is what
  says where in the track you are.

  Parked to the left rather than centred, so the artwork mostly stays clear of
  the lyric. Only mostly: lyric lines are 80vw centred, so a long one reaches
  x≈10vw and will cross the platter's top-right. That is accepted — the artwork
  is the point of the mode, and the lyric carries its own shadow. If it ever
  reads badly, the platter's 0.82 alpha is the lever, not the radius.
*/
const VINYL_CX = 0.22;
const VINYL_CY = 0.42;
const VINYL_R = 0.26;
/** Label radius as a share of the platter. A real 7" is nearer 0.33, but the
    cover art is the subject here and at that ratio it read as a coaster. */
const VINYL_LABEL_RATIO = 0.42;
/** Fallback revolution time (ms) with no measured tempo: 33⅓ rpm. */
const VINYL_IDLE_PERIOD_MS = 1800;

/** Accumulated platter angle (radians). Kept across frames so tempo changes
    never cause a visible jump — a record does not teleport. */
let vinylAngle = 0;

/** @type {{platter: HTMLCanvasElement, sheen: HTMLCanvasElement, key: string}|null} */
let vinylSprites = null;

/**
 * Pre-rendered platter (body + grooves) and sheen, both square and centred so
 * the caller can rotate the sheen about the middle.
 *
 * Rebuilt only when the radius or the quantised colour changes — the hue drifts
 * continuously, so an exact-colour key would cache nothing.
 *
 * @param {number} R platter radius (px)
 * @returns {{platter: HTMLCanvasElement, sheen: HTMLCanvasElement}}
 */
function vinylBitmaps(R) {
  const size = Math.max(2, Math.ceil(R * 2));
  const q = quantisedColours();
  const key = `${size}|${q.key}`;
  if (vinylSprites && vinylSprites.key === key) return vinylSprites;
  const { accent, tint } = q;

  const make = () => {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    return c;
  };
  const platter = (vinylSprites && vinylSprites.platter) || make();
  const sheen = (vinylSprites && vinylSprites.sheen) || make();
  for (const c of [platter, sheen]) { c.width = size; c.height = size; }

  const mid = size / 2;
  const r = size / 2;

  // Body: near-black rather than black, so it reads as an object on a
  // transparent overlay instead of a hole punched in the desktop.
  const pg = platter.getContext('2d');
  pg.fillStyle = '#0a0a0e';
  pg.beginPath();
  pg.arc(mid, mid, r, 0, Math.PI * 2);
  pg.fill();
  // Grooves: concentric, so rotating them would be invisible anyway.
  pg.strokeStyle = hexA(tint, 0.20);
  pg.lineWidth = 1;
  pg.globalAlpha = 0.5;
  for (let gr = r * 0.42; gr < r * 0.97; gr += Math.max(3, r * 0.055)) {
    pg.beginPath();
    pg.arc(mid, mid, gr, 0, Math.PI * 2);
    pg.stroke();
  }

  // Sheen: the light catching the disc, baked along one axis. Rotating this
  // bitmap is what reads as the platter turning.
  const sg = sheen.getContext('2d');
  const grad = sg.createLinearGradient(size, mid, 0, mid);
  grad.addColorStop(0, hexA(tint, 0.28));
  grad.addColorStop(0.5, hexA(accent, 0.04));
  grad.addColorStop(1, hexA(tint, 0));
  sg.fillStyle = grad;
  sg.beginPath();
  sg.arc(mid, mid, r * 0.98, 0, Math.PI * 2);
  sg.fill();

  vinylSprites = { platter, sheen, key };
  return vinylSprites;
}

/**
 * Draw the spinning record.
 * @param {number} w @param {number} h @param {number} dt frame delta (ms)
 * @param {string} accent @param {string} tint
 */
function drawVinyl(w, h, dt, accent, tint) {
  const cx = w * VINYL_CX;
  const cy = h * VINYL_CY;
  const R = Math.min(w, h) * VINYL_R;

  /*
    Four beats per revolution while the tempo is locked, clamped so a half- or
    double-time reading cannot spin the platter absurdly. A drop nudges it
    forward — the scratch a DJ puts in by hand.
  */
  const revMs = tempoLocked
    ? Math.max(1200, Math.min(2600, beatPeriodMs * 4))
    : VINYL_IDLE_PERIOD_MS;
  vinylAngle += (dt / revMs) * Math.PI * 2 * (1 + dropFlash * 0.9);

  ctx.save();
  ctx.globalCompositeOperation = 'source-over';

  /*
    Body, grooves and sheen come from two pre-rendered bitmaps.

    Drawn live they cost ~11 arc strokes and a fresh linear gradient every
    frame — measured at 31 arcs per frame in Vinyl against Liquid's 16 — for a
    disc whose only moving parts are the sheen's angle and the label. The sheen
    is baked flat and ROTATED at blit time, which is the same picture for one
    drawImage instead of building a gradient sixty times a second.
  */
  const disc = vinylBitmaps(R);

  ctx.globalAlpha = 0.82;
  ctx.drawImage(disc.platter, cx - R, cy - R, R * 2, R * 2);

  ctx.globalAlpha = 0.5 + beatFlash * 0.3;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(vinylAngle);
  ctx.drawImage(disc.sheen, -R, -R, R * 2, R * 2);
  ctx.restore();

  // The label: cover art if we have it, the palette if we do not. This is the
  // part that visibly turns.
  const labelR = R * VINYL_LABEL_RATIO;
  ctx.globalAlpha = 1;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(vinylAngle);
  ctx.beginPath();
  ctx.arc(0, 0, labelR, 0, Math.PI * 2);
  ctx.clip();
  if (artReady && artImage) {
    ctx.drawImage(artImage, -labelR, -labelR, labelR * 2, labelR * 2);
  } else {
    ctx.fillStyle = accent;
    ctx.fillRect(-labelR, -labelR, labelR * 2, labelR * 2);
  }
  /*
    A cue mark turning with the label, so the rotation is unmistakable even on a
    cover with no strong features — or none at all, which is the case until the
    artwork lands.

    A shadow wedge was tried first and rejected: at the opacity needed to read
    against real artwork it turned the flat fallback label into a pie chart. A
    single radial line says the same thing and cannot be misread as data.
  */
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = Math.max(1, R * 0.012);
  ctx.beginPath();
  ctx.moveTo(labelR * 0.34, 0);
  ctx.lineTo(labelR * 0.94, 0);
  ctx.stroke();
  ctx.restore();

  // Spindle.
  ctx.fillStyle = '#e9e9ef';
  ctx.beginPath();
  ctx.arc(cx, cy, Math.max(1.5, R * 0.022), 0, Math.PI * 2);
  ctx.fill();

  // Tonearm, resting on the record and creeping inward as the song plays —
  // the one part of the deck that legitimately tracks progress.
  const played = durationMs > 0 ? Math.max(0, Math.min(1, estimatePosition() / durationMs)) : 0;
  const pivotX = cx + R * 1.06;
  const pivotY = cy - R * 0.92;
  const armAngle = 2.36 + played * 0.34;              // sweeps toward the spindle
  const armLen = R * 1.28;
  ctx.strokeStyle = hexA(tint, 0.75);
  ctx.lineWidth = Math.max(2, R * 0.028);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(pivotX, pivotY);
  ctx.lineTo(pivotX + Math.cos(armAngle) * armLen, pivotY + Math.sin(armAngle) * armLen);
  ctx.stroke();
  ctx.fillStyle = hexA(accent, 0.9);
  ctx.beginPath();
  ctx.arc(pivotX, pivotY, Math.max(3, R * 0.05), 0, Math.PI * 2);
  ctx.fill();
  ctx.lineCap = 'butt';

  ctx.restore();
}

/*
  Stage — the dancers as the subject.

  Everywhere else the troupe is decoration at the bottom of a backdrop. Here
  they get a lit floor and spotlights that punch on the kick, and the renderer
  pulls them forward and enlarges them (see the sprite block in drawBackdrop).
*/
const STAGE_FLOOR_Y = 0.90;

/* Brightest a beam / the floor ever gets. The cached gradients are built at
   these levels and scaled down with globalAlpha, so the stops never change. */
const STAGE_BEAM_MAX = 0.16 + 0.34 + 0.28 + 0.14;
const STAGE_FLOOR_MAX = 0.20 + 0.12;

/** @type {{key: string, beamAccent: CanvasGradient, beamTint: CanvasGradient, floor: CanvasGradient}|null} */
let stageGrads = null;

/**
 * Cached stage gradients, rebuilt only on a resize or a colour change.
 *
 * Built live they were four fresh `createLinearGradient` calls per frame — the
 * highest gradient churn of any preset — for stops that are constant apart from
 * a brightness the caller can apply with globalAlpha instead.
 *
 * @param {number} w @param {number} h @param {number} floorY
 */
function stageGradients(w, h, floorY) {
  const q = quantisedColours();
  const key = `${w}|${h}|${q.key}`;
  if (stageGrads && stageGrads.key === key) return stageGrads;
  const { accent, tint } = q;

  const beam = (colour) => {
    const g = ctx.createLinearGradient(0, -h * 0.05, 0, floorY);
    g.addColorStop(0, hexA(colour, STAGE_BEAM_MAX));
    g.addColorStop(1, hexA(colour, 0));
    return g;
  };
  const floor = ctx.createLinearGradient(0, floorY - h * 0.01, 0, h);
  floor.addColorStop(0, hexA(accent, STAGE_FLOOR_MAX));
  // The mid stop used to be a flat 0.10 while only the lit edge pulsed. It now
  // rides the same globalAlpha as the rest, so the whole floor brightens
  // together — a smaller change than it sounds, and more coherent than a lit
  // edge floating over a fall-off that ignored the beat.
  floor.addColorStop(0.25, hexA(tint, 0.10));
  floor.addColorStop(1, 'rgba(0,0,0,0)');

  stageGrads = { key, beamAccent: beam(accent), beamTint: beam(tint), floor };
  return stageGrads;
}

/**
 * Draw the floor and the spotlights. Called before the sprites so they stand in
 * front of it.
 * @param {number} w @param {number} h @param {number} now
 * @param {string} accent @param {string} tint
 */
/* Studio (studio.js): the song as a DAW session, written live from the audio.
   The spectrum buffer is allocated once — this runs every frame. */
const studioFreq = new Uint8Array(512);
function drawStudio(w, h, accent) {
  if (!window.StudioView) return;
  const live = audioEnv && audioEnv.active;
  const haveFreq = live && window.AudioReactive && window.AudioReactive.frequency
    && window.AudioReactive.frequency(studioFreq);
  window.StudioView.draw(ctx, w, h, {
    trackKey: currentTrack ? `${currentTrack.artist}|${currentTrack.title}` : '',
    beatPhase,
    env: live ? audioEnv : null,
    freq: haveFreq ? studioFreq : null,
    beatFlash,
    accent,
  });
}

function drawStage(w, h, now, accent, tint) {
  const floorY = h * STAGE_FLOOR_Y;
  const grads = stageGradients(w, h, floorY);

  // Three beams from above the top edge onto the floor. They sway slowly, and
  // each brightens on its own beat subdivision so the rig reads as lit BY the
  // music rather than merely near it.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3; i += 1) {
    const sway = Math.sin(now / (2600 + i * 700) + i * 2.1);
    const originX = w * (0.22 + i * 0.28);
    const targetX = w * (0.22 + i * 0.28) + sway * w * 0.14;
    const beat = i === 1 ? beatFlash : beatFlash * (i === 0 ? 0.7 : 0.55);
    // A rig that only shows itself on the kick is a rig you cannot see between
    // kicks, so the beams carry a standing level and the beat adds on top.
    const power = 0.16 + beat * 0.34 + dropFlash * 0.28 + buildup * 0.14;
    const width = w * (0.055 + beat * 0.02);

    /*
      The beam's fade is vertical, and its brightness is applied with
      globalAlpha rather than baked into the colour stops — so one cached
      gradient per colour serves every beam at every power, instead of three
      fresh gradients a frame that differed only in alpha and in a horizontal
      skew nobody can see across a soft fade.
    */
    ctx.globalAlpha = Math.min(1, power / STAGE_BEAM_MAX);
    ctx.fillStyle = i === 1 ? grads.beamAccent : grads.beamTint;
    ctx.beginPath();
    ctx.moveTo(originX - width * 0.16, -h * 0.05);
    ctx.lineTo(originX + width * 0.16, -h * 0.05);
    ctx.lineTo(targetX + width, floorY);
    ctx.lineTo(targetX - width, floorY);
    ctx.closePath();
    ctx.fill();

    // The pool of light where the beam lands.
    ctx.globalAlpha = Math.min(0.7, power * 2.2);
    ctx.fillStyle = hexA(i === 1 ? accent : tint, 0.5);
    ctx.beginPath();
    ctx.ellipse(targetX, floorY, width * 1.5, h * 0.018, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  // The floor itself: a lit edge with the light falling away below it. Same
  // trick as the beams — cached stops, brightness through globalAlpha.
  ctx.save();
  ctx.globalAlpha = Math.min(1, (0.20 + beatFlash * 0.12) / STAGE_FLOOR_MAX);
  ctx.fillStyle = grads.floor;
  ctx.fillRect(0, floorY - h * 0.01, w, h - floorY + h * 0.01);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = hexA(accent, 0.45 + beatFlash * 0.35);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, floorY);
  ctx.lineTo(w, floorY);
  ctx.stroke();
  ctx.restore();
}

function drawBackdrop(now) {
  // Set once the frame is actually being drawn (i.e. past the throttle), so the
  // `finally` below can price every exit path — including the `bare` shortcut —
  // without repeating itself.
  let startedAt = 0;
  try {
    // Hidden overlay, or wallpaper mode auto-paused: draw nothing at all. This
    // is the single largest saving available while parked — the swirl shader,
    // the galaxy and the sprites all hang off this function. Placed above the
    // cadence sampler so the parked frames are not mistaken for a stalling
    // compositor.
    if (!canRender()) return;

    // Compact modes have no backdrop: there is no room for one, and the point
    // of them is to composite fewer pixels. Everything below this line draws.
    if (isCompact()) return;

    // Presented-frame cadence, sampled before the throttle so it measures the
    // compositor rather than our own frame-skipping. Gaps over 100ms are the
    // window being occluded or the machine sleeping, not render load.
    if (lastFrameAt) {
      const gap = now - lastFrameAt;
      if (gap < 100) frameIntervalMs += (gap - frameIntervalMs) * 0.05;
      noteFrameGap(gap);
    }
    lastFrameAt = now;

    // Adaptive frame-skip: cap the effective redraw rate when GPU-bound — and
    // always in Lite mode — so we draw fewer, cheaper frames instead of
    // stuttering at the display's full refresh rate. rAF still fires every vsync
    // via the finally block; we just return early until enough time has elapsed.
    // The dt-normalised decays below keep motion speed correct at any frame rate.
    const throttleMs = liteMode ? 33 : (FPS_CAP_MS[fpsCap] ?? (drawCostMs > 26 ? 32 : drawCostMs > 17 ? 20 : 0));
    if (throttleMs && lastDrawnAt && (now - lastDrawnAt) < throttleMs) return;
    lastDrawnAt = now;
    startedAt = performance.now();

    const w = window.innerWidth;
    const h = window.innerHeight;
    const ambient = 0.12 + 0.05 * Math.sin(now / 4200);
    // Sentiment energy raises the constant floor of motion, so high-energy songs
    // stay visibly more alive than mellow ones even between lyric lines. Build-up
    // and drop add a temporary surge on top.
    /*
      The mood profile shapes the CHARACTER of the motion on top of energy — a
      calm song churns less and a driving one more, even at the same energy.
      Applied as a gentle multiplier (clamped 0.4..2 in mood.js) so it colours
      the feel without ever stalling the field or running it away. Build-up and
      drop surges are left un-multiplied: a drop should hit hard regardless of
      the song's baseline mood.
    */
    const life = Math.min(1, (intensity + ambient + baseEnergy * 0.45) * moodProfile.motion + buildup * 0.5);
    const motion = 1 + (baseEnergy * 1.4) * moodProfile.motion + buildup * 1.6 + dropFlash * 1.2;
    const accent = (palette && palette[3]) || '#e94560';

    // Per-frame dt (backdrop loop is independent of the lyric frame loop).
    const rawDt = lastBackNow ? now - lastBackNow : 16;
    const dt = Math.min(60, rawDt);
    lastBackNow = now;

    // Real-audio envelope (null when capture is off). When present it becomes the
    // source of truth for kicks/build-ups/drops below.
    audioEnv = (audioEnabled && window.AudioReactive) ? window.AudioReactive.sample(now) : null;
    updateMeters(audioEnv);
    if (window.HeatMap && audioEnv && audioEnv.active && playbackStatus === 'Playing') {
      window.HeatMap.note(estimatePosition(), audioEnv);
    }
    const audioActive = Boolean(audioEnv && audioEnv.active);

    // Adaptive quality: track FPS and ease `quality` so heavy layers back off when
    // frames run long, keeping motion near 60fps. Uses the true (unclamped) dt.
    const instFps = 1000 / Math.max(1, rawDt);
    fpsEMA += (instFps - fpsEMA) * 0.05;
    // Quality follows the COST of a frame, not the rate we chose to draw at —
    // see drawCostMs. Budget is one 60Hz frame (16.7ms); past that we are
    // genuinely behind and the heavy layers should back off.
    const qTarget = drawCostMs < 9 ? 1 : drawCostMs < 14 ? 0.8 : drawCostMs < 22 ? 0.6 : 0.45;
    quality += (qTarget - quality) * 0.02;

    // Live FPS readout (throttled to ~3/s to avoid needless DOM writes).
    if (els.fps && now - lastFpsShownAt > 350) {
      lastFpsShownAt = now;
      els.fps.textContent = `${Math.round(fpsEMA)} fps`;
      updateBpmChip();
    }

    /*
      Slowly drift the global hue (faster when intense), and jump it on drops —
      this shifts the whole wash + live layers so the background never settles.

      Brightness now steers it as well. A bright, open mix pushes the hue
      forward; a filtered breakdown lets it fall back, so the colour of the room
      tracks the character of the sound and not merely its volume. Bounded to
      ±40% of the base rate: the drift is a signature of the app, not something
      the spectrum should be able to run away with.
    */
    const tone = 0.6 + (brightness - 0.3) * 1.3;
    bgHue = (bgHue
      + dt * 0.01 * (0.6 + intensity + baseEnergy) * Math.max(0.6, Math.min(1.4, tone))
      + dropFlash * 0.6) % 360;

    /*
      Beat clock: advance the phase, fire a flash + micro-flicker on each
      downbeat. This is the "timing" spine every reactive layer reads from.

      Two modes. When the kick onsets have yielded a confident tempo the clock
      runs in REAL time and is phase-locked to the measured beat, so the visuals
      land on the music. Without that — no audio capture, or a passage with no
      usable percussion — it falls back to the old behaviour, where the period
      comes from lyric cadence and is stretched by energy. That stretch has to
      be dropped when locked: multiplying real time by an energy factor is
      exactly what would pull a correct tempo back off the beat.
    */
    if (tempoLocked) {
      beatClockMs += dt;
    } else {
      beatClockMs += dt * (0.85 + baseEnergy * 0.6 + intensity * 0.8);
    }
    if (beatClockMs >= beatPeriodMs) {
      beatClockMs -= beatPeriodMs;
      beatCount += 1;
      // When real audio is driving the pulse, suppress the synthetic downbeat so
      // the two clocks don't fight — kicks below own the flash instead.
      if (!audioActive) {
        beatFlash = 1;
        flicker = Math.max(flicker, 0.28 + intensity * 0.4); // strobe tick on the beat
        spawnRipple(0.3 + intensity * 0.4);
        // The learned beat map, when there is one, is the better clock.
        if (!(window.BeatMap && window.BeatMap.hasPlayback())) kineticBeat(0.35 + intensity * 0.4, false, now);
      }
    }
    beatPhase = beatClockMs / beatPeriodMs;
    beatFlash *= Math.pow(0.9, dt / 16);   // frame-rate-independent decay
    flicker *= Math.pow(0.82, dt / 16);

    /*
      Re-measure the tempo about once a second. Re-running it every frame would
      be pure waste — the estimate sweeps ~470 candidate periods — and the
      answer cannot meaningfully change between frames anyway.

      The lock is deliberately sticky: it engages only on a confident estimate
      and is released only when confidence falls well below that, so a quiet bar
      or a breakdown does not drop the clock in and out of lock mid-song.
    */
    if (window.Tempo && now - lastTempoCheckAt > 1000) {
      lastTempoCheckAt = now;

      /*
        A tempo measured across the whole song is not up for re-litigation.

        The offline analysis on the local-playback path measures the entire
        track in ~100ms and gets it right; this block then re-derived a tempo
        from a rolling 12-second window every second and OVERWROTE it. Watched
        against a real 138 BPM track, that dragged the clock — and the HUD chip
        — from 138 to 174 over the course of one play, and the platter and the
        dancers run on that number.

        So when the tempo is known, only the PHASE is tracked live. That is the
        part which genuinely has to follow the music; the period does not.
      */
      const known = window.Tempo.prior();
      const t = known ? null : window.Tempo.current();

      if (known) {
        const period = 60000 / known;
        tempoLocked = true;
        tempoBpm = known;
        beatPeriodMs = period;
        /*
          Phase from the measured grid when there is one, and only then from
          live capture. The grid is exact and needs no audio at all, so this is
          the one case where the clock stays in step with ♫ turned off — which
          is most of the time. `beatPhaseAt` returns null before the first
          measured beat (an intro can precede it), and that falls through to
          the live tracker rather than pinning the clock at zero.
        */
        const gridPhase = window.SongAnalysis
          && window.SongAnalysis.beatPhaseAt(songBeatsMs, estimatePosition());
        if (gridPhase !== null && gridPhase !== undefined) {
          beatClockMs = gridPhase % period;
        } else {
          const ph = window.Tempo.phaseFor(period);
          if (ph && ph.confidence >= TEMPO_LOCK_OUT) {
            beatClockMs = ((now - ph.phaseMs) % period + period) % period;
          }
        }
      } else {
      /*
        Two consecutive confident estimates that AGREE are required before the
        clock is handed over, and the value is refreshed on every such pair
        rather than latched once.

        Measured on a real house track, a single confident reading was not
        enough: the kick train carries occasional false onsets, one noisy window
        crossed the threshold at 60BPM — the very bottom of the search range —
        and the clock held that obviously-wrong value for the rest of the song,
        because confidence then hovered above the release threshold. Agreement
        rejects that: noise does not repeat the same wrong answer twice.
      */
      const agrees = t && lastTempoBpm
        && Math.abs(t.bpm - lastTempoBpm) / lastTempoBpm < 0.04;
      lastTempoBpm = t && t.confidence >= TEMPO_LOCK_IN ? t.bpm : 0;

      /*
        Enough onsets to be worth believing. Eight is plenty to FORM an estimate
        but nowhere near enough to bet the clock on one: measured on a real
        track, the first few seconds repeatedly produced a confident-looking
        60BPM — the very bottom of the search range — which then held. Waiting
        for a couple of bars of evidence removes that entirely.
      */
      const enough = window.Tempo.count() >= TEMPO_LOCK_ONSETS;

      if (t && t.confidence >= TEMPO_LOCK_IN && agrees && enough) {
        tempoLocked = true;
        beatPeriodMs = t.periodMs;
        tempoBpm = t.bpm;
        // Align the clock so the next wrap lands on a real beat. `phaseMs` is
        // on the same clock as `now`, so this is just the distance past the
        // most recent beat.
        beatClockMs = ((now - t.phaseMs) % t.periodMs + t.periodMs) % t.periodMs;
      } else if (!t || t.confidence < TEMPO_LOCK_OUT) {
        tempoLocked = false;
        tempoBpm = 0;
      }
      }
    }

    /*
      Brightness drives the palette's live hue.

      The spectral centroid is the one measure that separates a filtered
      breakdown from a full-range drop when both are equally loud, which is
      exactly the moment the visuals most need to change character and the
      moment a level-only reading cannot see. Eased hard, because the centroid
      is jumpy frame to frame and the hue is a slow, global thing.
    */
    if (audioActive && typeof audioEnv.centroid === 'number') {
      brightness += (audioEnv.centroid - brightness) * 0.04;
    } else {
      brightness += (0.3 - brightness) * 0.02;
    }

    // Real audio overrides the synthetic envelope: kicks punch the pulse/flash,
    // build-ups drive the flicker + centre bloom, and a detected drop fires the
    // full drop moment (flash, confetti, hue jump, dancer multiplication).
    if (audioActive) {
      intensity = Math.max(intensity, Math.min(1, audioEnv.level * 1.6));
      const vi = intensityCfg();
      kineticKick(audioEnv.kick, vi.kickFloor, now);
      if (audioEnv.kick > vi.kickFloor) {
        // Snap to a solid flash even on a modest kick, so every thump lands
        // visibly instead of scaling faintly with a hot-mastered bass band.
        beatFlash = Math.max(beatFlash, Math.min(1.15 * vi.flashGain, (0.55 + audioEnv.kick * 0.6) * vi.flashGain));
        pulse = Math.max(pulse, (0.7 + audioEnv.kick * 1.2) * vi.pulseGain);   // harder body punch
        if (audioEnv.kick > 0.4) spawnRipple(audioEnv.kick * 1.15);
        if (window.Tempo) window.Tempo.note(now);   // feed the tempo estimator
      }
      buildup = Math.max(buildup, audioEnv.build);
      if (audioEnv.build > 0.3) flicker = Math.max(flicker, audioEnv.build * (0.35 + Math.random() * 0.5));
      if (audioEnv.drop) triggerDrop();
    }

    /*
      Anticipation — the one thing here that knows what has not happened yet.

      Every other input describes the sample being held. A stored heat map has
      already heard the rest of the song, so a rise can be played INTO rather
      than discovered a frame late: the field tightens and the dancers crouch
      while the build-up is still climbing, and the drop lands on a screen that
      was already leaning toward it.

      It feeds the existing `buildup` rather than adding a parallel channel,
      because "something is coming" is exactly what buildup already means to
      every layer downstream. Strongest source wins, as with live audio and the
      beat map: a learned map should not talk over a real build it can hear.

      Eased, never snapped. Bin boundaries are ~2s apart on a 3-minute track, so
      reading the raw value straight out would step visibly at every crossing.
    */
    if (window.HeatMap && durationMs > 0) {
      const ahead = window.HeatMap.lookahead(estimatePosition(), ANTICIPATION_WINDOW_MS);
      const want = Math.min(1, ahead.rise * 1.35) * ahead.imminence;
      anticipation += (want - anticipation) * Math.min(1, dt / 260);
      anticipationToPeakMs = ahead.toPeakMs;
      if (anticipation > buildup) buildup = anticipation;
    } else {
      anticipation = 0;
    }

    // Beat map: while capturing live audio, LEARN this song's beats against its
    // playback position; otherwise PLAY BACK a previously learned map so drops,
    // kicks and anticipatory build-ups fire from memory — no capture required.
    if (window.BeatMap) {
      const pos = estimatePosition();
      if (audioActive) {
        window.BeatMap.note(pos, audioEnv);
      } else if (playbackStatus === 'Playing' && window.BeatMap.hasPlayback()) {
        const bm = window.BeatMap.tick(pos);
        if (bm.buildup > buildup) buildup = bm.buildup;
        kineticKick(bm.kick, 0.12, now);
        if (bm.kick > 0.12) {
          beatFlash = Math.max(beatFlash, bm.kick);
          pulse = Math.max(pulse, 0.5 + bm.kick);
          if (bm.kick > 0.45) spawnRipple(bm.kick);
        }
        if (bm.drop) triggerDrop();
      }
    }

    // Morph the maths figure continuously and rotate it; faster when energetic.
    mathMorph += dt * 0.00007 * (1 + intensity * 2 + baseEnergy);
    mathRot += dt * 0.00012 * (0.5 + intensity * 1.5) * (1 + dropFlash);

    // Reshuffle which optional layers are on every few seconds, for variety. The
    // maths layers stay on far more often since they're the headline visual.
    sceneTimer -= dt;
    // Layers come from the chosen preset, not a coin flip. `affordable()` may
    // substitute a cheaper preset when frames run long — a different coherent
    // look, rather than the old behaviour of switching individual layers off
    // and producing a composition nobody designed.
    // Judge affordability by the rate the machine COULD sustain (frame cost),
    // not the rate we are currently choosing to draw at — a deliberately
    // throttled 31fps is not the same as a machine that cannot do better.
    const achievableFps = 1000 / Math.max(1, drawCostMs);
    followSections(now);
    const activePreset = window.VisualPresets.affordable(
      window.VisualPresets.byId(presetId), achievableFps, liteMode
    );
    // Copy rather than alias: the overrides below would otherwise mutate the
    // preset definition itself and corrupt it for the rest of the session.
    // Copying key-by-key also avoids a per-frame allocation.
    for (const key of window.VisualPresets.LAYER_KEYS) scene[key] = activePreset.layers[key];
    if (activePreset.id !== renderedPresetId) {
      renderedPresetId = activePreset.id;
      presetFadeAt = now;
      applyPresetLabel();   // reflect any governor substitution on the chip
    }

    // Lite mode and the FPS governor are handled by affordable() above, which
    // substitutes a cheaper preset wholesale instead of gutting this one.
    // With real audio the bottom equalizer reads as a live spectrum, so it is
    // worth having wherever the preset can afford it.
    // The equalizer bars used to be force-enabled whenever audio was live.
    // The band meters at the top edge now carry that information in a fraction
    // of the screen, so the full-width bars are no longer switched on here.

    const accentLive = shiftHex(accent, bgHue);
    const tintLive = shiftHex(baseTint, bgHue * 0.5);
    shaderHue = hexHue(accentLive);

    // Drive the lyric colour from the same live hue so the text recolours through
    // the song, and hand the beat pulse to CSS so the active line throbs in time.
    // Throttled to meaningful changes to avoid needless style recalcs each frame.
    const liveHueQ = Math.round(bgHue / 3) * 3;
    if (liveHueQ !== lastLyricHue) {
      lastLyricHue = liveHueQ;
      const rootStyle = document.documentElement.style;
      rootStyle.setProperty('--accent-live', accentLive);
      rootStyle.setProperty('--accent-live2', shiftHex(accent, bgHue + 60));
    }
    /*
      --beat drives the active line's glow, whose text-shadow blur radius is
      calc(12px + var(--beat) * 30px). Writing it every frame invalidated that
      shadow every frame, and a large animated text-shadow is an expensive
      repaint. Quantising to 0.05 keeps the throb visually identical while
      cutting the number of repaints by roughly an order of magnitude.
    */
    const beatNow = Math.round((beatFlash + dropFlash) * 20) / 20;
    if (beatNow !== lastBeatVar) {
      lastBeatVar = beatNow;
      document.documentElement.style.setProperty('--beat', beatNow.toFixed(2));
    }

    /*
      Ghost mode: the GPU cloud and the DOM lyrics, nothing else.

      Skipping the 2D drawing is only half of it — an untouched full-screen
      canvas is still a compositor layer that gets blended into every frame.
      Taking the element out of the page with `display:none` is what actually
      removes that cost, so the toggle is done on the element, once, when the
      mode changes rather than every frame.
    */
    // Per-track wash + album-art levels share the chosen backdrop opacity, so the
    // whole overlay stays as see-through (faint) or solid as the user picked.
    const level = BACKDROP_LEVELS[backdropLevel] || BACKDROP_LEVELS[2];

    // Engine selection, before anything draws. See `activeEngine`.
    applyEngine(activePreset, now, dt, w, h);

    const bare = Boolean(activePreset.bare);
    if (bare !== canvasHidden) {
      canvasHidden = bare;
      els.canvas.style.display = bare ? 'none' : '';
      if (!bare) resizeCanvas(); // the backing store is stale after being hidden
    }

    /*
      Transparent background.

      `soloLayer` already suppresses the wash and the cover photo, but the GPU
      field is not a layer flag — it renders underneath every preset — so a solo
      look still laid a translucent colour film over the desktop. A preset that
      asks for `transparentBg` gets nothing behind its layer at all: the desktop
      is the background.

      Taken out of the page rather than rendered at alpha 0, for the same reason
      `bare` does it: an untouched full-screen canvas is still composited every
      frame, and compositing is this app's dominant cost.
    */
    const clearBg = Boolean(activePreset.transparentBg);
    if (clearBg !== swirlHidden) {
      swirlHidden = clearBg;
      els.swirl.style.display = clearBg ? 'none' : '';
      // Coming back: clear the remembered rung so the ladder re-issues a resize
      // with the current window size on the next rendered frame. Without this it
      // early-returns on `next === swirlScale` and the buffer keeps whatever
      // dimensions it had when the look changed.
      if (!clearBg) swirlScale = 0;
    }

    if (bare) {
      // No cover photo is painted in this mode, so the field is never thinned.
      renderSwirl(now, dt, life, Math.min(1, level.alpha), activePreset.swirl,
        audioActive ? audioEnv.bass : 0, tintLive, accentLive);
      return;   // `finally` still prices the frame and re-arms the loop
    }

    // Shed or reclaim backdrop pixels when the compositor is struggling. Only
    // in the non-bare path: Ghost has no 2D canvas in the page to resize.
    applyCanvasScale(now);

    ctx.clearRect(0, 0, w, h);

    // Album-art backdrop photo (pre-blurred + darkened), painted behind the wash.
    // Fades in over ~0.9s when a new cover arrives; capped by the backdrop level
    // so a "faint" overlay still lets the desktop show through.
    /*
      Solo: this preset's layer and the words, nothing else.

      Ghost's `bare` cannot serve a mode that has to draw something — it takes
      the canvas out of the page. Solo is the weaker version: the canvas stays,
      the named layers draw, and every always-on extra below is suppressed —
      cover photo, wash, vignette, glows, stars, shooting stars, ripples, the
      build-up bloom, flicker, the timeline, the dancers and confetti.
    */
    const solo = Boolean(activePreset.soloLayer);

    let artAlpha = 0;
    if (!solo && artReady && artBlurred) {
      artFadeIn = Math.min(1, artFadeIn + dt / 900);
      artAlpha = artFadeIn * level.alpha;
      drawArtCover(w, h, artAlpha);
    }

    /*
      Matches the wash's own art-thinning so a cover photo still reads.

      A solo look also thins the field hard. In Ghost the field IS the picture,
      so it runs at full strength; here the tunnel is, and at full strength the
      shader simply swallowed it — the rings were technically drawn and
      practically invisible.

      0.42 was not nearly hard enough, which only became visible against real
      music: at the default "vivid" level that still leaves the field at 0.35,
      and a screenshot of the wormhole over a real track showed the shader and
      no tunnel at all. The brief experiment with removing the field entirely
      (`transparentBg`) fixed the tunnel and lost the depth — smoke needs
      something to be smoke *in*. 0.14 keeps a background that reads as one
      without competing with the layer it is supposed to sit behind.
    */
    const fieldAlpha = level.alpha * (1 - artAlpha * 0.7) * (solo ? 0.14 : 1);
    if (!clearBg) {
      renderSwirl(now, dt, life, Math.min(1, fieldAlpha),
        activePreset.swirl, audioActive ? audioEnv.bass : 0, tintLive, accentLive);
    }

    // Wash opacity follows the level and swells with build-up/drop so colour
    // change reads even through a transparent overlay. When a cover photo is
    // present the wash is thinned so the photo stays visible beneath the colour.
    // With the GPU field active it supplies the colour base, so the flat wash
    // drops to a thin unifying tint instead of hiding the shader behind it.
    const washBase = swirlOn ? level.alpha * 0.16 : level.alpha;
    const washAlpha = Math.min(1, washBase * (1 - artAlpha * 0.85) + buildup * 0.12 + dropFlash * 0.15);
    if (!solo) {
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = washAlpha;
      ctx.fillStyle = tintLive;
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
    }

    // Reactive background layers (each self-limits by scene flags + energy).
    if (scene.aurora) drawAurora(now, w, h, life);
    let perfT0 = perfStart();
    if (scene.bokeh) drawBokeh(now, w, h, motion, life);
    perfEnd('bokeh', perfT0);
    if (scene.rays && (life > 0.4 || dropFlash > 0.1)) drawRays(now, w, h, life);
    if (scene.eq) drawEqualizer(now, w, h, life);
    // Complex-maths layers: the phyllotaxis galaxy sits behind, the parametric
    // figure + constellation web ride on top — all beat-reactive "moments".
    // The 260-point galaxy is the single most expensive always-on layer, so Lite
    // mode drops it entirely.
    // The 260-point galaxy is the heaviest always-on layer; auto-drop it when the
    // frame rate sags (in addition to Lite mode) so weak GPUs recover toward 60.
    // The galaxy runs on the GPU inside the swirl shader when that path is
    // available (see swirl.js); only fall back to the CPU fillRect version when
    // it is not, so the two never draw at once.
    const gpuGalaxy = swirlOn && window.SwirlField
      && window.SwirlField.hasGalaxy && window.SwirlField.hasGalaxy();
    perfT0 = perfStart();
    if (scene.galaxy && !gpuGalaxy) drawGalaxy(now, w, h, life);
    perfEnd('galaxy', perfT0);
    // Behind the curves and the web, so anything else in the look sits inside
    // the tunnel rather than being swallowed by it.
    if (scene.wormhole) drawWormhole(w, h, dt, life);
    perfT0 = perfStart();
    if (scene.math) drawMathCurves(now, w, h, life, motion);
    perfEnd('mathCurves', perfT0);
    perfT0 = perfStart();
    if (scene.web) drawConstellation(now, w, h, life);
    perfEnd('constellation', perfT0);
    // The stage floor goes down before anything that stands on it.
    if (scene.stage) drawStage(w, h, now, accentLive, tintLive);
    if (scene.studio) drawStudio(w, h, accentLive);

    // Solo looks stop here: the layer above IS the picture. `finally` still
    // prices the frame and re-arms the loop, as it does for the bare path.
    if (solo) return;
    // Depth vignette (cached gradient, rebuilt only on resize). Must draw in
    // 'source-over' — the layers above leave the composite op set to 'lighter',
    // under which a black gradient would add nothing.
    ctx.globalCompositeOperation = 'source-over';
    if (vignette) {
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, w, h);
    }

    // Vibrant colour glows — pre-rendered sprites drawn cheaply each frame.
    ctx.globalCompositeOperation = 'lighter';
    const maxDim = Math.max(w, h);
    perfT0 = perfStart();
    for (const g of glows) {
      g.x += g.vx * motion;
      g.y += g.vy * motion;
      if (g.x < -0.3 || g.x > 1.3) g.vx *= -1;
      if (g.y < -0.3 || g.y > 1.3) g.vy *= -1;
      const p = 1 + Math.sin(now / 3000 + g.phase) * 0.1 + pulse * 0.3;
      // Drift position plus a continuous orbital sway → always visibly moving.
      const ox = Math.cos(now * g.orbSpeed * motion + g.orbPhase) * g.orbR;
      const oy = Math.sin(now * g.orbSpeed * motion + g.orbPhase) * g.orbR;
      const cx = (g.x + ox) * w;
      const cy = (g.y + oy) * h;
      const radius = g.r * maxDim * p;
      ctx.drawImage(g.sprite, cx - radius, cy - radius, radius * 2, radius * 2);
    }
    perfEnd('glows', perfT0);

    // Stars — always drifting/twinkling; intensify with lyric energy.
    const boost = 0.7 + life * 0.9;
    for (const s of stars) {
      s.y -= s.drift * (1 + life * 1.2) * motion;
      if (s.y < -2) {
        s.y = h + 2;
        s.x = Math.random() * w;
      }
      const tw = 0.55 + 0.45 * Math.sin(now * s.twSpeed + s.twPhase);
      const alpha = Math.min(1, s.baseAlpha * tw * boost);
      // fillRect is cheaper than beginPath+arc+fill for tiny dots, and there are
      // dozens per frame — a real saving at no visible cost at this size.
      const d = s.r * (1 + intensity * 0.5) * 2;
      ctx.fillStyle = `rgba(255,255,255,${alpha})`;
      ctx.fillRect(s.x - d / 2, s.y - d / 2, d, d);
    }

    // Occasional shooting star; likelier during intense moments.
    shootTimer -= 1;
    if (!shooting && shootTimer <= 0 && Math.random() < 0.003 + intensity * 0.02) {
      shooting = {
        x: Math.random() * w * 0.8,
        y: Math.random() * h * 0.4,
        vx: 6 + Math.random() * 5,
        vy: 2 + Math.random() * 3,
        life: 1,
      };
      shootTimer = 120;
    }
    if (shooting) {
      shooting.x += shooting.vx;
      shooting.y += shooting.vy;
      shooting.life -= 0.02;
      ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, shooting.life)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(shooting.x, shooting.y);
      ctx.lineTo(shooting.x - shooting.vx * 4, shooting.y - shooting.vy * 4);
      ctx.stroke();
      if (shooting.life <= 0) shooting = null;
    }

    // The deck. After the glows and stars so the platter reads as a solid
    // object in front of the field rather than something lit through.
    if (scene.vinyl) drawVinyl(w, h, dt, accentLive, tintLive);

    // Expanding rings (spawned per lyric line + drops).
    if (ripples.length) drawRipples(w, h);

    // Build-up bloom: an accent glow swells at centre as a drop approaches, with
    // an "anticipation ring" that tightens toward the core (telegraphs the drop)
    // and, at high build, vertical riser streaks that whip upward.
    if (buildup > 0.02) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.min(0.85, buildup * 0.75);
      const br = maxDim * (0.25 + buildup * 0.65);
      const sprite = accentGlow(accentLive);
      const cx = w / 2;
      const cy = h * 0.5;
      ctx.drawImage(sprite, cx - br, cy - br, br * 2, br * 2);

      // Tightening ring: large and faint early, small and bright as build → 1.
      const ringR = maxDim * (0.55 - buildup * 0.42);
      ctx.globalAlpha = buildup * buildup * 0.9;
      ctx.strokeStyle = hexA('#ffffff', 1);
      ctx.lineWidth = 2 + buildup * 5;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(4, ringR), 0, Math.PI * 2);
      ctx.stroke();

      // Riser streaks — only near the peak of the build, and not in Lite mode.
      if (!liteMode && buildup > 0.45) {
        const streaks = 10;
        const rise = h * (0.1 + buildup * 0.4);
        ctx.strokeStyle = hexA(accentLive, (buildup - 0.45) * 1.3);
        ctx.lineWidth = 1.5 + buildup * 2;
        for (let i = 0; i < streaks; i += 1) {
          const sx = (i + 0.5) / streaks * w;
          const jitter = Math.sin(now * 0.02 + i) * 8;
          const baseY = h * 0.95;
          ctx.beginPath();
          ctx.moveTo(sx + jitter, baseY);
          ctx.lineTo(sx, baseY - rise * (0.6 + Math.random() * 0.4));
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    }

    // Drop flash: accent floods the screen, a white core spikes at the peak, and
    // a shockwave ring expands as it decays — visible even through the glass.
    if (dropFlash > 0.01) {
      ctx.globalCompositeOperation = 'lighter';
      /* The seizure-hazard line (see reducedMotion, above): these two fills
         cover the FULL viewport, and the white one spikes hard on top of the
         accent. Under reduced motion the accent flood is kept but held far
         below the flash threshold — a drop still reads as "something
         happened" through colour — and the white core is dropped entirely,
         since it is the high-contrast luminance jump that does the harm. */
      const floodCap = reducedMotion ? 0.12 : 0.75;
      ctx.globalAlpha = Math.min(floodCap, dropFlash * floodCap);
      ctx.fillStyle = accentLive;
      ctx.fillRect(0, 0, w, h);
      if (dropFlash > 0.6 && !reducedMotion) {
        ctx.globalAlpha = (dropFlash - 0.6) * 1.1;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
      }
      ctx.globalAlpha = 1;
      const cx = w / 2;
      const cy = h * 0.5;
      // Lead white shockwave.
      const rr = (1 - dropFlash) * maxDim * 0.95;
      ctx.strokeStyle = hexA('#ffffff', dropFlash * 0.8);
      ctx.lineWidth = 4 + dropFlash * 10;
      ctx.beginPath();
      ctx.arc(cx, cy, rr, 0, Math.PI * 2);
      ctx.stroke();
      // Lagging accent shockwave, wider and softer, for a layered detonation.
      const rr2 = (1 - dropFlash) * maxDim * 1.25;
      ctx.strokeStyle = hexA(accentLive, dropFlash * 0.55);
      ctx.lineWidth = 2 + dropFlash * 6;
      ctx.beginPath();
      ctx.arc(cx, cy, rr2, 0, Math.PI * 2);
      ctx.stroke();
      // Radial burst spokes fired from centre at the peak (skipped in Lite).
      if (!liteMode && dropFlash > 0.55) {
        const spokes = 12;
        const inner = maxDim * 0.05;
        const outer = maxDim * (0.12 + (1 - dropFlash) * 0.6);
        ctx.strokeStyle = hexA('#ffffff', (dropFlash - 0.55) * 1.4);
        ctx.lineWidth = 2 + dropFlash * 3;
        for (let i = 0; i < spokes; i += 1) {
          const a = (i / spokes) * Math.PI * 2 + bgHue * 0.01;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
          ctx.lineTo(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer);
          ctx.stroke();
        }
      }
    }

    // Screen flicker / strobe: on the beat and during hype the whole frame gets
    // a brief additive veil. A per-frame random keeps it a genuine flicker rather
    // than a smooth fade, punching the "moment" hard on drops.
    /* Skipped entirely under reduced motion, unlike the drop flash above which
       merely gets capped. This one is a genuine fullscreen strobe — randomised
       per frame, alternating white and accent — so its effective rate is
       unbounded and can land anywhere in the band photosensitive epilepsy
       cares about. There is no "gentle" version of it worth keeping; the
       flicker state itself still decays normally, so nothing else desyncs. */
    if (flicker > 0.02 && !reducedMotion) {
      // Mood shapes how hard the screen strobes: a calm song barely flickers, a
      // dark or driving one leans in. Applied at the point of use so the flicker
      // state still decays normally.
      const strobe = flicker * moodProfile.flicker * (0.5 + Math.random() * 0.5);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.min(0.5, strobe * 0.5);
      ctx.fillStyle = Math.random() < 0.5 ? '#ffffff' : accentLive;
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
    }

    // The learned song, along the bottom edge. Drawn before the dancers so they
    // stand in front of it — the skyline reads as the floor they are on.
    ctx.globalCompositeOperation = 'source-over';
    if (scene.heatmap) drawHeatmap(w, h, accentLive, tintLive);

    // Pixel-art artist dancers roaming the whole screen (they steer around the
    // central lyric zone); each names + positions itself and reacts to the same
    // energy envelope as the backdrop.
    ctx.globalCompositeOperation = 'source-over';
    if (spritesEnabled && window.ArtistSprites && (spriteActors.length > 0 || spriteClones.length > 0)) {
      /*
        The envelope every dancer reads.

        `beat` and `beatPhase` come from the same clock the rest of the app runs
        on, so a move can land ON the beat instead of near it — the dancers used
        to run on their own free tempo, which meant the one element people watch
        most closely was the one least connected to the music.

        `anticipation` is what the stored heat map knows is coming. It is kept
        separate from `buildup` here (which already absorbs it) so a dancer can
        tell "the music is getting louder right now" from "something big is
        about to happen", and crouch for the second.
      */
      const env = {
        intensity,
        pulse,
        drop: dropFlash,
        buildup,
        anticipation,
        beat: beatFlash,
        beatPhase,
        beatPeriodMs,
        tempoLocked,
      };
      /*
        Stage mode makes the dancers the subject: they are enlarged and their
        roaming band is compressed onto the lit floor so the troupe reads as a
        group performing, rather than as scattered decoration. Every other look
        keeps the small unit that guarantees even the tallest dancer's head
        stays clear of the centred lyric.
      */
      const onStage = Boolean(scene.stage);
      const unit = Math.max(3, Math.round(h * (onStage ? 0.0145 : 0.010)));
      // On stage the band is a shallow strip sitting ON the floor line, not a
      // region above it: dancers roaming a tall band read as floating, which is
      // the one thing a lit floor makes obvious.
      window.ArtistSprites.setBand(
        onStage ? STAGE_FLOOR_Y - 0.045 : 0.60,
        onStage ? STAGE_FLOOR_Y + 0.010 : 0.96
      );
      // Every actor's body blit wants this off (crisp pixels at scale); was
      // being set redundantly by each actor's own draw() call, up to once per
      // troupe member and clone (≤ ~38/frame) instead of once for the pass.
      ctx.imageSmoothingEnabled = false;
      perfT0 = perfStart();
      for (const actor of spriteActors) {
        actor.update(now, env);
        actor.draw(ctx, w, h, unit, now, env);
      }
      // Transient drop clones: dance hard, then fade out and retire via their ttl.
      if (spriteClones.length > 0) {
        for (const c of spriteClones) {
          c.update(now, env);
          c.draw(ctx, w, h, unit, now, env);
        }
        compactInPlace(spriteClones, (c) => !c.expired);
      }
      perfEnd('sprites', perfT0);
    }

    // Confetti rendered last so it sits in front of the dancers.
    perfT0 = perfStart();
    if (confetti.length) drawConfetti();
    perfEnd('confetti', perfT0);

    ctx.globalCompositeOperation = 'source-over';
  } catch (err) {
    console.error('[backdrop]', err);
  } finally {
    // Cost of the frame we just issued. Smoothed hard (0.1) because a single
    // long frame — a GC pause, a track change — must not swing the governor.
    if (startedAt) drawCostMs += (performance.now() - startedAt - drawCostMs) * 0.1;
    perfReport(now);
    // Same stop-rather-than-idle rule as frame(): don't keep waking up once
    // parked. onVisibility/onWallpaperPower restart the loop when it clears.
    if (canRender()) requestAnimationFrame(drawBackdrop);
  }
}

/* ----------------------------------------------------------------- helpers */

/*
  The status line has no width cap and no CSS truncation (it wraps by
  design, for the ordinary short human messages it was built for) — so a
  handful of callers that hand it a raw provider-failure string straight
  through (translation, transliteration, transcription) could dump an
  entire multi-provider error blob — JSON error bodies and a multi-sentence
  refusal, joined with " | " — across the top of the screen, wrapped over
  several lines. Capped here, once, rather than at every call site, so a
  future caller with the same shape of bug is covered automatically. The
  full text still reaches the console for anyone who goes looking.
*/
const STATUS_MAX_CHARS = 140;

function setStatus(text) {
  if (typeof text === 'string' && text.length > STATUS_MAX_CHARS) {
    console.error('[status] truncated for display:', text);
    text = `${text.slice(0, STATUS_MAX_CHARS - 1)}…`;
  }
  els.status.textContent = text;
}

/*
  Background work, made visible.

  The app does a lot off-screen — finding lyrics, listening, downloading a
  speech model, transcribing, aligning words, translating — and all of it used
  to report through the single status line, where each message overwrote the
  last and the mood label wiped whatever was there. So work that takes minutes
  looked like nothing happening at all.

  Jobs are tracked by name and rendered together, so two things running at once
  both stay visible, and a job that ends removes only its own entry.
*/
const jobs = new Map();

/**
 * Declare (or clear) a piece of background work.
 * @param {string} name stable job key, e.g. 'whisper'
 * @param {string|null} label what to show; null/'' ends the job
 */
/**
 * What to say when a job finishes, for the few that notify.
 * @param {string} name @returns {string}
 */
function jobDoneLabel(name) {
  const song = currentTrack ? `${currentTrack.title}` : 'the last song';
  if (name === 'transcribe') return `Finished transcribing ${song} — it will be word-synced from now on`;
  return `${name} finished`;
}

function setJob(name, label) {
  const wasRunning = jobs.has(name);
  if (label) jobs.set(name, label);
  else jobs.delete(name);

  /*
    Mirror the job map to the tray. The HUD chip is inside a bar that stays
    invisible until the cursor moves, so work taking minutes could finish with
    nothing on screen having said it started. The tray tooltip always shows
    it, and a desktop notification fires for the jobs worth interrupting for
    (report_jobs in src-tauri/src/lib.rs, gated to just 'transcribe' there).
  */
  if (window.player.reportJobs) {
    const finished = wasRunning && !label ? { id: name, label: jobDoneLabel(name) } : null;
    // Never let a tray that failed to start (it is a convenience) surface as an
    // unhandled rejection in the renderer.
    window.player.reportJobs({
      jobs: [...jobs.entries()].map(([id, text]) => ({ id, label: text })),
      finished,
    }).catch(() => { /* tray unavailable */ });
  }

  if (!els.work) return;
  if (jobs.size === 0) {
    els.work.hidden = true;
    els.work.textContent = '';
    return;
  }
  els.work.hidden = false;
  els.work.textContent = `⟳ ${[...jobs.values()].join(' · ')}`;
  // Only transcription is actually cancellable here (see the click handler
  // below) — other jobs (translate, mood, lyrics lookup) are quick enough
  // that there was never a "this is visibly stuck" problem to solve for them.
  els.work.title = jobs.has('whisper')
    ? `Background work in progress:\n${[...jobs.values()].join('\n')}\n\nClick to cancel transcription`
    : `Background work in progress:\n${[...jobs.values()].join('\n')}`;
  els.work.classList.toggle('chip--work-cancellable', jobs.has('whisper'));
}

/* Cancel transcription from the hud-work chip itself — the sidecar can only
   be interrupted cooperatively (inference.rs's idle-timeout is the backstop
   for a genuinely wedged one; this is for a healthy one the user just does
   not want to wait out). A no-op while 'whisper' is not among the running
   jobs, so this is safe to leave wired unconditionally. */
if (els.work) {
  els.work.addEventListener('click', () => {
    if (!jobs.has('whisper')) return;
    if (window.player.cancelTranscription) window.player.cancelTranscription();
    setStatus('cancelling transcription…');
  });
}

/* Band meters. Cached element handles and last-written values, because this
   runs every frame and the DOM should only be touched when a number actually
   changes — the same reason paintWords caches its spans. */
let meterEls = null;
const meterLast = { bass: -999, mid: -999, treble: -999 };

/**
 * Linear band level (0..1) to decibels, floored at -60.
 *
 * The envelope is an average of the analyser's byte magnitudes, so it is a
 * linear amplitude ratio and 20·log10 is the right conversion. Anything below
 * -60dB is inaudible against music and reads as silence.
 *
 * @param {number} v 0..1
 * @returns {number} dB, -60..0
 */
function toDb(v) {
  if (!(v > 0)) return -60;
  return Math.max(-60, Math.min(0, 20 * Math.log10(v)));
}

/**
 * Update the three band readouts from the live envelope.
 * @param {{bass: number, mid: number, treble: number}|null} env
 */
function updateMeters(env) {
  if (!els.meters) return;

  const active = Boolean(env && env.active);
  if (els.meters.hidden === active) els.meters.hidden = !active;
  if (!active) return;

  if (!meterEls) {
    meterEls = {};
    for (const band of ['bass', 'mid', 'treble']) {
      const row = els.meters.querySelector(`[data-band="${band}"]`);
      meterEls[band] = {
        row,
        fill: row.querySelector('.meter__bar > i'),
        db: row.querySelector('.meter__db'),
      };
    }
  }

  for (const band of ['bass', 'mid', 'treble']) {
    const db = toDb(env[band]);
    // Whole decibels: finer than that is noise on a 44px bar and would rewrite
    // the DOM on every single frame.
    const rounded = Math.round(db);
    if (rounded === meterLast[band]) continue;
    meterLast[band] = rounded;
    const el = meterEls[band];
    // 0..1 up the scale. Published as a CSS variable so the label brightness,
    // the glow and the number's opacity all follow the level from one write,
    // rather than needing a style change each.
    const lv = Math.max(0, Math.min(1, (rounded + 60) / 60));
    el.row.style.setProperty('--lv', lv.toFixed(2));
    el.db.textContent = rounded <= -60 ? '−∞' : `${rounded} dB`;
    el.fill.style.top = `${Math.round((1 - lv) * 100)}%`;   // fills from the bottom
  }
}

/** Show the measured tempo, or hide the chip when nothing is locked. */
function updateBpmChip() {
  if (!els.bpm) return;
  if (tempoLocked && tempoBpm > 0) {
    els.bpm.hidden = false;
    // The key rides along when one was detected. It is measured from the same
    // offline pass as the tempo, so if the tempo is shown the key is known or
    // there wasn't one — no separate loading state to represent.
    els.bpm.textContent = songKey ? `♩ ${Math.round(tempoBpm)} · ${songKey.label}` : `♩ ${Math.round(tempoBpm)}`;
  } else {
    els.bpm.hidden = true;
  }
}

/**
 * Whether an async payload (lyrics, artwork, mood, …) belongs to the track that
 * is playing right now.
 *
 * These arrive well after the track that triggered them, so a stale one must be
 * dropped rather than applied to whatever is playing. Title alone is not an
 * identity — covers, remixes and the "Intro"/"Interlude" tracks every rap album
 * ships collide constantly — so the artist is compared too.
 *
 * @param {{title?: string, artist?: string}|undefined} track payload's track
 * @returns {boolean}
 */
function isForCurrentTrack(track) {
  if (!currentTrack || !track) return true; // nothing to contradict it
  return track.title === currentTrack.title && track.artist === currentTrack.artist;
}

function clearColumn() {
  els.column.textContent = '';
  lineEls = [];
  activeIndex = -1;
  activeWords = [];
  styledFrom = 0; styledTo = -1;
  els.column.style.transform = `translateY(${targetCenterPx}px)`;
  els.translation.classList.remove('is-visible');
  els.translation.textContent = '';
}

function applyScript() {
  const useDeva = script === 'devanagari' && cuesDevanagari;
  cues = useDeva ? cuesDevanagari : cuesLatin;
  document.body.classList.toggle('lang-devanagari', Boolean(useDeva));
  els.scriptBtn.setAttribute('aria-pressed', String(script === 'devanagari'));
  if (els.ttScript) els.ttScript.setAttribute('aria-pressed', String(script === 'devanagari'));
  buildColumn();
}

function refreshButtons() {
  els.scriptBtn.disabled = cuesLatin.length === 0 || (!cuesDevanagari && !transliterationAvailable);
  els.translateBtn.setAttribute('aria-pressed', String(showTranslation && Boolean(cuesEnglish)));
  els.translateBtn.disabled = cuesLatin.length === 0 || (!cuesEnglish && !translationAvailable);

  // Mirror onto the always-visible top-right toggles.
  if (els.ttScript) els.ttScript.disabled = els.scriptBtn.disabled;
  if (els.ttTranslate) {
    els.ttTranslate.disabled = els.translateBtn.disabled;
    els.ttTranslate.setAttribute('aria-pressed', els.translateBtn.getAttribute('aria-pressed') || 'false');
  }

  /*
    Say why, when there is a why. A translation that exists but cannot be lined
    up with the current cue list is hidden deliberately — captioning a line with
    its neighbour's translation is worse than showing nothing — but silence made
    that indistinguishable from a broken feature.
  */
  const blocked = translationBlockedReason();
  els.translateBtn.title = blocked
    ? `Translation unavailable — ${blocked}`
    : (cuesEnglish ? 'Show / hide the English line' : 'English translation');
  els.translateBtn.classList.toggle('chip--warn', Boolean(blocked));
  if (blocked && showTranslation) setStatus(`no translation — ${blocked}`);
}

/**
 * Fold featured artists credited in the TITLE into the artist string, so every
 * guest gets a dancer even when SMTC only reports the primary artist. Matches the
 * common "(feat. X)" / "ft." / "with X" credit shapes.
 * @param {string} artist primary artist string from SMTC
 * @param {string} title track title, which may credit guests
 * @returns {string} combined artist string for ArtistSprites.actorsFor
 */
function enrichArtist(artist, title) {
  // Only the explicit "feat./ft./featuring" credit — NOT "with", which produces
  // false guests from ordinary titles like "With You".
  const m = title.match(/[([]?\s*(?:feat\.?|ft\.?|featuring)\s+([^)\]]+)[)\]]?/i);
  if (!m) return artist;
  const guests = m[1].trim().replace(/\s*[-–—].*$/, ''); // drop trailing "- Remix" etc.
  if (!guests) return artist;
  return artist ? `${artist} feat. ${guests}` : guests;
}

/**
 * Merge a richer artist credit (from the lyrics source or iTunes) with the SMTC
 * primary artist and rebuild the dancer troupe — but only when it yields MORE
 * dancers, so a single-artist credit never churns an already-good lineup. This
 * is how collaborators SMTC omits (e.g. a 3-artist single reported as one name)
 * get their own on-screen dancer.
 * @param {string} artistName richer credit string
 */
function maybeEnrichArtists(artistName) {
  if (!artistName || !currentTrack || !window.ArtistSprites) return;
  const merged = [currentTrack.artist || '', artistName].filter(Boolean).join(', ');
  const resolved = window.ArtistSprites.actorsFor(enrichArtist(merged, currentTrack.title || ''));
  if (resolved.actors.length > spriteActors.length) {
    spriteActors = resolved.actors;
    artistLabel = resolved.label;
    applyArtPalette(); // theme the freshly-added dancers to the current cover too
    /* The cast changed, so every actor index in the mapping is stale. Re-derive
       it from the names, which is why the raw payload is kept around. */
    lineSingers = mapAttributionToActors(attributionPayload);
  }
}

/* Hero animation variations. While the song-name hero lingers (instrumentals,
   slow/Deadmau5-style sections), we rotate a variant class every few seconds so it
   never looks static for minutes: v-1 is the base glow/pulse, v-2..v-4 reshape the
   motion (sway + letter-spacing, wobble, hue drift). */
const HERO_VARIANTS = 4;
const HERO_VARIANT_MS = 6500;
let heroVariant = 1;
let heroVariantTimer = null;

function applyHeroVariant() {
  for (let i = 2; i <= HERO_VARIANTS; i += 1) {
    els.hero.classList.toggle(`v-${i}`, i === heroVariant);
  }
}

function startHeroVariants() {
  if (heroVariantTimer) return;
  applyHeroVariant();
  heroVariantTimer = setInterval(() => {
    heroVariant = (heroVariant % HERO_VARIANTS) + 1;
    applyHeroVariant();
  }, HERO_VARIANT_MS);
}

function stopHeroVariants() {
  if (!heroVariantTimer) return;
  clearInterval(heroVariantTimer);
  heroVariantTimer = null;
}

/**
 * Show a big glowing title + artist when there is no lyric line to show — an
 * instrumental track, a track with no synced lyrics, the intro before the first
 * line, OR when the user has toggled lyrics off (no-lyric mode). While visible it
 * cycles animation variations so long slow sections stay alive.
 */
function updateHero() {
  const noActiveLine = cues.length === 0 || activeIndex < 0 || instrumentalGap;
  const show = Boolean(currentTrack) && (!lyricsVisible || noActiveLine);
  if (show) {
    els.heroTitle.textContent = currentTrack.title || '';
    els.heroArtist.textContent = artistLabel || currentTrack.artist || '';
    startHeroVariants();
  } else {
    stopHeroVariants();
  }
  els.hero.classList.toggle('is-visible', show);
}

/**
 * Decode a data-URI album cover and pre-render a blurred copy for the backdrop.
 * @param {string} dataUri
 */
function loadArtImage(dataUri) {
  const img = new Image();
  img.onload = () => {
    artImage = img;
    buildBlurredArt();          // the visible backdrop — needed this frame
    artReady = Boolean(artBlurred);
    artFadeIn = 0;
    /*
      Defer the palette extraction off the track-start frame.

      `extractArtPalette` ends in a `getImageData` call, which forces a
      synchronous GPU→CPU readback and stalls the frame. Landing it here, in
      the same frame that just blurred a 512² cover — and while the main
      process is mid-decode/analysis/lyric-fetch — is part of the measured
      first-few-seconds frame dip. The palette only recolours the procedural
      dancers, a secondary effect nobody misses for a frame or two, so it waits
      for an idle slot. The `artImage === img` guard drops the work if a newer
      cover (or track) has replaced this one before the idle callback runs.
    */
    scheduleIdle(() => {
      if (artImage !== img) return;
      artPalette = extractArtPalette(img);
      applyArtPalette();
    });
  };
  img.onerror = () => { /* keep the previous backdrop */ };
  img.src = dataUri;
}

/**
 * Run `fn` when the main thread is next idle, so heavy one-off work does not
 * pile onto a busy frame. Uses requestIdleCallback where available (a real
 * idle-time slot) and falls back to a short timeout otherwise.
 * @param {() => void} fn
 */
function scheduleIdle(fn) {
  if (typeof requestIdleCallback === 'function') {
    requestIdleCallback(fn, { timeout: 400 });
  } else {
    setTimeout(fn, 120);
  }
}

/**
 * Sample a downscaled copy of the cover for its most prominent vibrant colours.
 * Runs once per cover; the result recolours procedural (non-branded) dancers.
 * @param {HTMLImageElement} img decoded cover image
 * @returns {string[]|null} 2–4 #rrggbb colours (most prominent first), or null
 */
function extractArtPalette(img) {
  const N = 40; // sampling resolution — small is plenty for dominant colours
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d', { willReadFrequently: true });
  if (!g) return null;
  let data;
  try {
    g.drawImage(img, 0, 0, N, N);
    data = g.getImageData(0, 0, N, N).data;
  } catch {
    return null; // tainted canvas (shouldn't happen with data: URIs) — bail
  }

  // Bucket colours into a coarse 3-bit-per-channel grid, weighting each bucket by
  // frequency × saturation so vivid colours beat large flat dark/washed areas.
  const buckets = new Map();
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const gg = data[i + 1];
    const b = data[i + 2];
    if (data[i + 3] < 128) continue;               // skip transparent
    const max = Math.max(r, gg, b);
    const min = Math.min(r, gg, b);
    const lum = (r + gg + b) / 3;
    if (lum < 28 || lum > 238) continue;           // skip near-black / near-white
    const sat = max === 0 ? 0 : (max - min) / max;
    const key = ((r >> 5) << 6) | ((gg >> 5) << 3) | (b >> 5);
    const e = buckets.get(key) || { r: 0, g: 0, b: 0, n: 0, sat: 0 };
    e.r += r; e.g += gg; e.b += b; e.n += 1; e.sat += sat;
    buckets.set(key, e);
  }
  if (buckets.size === 0) return null;

  const ranked = [...buckets.values()]
    .map((e) => ({
      r: Math.round(e.r / e.n),
      g: Math.round(e.g / e.n),
      b: Math.round(e.b / e.n),
      score: e.n * (0.35 + e.sat / e.n), // frequency, boosted by average saturation
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((e) => `#${((1 << 24) | (e.r << 16) | (e.g << 8) | e.b).toString(16).slice(1)}`);

  return ranked.length >= 2 ? ranked : null;
}

/** Re-apply the cached art palette to the current dancers (troupe + clones). */
function applyArtPalette() {
  if (!artPalette || !window.ArtistSprites || !window.ArtistSprites.recolorFromArt) return;
  window.ArtistSprites.recolorFromArt(spriteActors, artPalette);
  window.ArtistSprites.recolorFromArt(spriteClones, artPalette);
}

/** Cached legibility scrim (rebuilt on viewport-height change). */
let artScrim = null;
let artScrimH = 0;

/** Bake a light blur + gentle darken into a small offscreen canvas once. A softer
    treatment than before so the cover is actually recognisable in the backdrop. */
function buildBlurredArt() {
  if (!artImage) return;
  const size = 512;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  if (!g) return;
  g.filter = 'blur(9px) brightness(0.9) saturate(1.2)';
  // Overscan slightly so the blur doesn't reveal transparent edges.
  g.drawImage(artImage, -size * 0.08, -size * 0.08, size * 1.16, size * 1.16);
  g.filter = 'none';
  artBlurred = c;
}

/**
 * Paint the pre-blurred album art as a full-screen cover behind the wash. Instead
 * of a flat blackout (which hid the cover), a vertical scrim darkens only the
 * centre band where the lyric sits, so the poster stays visible top and bottom.
 * @param {number} w @param {number} h viewport px @param {number} alpha 0..1
 */
function drawArtCover(w, h, alpha) {
  if (!artBlurred) return;
  const s = Math.max(w, h);
  const dx = (w - s) / 2;
  const dy = (h - s) / 2;
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = alpha;
  ctx.drawImage(artBlurred, dx, dy, s, s);

  // Legibility scrim: darkest through the middle (behind the centred lyric),
  // fading toward the top/bottom edges so the cover reads there.
  if (!artScrim || artScrimH !== h) {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, 'rgba(0,0,0,0.12)');
    grad.addColorStop(0.5, 'rgba(0,0,0,0.62)');
    grad.addColorStop(1, 'rgba(0,0,0,0.28)');
    artScrim = grad;
    artScrimH = h;
  }
  ctx.globalAlpha = alpha;
  ctx.fillStyle = artScrim;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
  ctx.globalAlpha = 1;
}

/**
 * Start (or restart) system-audio capture for the reactive engine.
 * @returns {Promise<boolean>} whether capture is active
 */
async function enableAudio() {
  const ok = window.AudioReactive ? await window.AudioReactive.start() : false;
  audioEnabled = ok;
  els.audioBtn.setAttribute('aria-pressed', String(ok));
  try { localStorage.setItem('audioEnabled', ok ? '1' : '0'); } catch { /* ignore */ }
  // Finding the chip unprompted answers the question as well as the prompt
  // does, so the nudge should never appear afterwards.
  if (ok) closeCaptureNudge();
  /* Starting capture replaces the whole audio graph. A MilkDrop visualizer
     built against the old context would keep reading zeros forever — silently,
     because a preset with no audio still animates. */
  if (window.MilkDrop) window.MilkDrop.reconnect();
  return ok;
}

/* ------------------------------------------------------- capture discovery */

/*
  The `♫` gap.

  Almost everything the app LEARNS needs loopback capture: the energy arc behind
  the Heatmap and Vinyl timelines, the measured tempo the platter and the
  dancers run on, and the anticipation that reads a stored map forwards. With
  capture off none of it happens — and nothing on screen said so, so a user who
  never found one chip in a row that is hidden until the cursor moves silently
  got none of the features. That is a discovery problem, not a preference.

  Deliberately not auto-enabled: starting a recording of system audio without
  being asked is not ours to decide. So: asked once, honoured either way, and
  never raised again.
*/

/* ------------------------------------------------------------- first run */
/*
  One card, once per install. A new user otherwise gets a transparent overlay
  and a row of single-glyph chips with no explanation of what अ, ◐, ♫ or ⚡ do —
  and that row is invisible until the cursor moves, so many never find it.

  Shown immediately rather than waiting for a track: the question it answers is
  "what is this and what do I do now", which is at its most urgent before
  anything is playing. That is the opposite of the capture nudge (see
  onboarding-cards.js), which waits 20s into a song precisely because it is
  interrupting something that is already going well.

  This cluster (welcome + what's-new) stays here rather than moving to
  onboarding-cards.js with the rest of the notification cards: it's reached
  from window.player.getPrefs().then() below, and a promise callback attached
  to an already-fast/rejected invoke can run its microtask before the next
  <script> tag has even started loading — proven by an actual ReferenceError
  caught while extracting this file the first time. Everything else in
  onboarding-cards.js is reached only via a real event registration
  (onTick/onUpdateState/onLocalcliOffer) or a DOM listener, which are
  genuinely deferred past every script tag finishing, so they extracted clean.
*/
const WELCOME_KEY = 'welcomeSeen';

function closeWelcome() {
  if (els.welcome) els.welcome.hidden = true;
  try { localStorage.setItem(WELCOME_KEY, '1'); } catch { /* ignore */ }
}

function maybeShowWelcome() {
  if (!els.welcome) return;
  try {
    if (localStorage.getItem(WELCOME_KEY) === '1') return;
  } catch {
    // Storage unavailable — show it. A card shown twice is a far smaller
    // failure than a first-time user who never learns what the chips do.
  }
  els.welcome.hidden = false;
}

if (els.welcomeClose) els.welcomeClose.addEventListener('click', closeWelcome);

/*
  What's new, after an update.

  A returning user does not need the chips explained again — they want to know
  what changed. So the first-run welcome and this are separate: welcome shows
  once ever, this shows once per new version. Kept warm and short on purpose;
  a changelog nobody reads is worse than a sentence they do.

  Highlights are per version. Add the newest at the top; anything without an
  entry simply shows a friendly generic line rather than nothing.
*/
const SEEN_VERSION_KEY = 'seenVersion';

const WHATS_NEW = {
  '0.66.0': [
    '<b>Setup wizard</b> — performance measured on your machine, Claude / Copilot / Gemini / Antigravity / Ollama found and tested, offline models downloaded up front. Settings → Run setup again.',
    '<b>▶ Video, edited to the beat</b> — film grades, grain, halation and letterbox, punch-ins, flash frames, stutter, freeze frames and multicam cuts on the downbeat. Pick a Style, or Fine-tune it.',
    '<b>Real previews</b> in ☰ Browse for every look, from the start.',
  ],
  '0.65.0': [
    '<b>Erase everything</b> — Settings → Privacy wipes every cache, key, history and model in one go.',
    '<b>Previews for every look</b> — ☰ Browse shows a real snapshot of each look once you have seen it.',
    '<b>Crash reports scrubbed</b> of your user folder, account name and file names before they leave.',
    '<b>Dark dropdowns on Linux</b>, and a 🔒 Privacy policy button in Settings.',
  ],
  '0.64.0': [
    '<b>Cover Earth</b> — dive endlessly into the album art, and pull back out on the drop. <b>Cover Glass</b> — the cover over a flowing wash of its own colours.',
    '<b>Ten new video effects</b> on a downloaded video — Echo trails, Time warp, Datamosh, Neon glow, Neon halftone, Glitch and more — plus five new neon grades.',
  ],
  '0.63.1': [
    '<b>▶ Video from disk plays smoothly on Linux</b> — downloaded videos no longer stutter or loop (your ffmpeg quietly fixes the file).',
    '<b>Switch between your file and YouTube</b> any time from the ▶ Video panel, remembered per song.',
  ],
  '0.63.0': [
    '<b>🎬 Director 2.0</b> (D) — directs a song from its first play, and every scene change lands on the beat behind a flash, a dip or a glow.',
    '<b>▶ Video from disk</b> — ⬇ Download with your own yt-dlp, or 📁 link a file: tighter sync, offline, and <b>effects on the footage</b> (Kaleido, RGB split, Mosaic, Neon edges, Mirror).',
    '<b>Find without an API key</b> when yt-dlp is installed, and it now picks the official video over re-uploads.',
  ],
  '0.62.2': [
    '<b>▶ Music video fixed on Linux and macOS</b> — no more "Video player configuration error".',
  ],
  '0.62.1': [
    '<b>▶ Music video fixed</b> — the video now actually plays under the visuals instead of a black screen.',
  ],
  '0.62.0': [
    '<b>▶ Music video</b> — the song\'s video, muted, playing in time under the visuals, with colour grades. More → ▶ Video; [ and ] fix the sync.',
    '<b>🎬 Director</b> (D) — the look follows the song: calm intros, harder builds, the heaviest scenes on drops. Plus <b>Prism Remix</b> and <b>Cover 3D</b>.',
    '<b>Lyrics that take the beat</b> — the sung word hits on every kick; a drop ripples the whole line. Browse is now M.',
  ],
  '0.61.0': [
    '<b>Four modes, each with a browser</b> — ◈ steps Overlay, MilkDrop, Shaders and Prism; ☰ Browse (or M) picks anything inside the one on screen.',
    '<b>Prism</b> — a new library of 576 modes, plus <b>8 new shaders</b>: Aurora, Skyline, Lightning, Fractal Bloom and more.',
    '<b>Lyrics found automatically</b> for songs that only a manual search used to find — and smoother, lighter visuals throughout.',
  ],
  '0.60.0': [
    '<b>Studio</b> — your song as a live FL Studio session: channel rack, piano roll, mixer and arrangement, written from the music as it plays. Press ◈ to find it.',
    '<b>Updates that tell you what is new</b>, checked every 6 hours — and on Arch, the app now updates itself through pacman.',
  ],
  '0.59.0': [
    '<b>Max intensity</b> — the new default: harder kicks, faster preset changes, and the whole visual punches forward on every beat. In ⚙ Settings → Visual intensity.',
    '<b>Faster shaders</b> — Neon Rings and Club now render at more than twice the speed, and audio-driven scenes spend far less time per frame.',
  ],
  '0.58.0': [
    '<b>Hindi (अ) works offline</b> — no AI, no freeze, no "all providers failed". Get the optional Hindi pack in ⚙ Settings → Hindi for a million more words.',
    '<b>Starts on your best GPU</b> — laptops with two graphics chips use the fast one by default.',
    '<b>Spectrum 3D, rebuilt</b> — a 360° spectrum reactor. Hyperspace, Kaleidoscope and Neon Rings hit much harder.',
  ],
  '0.57.0': [
    '<b>Laser scenes</b> — Laser Show fills the whole screen with 360° beams, plus Laser Tunnel, Laser Grid, Starburst and Vortex. Press ◈ to cycle.',
    '<b>Harder-hitting shaders</b> — on Intense, every shader scene now reacts much more to the beat, and Club has more beams.',
  ],
  '0.56.0': [
    '<b>The visuals hit on the beat</b> — MilkDrop now feels every kick, and changes preset on strong beats every ~15 seconds.',
    '<b>New scenes</b> — Hyperspace, Club, Kaleidoscope, Spectrum 3D and Shader Mix. Press ◈ to cycle.',
    '<b>Visual intensity</b> — Intense, Normal or Chill, in ⚙ settings.',
  ],
  '0.55.0': [
    '<b>MilkDrop by default</b> — every new song opens on a random preset from all 1755, and shuffle picks from all of them too.',
    '<b>Sharper visuals</b> — the backdrop now renders at full resolution whenever your machine keeps up.',
    '<b>Lyrics or cover missing?</b> A small popup lets you search for them yourself, pre-filled for the song.',
    '<b>Claude CLI on Linux & Mac</b> — connect the claude you already use from the 🔑 panel, on Opus 5.5.',
  ],
  '0.27.0': [
    '<b>The visuals hit harder on the beat</b> — every kick thumps the field and sends a shockwave from the centre, with bigger drops.',
    '<b>No more share pop-up</b> — turning on audio (♫) just starts, no "choose what to share" dialog.',
    '<b>Snappier build</b> — compiled with link-time optimisation.',
    '<b>Groundwork for Mac & Linux</b> — the app now builds for all three from one pipeline.',
  ],
  '0.26.0': [
    '<b>The app is a fraction of the size</b> — rebuilt on Tauri, so the download went from ~116 MB to ~30 MB. Same visuals, same overlay.',
    '<b>Everything still works</b> — lyrics, cover art, wallpaper mode, translation, the dancers — all reimplemented natively.',
    '<b>Auto-transcription runs in-app now</b> — the speech model downloads once on first use, no separate runtime.',
    '<b>Lighter on your machine</b> — no bundled browser; it uses the Windows WebView that is already there.',
  ],
  '0.25.0': [
    '<b>More songs get synced lyrics</b> — when only plain words exist, the app finds them and times them to the music from audio, instead of showing nothing.',
    '<b>Smoother preset changes</b> — drops cross-fade across the beat now, landing the new look with the music.',
    '<b>Faster track starts</b> — the cover-art work no longer stutters the first second of a new song.',
    '<b>The visuals tell you when they work</b> — "singers identified" and "word-sync active" confirm the clever bits fired.',
  ],
  '0.24.0': [
    '<b>Language toggles are top-right now</b> — script (अ) and translation (EN) are always visible, no more reaching into the bottom bar.',
    '<b>A display-size menu</b> — click the size chip to pick fullscreen, a bar, a strip, or desktop, instead of cycling.',
    '<b>Fixed the coloured rectangles</b> some screens showed, and updates now install without a wizard.',
    '<b>Clearer local-AI picker</b> — the tool that actually works is marked, when the cloud is unavailable.',
  ],
  '0.23.0': [
    '<b>Karaoke word fill</b> — the word being sung now lights up left-to-right in time, instead of all at once.',
    '<b>The visuals match the mood</b> — a calm song moves gently, a driving one harder, not just a different colour.',
    '<b>A deep-space starfield</b> drifts behind the field now, rendered on the GPU.',
    '<b>MilkDrop presets stick</b> — a preset you pick no longer snaps back to the default.',
  ],
  '0.22.0': [
    '<b>Desktop mode is one toggle now</b> — the size chip (or Ctrl+Alt+M) flips between the overlay and living on your desktop, behind your icons.',
    '<b>Switching keeps your song playing</b> — no more restart when you flip modes.',
    '<b>Desktop mode is fully usable</b> — open the library or preset browser and it comes to the front so you can scroll and click; it settles back when you close it.',
    '<b>MilkDrop opens on a good preset</b> now, not a random dud — and you can still browse all 1754.',
  ],
};

function friendlyHighlights(version) {
  return WHATS_NEW[version] || ['A handful of fixes and polish. Thanks for updating!'];
}

function closeWhatsNew(version) {
  if (els.whatsnew) els.whatsnew.hidden = true;
  try { localStorage.setItem(SEEN_VERSION_KEY, version || ''); } catch { /* ignore */ }
}

/**
 * Decide between the first-run welcome and the what's-new card, and show the
 * right one. First-ever run gets the welcome; a version bump gets what's new;
 * an unchanged version gets neither.
 *
 * @param {string} version app version from main
 */
function showWelcomeOrWhatsNew(version) {
  let seenWelcome = false;
  let seenVersion = null;
  try {
    seenWelcome = localStorage.getItem(WELCOME_KEY) === '1';
    seenVersion = localStorage.getItem(SEEN_VERSION_KEY);
  } catch { /* storage unavailable — fall through to the welcome */ }

  if (!seenWelcome) {
    try { localStorage.setItem(SEEN_VERSION_KEY, version || ''); } catch { /* ignore */ }
    // Brand new install: the setup wizard (setup-wizard.js) — it covers what
    // the welcome card says and sets things up too. The card stays for when
    // the wizard cannot open (no storage to remember it was done).
    if (window.SetupWizard && window.SetupWizard.maybeOpenFirstRun && window.SetupWizard.maybeOpenFirstRun()) return;
    // The chips need naming before anything else.
    maybeShowWelcome();
    return;
  }

  if (version && seenVersion !== version && els.whatsnew && els.whatsnewList) {
    if (els.whatsnewVersion) els.whatsnewVersion.textContent = `in ${version}`;
    els.whatsnewList.replaceChildren(...friendlyHighlights(version).map((html) => {
      const li = document.createElement('li');
      li.innerHTML = html; // trusted, in-app copy — never network content
      return li;
    }));
    els.whatsnew.hidden = false;
  }
}

if (els.whatsnewClose) {
  els.whatsnewClose.addEventListener('click', () => closeWhatsNew(appVersion));
}

/* ------------------------------------------------------------------- wiring */

/**
 * Save the beat map learned for the CURRENT track (called before switching away,
 * on idle, and on window close). Only persists if live audio actually captured
 * enough events this play; otherwise any previously stored map is left untouched.
 */
function flushBeatmap() {
  if (!currentTrack || !window.BeatMap) return;
  const beatmap = window.BeatMap.takeRecording();
  if (!beatmap) return;
  window.player.saveBeatmap({
    track: {
      title: currentTrack.title,
      artist: currentTrack.artist,
      durationMs: currentTrack.durationMs || durationMs,
    },
    beatmap,
  });
}

/**
 * Save the heat map learned for the CURRENT track. Called at the same points as
 * the beat map — before switching away, on idle, and on window close.
 *
 * Skipped when nothing new was heard this play, so replaying a song already
 * fully learned costs no disk writes. The map itself peak-holds across plays,
 * so writing it back can only ever add detail, never blunt what is stored.
 */
function flushHeatmap() {
  if (!currentTrack || !window.HeatMap) return;
  if (!window.HeatMap.isDirty()) return;
  const heatmap = window.HeatMap.takeForSave();
  if (!heatmap) return;
  window.player.saveHeatmap({
    track: {
      title: currentTrack.title,
      artist: currentTrack.artist,
      durationMs: currentTrack.durationMs || durationMs,
    },
    heatmap,
  });
}

/* ------------------------------------------- Whisper transcription (learn) */

/**
 * Owns the in-progress recording: which song it belongs to (the flush happens
 * after the *next* track has already started, so the track has to be held),
 * which of the two recorders is running, and the teardown for each. See
 * listen.js — the recorder choice and its start/stop race live there because
 * they are the part worth unit-testing.
 */
const transcribeListener = window.TranscriptionListen.create({
  player: window.player,
  // Read lazily, not captured: capture.js is only needed on the webview path,
  // and a missing PcmCapture must degrade to "native only" rather than throw.
  getCapture: () => window.PcmCapture,
  wantsIsolation: () => wantsVocalIsolation(),
});

/** Whether transcription is enabled + which language/model to use. */
let transcribeCfg = { enabled: true, language: '', model: '', vocalIsolation: false };

/**
 * Whether the current track has *plain* lyrics available (real words with no
 * timing). Set from the `lyrics` payload. When true, a transcription pass
 * aligns those correct words to the audio's timing rather than guessing them,
 * so the messaging can promise properly-worded sync instead of a best-effort
 * transcription.
 */
let plainLyricsAvailable = false;

/* Whether the current track's lyrics came from a user-imported .lrc file
   rather than an auto-fetch source — drives the import chip's toggle state
   (import when off, revert-to-automatic when on). See import_lyrics /
   clear_manual_lyrics in lib.rs. */
let manualLyricsActive = false;

/**
 * Whether transcription should isolate vocals first — which only the webview
 * recorder can do, since Demucs is not in the sidecar (JOB-ENGINE §5.2 lists
 * it as following Whisper, not built). Read by listen.js when it picks a
 * recorder and again when it flushes one, so flipping the setting mid-song
 * cannot break a recording; at worst a song already being recorded natively
 * finishes without isolation.
 *
 * Lite mode means "fewer effects, save resources" — isolation is an optional
 * accuracy enhancement with a real CPU cost (a second multi-MB model, a full
 * chunked inference pass), so it is the one thing worth skipping outright
 * rather than just tuning down.
 *
 * @returns {boolean}
 */
function wantsVocalIsolation() {
  return Boolean(transcribeCfg.vocalIsolation) && !liteMode;
}

/**
 * Start recording the current song so it can be transcribed once it ends.
 * Requires live loopback capture (the ♫ chip) — without real audio there is
 * nothing to transcribe. Which recorder runs is listen.js's decision.
 */
function beginTranscriptionListen() {
  if (!transcribeCfg.enabled || !currentTrack) return;
  if (transcribeListener.isListening()) return;               // already recording this song
  if (!window.AudioReactive || !window.AudioReactive.isActive()) {
    // Loopback is off; say so rather than silently doing nothing, since the
    // fix (turn on ♫) is one click away. When the real words are already known,
    // say that too — enabling ♫ times them to the music rather than guessing.
    setStatus(plainLyricsAvailable
      ? 'lyrics found — enable ♫ to sync them to the music'
      : 'no synced lyrics — enable ♫ to auto-transcribe');
    return;
  }
  transcribeListener.begin(currentTrack).then((mode) => {
    // null means no recorder would start, or the song changed while one was
    // starting — either way there is nothing to promise the user.
    if (!mode) return;
    setStatus(plainLyricsAvailable
      ? 'lyrics found — timing them to the music…'
      : 'no synced lyrics — listening to learn this song…');
  });
}

/** Abandon the in-progress recording (real lyrics turned up, or user skipped). */
function stopTranscriptionListen() {
  transcribeListener.stop();
}

/**
 * Hand whatever was recorded to the backend for transcription. Called as the
 * track changes, which is the point we know the song is over.
 */
function flushTranscription() {
  transcribeListener.flush({ language: transcribeCfg.language || undefined });
}

window.player.onTranscribeProgress((data) => {
  // NOTE: the backend's actual stage name is 'downloading-model' — a lookup
  // key of plain 'download'/'downloading' here silently matched nothing, so
  // the ~82MB first-run model fetch used to run with zero feedback anywhere
  // in the UI. 'model-declined' fires when the model-consent modal
  // (onModelConsentNeeded, below) is answered no.
  const WORK = {
    // 'isolatingvocals' is Stage::IsolatingVocals lowercased by the backend's
    // `format!("{stage:?}")`, same as every other stage name here. It only
    // fires on the retry after the speech detector found nothing in the mix,
    // and it is minutes of work on a long track — going silent for that long
    // is what makes an app look hung.
    isolatingvocals: 'separating the vocals',
    'downloading-model': 'downloading speech model', transcribing: 'transcribing',
    identifying: 'identifying the song', identified: null,
    aligning: 'aligning words', aligned: null, 'align-weak': null,
    correcting: 'checking the words', corrected: null,
    'words-added': null,
    done: null, empty: null, error: null, 'model-declined': null,
  };
  if (Object.prototype.hasOwnProperty.call(WORK, data.stage)) {
    const pct = typeof data.pct === 'number' ? ` ${data.pct}%` : '';
    setJob('whisper', WORK[data.stage] ? WORK[data.stage] + pct : null);
  }
  if (!data) return;
  // The model-consent panel's "downloading" state (a live per-file log) is
  // only ever open while stage stays 'downloading-model'; anything else
  // arriving means that phase ended — successfully or not — so close it
  // rather than leave a finished download log sitting on screen.
  if (data.stage !== 'downloading-model' && els.modelConsentLog && !els.modelConsentLog.hidden) {
    closeModelConsent();
  }
  switch (data.stage) {
    case 'downloading-model':
      setStatus(`downloading speech model — ${data.file} ${data.pct}%`);
      updateModelDownloadProgress(data.file, data.pct);
      break;
    case 'model-declined':
      setStatus('speech model download declined — this song will stay unsynced');
      break;
    case 'starting':
      setStatus('transcribing the last song…');
      break;
    case 'isolatingvocals':
      // Says why it is doing something slow that was not asked for.
      setStatus(
        typeof data.pct === 'number'
          ? `separating the vocals — ${data.pct}%`
          : 'no voice found in the mix — separating the vocals…'
      );
      break;
    case 'relanguage':
      setStatus('sounds Hindi — re-transcribing properly…');
      break;
    case 'identifying':
      // Only ever fires for a track whose metadata looked like a video title,
      // so the user has probably already noticed it was wrong.
      setStatus('working out what that song actually was…');
      break;
    case 'identified':
      setStatus(`identified: ${data.artist} — ${data.title}`);
      break;
    case 'aligned':
      // Real lyric text matched onto the transcribed timings — the good case.
      setStatus(`matched real lyrics (${data.coverage}% anchored)`);
      break;
    case 'correcting':
      // Only ever runs when there were no real lyrics to match, so this is the
      // fallback path doing its best rather than a step in the good one.
      setStatus(`checking the words… ${data.batch}/${data.batches}`);
      break;
    case 'corrected':
      setStatus(`fixed ${data.changed} misheard line${data.changed === 1 ? '' : 's'}`);
      break;
    case 'words-added':
      // The synced text/timing were already correct (LRCLIB etc.) — this
      // pass only anchored real per-word timing onto some of those lines,
      // it didn't "learn" the lyrics themselves.
      setStatus(`added real word timing to ${data.lines}/${data.total} lines — ready next play`);
      break;
    case 'done':
      setStatus(
        data.dropped
          ? `learned ${data.lines} lines (${data.dropped} instrumental dropped) — ready next play`
          : `learned ${data.lines} lines — ready next play`
      );
      break;
    case 'empty':
      setStatus('could not make out any lyrics');
      break;
    case 'error':
      setStatus(`transcription failed: ${data.message || ''}`);
      break;
    default:
      break;
  }
});

/*
  Speech-model download consent + log (backend: model_consent.rs). One panel,
  two states, not two separate UI surfaces: "asking" (Download / Not now /
  Don't ask again) transitions straight into "downloading" (a live per-file
  log, fed by the 'downloading-model' stage above) the moment Download is
  clicked — the backend's Inference-lane thread is genuinely blocked on
  exactly that answer, so there is no other state to represent.
*/

/** @param {number} bytes @returns {string} */
function humanBytes(bytes) {
  if (!Number.isFinite(bytes)) return '';
  const mb = bytes / (1024 * 1024);
  return mb >= 1 ? `${mb.toFixed(mb >= 10 ? 0 : 1)}MB` : `${Math.round(bytes / 1024)}KB`;
}

function closeModelConsent() {
  if (els.modelConsent) els.modelConsent.hidden = true;
  if (els.modelConsentBackdrop) els.modelConsentBackdrop.hidden = true;
}

/**
 * Show the ask panel. `data.totalBytes` is only known for the native
 * sidecar's fixed, SHA-pinned model set (models.rs); the WebView/WASM path
 * (ensureModelConsent, below) downloads via transformers.js's own HTTP cache
 * with no size known ahead of time, so a falsy total falls back to copy that
 * names the download without inventing a number for it.
 * @param {{files?: Array<{name:string,size:number}>, totalBytes?: number}} [data]
 */
function openModelConsentPanel(data) {
  if (!els.modelConsent) return;
  const files = (data && data.files) || [];
  const total = data && data.totalBytes ? humanBytes(data.totalBytes) : null;
  if (els.modelConsentBody) {
    /*
      The copy has to match what is actually being fetched. There are three
      purposes now and their sizes are not comparable — the speech set is
      ~82MB, vocal isolation alone is 165MB — so a single "Whisper + a voice
      detector" sentence would be a lie for two of them. The backend sends
      `purpose`; older events without one are speech, which is what the only
      prompt that existed before this meant.
    */
    const purpose = (data && data.purpose) || 'speech';
    const size = total ? ` ${total}` : '';
    const count = files.length ? ` (${files.length} file${files.length === 1 ? '' : 's'})` : '';
    const body = {
      speech:
        `Auto-transcribing an unsynced song needs a one-time${size} download ` +
        `(Whisper + a voice detector)${count}. Cached after this — every song ` +
        `after the first uses it instantly, no more asking.`,
      isolation:
        `No voice could be picked out of this track's mix — that is common for ` +
        `singing over dense production, and separating the vocal first fixes it. ` +
        `That needs a one-time${size} download${count}, and it is a big one. ` +
        `Kept after this, and only ever used on songs the normal pass cannot read.`,
      diarization:
        `Working out which artist sings which line from the audio needs a ` +
        `one-time${size} download${count}. Experimental — it does not yet work ` +
        `well on dense mixes.`,
    };
    els.modelConsentBody.textContent = body[purpose] || body.speech;
  }
  if (els.modelConsentAsk) els.modelConsentAsk.hidden = false;
  if (els.modelConsentLog) els.modelConsentLog.replaceChildren();
  if (els.modelConsentLog) els.modelConsentLog.hidden = true;
  if (els.modelConsentBackdrop) els.modelConsentBackdrop.hidden = false;
  els.modelConsent.hidden = false;
}

window.player.onModelConsentNeeded(openModelConsentPanel);

/**
 * A pending resolver for a consent request opened locally (ensureModelConsent
 * below), as opposed to one driven by the backend's `model-consent-needed`
 * event. Only one prompt is ever on screen at a time, so one slot is enough.
 * @type {((consent: boolean) => void) | null}
 */
let pendingLocalConsent = null;

/**
 * Ask about (or silently honour a prior answer on) the one-time model
 * download, for a caller with no Rust-side `model_consent::allow` blocking on
 * the answer — the WebView/WASM fallback (schedulePreload's warm-up, and
 * tauri-shim.js's transcribeAudio for the actual download). Persists through
 * the same `answerModelConsent` call the backend-driven prompt uses, so
 * either path answering "don't ask again" is honoured by both from then on.
 * @returns {Promise<boolean>}
 */
async function ensureModelConsent() {
  const status = await window.player.getModelConsentStatus().catch(() => null);
  if (status && status.decided) return status.consented;
  if (pendingLocalConsent) return false; // a prompt is already up; don't stack a second wait
  openModelConsentPanel(null);
  return new Promise((resolve) => {
    pendingLocalConsent = resolve;
  });
}

/**
 * One file's row in the download log — created on its first progress event,
 * updated in place on every one after.
 * @param {string} file @param {number} pct
 */
function updateModelDownloadProgress(file, pct) {
  if (!els.modelConsentLog || els.modelConsentLog.hidden) return;
  let row = els.modelConsentLog.querySelector(`[data-file="${CSS.escape(file)}"]`);
  if (!row) {
    row = document.createElement('div');
    row.className = 'modelconsent__file';
    row.dataset.file = file;
    const top = document.createElement('div');
    top.className = 'modelconsent__file-row';
    const name = document.createElement('span');
    name.className = 'modelconsent__file-name';
    name.textContent = file;
    const pctEl = document.createElement('span');
    pctEl.className = 'modelconsent__file-pct';
    top.append(name, pctEl);
    const track = document.createElement('div');
    track.className = 'modelconsent__file-track';
    const fill = document.createElement('div');
    fill.className = 'modelconsent__file-fill';
    track.appendChild(fill);
    row.append(top, track);
    els.modelConsentLog.appendChild(row);
  }
  const pctEl = row.querySelector('.modelconsent__file-pct');
  const fill = row.querySelector('.modelconsent__file-fill');
  if (pctEl) pctEl.textContent = `${pct}%`;
  if (fill) fill.style.width = `${pct}%`;
  row.classList.toggle('modelconsent__file--done', pct >= 100);
}

/** Resolve (once) whatever local prompt is pending, if any. */
function resolvePendingLocalConsent(consent) {
  if (!pendingLocalConsent) return;
  const resolve = pendingLocalConsent;
  pendingLocalConsent = null;
  resolve(consent);
}

if (els.modelConsentYes) {
  els.modelConsentYes.addEventListener('click', () => {
    if (els.modelConsentAsk) els.modelConsentAsk.hidden = true;
    if (els.modelConsentLog) els.modelConsentLog.hidden = false;
    window.player.answerModelConsent(true, true);
    resolvePendingLocalConsent(true);
  });
}
if (els.modelConsentLater) {
  els.modelConsentLater.addEventListener('click', () => {
    window.player.answerModelConsent(false, false);
    closeModelConsent();
    resolvePendingLocalConsent(false);
  });
}
if (els.modelConsentNever) {
  els.modelConsentNever.addEventListener('click', () => {
    window.player.answerModelConsent(false, true);
    closeModelConsent();
    resolvePendingLocalConsent(false);
  });
}
if (els.modelConsentBackdrop) {
  els.modelConsentBackdrop.addEventListener('click', () => {
    // Only while still asking — a stray click on the backdrop during an
    // active download shouldn't read as cancelling a fetch already in flight.
    if (els.modelConsentAsk && !els.modelConsentAsk.hidden) {
      window.player.answerModelConsent(false, false);
      closeModelConsent();
      resolvePendingLocalConsent(false);
    }
  });
}

window.player.getTranscribeConfig().then((cfg) => {
  if (cfg) transcribeCfg = cfg;
  schedulePreload();
}).catch(() => { /* keep defaults */ });

/*
  Warm the Whisper/Demucs model caches a few seconds after startup, at idle
  priority, so a song that actually needs transcription or vocal isolation
  later doesn't pay for the multi-MB download in the moment it's needed.
  WebView2 persists the fetched bytes across restarts, so this only ever
  costs anything once per install — and only downloads a model for a feature
  that's actually on, so turning transcription or vocal isolation off keeps
  their models out of the picture entirely.

  Gated on an already-consented answer, not merely scheduled — unlike the
  native sidecar (which asks before models.rs downloads anything), this used
  to fire unconditionally, so a fresh install silently fetched ~82MB in the
  background with no prompt ever shown. It stays silent here on purpose even
  when undecided: proactively asking before the user has ever tried
  transcription would be nagging out of nowhere. ensureModelConsent (used by
  tauri-shim.js's transcribeAudio) is the real ask, at the point a download is
  actually needed; once that is answered yes, the NEXT startup's warm-up runs.
*/
function schedulePreload() {
  const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 4000));
  idle(async () => {
    const status = await window.player.getModelConsentStatus().catch(() => null);
    if (!status || !status.consented) return;
    if (transcribeCfg.enabled && window.Whisper && window.Whisper.preload) {
      window.Whisper.preload(transcribeCfg.model || undefined).catch(() => {});
    }
    if (transcribeCfg.vocalIsolation && window.Demucs && window.Demucs.preload) {
      window.Demucs.preload().catch(() => {});
    }
  }, { timeout: 8000 });
}

window.player.onTrack((track) => {
  flushBeatmap();                 // persist what we learned for the previous song
  flushHeatmap();                 // ...including the shape of it
  flushTranscription();           // and send the previous song's audio to Whisper
  currentTrack = track;
  missingNudge.reset();           // the last song's "not found" popup says nothing about this one
  // An open search panel follows the song; a closed one catches up when opened.
  if (els.lyricSearch && !els.lyricSearch.hidden) resetLyricSearchForTrack();
  maybeAutoShowSongInfo(track);   // pop "About this song" open once, if Wikipedia has it
  durationMs = track.durationMs || 0;
  lastProgressPct = -1;           // force the bar to redraw for the new song
  // The previous song's beat positions are meaningless here, and applying
  // them would put the clock confidently out of step rather than merely
  // free-running. The new song's grid arrives with its `analysed` event, if
  // it gets one at all. Its key goes with it, and must be cleared BEFORE the
  // palette below is applied or this song's colours carry the last one's tint.
  songBeatsMs = null;
  songKey = null;
  // The previous song's cover choice says nothing about this one, and a stale
  // selection would mark the wrong tile in the picker.
  artworkChosen = false;
  artworkChosenUrl = null;
  closePoster();
  // The browser lists the same catalogue, but its "pinned" state and current
  // row belong to the song that just ended. A session choice ends with it too;
  // a pin is per song and is re-read for the new one.
  closeMilkdropPanel();
  milkdropChosen = null;
  milkdropSeededFor = null;
  cuesLatin = [];
  cuesDevanagari = null;
  cuesEnglish = null;
  cues = [];
  plainLyricsAvailable = false;   // re-learned from this track's lyrics payload
  /* Belongs to the song that just ended. Carrying it into the next one would
     name that song's artists against these lyrics. */
  setAttribution(null);
  activeMicActor = -1;
  clearColumn();
  els.title.textContent = track.title || '';
  els.artist.textContent = track.artist || '';
  applyLookForTrack(track);   // each song carries its own remembered look
  if (els.source) els.source.hidden = true; // cleared until this track's lyrics land

  // Reset mood/energy/genre; the sentiment/genre passes (if available) upgrade this soon.
  baseEnergy = typeof track.energy === 'number' ? track.energy : 0.35;
  currentMood = null;
  currentGenre = null;
  applyMoodProfile(); // back to neutral until this track's mood lands
  buildup = 0;
  dropFlash = 0;

  // Resolve one dancing pixel actor per collaborator on the track (known groups
  // → branded looks/duos, everyone else → a deterministic procedural dancer).
  // SMTC usually reports only the primary artist, so we also mine the TITLE for
  // "(feat. X)" / "ft." credits and fold them in — that's how most collab tracks
  // expose their guests — giving more than one dancer when there really are more.
  if (window.ArtistSprites) {
    const resolved = window.ArtistSprites.actorsFor(enrichArtist(track.artist || '', track.title || ''));
    spriteActors = resolved.actors;
    artistLabel = resolved.label;
  }

  // Instant hash palette; recolours the whole background for this song.
  applyPalette(track.palette);

  // New song → drop the old backdrop photo + any leftover clones, and show the
  // glowing hero until lyrics (if any) start.
  artReady = false;
  artImage = null;
  artBlurred = null;
  artPalette = null;
  spriteClones = [];

  // Begin learning this song's beats afresh; the stored map (if any) arrives via
  // the `beatmap` event that main sends right after this one.
  if (window.Tempo) window.Tempo.reset();   // a new song has its own tempo
  // An empty map for this track; the stored one (if any) arrives via `heatmap`
  // right after and replaces it, provided the track lengths agree.
  if (window.HeatMap) {
    window.HeatMap.start(track.durationMs || 0);
    // The previous song's measured boundaries are confidently wrong here, not
    // merely stale — worse than the energy-tier fallback they replaced.
    if (window.HeatMap.setSections) window.HeatMap.setSections(null);
  }
  // Same reasoning for the loudness correction: unmeasured is 1, not whatever
  // the last song needed.
  if (window.AudioReactive && window.AudioReactive.setLoudnessGain) {
    window.AudioReactive.setLoudnessGain(1);
  }
  anticipation = 0;                         // nothing is known about this song yet
  anticipationToPeakMs = 0;
  if (window.BeatMap) {
    window.BeatMap.load(null);
    window.BeatMap.startRecording();
  }
  updateHero();
});

/* A learned beat map for the current song (null on first listen). Played back when
   live audio capture is off, so drops/kicks fire — and anticipate — from memory. */
window.player.onBeatmap((data) => {
  if (!window.BeatMap) return;
  if (!isForCurrentTrack(data.track)) return;
  window.BeatMap.load(data.beatmap || null);
});

/*
  The learned energy arc for the current song, restored from disk.

  Without this the heat map was rebuilt from nothing on every track change and
  discarded on exit, so the mode could only ever show the play you were in the
  middle of — the whole premise ("play it again and the shape is already known")
  silently did not hold, and neither did anything reading the map forwards.

  `start` has already made an empty map for the track that is actually playing,
  so `load` rejecting a mismatch (a different edit of the same song) leaves the
  song learning itself rather than drawing a confident, wrong arc.
*/
window.player.onHeatmap((data) => {
  if (!window.HeatMap) return;
  if (!isForCurrentTrack(data.track)) return;
  /*
    A null payload means "nothing stored for this song", which is NOT the same
    as "forget the map" — `load(null)` clears, and clearing here would wipe the
    empty map `start` just made and leave the track unable to learn anything at
    all. That is the exact failure this whole change exists to fix, so the first
    listen of every song must fall through untouched.

    Idle still clears deliberately, by calling load(null) itself.
  */
  if (!data.heatmap) return;
  window.HeatMap.load(data.heatmap);
});

/* Cover art + richer artist credit fetched in the main process. */
window.player.onArtwork((data) => {
  if (!isForCurrentTrack(data.track)) return;
  // Every source came back empty (artwork_cmds.rs emits `missing`).
  if (data.missing) { missingNudge.show('cover'); return; }
  missingNudge.hide('cover');
  if (data.artwork) loadArtImage(data.artwork);
  maybeEnrichArtists(data.artistName);
  // Whether this cover was hand-picked, so the ▣ chip can say so and the
  // picker can mark the right tile.
  artworkChosen = Boolean(data.chosen);
  if (els.posterBtn) {
    els.posterBtn.setAttribute('aria-pressed', String(artworkChosen && !els.poster.hidden));
    els.posterBtn.title = artworkChosen
      ? 'Cover art — using your pick'
      : 'Cover art — pick a different one';
  }
  updateHero();
});

window.player.onTick((state) => {
  // Drives the now-playing indicator's animation. Toggled through a class on
  // the body rather than inline styles so the CSS owns the whole look, and
  // written only on a real change to avoid a style recalc every tick.
  if (state.status !== playbackStatus) {
    document.body.classList.toggle('is-playing', state.status === 'Playing');
  }
  playbackStatus = state.status;
  anchorPositionMs = state.positionMs ?? 0;
  anchorAt = performance.now();
  if (state.durationMs) durationMs = state.durationMs;
  maybeShowCaptureNudge(anchorPositionMs);
});

/* Sentiment-driven graphics: recolour + re-pace the visuals to the song's mood. */
/* Arrives after the lyrics, because it is an LLM pass and the words must not
   wait for it. The dancers rotate until it lands, then stop rotating. */
window.player.onAttribution((payload) => {
  if (!isForCurrentTrack(payload.track)) return;
  setAttribution({ artists: payload.artists, singers: payload.singers });
  /*
    Announce a successful multi-singer attribution once, briefly. This is the
    only feature that runs off a live model and it otherwise lands invisibly —
    the dancer on the mic just starts being right — so a single play could never
    confirm it fired. Naming the singers the model actually assigned turns that
    play into proof. Silent for a one-name credit (nothing was disambiguated).
  */
  const names = Array.isArray(payload.artists) ? payload.artists.filter(Boolean) : [];
  const assigned = Array.isArray(payload.singers)
    ? new Set(payload.singers.filter((i) => Number.isInteger(i) && i >= 0)).size
    : 0;
  if (names.length >= 2 && assigned >= 2) {
    setStatus(`singers identified — ${names.slice(0, 3).join(', ')}`);
  }
});

window.player.onMood((data) => {
  if (!isForCurrentTrack(data.track)) return;
  applyPalette(data.palette);
  if (typeof data.energy === 'number') baseEnergy = data.energy;
  currentMood = data.mood || null;
  applyMoodProfile();
  if (currentMood) setStatus(currentMood);
  /*
    Re-derive the look now that mood is actually known. At the moment a
    track starts, applyLookForTrack already ran with whatever mood was known
    THEN — usually none, since mood resolves asynchronously after lyrics do.
    A no-op for an overridden track (applyLookForTrack checks that first) and
    for a track whose mood-biased pick happens to match what was already
    showing. When it does change something, the existing per-frame preset
    reconciliation (see drawBackdrop) already crossfades a changed presetId
    smoothly — the same path the FPS governor's substitution uses — so this
    doesn't need its own transition logic.
  */
  applyLookForTrack(currentTrack);
});

window.player.onGenre((data) => {
  if (!isForCurrentTrack(data.track)) return;
  currentGenre = data.genre || null;
  // Re-derive the look now that genre is actually known — same reasoning as
  // onMood just above: the first pick at track-start ran with whatever was
  // known THEN (usually neither mood nor genre, both resolve async after
  // lyrics). A no-op for an overridden track or a pick genre doesn't change;
  // otherwise the existing per-frame crossfade handles the transition.
  applyLookForTrack(currentTrack);
  // Refresh the library card in place if the panel happens to be open while
  // this resolves — a live-playing song's card is the one most likely to be
  // looked at right now, and otherwise it would show blank until reopened.
  if (els.library && !els.library.hidden) refreshSyncedList();
});

/**
 * Derive the visual profile from the current mood + energy and expose its key
 * to CSS. The renderer folds `moodProfile.motion` / `.flicker` into the motion
 * it already computes each frame; the `data-mood` attribute lets the stylesheet
 * tune anything CSS owns (glow weight, wash) per character.
 */
function applyMoodProfile() {
  moodProfile = window.MoodProfile
    ? window.MoodProfile.profileFor(currentMood, baseEnergy)
    : moodProfile;
  document.body.dataset.mood = moodProfile.key;
}

window.player.onLyrics((payload) => {
  if (!isForCurrentTrack(payload.track)) return;
  cuesLatin = payload.cues || [];
  cuesDevanagari = payload.cuesDevanagari || null;
  transliterationAvailable = Boolean(payload.transliterationAvailable);
  translationAvailable = Boolean(payload.translationAvailable);
  plainLyricsAvailable = Boolean(payload.plainAvailable);

  // LRCLIB often reports the full artist credit even when SMTC gave just the
  // primary — fold any extra collaborators in so each gets a dancer.
  if (payload.source && payload.source.artistName) maybeEnrichArtists(payload.source.artistName);

  // Both a manual .lrc import and a hand-picked search result are the same
  // thing from here on — someone overrode the automatic match — so either
  // source name puts the Import chip into its "revert to automatic" state.
  const sourceName = payload.source && payload.source.name;
  manualLyricsActive = sourceName === 'manual' || sourceName === 'search';
  if (els.importLyricsBtn) {
    els.importLyricsBtn.setAttribute('aria-pressed', String(manualLyricsActive));
    els.importLyricsBtn.title = manualLyricsActive
      ? 'A manual lyric override is active — click to go back to automatic lyrics'
      : 'Import a .lrc file for this song';
  }

  /* Applied after the enrichment above, which can add dancers: the mapping is
     from credited names to actors, so it has to see the final cast. */
  setAttribution(payload.attribution || null);

  switch (payload.status) {
    case 'searching': setJob('lyrics', 'finding lyrics'); setStatus('finding lyrics…'); break;
    case 'not-found':
      setJob('lyrics', null);
      setStatus(payload.plainAvailable ? 'lyrics found — timing needed' : 'no synced lyrics found');
      clearColumn();
      missingNudge.show('lyrics');
      // Nothing to show this play — start listening so Whisper can transcribe
      // the song at the end and have it ready for every play after.
      beginTranscriptionListen();
      break;
    case 'error': setJob('lyrics', null); setStatus('lyric lookup failed'); clearColumn(); break;
    case 'network-error':
      // LRCLIB never answered — not the same as the song having no lyrics.
      // Main re-runs the lookup on its own while `retrying`; after that the
      // manual search (/) is how to ask again.
      clearColumn();
      if (payload.retrying) {
        setJob('lyrics', 'waiting for the lyrics server');
        setStatus(`can't reach the lyrics server — retrying in ${payload.retryInS || 10}s…`);
      } else {
        setJob('lyrics', null);
        setStatus("can't reach the lyrics server — check your connection, then press / to search");
        missingNudge.show('lyrics');
        // Same fallback as a real miss: let Whisper learn the song meanwhile.
        beginTranscriptionListen();
      }
      break;
    default:
      setStatus('');
      /*
        Lyrics arrived. Keep listening anyway when they have no word timings
        yet: the audio is what would turn correct line-level lyrics into
        word-level sync (align::align_lyrics in the Rust backend attaches
        real per-word timing to a line only when Whisper's word count for it
        matches the real lyric line's — a mishearing that merges/splits words
        leaves that line on the syllable-weighted estimate instead, which is
        the honest thing to do rather than guess), and it can only be
        captured while the song is actually playing. Main decides at the end
        whether to spend a Whisper pass on it; this side just makes sure the
        audio exists.

        Costs nothing when the user has not enabled audio capture — the
        recorder taps that same stream and simply declines to start without it.
        Once a song has word timings, they are cached, so this happens once per
        song rather than on every play.
      */
      if (payload.status === 'ok' && !payload.hasWordTimings) beginTranscriptionListen();
      else stopTranscriptionListen();
      // Confirm measured word-level sync once, so a live play proves the
      // record→align→cache→replay cycle completed rather than leaving it
      // ambiguous against the estimate the wipe also runs on.
      if (payload.status === 'ok' && payload.hasWordTimings
          && cuesLatin.some((c) => Array.isArray(c.words) && c.words.length > 0)) {
        setStatus('word-sync active');
      }
  }
  if (payload.status !== 'searching' && !(payload.status === 'network-error' && payload.retrying)) setJob('lyrics', null);
  if (payload.status === 'ok') { showSourceBadge(payload.origin); missingNudge.hide('lyrics'); }
  applyScript();
  refreshButtons();
  updateHero();
});

/**
 * Badge where the current lyrics loaded from, so a preloaded (offline/instant)
 * hit is visible proof the pre-sync/cache paid off.
 * @param {'memory'|'disk'|'network'|undefined} origin
 */
function showSourceBadge(origin) {
  if (!els.source) return;
  const map = {
    disk: { text: '⚡ preloaded', title: 'Loaded instantly from the on-disk cache (offline)' },
    memory: { text: '⚡ cached', title: 'Reused from this session — no re-fetch' },
    network: { text: '↓ fetched', title: 'Fetched from the network just now' },
    manual: { text: '✎ imported', title: 'Loaded from a .lrc file you picked' },
  };
  const info = map[origin];
  if (!info) { els.source.hidden = true; return; }
  els.source.textContent = info.text;
  els.source.title = info.title;
  els.source.hidden = false;
}

window.player.onTranslation((payload) => {
  if (!isForCurrentTrack(payload.track)) return;
  // Structural, not per-case: any state other than the in-flight one ends the
  // job, so a status we forget to handle can never leave a stale spinner up.
  if (payload.status !== 'translating') setJob('translate', null);
  switch (payload.status) {
    case 'translating': setJob('translate', 'translating'); setStatus('translating…'); break;
    case 'ok':
      cuesEnglish = payload.cues || null;
      setStatus('');
      updateTranslation(activeIndex);
      break;
    case 'skipped': setJob('translate', null); cuesEnglish = null; break;
    case 'error': setJob('translate', null); setStatus('translation failed'); break;
    default: break;
  }
  refreshButtons();
});

/*
  Overlay visibility. Main sends this on every show/hide (Ctrl+Alt+H, the tray,
  or anything added later). Because `backgroundThrottling` is off — required so
  the visuals keep moving while another app has focus — Chromium will not park
  us on its own, so hiding the window without this kept the entire visual stack
  drawing into a surface nobody could see. The loops keep their rAF alive and
  simply draw nothing, so resuming is instant and no state drifts.
*/
/*
  Display mode. Main owns the window geometry and tells us what it just became;
  the renderer's job is to look right at that size and to stop paying for what
  is no longer visible.
*/
/*
  Bar/strip are back (0.34.0) — a menu rather than a cycle button, since
  cycling meant landing on a half-finished mode by accident with no way to
  jump straight to the one you wanted. Every mode is one labelled click, and
  the current one stays marked (aria-checked). Ctrl+Alt+D cycles the same
  three from the keyboard, mainly for strip mode: it's deliberately
  click-through end to end (see apply_click_through in lib.rs), so the menu
  itself is unreachable once you're actually in it.

  Wallpaper stays its own toggle chip, not a fourth menu item — it has no
  "half-finished" problem a menu was meant to solve, it's just on or off, and
  it's orthogonal to the bar/strip/full cycle (see cycle_display_mode).
*/
const modeMenu = document.getElementById('mode-menu');

function markModeMenu() {
  if (!modeMenu) return;
  for (const item of modeMenu.querySelectorAll('.mode-menu__item')) {
    item.setAttribute('aria-checked', String(item.dataset.mode === displayMode));
  }
}

function openModeMenu() {
  if (!modeMenu) return;
  markModeMenu();
  modeMenu.hidden = false;
  document.body.classList.add('show-cursor');
  if (els.modeBtn) els.modeBtn.setAttribute('aria-expanded', 'true');
}

/*
  The More popover (PERF-UX.md U1).

  The chip bar carried nineteen unlabelled icons in one row on top of a
  visualiser. Five stay out — lyrics, audio, preset, display mode, library —
  plus the sync pair; everything else lives in here, grouped and labelled,
  because vertical space inside a popover is free in a way space along the bar
  is not.

  Follows the mode-menu's interaction contract (click outside, Escape,
  aria-expanded) and adds the one thing that menu is missing: focus returns to
  the trigger on close, so dismissing with Escape does not drop the caret on
  <body>.
*/
const moreBtn = document.getElementById('btn-more');
const moreMenu = document.getElementById('more-menu');

function closeMoreMenu(restoreFocus) {
  if (!moreMenu || moreMenu.hidden) return;
  moreMenu.hidden = true;
  moreMenu.classList.remove('more-menu--flip-right');
  if (moreBtn) {
    moreBtn.setAttribute('aria-expanded', 'false');
    if (restoreFocus) moreBtn.focus();
  }
}

function openMoreMenu() {
  if (!moreMenu) return;
  moreMenu.hidden = false;
  if (moreBtn) moreBtn.setAttribute('aria-expanded', 'true');
  // Keep it on screen. The trigger sits wherever the bar's contents put it,
  // and in bar mode the window is a fraction of the width it is in fullscreen.
  moreMenu.classList.remove('more-menu--flip-right');
  const box = moreMenu.getBoundingClientRect();
  if (box.right > window.innerWidth - 8) moreMenu.classList.add('more-menu--flip-right');
}

if (moreBtn && moreMenu) {
  moreBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (moreMenu.hidden) openMoreMenu(); else closeMoreMenu(false);
  });
  moreMenu.addEventListener('click', (e) => {
    // A toggle inside is still a toggle: flipping sprites or Lite should not
    // dismiss the menu, since those get flipped more than once in a row.
    e.stopPropagation();
    // ...but the ones that open a panel (Settings, pre-sync, cover art) would
    // otherwise leave this popover sitting on top of what they opened. Checked
    // after the handlers have run rather than by listing the buttons, so a
    // control added to the menu later gets the right behaviour for free.
    setTimeout(() => {
      if (anyPanelOpen()) closeMoreMenu(false);
    }, 0);
  });
  document.addEventListener('click', () => closeMoreMenu(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !moreMenu.hidden) closeMoreMenu(true);
  });
}

function closeModeMenu() {
  if (!modeMenu) return;
  modeMenu.hidden = true;
  if (els.modeBtn) els.modeBtn.setAttribute('aria-expanded', 'false');
}

if (els.modeBtn) {
  els.modeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (modeMenu && modeMenu.hidden) openModeMenu(); else closeModeMenu();
  });
}

if (modeMenu) {
  for (const item of modeMenu.querySelectorAll('.mode-menu__item')) {
    item.addEventListener('click', () => {
      window.player.setDisplayMode(item.dataset.mode);
      closeModeMenu();
    });
  }
  // Click anywhere else, or Esc, closes it.
  document.addEventListener('click', (e) => {
    if (!modeMenu.hidden && !modeMenu.contains(e.target) && e.target !== els.modeBtn) closeModeMenu();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modeMenu.hidden) closeModeMenu();
  });
}

/*
  U4: a real in-app keymap, plus '?' for the cheat sheet that lists it (see
  docs/PERF-UX.md U4). Deliberately a small set of high-value bindings, not
  all nineteen chips — the cheat sheet is what makes discovery work, not
  exhaustive coverage. `?` also has a chip inside More (btn-shortcuts) since a
  keyboard-only affordance is invisible to a first-time mouse user.
*/
function closeCheatsheet() {
  if (els.cheatsheet) els.cheatsheet.hidden = true;
  if (els.cheatsheetBackdrop) els.cheatsheetBackdrop.hidden = true;
}

function openCheatsheet() {
  if (!els.cheatsheet) return;
  els.cheatsheet.hidden = false;
  if (els.cheatsheetBackdrop) els.cheatsheetBackdrop.hidden = false;
}

if (els.cheatsheetBtn) els.cheatsheetBtn.addEventListener('click', openCheatsheet);
if (els.cheatsheetClose) els.cheatsheetClose.addEventListener('click', closeCheatsheet);
if (els.cheatsheetBackdrop) els.cheatsheetBackdrop.addEventListener('click', closeCheatsheet);

// The same panels that block the page in wallpaper mode (WALLPAPER_PANELS,
// below) also count as "already have the keyboard" here — welcome/whatsnew/
// model-consent/cheatsheet are the ones marked aria-modal="true".
const BLOCKING_MODALS = [els.welcome, els.whatsnew, els.modelConsent, els.cheatsheet, els.hindiPack, document.getElementById('setup')].filter(Boolean);

document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey) return; // global Ctrl+Alt hotkeys live in tray.rs, not here
  const target = document.activeElement;
  const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
  if (typing) return;
  if (BLOCKING_MODALS.some((el) => !el.hidden)) return;

  switch (e.key) {
    case '?':
      openCheatsheet();
      break;
    case 'l': case 'L':
      if (els.libraryBtn) els.libraryBtn.click();
      break;
    case '/':
      e.preventDefault(); // browsers use bare '/' for quick-find
      if (els.lyricSearchBtn) els.lyricSearchBtn.click();
      break;
    case 'k': case 'K':
      if (els.keyBtn) els.keyBtn.click();
      break;
    case 'p': case 'P':
      if (els.presetBtn) els.presetBtn.click();
      break;
    case 'v': case 'V':
      if (els.mdBtn) els.mdBtn.click();
      break;
    case 'b': case 'B':
      if (els.backdropBtn) els.backdropBtn.click();
      break;
    case 'd': case 'D':
      setDirector(!directorOn);
      break;
    default:
      return;
  }
});

if (els.wallpaperBtn) {
  els.wallpaperBtn.addEventListener('click', () => {
    window.player.setDisplayMode(displayMode === 'wallpaper' ? 'full' : 'wallpaper');
  });
}

/* Report path for AI-generated output (translation / transliteration / mood),
   required by Microsoft Store policy 11.16. Tries to open a prefilled email,
   but mailto: only does anything if the user has a desktop mail client
   registered — plenty of people just use Gmail in a browser and have none.
   So it ALSO copies the address to the clipboard on every click: whichever
   of the two actually lands, the user ends up with what they need to send a
   report, rather than the button silently doing nothing for them. */
{
  const reportBtn = document.getElementById('keybox-report');
  const reportStatus = document.getElementById('keybox-report-status');
  if (reportBtn) {
    reportBtn.addEventListener('click', () => {
      const email = 'dhruvchoudhary306@gmail.com';
      const subject = 'Lyric Overlay — report AI-generated content';
      const body = [
        'Feature (translation / transliteration / mood):',
        'Song:',
        'What was inappropriate:',
        '',
      ].join('\n');
      try {
        location.href = 'mailto:' + email + '?subject=' +
          encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      } catch (e) { /* clipboard fallback below still fires */ }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).catch(() => {});
        if (reportStatus) {
          reportStatus.textContent =
            'Opening your mail app… if nothing happens, the address is copied — paste it into any email: ' + email;
        }
      } else if (reportStatus) {
        reportStatus.textContent = 'Report inappropriate AI output to ' + email;
      }
    });
  }
}

/* Crash/error log — reveals crash.log (see crashlog.rs) in the file manager
   so it can be attached by hand to an email using the report flow above.
   Local-only; this button doesn't send anything anywhere either. */
{
  const crashBtn = document.getElementById('keybox-crashlog');
  const crashStatus = document.getElementById('keybox-crashlog-status');
  if (crashBtn && window.player && window.player.openCrashLog) {
    crashBtn.addEventListener('click', async () => {
      crashBtn.disabled = true;
      try {
        const res = await window.player.openCrashLog();
        if (crashStatus) {
          crashStatus.textContent = res && res.status === 'ok'
            ? 'opened — attach crash.log to a bug report email'
            : (res && res.message) || 'could not open the log folder';
        }
      } finally {
        crashBtn.disabled = false;
      }
    });
  }
}

/* Clear listening history (stats.rs) — a real record of what's been played,
   kept unlimited locally, so this is its explicit reversal. No confirm
   dialog: the button's own label already says exactly what it does, and the
   Settings panel is not a place a click lands by accident. */
{
  const clearBtn = document.getElementById('keybox-clear-history');
  const clearStatus = document.getElementById('keybox-clear-history-status');
  if (clearBtn && window.player && window.player.clearListeningHistory) {
    clearBtn.addEventListener('click', async () => {
      clearBtn.disabled = true;
      try {
        await window.player.clearListeningHistory();
        if (clearStatus) clearStatus.textContent = 'cleared';
      } catch {
        if (clearStatus) clearStatus.textContent = 'could not clear history';
      } finally {
        clearBtn.disabled = false;
      }
    });
  }
}

/* Erase all my data (erase.rs). Two clicks, unlike Clear my history: this
   one also takes API keys, downloaded models and every setting, and can't be
   undone. The WebView's own storage is cleared here first — the Rust side
   can't reach it while this page is alive — then the backend marks the data
   and restarts into the wipe. */
{
  const eraseBtn = document.getElementById('keybox-erase-all');
  const eraseStatus = document.getElementById('keybox-erase-all-status');
  let armed = null;
  if (eraseBtn && window.player && window.player.eraseAllLocalData) {
    eraseBtn.addEventListener('click', async () => {
      if (!armed) {
        eraseBtn.textContent = '⚠ Click again to erase and restart';
        armed = setTimeout(() => { armed = null; eraseBtn.textContent = '⚠ Erase everything…'; }, 5000);
        return;
      }
      clearTimeout(armed);
      armed = null;
      eraseBtn.disabled = true;
      if (eraseStatus) eraseStatus.textContent = 'erasing…';
      try { localStorage.clear(); } catch {}
      try { sessionStorage.clear(); } catch {}
      try {
        if (window.caches) for (const k of await caches.keys()) await caches.delete(k);
      } catch {}
      try {
        if (indexedDB.databases) {
          for (const db of await indexedDB.databases()) if (db.name) indexedDB.deleteDatabase(db.name);
        }
      } catch {}
      try {
        await window.player.eraseAllLocalData(); // restarts on success
      } catch {
        eraseBtn.disabled = false;
        if (eraseStatus) eraseStatus.textContent = 'could not erase';
      }
    });
  }
  const privacyBtn = document.getElementById('keybox-privacy');
  if (privacyBtn && window.player && window.player.openPrivacyPolicy) {
    privacyBtn.addEventListener('click', () => { window.player.openPrivacyPolicy().catch(() => {}); });
  }
}

/* Remote crash reporting toggle — opt-in, off by default (see crashlog.rs /
   web/worker/src/worker.js). Source of truth is the persisted pref, read
   back via getPrefs() on load rather than assumed on, same caution as the
   autostart toggle just below. */
{
  const remoteBtn = document.getElementById('keybox-crash-remote');
  if (remoteBtn && window.player && window.player.getPrefs && window.player.setCrashReporting) {
    const paint = (on) => {
      remoteBtn.setAttribute('aria-pressed', String(on));
      remoteBtn.textContent = on ? 'On' : 'Off';
    };
    window.player.getPrefs().then((p) => paint(Boolean(p && p.crashReportingEnabled))).catch(() => {});
    remoteBtn.addEventListener('click', async () => {
      const next = remoteBtn.getAttribute('aria-pressed') !== 'true';
      paint(next);
      remoteBtn.disabled = true;
      try {
        await window.player.setCrashReporting(next);
      } finally {
        remoteBtn.disabled = false;
      }
    });
  }
}

/* Launch-on-startup toggle. Source of truth is the OS itself (registry Run
   key via tauri-plugin-autostart) rather than a local pref, so the label is
   read back from get_autostart() on load instead of assumed. On the Store
   build both commands are no-ops that always report `false` — Store apps
   declare startup via the AppX manifest instead — so the button silently
   does nothing there rather than lying about the state. */
{
  const autostartBtn = document.getElementById('keybox-autostart');
  if (autostartBtn && window.player && window.player.getAutostart) {
    const paint = (on) => {
      autostartBtn.setAttribute('aria-pressed', String(on));
      autostartBtn.textContent = on ? 'On' : 'Off';
    };
    window.player.getAutostart().then(paint).catch(() => {});
    autostartBtn.addEventListener('click', async () => {
      const next = autostartBtn.getAttribute('aria-pressed') !== 'true';
      autostartBtn.disabled = true;
      try {
        const ok = await window.player.setAutostart(next);
        paint(ok ? next : !next);
      } finally {
        autostartBtn.disabled = false;
      }
    });
  }
}

/* MilkDrop quality + frame-rate cap. Renderer-only preferences (localStorage,
   like liteMode/backdropLevel) rather than backend-persisted — cosmetic/perf
   knobs that never need to survive outside this machine's browser storage.
   Read localStorage directly for the initial value here rather than the
   mdQuality/fpsCap variables — this code runs before the bootstrap block
   further down restores them, so the variables would still be at their
   just-declared defaults at this point. */
{
  const qualitySelect = document.getElementById('keybox-md-quality');
  if (qualitySelect) {
    const saved = localStorage.getItem('mdQuality');
    qualitySelect.value = saved && (saved === 'auto' || saved in MD_QUALITY_SCALE) ? saved : 'auto';
    qualitySelect.addEventListener('change', () => {
      mdQuality = qualitySelect.value;
      try { localStorage.setItem('mdQuality', mdQuality); } catch { /* ignore */ }
    });
  }

  const intensitySelect = document.getElementById('keybox-intensity');
  if (intensitySelect) {
    intensitySelect.value = visIntensity;
    intensitySelect.addEventListener('change', () => {
      visIntensity = intensitySelect.value in VIS_INTENSITY ? intensitySelect.value : 'max';
      try { localStorage.setItem('visIntensity', visIntensity); } catch { /* ignore */ }
    });
  }

  const fpsSelect = document.getElementById('keybox-fps-cap');
  if (fpsSelect) {
    const saved = localStorage.getItem('fpsCap');
    fpsSelect.value = saved && saved in FPS_CAP_MS ? saved : '60';
    fpsSelect.addEventListener('change', () => {
      fpsCap = fpsSelect.value;
      try { localStorage.setItem('fpsCap', fpsCap); } catch { /* ignore */ }
    });
  }
}

/* Whisper transcription language. The backend (get/set-transcribe-config) has
   existed since the Tauri port; this is the first UI control for it — until
   now `whisperLanguage` could only be set by hand-editing settings.json, and
   omitting it silently mistranscribes non-English vocals as English. */
{
  const langSelect = document.getElementById('keybox-whisper-lang');
  if (langSelect && window.player && window.player.getTranscribeConfig) {
    window.player.getTranscribeConfig().then((cfg) => {
      langSelect.value = (cfg && cfg.language) || '';
    }).catch(() => {});
    langSelect.addEventListener('change', () => {
      window.player.setTranscribeConfig({ language: langSelect.value }).catch(() => {});
    });
  }

  const viBtn = document.getElementById('keybox-vocal-isolation');
  if (viBtn && window.player && window.player.getTranscribeConfig) {
    const paint = (on) => {
      viBtn.setAttribute('aria-pressed', String(on));
      viBtn.textContent = on ? 'On' : 'Off';
    };
    window.player.getTranscribeConfig().then((cfg) => paint(Boolean(cfg && cfg.vocalIsolation))).catch(() => {});
    viBtn.addEventListener('click', () => {
      const next = viBtn.getAttribute('aria-pressed') !== 'true';
      paint(next);
      transcribeCfg.vocalIsolation = next;
      window.player.setTranscribeConfig({ vocalIsolation: next }).catch(() => {});
    });
  }
}

/*
  The compact-mode controls. They delegate to the same handlers the HUD chips
  use rather than duplicating the logic — a second implementation of "nudge the
  sync" is a second thing to keep in step with the offset store.
*/
if (els.ccEarlier) els.ccEarlier.addEventListener('click', () => els.syncEarlierBtn.click());
if (els.ccLater) els.ccLater.addEventListener('click', () => els.syncLaterBtn.click());
if (els.ccTranslate) els.ccTranslate.addEventListener('click', () => els.translateBtn.click());

// The always-visible top-right toggles drive the same handlers as the HUD chips.
if (els.ttScript) els.ttScript.addEventListener('click', () => els.scriptBtn.click());
if (els.ttTranslate) els.ttTranslate.addEventListener('click', () => els.translateBtn.click());

/* --------------------------------------------- wallpaper pointer forwarding */
/*
  In wallpaper mode this window is a child of the desktop, and Windows sends
  clicks in that region to Progman's icon view rather than to us. Without this,
  wallpaper mode would be visuals and nothing else: no chips, no library, no
  preset browser.

  Main polls the cursor and the button (see startPointerForwarding) and sends
  coordinates; here they become real events on whatever element is under them.
  `elementFromPoint` is what makes this honest — the same element the user is
  pointing at gets the same event it would have got, so nothing downstream
  needs to know the input arrived by a different road.
*/
let wallpaperHover = null;

if (window.player.onWallpaperPointer) {
  window.player.onWallpaperPointer(({ x, y, clicked }) => {
    if (displayMode !== 'wallpaper') return;

    /* The HUD hides itself until the mouse moves, and that listener is on
       document — so this has to be a real event, not a flag. */
    document.dispatchEvent(new MouseEvent('mousemove', {
      clientX: x, clientY: y, bubbles: true,
    }));

    const el = document.elementFromPoint(x, y);
    if (el !== wallpaperHover) {
      // Hover state drives the preset cards' mark buttons and every chip's
      // highlight; without enter/leave they would all stay lit at once.
      if (wallpaperHover) {
        wallpaperHover.dispatchEvent(new MouseEvent('mouseleave', { clientX: x, clientY: y }));
      }
      if (el) el.dispatchEvent(new MouseEvent('mouseenter', { clientX: x, clientY: y }));
      wallpaperHover = el;
    }
    if (el) {
      el.dispatchEvent(new MouseEvent('mousemove', {
        clientX: x, clientY: y, bubbles: true,
      }));
    }

    if (clicked && el) {
      /* Focus first, because several controls read document.activeElement —
         the preset browser's key handling in particular. */
      if (typeof el.focus === 'function') el.focus();
      el.dispatchEvent(new MouseEvent('click', {
        clientX: x, clientY: y, bubbles: true, cancelable: true,
      }));
    }
  });
}

/*
  Surface the wallpaper window while a scrollable panel is open.

  Forwarded input covers clicks and hover but not the wheel, so the preset
  browser and the library — which scroll — could be opened in wallpaper mode
  but not used. Rather than forward yet more event types (wheel needs a global
  hook the main process deliberately avoids), the window briefly lifts to the
  foreground while a panel is open and settles back behind the desktop when it
  closes. Main does the lifting; this just tells it when a panel is up.

  A MutationObserver on the panels' `hidden` attribute keeps it in step no
  matter which of the many open/close paths fired, without hooking each one.
*/
// moreMenu is in here too: in wallpaper mode the window sits behind the
// desktop icons, and a panel only becomes clickable once this reports one is
// open. Leaving the More popover out would render it and let nothing in it be
// pressed — the exact bug 0.22.0 hit with the other panels.
const WALLPAPER_PANELS = [
  els.mdPanel, els.library, els.poster, els.keybox, els.presync, els.lyricSearch, els.modelConsent, els.hindiPack, els.cheatsheet, els.songInfo, els.similar, moreMenu,
].filter(Boolean);

/* ------------------------------------------------------------ Hindi pack */
/*
  The offline Hindi pack (src-tauri/src/hindi.rs). अ works without it; the pack
  makes rarer words spell right. Offered once per launch until it is either
  downloaded or declined with "Don't ask again", and always reachable from
  Settings → Hindi. The offer waits for the welcome/what's-new cards so a first
  launch never stacks two dialogs.
*/
{
  const dialog = els.hindiPack;
  const backdrop = document.getElementById('hindi-pack-backdrop');
  const ask = document.getElementById('hindi-pack-ask');
  const progress = document.getElementById('hindi-pack-progress');
  const settingsBtn = document.getElementById('keybox-hindi-pack');
  const settingsStatus = document.getElementById('keybox-hindi-status');
  let installed = false;
  let busy = false;
  let downloadBytes = 0;

  const closeDialog = () => {
    if (dialog) dialog.hidden = true;
    if (backdrop) backdrop.hidden = true;
  };

  const show = (text) => {
    if (settingsStatus) settingsStatus.textContent = text;
    if (progress) { progress.hidden = !text; progress.textContent = text; }
  };

  const refreshButton = () => {
    if (!settingsBtn) return;
    settingsBtn.disabled = busy;
    settingsBtn.textContent = installed ? 'Remove' : `Download${downloadBytes ? ` (${humanBytes(downloadBytes)})` : ''}`;
  };

  const startDownload = async () => {
    if (busy) return;
    busy = true;
    refreshButton();
    if (ask) ask.hidden = true;
    show('Starting download…');
    await window.player.hindiPackDownload();
  };

  window.player.onHindiPack((data) => {
    if (!data) return;
    if (data.stage === 'downloading') {
      busy = true;
      show(`Downloading… ${data.percent || 0}%`);
    } else if (data.stage === 'building') {
      show('Building the word list…');
    } else if (data.stage === 'done') {
      busy = false;
      installed = true;
      show(`Installed — ${Number(data.words || 0).toLocaleString()} words.`);
      setTimeout(closeDialog, 1600);
      // Re-spell the song on screen with the bigger dictionary.
      if (script === 'devanagari') {
        window.player.setScript('devanagari').then((res) => {
          if (res && res.status === 'ok' && Array.isArray(res.cues)) { cuesDevanagari = res.cues; applyScript(); }
        });
      }
    } else if (data.stage === 'error') {
      busy = false;
      show(`Download failed: ${data.message || 'unknown error'}. Try again from Settings → Hindi.`);
      if (ask) ask.hidden = false;
    }
    refreshButton();
  });

  if (settingsBtn) {
    settingsBtn.addEventListener('click', async () => {
      if (installed) {
        if (await window.player.hindiPackRemove()) {
          installed = false;
          show('Removed. अ still works with the built-in words.');
        }
        refreshButton();
      } else {
        startDownload();
      }
    });
  }

  const yes = document.getElementById('hindi-pack-yes');
  const later = document.getElementById('hindi-pack-later');
  const never = document.getElementById('hindi-pack-never');
  if (yes) yes.addEventListener('click', startDownload);
  if (later) later.addEventListener('click', closeDialog);
  if (never) never.addEventListener('click', () => {
    try { localStorage.setItem('hindiPackPrompt', 'never'); } catch { /* ignore */ }
    closeDialog();
  });

  const offer = (tries) => {
    if (installed || busy || !dialog) return;
    let declined = null;
    try { declined = localStorage.getItem('hindiPackPrompt'); } catch { /* ignore */ }
    if (declined === 'never') return;
    // Another dialog is up (first-run welcome, what's new): look again later.
    if (BLOCKING_MODALS.some((el) => el !== dialog && !el.hidden)) {
      if (tries < 40) setTimeout(() => offer(tries + 1), 3000);
      return;
    }
    if (ask) ask.hidden = false;
    show('');
    dialog.hidden = false;
    if (backdrop) backdrop.hidden = false;
  };

  window.player.hindiPackStatus().then((st) => {
    installed = Boolean(st && st.installed);
    downloadBytes = (st && st.downloadBytes) || 0;
    refreshButton();
    if (installed) show('Installed.');
    else setTimeout(() => offer(0), 4000);
  });
}

function anyPanelOpen() {
  return WALLPAPER_PANELS.some((el) => !el.hidden);
}

function syncWallpaperInteract() {
  if (!window.player.wallpaperInteract) return;
  window.player.wallpaperInteract(displayMode === 'wallpaper' && anyPanelOpen());
}

if (WALLPAPER_PANELS.length) {
  const panelObserver = new MutationObserver(syncWallpaperInteract);
  for (const el of WALLPAPER_PANELS) {
    panelObserver.observe(el, { attributes: true, attributeFilter: ['hidden'] });
  }
}

window.player.onDisplayMode(({ mode, insets }) => {
  displayMode = mode || 'full';

  /*
    In wallpaper mode the window fills the whole display so the visuals run edge
    to edge — which put the HUD, which lives along the bottom, underneath the
    taskbar. Invisible, and unclickable too: a cursor over the taskbar is not
    over the desktop, so forwarded input correctly refuses to fire there.

    The window keeps its full-bleed bounds and the CONTROLS move instead.
  */
  const inset = (insets && displayMode === 'wallpaper') ? insets : { top: 0, right: 0, bottom: 0, left: 0 };
  const root = document.documentElement.style;
  root.setProperty('--shell-bottom', `${inset.bottom || 0}px`);
  root.setProperty('--shell-top', `${inset.top || 0}px`);
  root.setProperty('--shell-left', `${inset.left || 0}px`);
  root.setProperty('--shell-right', `${inset.right || 0}px`);

  if (els.wallpaperBtn) els.wallpaperBtn.setAttribute('aria-pressed', String(displayMode === 'wallpaper'));
  if (els.modeBtn) els.modeBtn.setAttribute('aria-pressed', String(displayMode === 'bar' || displayMode === 'strip'));
  markModeMenu();
  /* Wallpaper draws the full layout — it IS the desktop, so there is as much
     room as fullscreen. It is not compact, and must not take the compact path
     that tears the GPU surfaces out of the page. */
  document.body.classList.toggle('mode-wallpaper', displayMode === 'wallpaper');
  // The generic .mode-compact rules (isCompact(), below) are shared by both;
  // these two differentiate the floating-panel bar look from the edge-strip
  // look — restoring them is what actually makes the menu's choice visible,
  // since size_overlay resizing the window alone says nothing about which
  // compact layout to use.
  document.body.classList.toggle('mode-bar', displayMode === 'bar');
  document.body.classList.toggle('mode-strip', displayMode === 'strip');
  document.body.classList.toggle('mode-compact', isCompact());

  /* Leaving wallpaper with a panel still open must not leave the window stuck
     surfaced; re-evaluate against the new mode. */
  syncWallpaperInteract();

  if (isCompact()) {
    /*
      Take both GPU surfaces and the 2D canvas out of the page.

      Hiding them is not enough and never was: an untouched full-screen canvas
      is still a compositor layer blended into every frame, and the MilkDrop
      frame keeps its WebGL2 context, render targets and compiled preset
      resident until it is actually reloaded. In a 54px window that is the
      entire cost of fullscreen for none of the picture.
    */
    if (window.MilkDrop) window.MilkDrop.destroy();
    if (els.milkdrop) els.milkdrop.hidden = true;
    if (activeEngine === 'isf') stopShaderEngine();   // same reasoning: free the context
    document.body.classList.remove('engine-milkdrop', 'engine-gpu');
    activeEngine = 'swirl';
    els.swirl.style.display = 'none';
    els.canvas.style.display = 'none';
    swirlHidden = true;
    canvasHidden = true;
  } else {
    els.swirl.style.display = '';
    els.canvas.style.display = '';
    swirlHidden = false;
    canvasHidden = false;
    swirlScale = 0;          // re-issue a resize at the new window size
    resizeCanvas();
  }
});

/* Shared by onVisibility and onWallpaperPower below: two independent gates
   feed canRender(), so either one clearing can be the transition that makes
   rendering possible again — whichever it is, do the same restart. */
function resumeRenderingIfNeeded(wasRendering) {
  if (wasRendering || !canRender()) return;
  // Forget the timestamps from before the pause so the first frame back does
  // not see a multi-minute dt and jump every animation forward.
  lastBackNow = 0;
  lastFrameAt = 0;
  lastDrawnAt = 0;
  // Both loops stopped rescheduling themselves while parked (see frame() and
  // drawBackdrop()) — kick them back off now that there's something to draw.
  requestAnimationFrame(drawBackdrop);
  requestAnimationFrame(frame);
}

window.player.onVisibility(({ visible }) => {
  const wasRendering = canRender();
  overlayVisible = visible !== false;
  resumeRenderingIfNeeded(wasRendering);
});

/* Wallpaper mode auto-paused/resumed by the backend's battery/lock/fullscreen
   watcher (see start_power_watcher in lib.rs). `reason` is informational —
   surfaced on the wallpaper chip's title so a "why did this stop" question
   has an answer, but the render-loop gate itself doesn't care which reason. */
window.player.onWallpaperPower(({ suspended, reason }) => {
  const wasRendering = canRender();
  wallpaperSuspended = Boolean(suspended);
  if (els.wallpaperBtn) {
    els.wallpaperBtn.title = wallpaperSuspended
      ? `Desktop wallpaper mode — paused (${reason || 'power saving'})`
      : 'Desktop wallpaper mode — visuals run behind your icons (Ctrl+Alt+M)';
  }
  resumeRenderingIfNeeded(wasRendering);
});

/* Overlay mode (full/bar/strip) auto-paused/resumed by the backend's lock/
   fullscreen/occlusion watcher, plus an independent battery bit (see
   start_power_watcher's overlay branch in watchers.rs, PERF-UX.md P2).
   Battery never pauses — it throttles to Lite mode instead, since the user
   deliberately opened this visualiser. */
window.player.onOverlayPower(({ paused, onBattery }) => {
  const wasRendering = canRender();
  overlayPaused = Boolean(paused);
  resumeRenderingIfNeeded(wasRendering);
  applyBatteryThrottle(Boolean(onBattery));
});

/* Auto-engage Lite mode on battery, and auto-revert it on AC restore — but
   only the part of the state this function itself set. liteModeAutoBattery
   tracks that distinction, and the perfBtn click handler clears it on any
   manual click so a user's own choice, in either direction, always wins from
   then on. onOverlayPower only fires when onBattery actually changes (the
   Rust side is edge-triggered), so this never fights a manual click made
   mid-battery-session. */
function applyBatteryThrottle(onBattery) {
  if (onBattery && !liteMode) {
    liteMode = true;
    liteModeAutoBattery = true;
    els.perfBtn.setAttribute('aria-pressed', 'true');
    resizeCanvas();
    setStatus('On battery — switched to Lite mode. Click the Lite chip to turn it off.');
  } else if (!onBattery && liteModeAutoBattery) {
    liteMode = false;
    liteModeAutoBattery = false;
    els.perfBtn.setAttribute('aria-pressed', 'false');
    resizeCanvas();
  }
}

window.player.onIdle(() => {
  flushBeatmap();                 // persist the last song's learned beats
  flushHeatmap();                 // ...and its energy arc
  flushTranscription();           // playback stopped — the song is over, so learn it
  if (window.Tempo) window.Tempo.reset();
  if (window.BeatMap) window.BeatMap.load(null);
  if (window.HeatMap) window.HeatMap.load(null);
  anticipation = 0;
  currentTrack = null;
  cuesLatin = [];
  cuesDevanagari = null;
  cuesEnglish = null;
  cues = [];
  spriteActors = [];
  spriteClones = [];
  artReady = false;
  artImage = null;
  artBlurred = null;
  buildup = 0;
  dropFlash = 0;
  clearColumn();
  setStatus('nothing playing');
  els.title.textContent = '';
  els.artist.textContent = '';
  document.body.classList.remove('is-playing');
  els.progressFill.style.width = '0%';
  lastProgressPct = -1;
  updateHero();
});

/** Current lyric-sync offset for this track (ms); mirrored from the main store. */
let currentOffsetMs = 0;
const OFFSET_STEP_MS = 100;

/** Update the offset chip label and the local mirror. */
function applyOffsetLabel(value) {
  currentOffsetMs = value || 0;
  els.offset.textContent = currentOffsetMs === 0
    ? 'in sync'
    : `offset ${currentOffsetMs > 0 ? '+' : ''}${currentOffsetMs}ms`;
}

/** Set an absolute offset via main and reflect the value it returns. */
async function setSyncOffset(valueMs) {
  try {
    const result = await window.player.setOffset(valueMs);
    applyOffsetLabel(typeof result === 'number' ? result : valueMs);
  } catch { /* leave the label as-is on failure */ }
}

window.player.onOffset((data) => {
  applyOffsetLabel(data.offsetMs || 0);
});

// On-screen timing nudge: the ⏪/⏩ chips step by 100ms; the offset chip itself is
// DRAGGABLE — drag left/right to scrub the sync live — and a plain click resets it.
els.syncEarlierBtn.addEventListener('click', () => setSyncOffset(currentOffsetMs - OFFSET_STEP_MS));
els.syncLaterBtn.addEventListener('click', () => setSyncOffset(currentOffsetMs + OFFSET_STEP_MS));

/* Drag-to-scrub the sync offset on the offset chip. 4ms per pixel, snapped to
   10ms; committed live (throttled) so the lyrics move as you drag. A drag that
   actually moved suppresses the trailing click so it doesn't reset to zero. */
const DRAG_MS_PER_PX = 4;
let offsetDragging = false;
let dragStartX = 0;
let dragStartOffset = 0;
let dragMoved = false;
let lastDragCommitAt = 0;

els.offset.addEventListener('pointerdown', (e) => {
  offsetDragging = true;
  dragMoved = false;
  dragStartX = e.clientX;
  dragStartOffset = currentOffsetMs;
  try { els.offset.setPointerCapture(e.pointerId); } catch { /* ignore */ }
  els.offset.classList.add('is-dragging');
});

els.offset.addEventListener('pointermove', (e) => {
  if (!offsetDragging) return;
  const dx = e.clientX - dragStartX;
  if (Math.abs(dx) > 3) dragMoved = true;
  const next = Math.round((dragStartOffset + dx * DRAG_MS_PER_PX) / 10) * 10;
  applyOffsetLabel(next); // live label + local mirror
  const now = performance.now();
  if (now - lastDragCommitAt > 80) { // throttle the IPC while dragging
    lastDragCommitAt = now;
    window.player.setOffset(next);
  }
});

function endOffsetDrag() {
  if (!offsetDragging) return;
  offsetDragging = false;
  els.offset.classList.remove('is-dragging');
  setSyncOffset(currentOffsetMs); // final commit + reflect the stored value
}
els.offset.addEventListener('pointerup', endOffsetDrag);
els.offset.addEventListener('pointercancel', endOffsetDrag);

els.offset.addEventListener('click', () => {
  if (dragMoved) { dragMoved = false; return; } // ignore the click that ends a drag
  setSyncOffset(0);
});

els.scriptBtn.addEventListener('click', async () => {
  const next = script === 'devanagari' ? 'latin' : 'devanagari';
  if (next === 'devanagari' && !cuesDevanagari) {
    if (!transliterationAvailable) {
      setStatus('Devanagari is unavailable for this song');
      return;
    }
    setStatus('transliterating…');
    const result = await window.player.setScript('devanagari');
    if (result && result.status === 'ok' && Array.isArray(result.cues)) {
      cuesDevanagari = result.cues;
      script = 'devanagari';
      applyScript();
      setStatus('');
    } else {
      setStatus(result && result.message ? result.message : 'transliteration failed');
      return;
    }
  } else {
    script = next;
    await window.player.setScript(next);
    applyScript();
    setStatus('');
  }
  refreshButtons();
});

els.translateBtn.addEventListener('click', async () => {
  if (cuesEnglish) {
    showTranslation = !showTranslation;
    await window.player.setShowTranslation(showTranslation);
    updateTranslation(activeIndex);
    refreshButtons();
    return;
  }
  if (!translationAvailable) {
    setStatus('set GEMINI_API_KEY or ANTHROPIC_API_KEY for translation');
    return;
  }
  setStatus('translating…');
  const result = await window.player.requestTranslation();
  if (result && result.status === 'ok' && Array.isArray(result.cues)) {
    cuesEnglish = result.cues;
    showTranslation = true;
    await window.player.setShowTranslation(true);
    updateTranslation(activeIndex);
    setStatus('');
  } else {
    setStatus(result && result.message ? result.message : 'translation failed');
  }
  refreshButtons();
});

/* Backdrop opacity cycle: faint → tinted → vivid → solid. Persisted locally so
   the choice sticks between sessions (renderer-only, no main-process changes). */
function applyBackdropLabel() {
  const level = BACKDROP_LEVELS[backdropLevel] || BACKDROP_LEVELS[2];
  els.backdropBtn.textContent = `◐ ${level.name}`;
}
els.backdropBtn.addEventListener('click', () => {
  backdropLevel = (backdropLevel + 1) % BACKDROP_LEVELS.length;
  try { localStorage.setItem('backdropLevel', String(backdropLevel)); } catch { /* ignore */ }
  applyBackdropLabel();
});

/* Toggle the pixel-art artist dancers. */
els.spritesBtn.addEventListener('click', () => {
  spritesEnabled = !spritesEnabled;
  els.spritesBtn.setAttribute('aria-pressed', String(spritesEnabled));
  try { localStorage.setItem('spritesEnabled', spritesEnabled ? '1' : '0'); } catch { /* ignore */ }
});

/* Show / hide the lyric text (column + translation). The reactive backdrop and
   dancers keep running, so the overlay stays alive as a pure visualiser. */
function applyLyricsVisibility() {
  document.body.classList.toggle('lyrics-hidden', !lyricsVisible);
  els.lyricsBtn.setAttribute('aria-pressed', String(lyricsVisible));
  updateHero(); // no-lyric mode shows the animated song-name hero instead
}
els.lyricsBtn.addEventListener('click', () => {
  lyricsVisible = !lyricsVisible;
  applyLyricsVisibility();
  try { localStorage.setItem('lyricsVisible', lyricsVisible ? '1' : '0'); } catch { /* ignore */ }
});

/* Toggle system-audio-reactive mode. Captures whatever is playing (loopback) and
   drives kicks/build-ups/drops from the real spectrum. Falls back silently to the
   lyric-cadence engine if capture is unavailable. */
els.audioBtn.addEventListener('click', async () => {
  if (window.AudioReactive && window.AudioReactive.isActive()) {
    window.AudioReactive.stop();
    audioEnabled = false;
    els.audioBtn.setAttribute('aria-pressed', 'false');
    try { localStorage.setItem('audioEnabled', '0'); } catch { /* ignore */ }
    setStatus('');
    return;
  }
  setStatus('enabling audio-reactive…');
  const ok = await enableAudio();
  setStatus(ok ? '' : 'audio capture unavailable');
});

/* Toggle Lite (performance) mode. Re-seeds the canvas so the new resolution and
   reduced particle counts take effect immediately. */

/* ---------------------------------------------- per-song visual look */

/** Stable identity for a track, matching the main process's cache key. */
function trackLookKey(track) {
  return `${(track.artist || '').trim()}|${(track.title || '').trim()}`.toLowerCase();
}

/** User overrides, keyed by track. Songs without one get an automatic look. */
function readLookOverrides() {
  try { return JSON.parse(localStorage.getItem('visualLooks') || '{}') || {}; }
  catch { return {}; }
}

/**
 * The look a song without an override opens on: MilkDrop, on a random preset
 * from the full catalogue (see milkdropTargetFor).
 *
 * Falls back to the hashed swirl look (`forTrack`) only once the MilkDrop
 * frame has reported that it cannot run — WebGL2 missing, a bundle that
 * failed to load. That is the case presets.js keeps second-engine looks out
 * of the random pool for: lyrics on a blank screen. The frame only starts
 * when MilkDrop is first shown, so until then MilkDrop is assumed.
 */
function defaultLookFor(track) {
  if (window.MilkDrop && !window.MilkDrop.failed()) return 'milkdrop';
  return window.VisualPresets.forTrack(trackLookKey(track), moodProfile && moodProfile.key, currentGenre).id;
}

/**
 * Choose the look for a track: an explicit override if the user set one,
 * otherwise `defaultLookFor`.
 * @param {object|null} track
 */
function applyLookForTrack(track) {
  if (!track) return;
  // A new song is directed and remixed from its own first section.
  directed = null;
  directedSectionAt = NaN;
  remixSectionAt = NaN;
  let override = readLookOverrides()[trackLookKey(track)];
  // A song saved on one of the old per-shader looks opens the Shaders look on
  // that shader (presets.js LEGACY_SHADER_LOOKS).
  const legacy = override && window.VisualPresets.LEGACY_SHADER_LOOKS[override];
  if (legacy) {
    override = 'shaders';
    setShaderPick(legacy);
  }
  const own = override
    ? window.VisualPresets.byId(override).id
    : defaultLookFor(track);
  // The Director takes over from this song's own look; that is what comes
  // back. This also runs again when mood/genre arrive a few seconds in, and
  // used to put the song's look straight back over the Director's scene —
  // so while it is directing, only remember the look; leave the screen alone.
  if (directorOn) lookBeforeDirector = own;
  if (!(directorOn && directed && directorFor === trackLookKey(track))) presetId = own;
  applyPresetLabel();
}

/** Choose the Shaders look's shader (null = Mix), remembered across songs. */
function setShaderPick(name) {
  shaderPick = name || null;
  try {
    if (shaderPick) localStorage.setItem('shaderPick', shaderPick);
    else localStorage.removeItem('shaderPick');
  } catch { /* ignore */ }
}

/** Choose the Prism mode, remembered across songs. */
function setPrismMode(id) {
  prismModeId = id;
  try { localStorage.setItem('prismMode', id); } catch { /* ignore */ }
}

/**
 * Make `id` this song's look: remembered for the song, and as the last look
 * used in its mode so ◈ comes back to it.
 */
function chooseLook(id) {
  // Picking a look yourself takes the wheel back from the Director.
  if (directorOn) setDirector(false);
  presetId = window.VisualPresets.byId(id).id;
  if (currentTrack) {
    const overrides = readLookOverrides();
    overrides[trackLookKey(currentTrack)] = presetId;
    try { localStorage.setItem('visualLooks', JSON.stringify(overrides)); } catch { /* ignore */ }
  }
  try {
    const last = JSON.parse(localStorage.getItem('modeLooks') || '{}') || {};
    last[window.VisualPresets.familyOf(presetId)] = presetId;
    localStorage.setItem('modeLooks', JSON.stringify(last));
  } catch { /* ignore */ }
  applyPresetLabel();
}

/** The look ◈ lands on when it enters a mode: the last one used there. */
function lastLookIn(family) {
  try {
    const last = JSON.parse(localStorage.getItem('modeLooks') || '{}') || {};
    const id = last[family.id];
    if (id && window.VisualPresets.familyOf(id) === family.id) return id;
  } catch { /* fall through */ }
  return family.defaultLook;
}

/* Visual preset chip: cycles the named looks and persists the choice. The
   label always shows the preset the USER picked, even when the FPS governor is
   temporarily rendering a cheaper one — otherwise the chip would appear to
   change by itself. */
function applyPresetLabel() {
  const VP = window.VisualPresets;
  const preset = VP.byId(presetId);
  const familyId = VP.familyOf(preset);
  const family = VP.FAMILIES.find((f) => f.id === familyId);
  // "Mode · what is chosen in it".
  let inside = preset.name;
  if (familyId === 'milkdrop') inside = (typeof milkdropShuffle !== 'undefined' && milkdropShuffle) ? 'Shuffle' : 'Pinned';
  else if (familyId === 'shaders') inside = (directorOn && directed && directed.shader) || shaderPick || 'Mix';
  else if (familyId === 'prism') {
    const L = window.PrismLibrary;
    if (!L) inside = 'Prism';
    else if (directorOn && directed && directed.prism) inside = L.byId(directed.prism).name;
    else if (remixOn()) inside = 'Remix';
    else inside = L.byId(prismModeId).name;
  }
  let label = familyId === 'overlay' || inside !== family.name ? `${family.name} · ${inside}` : family.name;
  if (directorOn && directed) label = `🎬 ${directed.label} — ${label}`;
  // When the governor has stepped in, say so. Silently rendering a different
  // look than the chip claims is worse than the dropped frames it prevents.
  const substituted = renderedPresetId && renderedPresetId !== presetId;
  // The chip names only the mode — the bar is a rail of one-word buttons, and
  // "Prism · Fire Spiral · Fisheye" wrapped it to four lines. What is chosen
  // inside is in the tooltip and on ☰ Browse's selected card.
  const mark = directorOn ? '🎬' : '◈';
  els.presetBtn.textContent = substituted ? `${mark} ${family.name} ⚡` : `${mark} ${family.name}`;
  els.presetBtn.title = substituted
    ? `${label} — running "Minimal" to hold the frame rate`
    : `Mode: ${label}. Click for the next mode (Overlay, MilkDrop, Shaders, Prism); ☰ Browse picks inside it.`;
}

/*
  The live MilkDrop cluster — shuffle, heart, next (PERF-UX.md U6b/U6c).

  Shuffle is always visible, not contextual: it is just a persisted
  preference (`milkdropShuffle`), safe to arm from the swirl engine for
  whenever MilkDrop becomes active later — clicking it never switches
  engines by itself. Heart and next stay contextual (shown only while
  MilkDrop is the engine on screen) because both act on the CURRENT MilkDrop
  preset, which does not exist once MilkDrop's GPU surface has been torn
  down (compact-mode teardown). The heart saves the current
  preset to the browser's ♥ filter without opening the browser and finding
  its card, which is not a thing anyone does mid-song. It no longer narrows
  shuffle — shuffle draws from the whole catalogue (`milkdropCyclePool`).
*/
const mdLive = document.getElementById('md-live');
const mdShuffleBtn = document.getElementById('btn-md-shuffle');
const mdHeartBtn = document.getElementById('btn-md-heart');
const mdNextBtn = document.getElementById('btn-md-next');

function updateMilkdropLiveChips() {
  const live = activeEngine === 'milkdrop';

  if (mdShuffleBtn) {
    mdShuffleBtn.setAttribute('aria-pressed', String(milkdropShuffle));
    const pinned = typeof pinnedMilkdrop === 'function' ? pinnedMilkdrop() : null;
    // Say why it is not shuffling rather than showing an on-looking chip that
    // does nothing — a pin outranks the mode, and that is invisible otherwise.
    mdShuffleBtn.title = pinned
      ? 'Shuffle is off for this song — it has a pinned preset (unpin it in the browser)'
      : milkdropShuffle
        ? live
          ? 'Shuffle is on — drops change the preset. Click to keep the current one.'
          : 'Shuffle is armed — presets will change on drops once MilkDrop is the active engine. Click to turn off.'
        : live
          ? 'Shuffle is off — the preset stays put. Click to let drops change it.'
          : 'Shuffle is off — click to arm it for when MilkDrop is the active engine.';
    mdShuffleBtn.classList.toggle('chip--muted', Boolean(pinned));
  }

  if (!mdLive) return;
  mdLive.hidden = !live;
  if (mdLive.hidden) return;

  if (mdHeartBtn) {
    const liked = Boolean(milkdropName) && typeof mdpFavourites !== 'undefined' && mdpFavourites.has(milkdropName);
    mdHeartBtn.textContent = liked ? '♥' : '♡';
    mdHeartBtn.setAttribute('aria-pressed', String(liked));
    mdHeartBtn.title = liked
      ? `Favourited — find it under ♥ in the MilkDrop browser. Click to remove "${milkdropName || ''}".`
      : `Favourite "${milkdropName || 'this preset'}" — keep it under ♥ in the MilkDrop browser`;
  }
}

if (mdShuffleBtn) {
  mdShuffleBtn.addEventListener('click', () => {
    milkdropShuffle = !milkdropShuffle;
    localStorage.setItem('milkdropShuffle', milkdropShuffle ? '1' : '0');
    updateMilkdropLiveChips();
    setStatus(milkdropShuffle ? 'shuffle on — presets change on drops' : 'shuffle off — keeping this preset');
  });
}

if (mdHeartBtn) {
  mdHeartBtn.addEventListener('click', () => {
    if (!milkdropName || typeof toggleMilkdropFavourite !== 'function') return;
    toggleMilkdropFavourite(milkdropName);
    updateMilkdropLiveChips();
    const liked = mdpFavourites.has(milkdropName);
    setStatus(liked ? `favourited ${milkdropName}` : `removed ${milkdropName} from favourites`);
  });
}

if (mdNextBtn) {
  mdNextBtn.addEventListener('click', () => {
    if (typeof milkdropRandomOther !== 'function' || !window.MilkDrop) return;
    const pick = milkdropRandomOther(milkdropName);
    if (!pick || pick === milkdropName) {
      setStatus('only one preset to choose from — unhide some in the browser');
      return;
    }
    milkdropWanted = pick;
    milkdropName = window.MilkDrop.loadPreset(milkdropWanted, 0);
    lastMilkdropSwitchAt = performance.now();
    if (typeof markMilkdropSeen === 'function') markMilkdropSeen(milkdropWanted);
    updateMilkdropLiveChips();
    setStatus(`MilkDrop — ${milkdropName}`);
  });
}

// Shuffle is always visible now (PERF-UX.md U6b follow-up) — give it a
// correct title/aria-pressed from the persisted pref before any engine
// switch or click happens, rather than waiting for the first one.
updateMilkdropLiveChips();

/* ◈ moves to the next mode (Overlay → MilkDrop → Shaders → Prism) and lands
   on the look last used there; ☰ Browse (looks-browser.js) picks inside a
   mode. It used to step through every look one at a time — 21 of them once
   each shader was its own look — which is what "too many, not clean" meant.
   The choice is remembered for the CURRENT song, as before: songs otherwise
   pick their own look, so this is an override, not a global switch. */
els.presetBtn.addEventListener('click', () => {
  const VP = window.VisualPresets;
  chooseLook(lastLookIn(VP.nextFamily(VP.familyOf(presetId))));
});

{
  const directorBtn = document.getElementById('btn-director');
  if (directorBtn) {
    directorBtn.setAttribute('aria-pressed', String(directorOn));
    directorBtn.addEventListener('click', () => setDirector(!directorOn));
  }
}

els.perfBtn.addEventListener('click', () => {
  liteMode = !liteMode;
  liteModeAutoBattery = false; // a manual click always wins from here on
  els.perfBtn.setAttribute('aria-pressed', String(liteMode));
  try { localStorage.setItem('liteMode', liteMode ? '1' : '0'); } catch { /* ignore */ }
  resizeCanvas();
});

/* API-key panel. The 🔑 chip reveals a token input; saving it persists to the
   main-process settings store and flips the chip to "on" when a provider is now
   configured. The current provider is reflected on open. */
async function refreshProviderChip() {
  try {
    const { provider } = await window.player.getProviderStatus();
    els.keyBtn.setAttribute('aria-pressed', provider ? 'true' : 'false');
    els.keyBtn.title = provider ? `LLM provider: ${provider}` : 'Set HuggingFace API key';
    return provider;
  } catch {
    return null;
  }
}

function closeKeybox() {
  els.keybox.setAttribute('hidden', '');
  document.body.classList.remove('keybox-open');
}

/*
  Settings, Pre-sync, and Song-info all float in the same anchored slot
  (`.keybox`/`.listbox`: `position: absolute; left: 3vw; bottom: 8vh`) with
  nothing to stop two from showing at once — the panel-chrome audit
  (2026-08-26) caught this live: opening Settings while the auto-shown "About
  this song" card was still up stacked one directly on the other, scrollbar
  over text, on the app's own default path. `closeKeybox`/`closePresync`/
  `closeSongInfo` are all safe to call on an already-closed panel (they just
  set `hidden` again), so this can run unconditionally before any of the
  three opens without checking which one, if any, is currently up. */
function closeAnchoredFlyouts() {
  closeKeybox();
  closePresync();
  closeSongInfo();
}

/*
  Cover art, MilkDrop presets, and Search-lyrics all dock at the same
  right-rail anchor (`.poster`/`.mdp`/`.lyricsearch`: `position: fixed;
  top: 8vh; bottom: 14vh; right: 3vw`) — deliberately, per .mdp's own comment,
  so whichever one is open sits beside the live backdrop for comparison.
  Nothing stopped two from showing there at once, the same collision bug the
  anchored flyouts above had. Route every rail-panel open through here first;
  `except` is the panel about to open, so its own close is skipped.
*/
function closeRailPanels(except) {
  if (els.poster && els.poster !== except) closePoster();
  if (els.lyricSearch && els.lyricSearch !== except) closeLyricSearch();
  if (els.mdPanel && els.mdPanel !== except && typeof closeMilkdropPanel === 'function') {
    closeMilkdropPanel();
  }
}

els.keyBtn.addEventListener('click', async () => {
  const willShow = els.keybox.hasAttribute('hidden');
  if (willShow) {
    closeAnchoredFlyouts();
    els.keybox.removeAttribute('hidden');
    // Pin the HUD open so the cursor-idle fade doesn't hide the input mid-type.
    document.body.classList.add('keybox-open');
    const provider = await refreshProviderChip();
    els.keyStatus.textContent = provider ? `active: ${provider}` : 'no provider configured';
    populateLocalCliPicker();
    populateClaudeCard();
    els.keyInput.focus();
  } else {
    closeKeybox();
  }
});

if (els.keyClose) els.keyClose.addEventListener('click', closeKeybox);

/* Top-left, always-visible entry point (see .settings-corner in styles.css) —
   just forwards to the real chip so it shares its open/close/mutual-exclusion
   logic instead of duplicating it. */
if (els.settingsCorner) {
  els.settingsCorner.addEventListener('click', () => els.keyBtn.click());
}

/**
 * The key panel's Claude CLI card: whether `claude` was found (and where), the
 * install command for this OS when it was not, the model, Connect/Disconnect
 * and a Test round trip. Connecting is the same consent the Local AI picker
 * below records, so both stay in step.
 */
async function populateClaudeCard() {
  const status = document.getElementById('keybox-claude-status');
  const install = document.getElementById('keybox-claude-install');
  const modelSel = document.getElementById('keybox-claude-model');
  const connectBtn = document.getElementById('keybox-claude-connect');
  const testBtn = document.getElementById('keybox-claude-test');
  if (!status || !window.player.localcliDetect) return;

  let claude = null;
  let consent = {};
  try {
    claude = ((await window.player.localcliDetect()) || []).find((c) => c.id === 'claude') || null;
    consent = (await window.player.localcliStatus()) || {};
  } catch { /* backend without these commands */ }
  const connected = consent.consented && consent.id === 'claude';

  modelSel.replaceChildren(...(consent.models || []).map((m) => {
    const o = document.createElement('option');
    o.value = m.id;
    o.textContent = m.label;
    return o;
  }));
  if (consent.model) modelSel.value = consent.model;

  const found = Boolean(claude && claude.installed);
  status.textContent = !found
    ? 'Not found. Install it in a terminal, run `claude` once to sign in, then reopen this panel:'
    : connected ? `Connected · ${claude.path}` : `Found at ${claude.path} — not connected`;
  // The official installer per OS; on Linux it is the same command for Arch
  // and every other distro, and it installs to ~/.local/bin, which the
  // backend searches even when the desktop session's PATH lacks it.
  install.hidden = found;
  install.textContent = /Windows/.test(navigator.userAgent)
    ? 'irm https://claude.ai/install.ps1 | iex'
    : 'curl -fsSL https://claude.ai/install.sh | bash';
  connectBtn.disabled = !found;
  testBtn.disabled = !found;
  modelSel.disabled = !found;
  connectBtn.textContent = connected ? 'Disconnect' : 'Connect';
  connectBtn.setAttribute('aria-pressed', String(connected));
  if (consent.saveable === false) status.textContent += ' (cannot save the choice: no config folder)';

  connectBtn.onclick = async () => {
    await window.player.localcliConsent(connected ? null : 'claude');
    els.keyStatus.textContent = connected ? 'Claude CLI disconnected' : 'Claude CLI connected';
    populateClaudeCard();
    populateLocalCliPicker();
    refreshProviderChip();
  };
  modelSel.onchange = async () => {
    await window.player.localcliSetModel(modelSel.value);
    els.keyStatus.textContent = `Claude CLI model: ${modelSel.options[modelSel.selectedIndex].textContent}`;
  };
  testBtn.onclick = async () => {
    testBtn.disabled = true;
    els.keyStatus.textContent = 'asking Claude…';
    try {
      const res = await window.player.localcliTest('claude');
      els.keyStatus.textContent = res && res.status === 'ok' && res.result.ok
        ? `✓ ${res.result.model} answered in ${(res.result.ms / 1000).toFixed(1)}s`
        : `Claude CLI test failed: ${(res && (res.message || 'unexpected reply')) || 'no reply'}`;
    } finally {
      testBtn.disabled = false;
    }
  };
}

/**
 * Fill the key panel's "Local AI" picker with the installed CLIs, on demand —
 * so a CLI can be chosen any time, not only after a cloud request has failed.
 * The current choice is marked, and picking one (or "off") is saved immediately.
 */
async function populateLocalCliPicker() {
  const box = document.getElementById('keybox-cli');
  if (!box || !window.player.localcliDetect) return;
  box.textContent = 'checking…';
  let detected = [];
  let chosen = null;
  try {
    detected = await window.player.localcliDetect();
    const status = await window.player.localcliStatus();
    chosen = status && status.consented ? status.id : null;
  } catch { /* leave empty */ }

  const installed = (detected || []).filter((c) => c.installed);
  box.textContent = '';

  if (installed.length === 0) {
    const hint = document.createElement('span');
    hint.className = 'localcli__hint';
    hint.textContent = 'No local AI CLI found. Install Claude, Gemini or Ollama to use one.';
    box.appendChild(hint);
    return;
  }

  const ordered = [...installed].sort((a, b) => (b.verified ? 1 : 0) - (a.verified ? 1 : 0));
  // An explicit "off" so the cloud-only user can turn a prior choice back off.
  const options = [{ id: null, label: 'Off (cloud only)' }, ...ordered];
  for (const c of options) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chip';
    const badge = c.id === null ? '' : (c.verified ? ' ✓' : (c.unverified ? ' · experimental' : ' · best-effort'));
    btn.textContent = `${c.label}${badge}`;
    btn.setAttribute('aria-pressed', String((c.id || null) === (chosen || null)));
    if (c.verified) btn.classList.add('chip--recommended');
    btn.addEventListener('click', async () => {
      try { await window.player.localcliConsent(c.id); } catch { /* command may not exist on this backend yet */ }
      populateLocalCliPicker();
      populateClaudeCard();
      els.keyStatus.textContent = c.id ? `local AI: ${c.label}` : 'local AI off';
    });
    box.appendChild(btn);
  }
}

async function saveApiKey() {
  const value = els.keyInput.value.trim();
  els.keyStatus.textContent = 'saving…';
  try {
    const res = await window.player.setApiKey('HF_API_KEY', value);
    if (res.status === 'ok') {
      els.keyInput.value = '';
      els.keyStatus.textContent = res.provider ? `saved · active: ${res.provider}` : 'saved · cleared';
      await refreshProviderChip();
    } else {
      els.keyStatus.textContent = res.message || 'save failed';
    }
  } catch (err) {
    els.keyStatus.textContent = err.message || 'save failed';
  }
}

els.keySave.addEventListener('click', saveApiKey);
els.keyInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') saveApiKey();
  if (e.key === 'Escape') closeKeybox();
});

/**
 * Save the AcoustID key. Separate from `saveApiKey` rather than generalised,
 * because the two report different things: an AI key changes which *provider*
 * is active and refreshes the provider chip, while this one only enables
 * song identification and has no provider to name.
 */
async function saveAcoustidKey() {
  const value = els.acoustidInput.value.trim();
  els.acoustidStatus.textContent = 'saving…';
  try {
    const res = await window.player.setApiKey('ACOUSTID_API_KEY', value);
    if (res.status === 'ok') {
      els.acoustidInput.value = '';
      els.acoustidStatus.textContent = value ? 'saved — songs with video titles will be identified' : 'cleared';
    } else {
      els.acoustidStatus.textContent = res.message || 'save failed';
    }
  } catch (err) {
    els.acoustidStatus.textContent = err.message || 'save failed';
  }
}

if (els.acoustidSave) els.acoustidSave.addEventListener('click', saveAcoustidKey);
if (els.acoustidInput) {
  els.acoustidInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') saveAcoustidKey();
    if (e.key === 'Escape') closeKeybox();
  });
}

/* Pre-sync panel. The 📋 chip reveals a paste area; running it fetches + caches
   synced lyrics for the whole list in the background so those songs play instantly
   and offline later. Progress streams back via the `presync-progress` event. */
function closePresync() {
  els.presync.setAttribute('hidden', '');
  document.body.classList.remove('keybox-open');
}

/* ----------------------------------------------------------------- library */

/*
  The library.

  This replaces a `<ul>` capped at 30vh inside the pre-sync panel, inside a HUD
  that is invisible until the cursor moves. Songs are what this app is about;
  they were three lines of small text behind two disclosures.

  Every song the app has ever seen is here — cached lyrics, learned beat maps
  and heat maps — alongside anything added from disk, and a card is now
  clickable because the app can play files itself.
*/

/** Everything known, before the search filter. */
let libraryItems = [];
/** Local files added this session, keyed by cache key so they merge with it. */
const localFiles = new Map();

function libraryKey(artist, title) {
  return `${(artist || '').toLowerCase().trim()}|${(title || '').toLowerCase().trim()}`;
}

/** Fetch the cached library from main and merge in locally-added files. */
async function refreshSyncedList() {
  if (!els.libraryGrid || !window.player.listSynced) return;
  let cached = [];
  try {
    cached = await window.player.listSynced();
  } catch { /* show whatever we already have */ }

  const merged = new Map();
  for (const it of cached) {
    merged.set(libraryKey(it.artist, it.title), {
      title: it.title || it.key,
      artist: it.artist || '',
      hasCues: Boolean(it.hasCues),
      hasBeatmap: Boolean(it.hasBeatmap),
      hasHeatmap: Boolean(it.hasHeatmap),
      genre: typeof it.genre === 'string' ? it.genre : null,
      localPath: null,
    });
  }
  // A local file for a song we already know about should light up that card
  // rather than appearing twice.
  for (const [key, file] of localFiles) {
    const existing = merged.get(key);
    if (existing) existing.localPath = file.localPath;
    else {
      merged.set(key, {
        title: file.title, artist: file.artist,
        hasCues: false, hasBeatmap: false, hasHeatmap: false,
        localPath: file.localPath,
      });
    }
  }

  libraryItems = [...merged.values()];
  renderLibrary();
}

/** Draw the cards for the current search term. */
function renderLibrary() {
  if (!els.libraryGrid) return;
  const term = (els.librarySearch && els.librarySearch.value || '').toLowerCase().trim();
  const items = term
    ? libraryItems.filter((it) => `${it.title} ${it.artist} ${it.genre || ''}`.toLowerCase().includes(term))
    : libraryItems;

  els.libraryGrid.textContent = '';
  if (els.libraryCount) {
    els.libraryCount.textContent = term
      ? `${items.length} of ${libraryItems.length}`
      : `${libraryItems.length} song${libraryItems.length === 1 ? '' : 's'}`;
  }

  if (els.libraryEmpty) {
    const empty = items.length === 0;
    els.libraryEmpty.hidden = !empty;
    els.libraryEmpty.textContent = libraryItems.length === 0
      ? 'Nothing here yet — add songs from disk, or play something and it will appear.'
      : 'No songs match that search.';
  }

  const frag = document.createDocumentFragment();
  for (const it of items) {
    frag.appendChild(libraryCard(it));
  }
  els.libraryGrid.appendChild(frag);
}

/**
 * One card. Playable only when we have the file — a cached song we can merely
 * describe is shown but disabled, which is honest about what clicking would do.
 * @param {object} it
 * @returns {HTMLElement}
 */
function libraryCard(it) {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'library__card';
  if (!it.localPath) {
    card.disabled = true;
    card.title = 'Known from an earlier play — add the file to play it here';
  } else {
    card.title = `Play ${it.title}`;
    card.addEventListener('click', () => {
      closeLibrary();
      window.LocalPlayer.enqueue([{
        localPath: it.localPath, title: it.title, artist: it.artist,
      }]);
    });
  }

  const art = document.createElement('div');
  art.className = 'library__art';
  art.innerHTML = it.localPath
    ? '<svg viewBox="0 0 16 16" fill="currentColor" stroke="none" aria-hidden="true"><path d="M4 2.6v10.8L13 8 4 2.6z"/></svg>'
    : '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="4.6" cy="12" r="2"/><path d="M6.6 12V2.6L12.4 1.4V9"/></svg>';

  const meta = document.createElement('div');
  meta.className = 'library__meta';
  const song = document.createElement('div');
  song.className = 'library__song';
  song.textContent = it.title;
  const artist = document.createElement('div');
  artist.className = 'library__artist';
  artist.textContent = it.artist || 'Unknown artist';

  let genreEl = null;
  if (it.genre) {
    genreEl = document.createElement('div');
    genreEl.className = 'library__genre';
    genreEl.textContent = it.genre;
  }

  // What the app already knows about this song, at a glance.
  const badges = document.createElement('div');
  badges.className = 'library__badges';
  for (const [on, label, hint] of [
    [it.hasCues, 'lyrics', 'lyrics cached — plays offline'],
    [it.hasBeatmap, 'beats', 'beat map learned'],
    [it.hasHeatmap, 'shape', 'energy arc learned — anticipation works'],
  ]) {
    const b = document.createElement('span');
    b.className = `library__badge${on ? ' library__badge--on' : ''}`;
    b.textContent = label;
    b.title = on ? hint : `no ${label} yet`;
    badges.appendChild(b);
  }

  meta.append(song, artist);
  if (genreEl) meta.append(genreEl);
  meta.append(badges);
  card.append(art, meta);
  return card;
}

/* ------------------------------------------------------- cover art picker */
/*
  The artwork search returns one winner and is right most of the time. When it
  is wrong — the long-standing "wrong cover" complaint — there was nothing the
  user could do. This panel shows what the three sources actually found.

  It deliberately includes the near-misses the automatic pick rejects. That
  threshold exists to stop the app *asserting* a wrong cover; a person looking
  at a grid can see at a glance which one is their album, and those rejected
  rows are precisely what they need when the automatic answer failed.

  Choosing recolours the whole app, because the cover has always driven
  `extractArtPalette()`. That is deliberate: a poster that disagrees with the
  colours around it looks like a bug.
*/

/** Whether the cover currently showing was hand-picked rather than found. */
let artworkChosen = false;

/** The URL of the chosen cover, so its tile can show as selected. */
let artworkChosenUrl = null;

function closePoster() {
  if (els.poster) els.poster.hidden = true;
  if (els.posterBtn) els.posterBtn.setAttribute('aria-pressed', 'false');
}

/**
 * Open the cover picker and search. With no `query` it searches the playing
 * song as the automatic lookup sees it (and resets the box to that); with one,
 * it searches that text instead — for when the song's own title/artist is what
 * the sources cannot match. Either way a pick is saved against the PLAYING
 * song, never against the typed text.
 * @param {string} [query]
 */
async function openPoster(query) {
  if (!els.poster) return;
  closeRailPanels(els.poster);
  els.poster.hidden = false;
  document.body.classList.add('show-cursor');
  if (els.posterBtn) els.posterBtn.setAttribute('aria-pressed', 'true');

  if (!currentTrack) {
    els.posterGrid.replaceChildren();
    els.posterStatus.textContent = 'nothing playing';
    return;
  }
  const typed = typeof query === 'string' ? query.trim() : '';
  if (els.posterInput && !typed) {
    els.posterInput.value = [currentTrack.artist, currentTrack.title].filter(Boolean).join(' ');
  }

  els.posterGrid.replaceChildren();
  els.posterStatus.textContent = 'searching…';
  if (els.posterBusy) els.posterBusy.hidden = false;

  // Captured so a track change while the search is in flight cannot paint one
  // song's covers over another's.
  const asked = currentTrack;
  try {
    let res;
    try {
      res = await window.player.artworkCandidates(typed ? { title: typed, artist: '', durationMs: 0 } : asked);
    } catch (err) {
      els.posterStatus.textContent = err.message || 'search failed';
      return;
    }
    if (currentTrack !== asked || els.poster.hidden) return;

    const list = (res && res.candidates) || [];
    if (list.length === 0) {
      els.posterStatus.textContent = res && res.message
        ? res.message
        : 'no covers found for this track';
      return;
    }

    els.posterStatus.textContent = artworkChosen
      ? `${list.length} found · using your pick`
      : `${list.length} found · click one to use it`;
    els.posterGrid.replaceChildren(...list.map((c) => posterCard(c, asked)));
  } finally {
    if (els.posterBusy) els.posterBusy.hidden = true;
  }
}

/**
 * One candidate tile.
 * @param {{thumb: string, fullUrl: string, source: string, title: string, artist: string}} c
 * @param {object} track the track this list was fetched for
 * @returns {HTMLButtonElement}
 */
function posterCard(c, track) {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'poster__card';
  card.title = `${c.title || 'Unknown'} — ${c.artist || 'Unknown'} (${c.source})`;
  card.setAttribute('aria-pressed', String(c.fullUrl === artworkChosenUrl));

  const img = document.createElement('img');
  img.className = 'poster__img';
  img.src = c.thumb;
  img.alt = '';

  const meta = document.createElement('div');
  meta.className = 'poster__meta';
  const song = document.createElement('div');
  song.className = 'poster__song';
  song.textContent = c.title || 'Unknown';
  const src = document.createElement('div');
  src.className = 'poster__source';
  src.textContent = `${c.artist || 'Unknown'} · ${c.source}`;
  meta.append(song, src);

  card.append(img, meta);
  card.addEventListener('click', async () => {
    els.posterStatus.textContent = 'fetching full size…';
    const out = await window.player.chooseArtwork({
      track,
      url: c.fullUrl,
      artistName: c.artist,
      trackName: c.title,
    });
    if (out && out.status === 'ok') {
      artworkChosenUrl = c.fullUrl;
      for (const el of els.posterGrid.children) el.setAttribute('aria-pressed', 'false');
      card.setAttribute('aria-pressed', 'true');
      els.posterStatus.textContent = 'using your pick';
    } else {
      els.posterStatus.textContent = (out && out.message) || 'could not use that cover';
    }
  });
  return card;
}

if (els.posterBtn) {
  els.posterBtn.addEventListener('click', () => {
    if (els.poster && els.poster.hidden) openPoster();
    else closePoster();
  });
}
if (els.posterClose) els.posterClose.addEventListener('click', closePoster);
if (els.posterRun) els.posterRun.addEventListener('click', () => openPoster(els.posterInput.value));
if (els.posterInput) {
  els.posterInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') openPoster(els.posterInput.value);
    else if (e.key === 'Escape') closePoster();
  });
}
if (els.posterAuto) {
  els.posterAuto.addEventListener('click', async () => {
    if (!currentTrack) return;
    await window.player.clearArtworkChoice(currentTrack);
    artworkChosen = false;
    artworkChosenUrl = null;
    for (const el of els.posterGrid.children) el.setAttribute('aria-pressed', 'false');
    els.posterStatus.textContent = 'back to the automatic pick';
  });
}

/* Manual .lrc import — an escape hatch for when every auto-fetch source
   misses or mismatches. One chip, two states: import when off, revert to
   automatic when on (mirrors posterAuto's "back to the automatic pick"). */
if (els.importLyricsBtn) {
  els.importLyricsBtn.addEventListener('click', async () => {
    if (!currentTrack) { setStatus('nothing playing yet'); return; }
    const track = {
      title: currentTrack.title,
      artist: currentTrack.artist,
      durationMs: currentTrack.durationMs || durationMs,
    };
    if (manualLyricsActive) {
      await window.player.clearManualLyrics(track);
      setStatus('back to automatic lyrics');
      return;
    }
    setStatus('choose a .lrc file…');
    const result = await window.player.importLyrics(track);
    if (result.status === 'ok') setStatus(`imported ${result.lines} line${result.lines === 1 ? '' : 's'}`);
    else if (result.status === 'error') setStatus(`import failed: ${result.message || ''}`);
    // 'cancelled' — backed out of the picker, no status needed.
  });
}

/*
  Manual lyrics search — the third escape hatch alongside "import a .lrc
  file" above and the cover-art picker's near-miss grid. Same reason all
  three exist: an automatic match can fail two ways — nothing found, or
  something found with total confidence and no way to tell it's wrong
  (a cover, a remix, an unrelated song sharing a title) — and a person
  reading real trackName/artistName/album text can catch what a scorer
  can't. Free-text, not tied to the currently-playing track's guessed
  title/artist: the whole point is to let a search go somewhere the
  automatic guess didn't.
*/

function closeLyricSearch() {
  if (els.lyricSearch) els.lyricSearch.hidden = true;
  if (els.lyricSearchBtn) els.lyricSearchBtn.setAttribute('aria-pressed', 'false');
}

/**
 * The "not found — search yourself" card (#missing-card). Tracks which of the
 * two lookups missed for the current song and offers the matching fix for
 * each; `reset` on a track change, `hide(kind)` when that lookup recovers
 * (a network retry that worked, a cover chosen by hand).
 */
const missingNudge = (() => {
  const card = document.getElementById('missing-card');
  const text = document.getElementById('missing-text');
  const lyricsBtn = document.getElementById('missing-lyrics');
  const coverBtn = document.getElementById('missing-cover');
  const dismissBtn = document.getElementById('missing-dismiss');
  const missing = new Set();
  /** Dismissed for this song: a later miss of the other kind stays quiet too. */
  let dismissed = false;
  let timer = 0;

  function render() {
    if (!card) return;
    clearTimeout(timer);
    if (dismissed || missing.size === 0 || isCompact()) { card.hidden = true; return; }
    const title = currentTrack && currentTrack.title ? `“${currentTrack.title}”` : 'this song';
    const what = missing.has('lyrics') && missing.has('cover') ? 'lyrics or a cover'
      : missing.has('lyrics') ? 'lyrics' : 'a cover';
    text.textContent = `Couldn't find ${what} for ${title}.`;
    lyricsBtn.hidden = !missing.has('lyrics');
    coverBtn.hidden = !missing.has('cover');
    card.hidden = false;
    // Long enough to read and reach; the fixes stay in More either way.
    timer = setTimeout(() => { card.hidden = true; }, 15000);
  }

  if (lyricsBtn) lyricsBtn.addEventListener('click', () => { card.hidden = true; openLyricSearch(); });
  if (coverBtn) coverBtn.addEventListener('click', () => { card.hidden = true; openPoster(); });
  if (dismissBtn) dismissBtn.addEventListener('click', () => { dismissed = true; render(); });

  return {
    show(kind) { missing.add(kind); render(); },
    hide(kind) { if (missing.delete(kind)) render(); },
    reset() { missing.clear(); dismissed = false; render(); },
  };
})();

/** trackLookKey of the song the search box was last filled for. */
let lyricSearchFilledFor = null;

/**
 * Point the search at the song that is playing now: fill the box with its
 * artist + title, drop the previous song's results, and search straight away.
 *
 * Per song, not once. The box used to fill only while empty, so after the
 * first song it kept showing the last song's query and results, and every
 * later search started with clearing it by hand. A query the user typed for
 * THIS song is left alone — only a song change resets it.
 */
function resetLyricSearchForTrack() {
  if (!els.lyricSearchInput || !currentTrack) return;
  const key = trackLookKey(currentTrack);
  if (key === lyricSearchFilledFor) return;
  lyricSearchFilledFor = key;
  els.lyricSearchInput.value = [currentTrack.artist, currentTrack.title].filter(Boolean).join(' ');
  if (els.lyricSearchList) els.lyricSearchList.replaceChildren();
  if (els.lyricSearchStatus) els.lyricSearchStatus.textContent = '';
  if (els.lyricSearchInput.value.trim()) runLyricSearch();
}

function openLyricSearch() {
  if (!els.lyricSearch) return;
  closeRailPanels(els.lyricSearch);
  els.lyricSearch.hidden = false;
  document.body.classList.add('show-cursor');
  if (els.lyricSearchBtn) els.lyricSearchBtn.setAttribute('aria-pressed', 'true');
  // Pre-filled and already searched for what's playing — the common case is
  // "the auto match for THIS song is wrong," not an unrelated lookup.
  resetLyricSearchForTrack();
  if (els.lyricSearchInput) els.lyricSearchInput.focus();
}

async function runLyricSearch() {
  if (!els.lyricSearchList || !els.lyricSearchStatus) return;
  const query = (els.lyricSearchInput && els.lyricSearchInput.value || '').trim();
  if (!query) {
    els.lyricSearchStatus.textContent = 'type a song title to search';
    return;
  }
  els.lyricSearchList.replaceChildren();
  els.lyricSearchStatus.textContent = 'searching…';
  if (els.lyricSearchBusy) els.lyricSearchBusy.hidden = false;

  // Captured so a query typed while an older search is still in flight can't
  // paint its results in after a newer one already replaced them.
  const asked = query;
  try {
    let res;
    try {
      res = await window.player.searchLyrics(asked);
    } catch (err) {
      els.lyricSearchStatus.textContent = (err && err.message) || 'search failed';
      return;
    }
    if (els.lyricSearchInput.value.trim() !== asked || els.lyricSearch.hidden) return;

    if (!res || res.status !== 'ok') {
      els.lyricSearchStatus.textContent = (res && res.message) || 'search failed';
      return;
    }
    const list = res.candidates || [];
    if (list.length === 0) {
      els.lyricSearchStatus.textContent = 'nothing found for that search';
      return;
    }
    const usable = list.filter((c) => c.hasSynced).length;
    els.lyricSearchStatus.textContent = usable
      ? `${list.length} found, ${usable} with timing · click one to use it`
      : `${list.length} found, none with timing`;
    els.lyricSearchList.replaceChildren(...list.map(lyricSearchRow));
  } finally {
    if (els.lyricSearchBusy) els.lyricSearchBusy.hidden = true;
  }
}

/**
 * One result row.
 * @param {{id: number, title: string, artist: string, album: string, durationMs: number,
 *          instrumental: boolean, hasSynced: boolean, hasPlain: boolean}} c
 * @returns {HTMLElement}
 */
function lyricSearchRow(c) {
  const row = document.createElement('button');
  row.type = 'button';
  row.className = 'lyricsearch__row';

  const mins = Number.isFinite(c.durationMs) ? Math.floor(c.durationMs / 60000) : null;
  const secs = Number.isFinite(c.durationMs) ? String(Math.round((c.durationMs % 60000) / 1000)).padStart(2, '0') : null;
  const dur = mins !== null ? ` · ${mins}:${secs}` : '';

  if (!c.hasSynced) {
    row.disabled = true;
    row.title = c.hasPlain
      ? 'LRCLIB has this song, but only without timestamps — can’t be used yet'
      : c.instrumental
        ? 'Marked instrumental on LRCLIB'
        : 'No lyrics at all on LRCLIB for this entry';
  } else {
    row.title = `Use "${c.title}" — ${c.artist}`;
    row.addEventListener('click', async () => {
      if (!currentTrack) { els.lyricSearchStatus.textContent = 'nothing playing to apply this to'; return; }
      els.lyricSearchStatus.textContent = 'applying…';
      const result = await window.player.chooseLyricsCandidate(currentTrack, c.id);
      if (result && result.status === 'ok') {
        els.lyricSearchStatus.textContent = `applied — ${result.lines} line${result.lines === 1 ? '' : 's'}`;
        closeLyricSearch();
      } else {
        els.lyricSearchStatus.textContent = (result && result.message) || 'could not use that result';
      }
    });
  }

  const meta = document.createElement('div');
  meta.className = 'lyricsearch__meta';
  const song = document.createElement('div');
  song.className = 'lyricsearch__song';
  song.textContent = c.title || 'Unknown title';
  const artist = document.createElement('div');
  artist.className = 'lyricsearch__artist';
  artist.textContent = `${c.artist || 'Unknown artist'}${c.album ? ' · ' + c.album : ''}${dur}`;
  meta.append(song, artist);

  const badges = document.createElement('div');
  badges.className = 'lyricsearch__badges';
  const synced = document.createElement('span');
  synced.className = `lyricsearch__badge${c.hasSynced ? ' lyricsearch__badge--on' : ''}`;
  synced.textContent = 'timed';
  synced.title = c.hasSynced ? 'has line-by-line timestamps' : 'no timestamps';
  badges.appendChild(synced);
  if (c.instrumental) {
    const inst = document.createElement('span');
    inst.className = 'lyricsearch__badge';
    inst.textContent = 'instrumental';
    badges.appendChild(inst);
  }

  row.append(meta, badges);
  return row;
}

if (els.lyricSearchBtn) {
  els.lyricSearchBtn.addEventListener('click', () => {
    if (els.lyricSearch && els.lyricSearch.hidden) openLyricSearch(); else closeLyricSearch();
  });
}
if (els.lyricSearchClose) els.lyricSearchClose.addEventListener('click', closeLyricSearch);
if (els.lyricSearchRun) els.lyricSearchRun.addEventListener('click', runLyricSearch);
if (els.lyricSearchInput) {
  els.lyricSearchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') runLyricSearch();
    else if (e.key === 'Escape') closeLyricSearch();
  });
}


function openLibrary() {
  if (!els.library) return;
  els.library.hidden = false;
  document.body.classList.add('show-cursor');
  refreshSyncedList();
  refreshWatchedFolders();
  if (els.librarySearch) els.librarySearch.focus();
}

function closeLibrary() {
  if (els.library) els.library.hidden = true;
}

/* ------------------------------------------------------------ song info */
/* "About this song" — wiki.rs's on-demand Wikipedia lookup for the CURRENT
   track. Fetched fresh each time the panel opens for a track (cached on the
   backend, so a repeat open of the same song is instant). Also auto-shown
   once per song via maybeAutoShowSongInfo below, driven from onTrack. */

let songInfoForKey = null; // trackLookKey the panel's content currently belongs to
const songInfoAutoShown = new Set(); // trackLookKeys already offered an auto-show this session

function closeSongInfo() {
  if (els.songInfo) els.songInfo.hidden = true;
  document.body.classList.remove('keybox-open');
}

/** Paint a resolved Wikipedia summary into the panel's DOM. Shared by the
 *  manual open button and the per-song auto-show below. */
function renderSongInfo(info, key, fallbackTitle) {
  songInfoForKey = key;
  if (els.songInfoTitle) els.songInfoTitle.textContent = info.title || fallbackTitle;
  if (els.songInfoExtract) els.songInfoExtract.textContent = info.extract;
  if (els.songInfoStatus) els.songInfoStatus.textContent = '';
  if (els.songInfoAttribution) els.songInfoAttribution.hidden = false;
  if (els.songInfoThumb) {
    if (info.thumbnail) {
      els.songInfoThumb.src = info.thumbnail;
      els.songInfoThumb.hidden = false;
    } else {
      els.songInfoThumb.hidden = true;
    }
  }
}

async function openSongInfo() {
  if (!els.songInfo || !window.player.getSongInfo) return;
  closeAnchoredFlyouts();
  // #song-info lives inside the HUD footer (same as #presync), which fades
  // to opacity:0 on cursor idle unless this class is set — without it the
  // panel's own `hidden` attribute is correctly cleared but it renders
  // invisible the moment the mouse stops moving. Same fix presync already has.
  document.body.classList.add('keybox-open');
  if (!currentTrack || !currentTrack.title) {
    if (els.songInfoStatus) els.songInfoStatus.textContent = 'nothing playing yet';
    els.songInfo.hidden = false;
    return;
  }

  els.songInfo.hidden = false;
  const key = trackLookKey(currentTrack);
  if (key === songInfoForKey) return; // already showing this song's info

  if (els.songInfoTitle) els.songInfoTitle.textContent = currentTrack.title || 'About';
  if (els.songInfoExtract) els.songInfoExtract.textContent = '';
  if (els.songInfoThumb) els.songInfoThumb.hidden = true;
  if (els.songInfoAttribution) els.songInfoAttribution.hidden = true;
  if (els.songInfoStatus) els.songInfoStatus.textContent = 'looking it up…';

  let info = null;
  try {
    info = await window.player.getSongInfo(currentTrack.title, currentTrack.artist || '');
  } catch { /* status below covers it */ }

  // The track may have changed while the request was in flight.
  if (!currentTrack || trackLookKey(currentTrack) !== key) return;

  if (info && info.extract) {
    renderSongInfo(info, key, currentTrack.title);
  } else if (els.songInfoStatus) {
    els.songInfoStatus.textContent = 'nothing found on Wikipedia for this one';
  }
}

if (els.songInfoBtn) els.songInfoBtn.addEventListener('click', openSongInfo);
if (els.songInfoClose) els.songInfoClose.addEventListener('click', closeSongInfo);

/**
 * Pop the "About this song" panel open by itself, once per song, whenever
 * Wikipedia actually has something to say — the button above stays for a
 * manual re-look, but nobody should have to click it just to see whether
 * this song has a Wikipedia entry. Silent on a miss: an empty/failed lookup
 * auto-opening a panel that just says "nothing found" would be a popup for
 * no reason, so a miss just leaves the chip alone for a manual check.
 */
async function maybeAutoShowSongInfo(track) {
  if (!els.songInfo || !window.player.getSongInfo || !track || !track.title) return;
  const key = trackLookKey(track);
  if (songInfoAutoShown.has(key)) return; // already offered this song a turn
  songInfoAutoShown.add(key);

  let info = null;
  try {
    info = await window.player.getSongInfo(track.title, track.artist || '');
  } catch {
    return;
  }

  // The song may have moved on while the lookup was in flight.
  if (!currentTrack || trackLookKey(currentTrack) !== key) return;
  if (!info || !info.extract) return;

  closeAnchoredFlyouts();
  document.body.classList.add('keybox-open'); // same anti-idle-fade fix openSongInfo uses
  els.songInfo.hidden = false;
  renderSongInfo(info, key, track.title);
}

/* "Similar songs" — stats.rs's on-demand listening-history match for the
   CURRENT track (same mood/genre intersect-then-fallback presets.js already
   uses for visuals). Manual open only, unlike the Wikipedia panel above:
   nobody asked for this one to interrupt playback on its own. */

function closeSimilar() {
  if (els.similar) els.similar.hidden = true;
}

/** One `<li>` for the similar-songs list — title/artist, and how long ago it
 *  was last played (relative, since an absolute timestamp means nothing at a
 *  glance for "you listened to this before"). */
function similarRow(song) {
  const li = document.createElement('li');
  li.className = 'insights__row';
  const name = document.createElement('span');
  name.className = 'insights__row-label';
  name.textContent = song.artist ? `${song.title} — ${song.artist}` : song.title;
  const when = document.createElement('span');
  when.className = 'insights__row-count';
  when.textContent = relativeTime(song.lastPlayedMs);
  li.append(name, when);
  return li;
}

/** @param {number} ms epoch ms @returns {string} e.g. "3d ago", "just now" */
function relativeTime(ms) {
  const diff = Date.now() - ms;
  if (!Number.isFinite(diff) || diff < 60_000) return 'just now';
  const mins = Math.round(diff / 60_000);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return `${days}d ago`;
}

async function openSimilar() {
  if (!els.similar || !window.player.getSimilarSongs) return;
  els.similar.hidden = false;
  if (!currentTrack || !currentTrack.title) {
    if (els.similarStatus) els.similarStatus.textContent = 'nothing playing yet';
    if (els.similarList) els.similarList.textContent = '';
    return;
  }

  const key = trackLookKey(currentTrack);
  if (els.similarStatus) els.similarStatus.textContent = 'looking through your history…';
  if (els.similarList) els.similarList.textContent = '';

  let songs = [];
  try {
    songs = await window.player.getSimilarSongs(currentTrack.title, currentTrack.artist || '');
  } catch { /* status below covers it */ }

  // The track may have changed while the request was in flight.
  if (!currentTrack || trackLookKey(currentTrack) !== key) return;

  if (!Array.isArray(songs) || songs.length === 0) {
    if (els.similarStatus) {
      els.similarStatus.textContent = 'nothing similar found yet — this needs the song\'s mood or genre to be known, and a few other songs in your history to compare against';
    }
    return;
  }

  if (els.similarStatus) els.similarStatus.textContent = '';
  if (els.similarList) for (const song of songs) els.similarList.appendChild(similarRow(song));
}

if (els.similarBtn) els.similarBtn.addEventListener('click', openSimilar);
if (els.similarClose) els.similarClose.addEventListener('click', closeSimilar);

/** Add files from disk to the library, and start playing them. */
async function addLocalFiles(fromFolder) {
  const picked = fromFolder
    ? await window.player.openLocalFolder()
    : await window.player.openLocalFiles();
  if (!picked || picked.length === 0) return;
  for (const f of picked) localFiles.set(libraryKey(f.artist, f.title), f);
  refreshSyncedList();
  window.LocalPlayer.enqueue(picked);
}

/*
  Watched folders (JOB-ENGINE.md §5.7/§7.16). Distinct from addLocalFiles
  above: that scans once and hands the result to the queue; this persists the
  folder and the backend keeps it re-scanned and pre-analysed in the
  background, so it survives a restart instead of needing to be re-picked
  every session.
*/

/** Re-fetch the watched-folder list from the backend and redraw it. */
async function refreshWatchedFolders() {
  if (!els.libraryWatchedList || !window.player.getLibraryFolders) return;
  let folders = [];
  try {
    folders = await window.player.getLibraryFolders();
  } catch { /* show whatever was drawn before */ return; }
  renderWatchedFolders(Array.isArray(folders) ? folders : []);
}

/** @param {Array<{path: string, trackCount: number, analyzedCount: number, lyricsSyncedCount: number}>} folders */
function renderWatchedFolders(folders) {
  if (!els.libraryWatchedList) return;
  els.libraryWatchedList.textContent = '';
  const frag = document.createDocumentFragment();
  for (const f of folders) {
    const li = document.createElement('li');
    li.className = 'library__watched-item';

    const name = document.createElement('span');
    name.className = 'library__watched-path';
    // The tail of the path is what tells two folders apart at a glance
    // ("Albums" vs "Downloads"); the full path is still one hover away.
    name.textContent = f.path.split(/[\\/]/).filter(Boolean).pop() || f.path;
    name.title = f.path;

    // Lyrics is the number people actually care about here ("is this song
    // ready to play with words on screen"); audio analysis is background
    // detail, so it only shows up in the tooltip.
    const count = document.createElement('span');
    count.className = 'library__watched-count';
    count.textContent = `${f.lyricsSyncedCount ?? 0}/${f.trackCount ?? 0} lyrics`;
    count.title = `${f.lyricsSyncedCount ?? 0}/${f.trackCount ?? 0} lyrics synced · ${f.analyzedCount ?? 0}/${f.trackCount ?? 0} audio analysed — both run in the background`;

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'library__watched-remove';
    remove.textContent = '×';
    remove.title = `Stop watching ${f.path}`;
    remove.addEventListener('click', async () => {
      const result = await window.player.removeLibraryFolder(f.path).catch(() => null);
      renderWatchedFolders(result && Array.isArray(result.folders) ? result.folders : folders.filter((x) => x.path !== f.path));
    });

    li.append(name, count, remove);
    frag.appendChild(li);
  }
  els.libraryWatchedList.appendChild(frag);
}

if (els.libraryBtn) els.libraryBtn.addEventListener('click', openLibrary);
if (els.libraryClose) els.libraryClose.addEventListener('click', closeLibrary);
if (els.librarySearch) els.librarySearch.addEventListener('input', renderLibrary);
if (els.libraryAdd) els.libraryAdd.addEventListener('click', () => addLocalFiles(false));
if (els.libraryAddFolder) els.libraryAddFolder.addEventListener('click', () => addLocalFiles(true));
if (els.libraryWatchFolder) {
  els.libraryWatchFolder.addEventListener('click', async () => {
    const result = await window.player.addLibraryFolder();
    if (result && result.status === 'ok' && Array.isArray(result.folders)) renderWatchedFolders(result.folders);
    else if (result && result.status === 'error') setStatus(result.message || 'could not watch that folder');
  });
}
/*
  Idle-lane backfill visibility (JOB-ENGINE.md §7.16). Everything the backend
  runs for a watched folder — audio DSP and lyrics lookups — happens on
  background threads with nothing on screen saying so, which reads as "stuck"
  even though it's genuinely running (often several files at once, across
  the CPU and I/O lanes). Piggybacks on the SAME `jobs` map + `#work` HUD
  chip + tray tooltip that whisper.js/presync already use for exactly this —
  "two things running at once both stay visible" was already true, the
  library backfill just never told it anything.
*/
function updateLibraryBackfillJob(payload) {
  const total = payload && payload.trackCount || 0;
  const analyzed = payload && payload.analyzedCount || 0;
  const lyricsSynced = payload && payload.lyricsSyncedCount || 0;
  const audioLeft = Math.max(0, total - analyzed);
  const lyricsLeft = Math.max(0, total - lyricsSynced);
  if (audioLeft === 0 && lyricsLeft === 0) {
    setJob('library-backfill', null);
    return;
  }
  const parts = [];
  if (lyricsLeft) parts.push(`${lyricsLeft} lyrics`);
  if (audioLeft) parts.push(`${audioLeft} audio`);
  setJob('library-backfill', `syncing library — ${parts.join(', ')} left`);
}

if (window.player.onLibraryChanged) {
  window.player.onLibraryChanged((payload) => {
    updateLibraryBackfillJob(payload);
    // Counts move as the backfill works through a newly-added folder — and so
    // does the main grid's "lyrics" badge, as warm_lyrics_cache lands real
    // synced lyrics for songs that have never been played. Only worth
    // redrawing while the panel showing them is actually open.
    if (!els.library || els.library.hidden) return;
    refreshWatchedFolders();
    refreshSyncedList();
  });
}

/* ------------------------------------------------------- local playback UI */

/*
  The transport only exists while a local file is loaded. When the overlay is
  watching Spotify, drawing play/pause buttons that cannot control it would be
  a lie about what this app can do.
*/
function updateTransport() {
  if (!els.transport || !window.LocalPlayer) return;
  const active = window.LocalPlayer.isActive();
  els.transport.hidden = !active;
  if (!active) return;
  const el = window.LocalPlayer.audioElement();
  if (els.trPlay) {
    els.trPlay.innerHTML = el && el.paused
      ? '<svg viewBox="0 0 16 16" fill="currentColor" stroke="none" aria-hidden="true"><path d="M4 2.6v10.8L13 8 4 2.6z"/></svg>'
      : '<svg viewBox="0 0 16 16" fill="currentColor" stroke="none" aria-hidden="true"><rect x="3.8" y="2.4" width="2.8" height="11.2"/><rect x="9.4" y="2.4" width="2.8" height="11.2"/></svg>';
  }
  if (els.trNow) {
    const q = window.LocalPlayer.queue;
    const i = window.LocalPlayer.index;
    els.trNow.textContent = q.length > 1 ? `${i + 1} / ${q.length}` : '';
  }
}

if (window.LocalPlayer) {
  /*
    A local file drives the whole app: position comes from `audio.currentTime`
    (exact, where SMTC is a 250ms poll), and the element is tapped directly for
    the reactive envelope — so the visuals react with no loopback capture and no
    permission prompt at all.
  */
  window.LocalPlayer.on('track', (track) => {
    durationMs = track.durationMs || 0;
    updateTransport();
    const el = window.LocalPlayer.audioElement();
    if (el && !audioEnabled && window.AudioReactive) {
      audioEnabled = window.AudioReactive.startFromElement(el);
      els.audioBtn.setAttribute('aria-pressed', String(audioEnabled));
      // Playing our own file answers the capture question for good.
      closeCaptureNudge();
      // Same reason as enableAudio(): this replaced the audio graph.
      if (window.MilkDrop) window.MilkDrop.reconnect();
    }
  });

  window.LocalPlayer.on('tick', (state) => {
    playbackStatus = state.status;
    anchorPositionMs = state.positionMs;
    anchorAt = performance.now();
    if (state.durationMs) durationMs = state.durationMs;
    document.body.classList.toggle('is-playing', state.status === 'Playing');
    updateTransport();
  });

  /* The whole song measured before the first chorus: the timeline is full, the
     tempo is known and a drop can be anticipated — on play one. */
  window.LocalPlayer.on('analysed', (track, summary) => {
    const bpm = summary.bpm ? ` · ${summary.bpm.toFixed(0)} BPM` : '';
    setStatus(`analysed ${track.title} in ${Math.round(summary.ms)}ms${bpm}`);
    // The measured grid, when the native pass produced one. Its BPM is also
    // what `summary.bpm` now carries, so the prior below is the grid's tempo
    // rather than the onset estimator's guess (beats.rs, JOB-ENGINE §7.12).
    songBeatsMs = summary.beatsMs || null;
    // The key arrives from the same pass, which usually lands after the
    // palette did — so re-apply the palette to pick up its tint.
    songKey = summary.key || null;
    applyPalette(null);
    if (summary.bpm && window.Tempo) {
      tempoLocked = true;
      tempoBpm = summary.bpm;
      beatPeriodMs = 60000 / summary.bpm;
      /*
        Hand it to the estimator as a prior, not just to the clock.

        Setting the clock alone was the bug: the live estimator carried on
        re-deriving a tempo from a rolling 12-second window and overwrote this
        within seconds. The prior makes the measurement stick, and makes the
        live path track the phase of a known tempo rather than argue about what
        the tempo is.
      */
      window.Tempo.setPrior(summary.bpm);
    }
    updateBpmChip();
  });

  if (els.trPlay) els.trPlay.addEventListener('click', () => { window.LocalPlayer.togglePlay(); updateTransport(); });
  if (els.trNext) els.trNext.addEventListener('click', () => window.LocalPlayer.next());
  if (els.trPrev) els.trPrev.addEventListener('click', () => window.LocalPlayer.previous());
  if (els.trStop) els.trStop.addEventListener('click', () => { window.LocalPlayer.stop(); updateTransport(); });
}

els.presyncBtn.addEventListener('click', () => {
  const willShow = els.presync.hasAttribute('hidden');
  if (willShow) {
    closeAnchoredFlyouts();
    els.presync.removeAttribute('hidden');
    document.body.classList.add('keybox-open'); // pin the HUD open while typing
    els.presyncInput.focus();
    refreshSyncedList(); // show the current library each time the panel opens
  } else {
    closePresync();
  }
});

if (els.presyncClose) els.presyncClose.addEventListener('click', closePresync);

els.presyncRun.addEventListener('click', async () => {
  const text = els.presyncInput.value.trim();
  if (!text) { els.presyncStatus.textContent = 'paste some tracks first'; return; }
  els.presyncRun.disabled = true;
  els.presyncStatus.textContent = 'starting…';
  try {
    /* Resolves as soon as the run is QUEUED, not when it finishes — the
       backend hands the list to the job engine and returns. So the button is
       re-enabled by the 'done' progress event below, not here; awaiting this
       call would re-enable it immediately and invite a second click over a
       run that has barely started. */
    await window.player.presyncList(text);
  } catch (err) {
    els.presyncStatus.textContent = err.message || 'pre-sync failed';
    els.presyncRun.disabled = false;
  }
});

els.presyncInput.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closePresync();
});

window.player.onPresyncProgress((data) => {
  if (!data) return;
  if (data.status === 'done') {
    els.presyncStatus.textContent = data.summary || 'done';
    els.presyncRun.disabled = false; // the run owns the button until it ends
    refreshSyncedList(); // reflect the newly-cached songs
    return;
  }
  const label = data.current ? ` · ${data.current}` : '';
  els.presyncStatus.textContent = `${data.done}/${data.total}${label}`;
});

refreshProviderChip();

let cursorTimer = null;
window.addEventListener('mousemove', () => {
  document.body.classList.add('show-cursor');
  clearTimeout(cursorTimer);
  cursorTimer = setTimeout(() => document.body.classList.remove('show-cursor'), 2500);
});

window.addEventListener('resize', resizeCanvas);
// Save everything learned about the current song on close.
window.addEventListener('beforeunload', () => {
  flushBeatmap();
  flushHeatmap();
});

/* Bootstrap. */
try {
  const bl = parseInt(localStorage.getItem('backdropLevel'), 10);
  if (!Number.isNaN(bl) && bl >= 0 && bl < BACKDROP_LEVELS.length) backdropLevel = bl;
  const se = localStorage.getItem('spritesEnabled');
  if (se !== null) spritesEnabled = se === '1';
  const lv = localStorage.getItem('lyricsVisible');
  if (lv !== null) lyricsVisible = lv === '1';
  liteMode = localStorage.getItem('liteMode') === '1';
  const mq = localStorage.getItem('mdQuality');
  if (mq && (mq === 'auto' || mq in MD_QUALITY_SCALE)) mdQuality = mq;
  const fc = localStorage.getItem('fpsCap');
  if (fc && fc in FPS_CAP_MS) fpsCap = fc;
  const vis = localStorage.getItem('visIntensity');
  if (vis && vis in VIS_INTENSITY) visIntensity = vis;
  // No global preset any more — each song carries its own look (see
  // applyLookForTrack). Only explicit per-song overrides are stored.
} catch { /* ignore */ }
applyBackdropLabel();
applyPresetLabel();
els.spritesBtn.setAttribute('aria-pressed', String(spritesEnabled));
els.perfBtn.setAttribute('aria-pressed', String(liteMode));
applyLyricsVisibility();
applyReducedMotion();

/* If audio-reactive was on last session, re-enable it. getDisplayMedia may need a
   user gesture, so attempt immediately and, on failure, retry on the first click. */
if (localStorage.getItem('audioEnabled') === '1') {
  enableAudio().then((ok) => {
    if (!ok) window.addEventListener('pointerdown', () => enableAudio(), { once: true });
  });
}

resizeCanvas();
seedGlows([palette[1], palette[2], palette[1]]);
requestAnimationFrame(drawBackdrop);
requestAnimationFrame(frame);

window.player.getPrefs().then((prefs) => {
  script = prefs.script === 'devanagari' ? 'devanagari' : 'latin';
  showTranslation = prefs.showTranslation !== false;
  applyScript();
  // Once the version is known, show the first-run welcome OR the what's-new
  // card — over a running backdrop rather than a blank window mid-boot.
  appVersion = prefs.appVersion || null;
  showWelcomeOrWhatsNew(appVersion);
});
window.player.getOffset().then((data) => {
  applyOffsetLabel((data && data.offsetMs) || 0);
});
setStatus('waiting for playback…');
applyMoodProfile(); // sets body[data-mood="neutral"] so CSS always has a value

/*
  A song already playing when the app launches gets exactly ONE `track` push
  from the Rust side, and Tauri events are fire-and-forget — nothing re-sends
  it if this listener wasn't attached yet when it fired, and an unchanging
  song never produces a second one to catch. onTrack/onTick above are already
  registered by the time synchronous script execution reaches this line, so
  asking the backend to replay whatever it currently knows here is ordered by
  construction, not by which of two independent things happens to run first.
*/
window.player.resyncSmtc();
