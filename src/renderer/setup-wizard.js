'use strict';

/*
  Setup wizard — the first run, and "Run setup again" in Settings.

  WHY A WIZARD. Everything it sets already existed, scattered: the frame-rate
  cap and MilkDrop quality in Settings, the local AI CLIs under 🔑, one
  HuggingFace key field (and no field at all for Gemini, Groq or Claude keys),
  offline models fetched mid-song behind a consent prompt, the music-video and
  AcoustID keys further down. A new user met none of it until something failed.
  The wizard walks the same controls in order, once, with a recommendation
  at each step:

    1 Welcome
    2 Performance  measures this machine (the real frame cost of a heavy look,
                   not a guess from the GPU's name) and applies a profile
    3 Listening    system-audio capture (what makes the visuals react) and
                   start with the system
    4 AI           Claude / GitHub Copilot (gh models) / Gemini / Antigravity /
                   Ollama CLIs found on this machine, or a cloud key
    5 Models       the offline models, downloaded now instead of mid-song
    6 Extras       YouTube and AcoustID keys
    7 Done

  NOTHING HERE IS A SECOND IMPLEMENTATION. Every step drives the existing
  control or command: the profile sets the Settings selects and the Lite
  button (so Settings shows what the wizard chose), the AI step calls the same
  localcli_* and set_api_key commands as the 🔑 panel, and the model step's
  downloads go through setup.rs into models::ensure — the same pinned,
  verified files the on-demand path fetches.

  Every step can be skipped, and closing the wizard keeps whatever was
  already applied. Key values are sent to the backend and never kept here or
  read back.

  Runs after renderer.js and onboarding-cards.js and shares their globals
  (els, liteMode, presetId, drawCostMs, frameIntervalMs, audioEnabled,
  enableAudio, refreshButtons, refreshProviderChip, setStatus).

  Exposed on window.SetupWizard: { open, close, isOpen, recommendProfile, PROFILES }.
*/

(function () {
  /* -------------------------------------------------------- pure helpers */

  /** What each performance profile sets. */
  const PROFILES = {
    best: { name: 'Best quality', lite: false, fpsCap: 'auto', mdQuality: 'high', blurb: 'Full resolution at your display\'s refresh rate.' },
    balanced: { name: 'Balanced', lite: false, fpsCap: '60', mdQuality: 'standard', blurb: 'Capped at 60 fps, MilkDrop at standard resolution.' },
    saver: { name: 'Battery saver', lite: true, fpsCap: '30', mdQuality: 'performance', blurb: 'Lite mode, 30 fps — for laptops on battery and older GPUs.' },
  };

  /* GPUs that are software or very weak, by renderer string. Only used when
     the frame cost could not be measured (nothing was drawing). */
  const SOFTWARE_GPU = /swiftshader|llvmpipe|softpipe|basic render|microsoft basic/i;
  const STRONG_GPU = /nvidia|geforce|rtx|gtx|radeon rx|radeon pro|apple m\d|arc a\d/i;

  /**
   * The profile to recommend.
   * @param {{costMs: number|null, fps: number|null, gpu: string, onBattery: boolean}} m
   *   costMs: measured cost of one frame of a heavy look; fps: frames actually drawn
   * @returns {'best'|'balanced'|'saver'}
   */
  function recommendProfile({ costMs, fps, gpu, onBattery }) {
    let pick;
    if (Number.isFinite(costMs) && costMs > 0) {
      // A frame at 60 fps has 16.7 ms. Under ~6 ms leaves headroom for
      // MilkDrop and transcription running alongside; over ~12 ms the heavy
      // looks will drop frames.
      if (costMs < 6 && !(fps > 0 && fps < 50)) pick = 'best';
      else if (costMs < 12) pick = 'balanced';
      else pick = 'saver';
    } else if (SOFTWARE_GPU.test(gpu || '')) pick = 'saver';
    else if (STRONG_GPU.test(gpu || '')) pick = 'best';
    else pick = 'balanced';
    if (onBattery && pick === 'best') pick = 'balanced';
    return pick;
  }

  /** "80 MB" from bytes. */
  function mb(bytes) {
    const m = bytes / 1e6;
    return m >= 10 ? `${Math.round(m)} MB` : `${m.toFixed(1)} MB`;
  }

  window.SetupWizard = { recommendProfile, PROFILES, mb };
  if (typeof document === 'undefined' || !document.getElementById('setup')) return;

  /* ------------------------------------------------------------ elements */

  const $ = (id) => document.getElementById(id);
  const panel = $('setup');
  const steps = [...panel.querySelectorAll('.setup__step')];
  const dots = $('setup-dots');
  const back = $('setup-back');
  const next = $('setup-next');
  const skip = $('setup-skip');
  const DONE_KEY = 'setupDone';
  let at = 0;

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };
  const write = (k, v) => { try { localStorage.setItem(k, v); } catch { /* ignore */ } };

  /* --------------------------------------------------------- navigation */

  function show(i) {
    at = Math.max(0, Math.min(steps.length - 1, i));
    steps.forEach((s, j) => { s.hidden = j !== at; });
    dots.replaceChildren(...steps.map((s, j) => {
      const d = el('span', `setup__dot${j === at ? ' is-on' : ''}${j < at ? ' is-done' : ''}`);
      d.title = s.dataset.title || '';
      return d;
    }));
    back.hidden = at === 0;
    next.textContent = at === steps.length - 1 ? 'Finish' : at === 0 ? 'Start setup' : 'Next';
    skip.hidden = at === steps.length - 1;
    const enter = ENTER[steps[at].dataset.step];
    if (enter) enter();
    const focus = steps[at].querySelector('[data-autofocus]') || next;
    focus.focus();
  }

  function open() {
    if (typeof closeRailPanels === 'function') closeRailPanels(panel);
    if (els.welcome) els.welcome.hidden = true;
    // Opened from the what's-new card: that card has been read.
    if (els.whatsnew && !els.whatsnew.hidden && typeof closeWhatsNew === 'function') {
      closeWhatsNew(typeof appVersion === 'string' ? appVersion : '');
    }
    panel.hidden = false;
    document.body.classList.add('show-cursor');
    show(0);
  }

  function close() {
    panel.hidden = true;
    write(DONE_KEY, '1');
    // The first-run card's job is done by the wizard.
    write('welcomeSeen', '1');
  }

  back.addEventListener('click', () => show(at - 1));
  next.addEventListener('click', () => (at === steps.length - 1 ? close() : show(at + 1)));
  skip.addEventListener('click', close);
  panel.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.stopPropagation(); close(); }
  });

  /* ------------------------------------------------------- 2 performance */

  const perf = {
    result: $('setup-perf-result'), run: $('setup-perf-run'),
    choices: $('setup-profiles'),
  };
  let measured = null;
  let chosenProfile = null;

  function gpuName() {
    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl');
      if (!gl) return 'no WebGL';
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const name = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
      const lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
      return String(name || 'unknown');
    } catch { return 'unknown'; }
  }

  async function onBattery() {
    try {
      if (!navigator.getBattery) return false;
      const b = await navigator.getBattery();
      return !b.charging;
    } catch { return false; }
  }

  /**
   * Measure, don't guess: run a heavy look (Concert, every 2D layer on) for
   * a few seconds and read the renderer's own smoothed frame cost, then put
   * the look back. The look is set directly rather than chosen, so the
   * measurement is not remembered as this song's look.
   */
  async function measure() {
    perf.run.disabled = true;
    perf.result.textContent = 'Measuring… (about 4 seconds)';
    const keep = presetId;
    const keepLite = liteMode;
    liteMode = false;
    presetId = 'concert';
    const costs = [];
    const intervals = [];
    const t0 = performance.now();
    await new Promise((done) => {
      const tick = () => {
        if (typeof drawCostMs === 'number' && drawCostMs > 0) costs.push(drawCostMs);
        if (typeof frameIntervalMs === 'number' && frameIntervalMs > 0) intervals.push(frameIntervalMs);
        if (performance.now() - t0 < 4000) setTimeout(tick, 100); else done();
      };
      setTimeout(tick, 600); // let the look's first, unrepresentative frames pass
    });
    presetId = keep;
    liteMode = keepLite;
    const median = (a) => (a.length ? [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)] : null);
    const costMs = median(costs);
    const iv = median(intervals);
    // A cost that never changed means nothing was drawing (no song yet, the
    // window hidden): fall back to the GPU's name rather than report noise.
    const flat = costs.length < 5 || Math.max(...costs) - Math.min(...costs) < 1e-6;
    measured = {
      costMs: flat ? null : costMs,
      fps: flat || !iv ? null : Math.round(1000 / iv),
      gpu: gpuName(),
      onBattery: await onBattery(),
    };
    perf.run.disabled = false;
    perf.run.textContent = 'Measure again';
    showProfiles();
  }

  function showProfiles() {
    const pick = recommendProfile(measured || { gpu: gpuName() });
    if (!chosenProfile) chosenProfile = pick;
    if (measured) {
      perf.result.textContent = measured.costMs
        ? `A heavy look cost ${measured.costMs.toFixed(1)} ms a frame${measured.fps ? ` (${measured.fps} fps)` : ''}${measured.onBattery ? ', on battery' : ''}.`
        : `Nothing was drawing to measure — judged from your GPU instead${measured.onBattery ? ', on battery' : ''}. Play a song and measure again for a real number.`;
    }
    perf.choices.replaceChildren(...Object.entries(PROFILES).map(([id, p]) => {
      const b = el('button', 'setup__choice');
      b.type = 'button';
      b.setAttribute('aria-pressed', String(id === chosenProfile));
      b.append(el('strong', '', `${p.name}${id === pick ? ' — recommended' : ''}`), el('span', '', p.blurb));
      b.addEventListener('click', () => { chosenProfile = id; applyProfile(id); showProfiles(); });
      return b;
    }));
  }

  /** Apply through the Settings controls themselves, so they show it too. */
  function applyProfile(id) {
    const p = PROFILES[id];
    if (!p) return;
    const setSelect = (sid, v) => {
      const s = $(sid);
      if (!s) return;
      s.value = v;
      s.dispatchEvent(new Event('change'));
    };
    setSelect('keybox-fps-cap', p.fpsCap);
    setSelect('keybox-md-quality', p.mdQuality);
    if (Boolean(liteMode) !== p.lite && els.perfBtn) els.perfBtn.click();
    write('perfProfile', id);
    if (typeof setStatus === 'function') setStatus(`Performance: ${p.name}`);
  }

  perf.run.addEventListener('click', measure);

  /* --------------------------------------------------------- 3 listening */

  const listen = { audio: $('setup-audio'), audioNote: $('setup-audio-note'), autostart: $('setup-autostart') };

  function showListening() {
    listen.audio.setAttribute('aria-pressed', String(Boolean(audioEnabled)));
    listen.audio.textContent = audioEnabled ? '♫ Listening — on' : '♫ Turn on listening';
    if (window.player && window.player.getAutostart) {
      window.player.getAutostart().then((v) => { listen.autostart.checked = Boolean(v); }).catch(() => {});
    }
  }
  listen.audio.addEventListener('click', async () => {
    if (!audioEnabled) await enableAudio();
    if (typeof refreshButtons === 'function') refreshButtons();
    listen.audioNote.textContent = audioEnabled
      ? 'On. The visuals now react to what is actually playing.'
      : 'Could not start capture here — you can turn it on later with ♫.';
    showListening();
  });
  listen.autostart.addEventListener('change', () => {
    if (window.player && window.player.setAutostart) window.player.setAutostart(listen.autostart.checked).catch(() => {});
  });

  /* ----------------------------------------------------------------- 4 AI */

  const ai = { clis: $('setup-clis'), status: $('setup-ai-status'), keys: $('setup-keys') };
  /* Names as people know them. The backend ids stay as they are. */
  const CLI_NAMES = {
    claude: 'Claude Code', copilot: 'GitHub Copilot (gh models)', gemini: 'Gemini CLI',
    antigravity: 'Antigravity', ollama: 'Ollama — fully local',
  };
  const CLI_ORDER = ['claude', 'copilot', 'gemini', 'antigravity', 'ollama'];
  const CLOUD_KEYS = [
    { name: 'GEMINI_API_KEY', label: 'Gemini API key', hint: 'Free tier at aistudio.google.com', ph: 'AIza…' },
    { name: 'ANTHROPIC_API_KEY', label: 'Claude API key', hint: 'console.anthropic.com', ph: 'sk-ant-…' },
    { name: 'GROQ_API_KEY', label: 'Groq API key', hint: 'Free tier at console.groq.com', ph: 'gsk_…' },
    { name: 'HF_API_KEY', label: 'HuggingFace token', hint: 'huggingface.co/settings/tokens', ph: 'hf_…' },
  ];

  async function showAi() {
    ai.clis.textContent = 'Looking for AI tools on this computer…';
    let detected = [];
    let status = {};
    let setup = null;
    try {
      [detected, status, setup] = await Promise.all([
        window.player.localcliDetect(), window.player.localcliStatus(),
        window.player.setupStatus ? window.player.setupStatus() : null,
      ]);
    } catch { /* show what we have */ }
    const chosen = status && status.consented ? status.id : null;
    const byId = new Map((Array.isArray(detected) ? detected : []).map((d) => [d.id, d]));
    ai.clis.replaceChildren(...CLI_ORDER.filter((id) => byId.has(id)).map((id) => cliCard(byId.get(id), chosen)));
    const have = new Set((setup && setup.keys) || []);
    ai.keys.replaceChildren(...CLOUD_KEYS.map((k) => keyRow(k, have.has(k.name))));
    describeProvider(setup && setup.provider, chosen);
  }

  function describeProvider(provider, cli) {
    const parts = [];
    if (provider) parts.push(`cloud: ${provider}`);
    if (cli) parts.push(`local: ${CLI_NAMES[cli] || cli}`);
    ai.status.textContent = parts.length
      ? `AI features are on (${parts.join(', then ')}).`
      : 'No AI set up yet — translation, transliteration and mood need one of these.';
  }

  function cliCard(c, chosen) {
    const card = el('div', `setup__cli${c.installed ? '' : ' is-missing'}`);
    const head = el('div', 'setup__cli-head');
    head.append(el('strong', '', CLI_NAMES[c.id] || c.label));
    head.append(el('span', 'setup__tag', c.installed ? (c.verified ? 'found · tested' : 'found') : 'not installed'));
    card.append(head);
    const row = el('div', 'setup__row');
    if (c.installed) {
      const use = el('button', 'chip', chosen === c.id ? '✓ In use' : 'Use this');
      use.type = 'button';
      use.setAttribute('aria-pressed', String(chosen === c.id));
      use.addEventListener('click', async () => {
        await window.player.localcliConsent(chosen === c.id ? null : c.id).catch(() => {});
        if (typeof refreshProviderChip === 'function') refreshProviderChip();
        showAi();
      });
      const test = el('button', 'chip chip--muted', 'Test');
      test.type = 'button';
      const out = el('span', 'setup__note');
      test.addEventListener('click', async () => {
        test.disabled = true;
        out.textContent = 'Asking it something small… (can take a minute the first time)';
        const r = await window.player.localcliTest(c.id).catch(() => null);
        test.disabled = false;
        out.textContent = r && r.status === 'ok' ? '✓ It answered.' : `✗ ${(r && r.message) || 'No answer'} — is it signed in? Run it once in a terminal.`;
      });
      row.append(use, test, out);
    } else {
      const cmd = el('code', 'setup__cmd', c.install);
      row.append(cmd);
      if (!/^https?:/.test(c.install)) {
        const copy = el('button', 'chip chip--muted', 'Copy');
        copy.type = 'button';
        copy.addEventListener('click', () => {
          navigator.clipboard.writeText(c.install).then(() => { copy.textContent = 'Copied'; }).catch(() => {});
        });
        row.append(copy);
      }
      row.append(el('span', 'setup__note', 'Install it, sign in once in a terminal, then Check again.'));
    }
    card.append(row);
    return card;
  }

  function keyRow(k, isSet) {
    const row = el('label', 'setup__key');
    row.append(el('span', 'setup__key-label', k.label));
    const input = el('input', 'keybox__input');
    input.type = 'password';
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.placeholder = isSet ? 'saved — type to replace' : k.ph;
    const save = el('button', 'chip', 'Save');
    save.type = 'button';
    const note = el('span', 'setup__note', isSet ? '✓ set' : k.hint);
    save.addEventListener('click', async () => {
      const value = input.value.trim();
      if (!value) return;
      note.textContent = 'saving…';
      const res = await window.player.setApiKey(k.name, value).catch(() => null);
      input.value = '';
      note.textContent = res && res.status === 'ok' ? '✓ saved on this computer' : 'save failed';
      if (typeof refreshProviderChip === 'function') refreshProviderChip();
      if (res && res.status === 'ok') describeProvider(res.provider, null);
    });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') save.click(); });
    row.append(input, save, note);
    return row;
  }
  $('setup-ai-recheck').addEventListener('click', showAi);

  /* ------------------------------------------------------------- 5 models */

  const MODELS = [
    { id: 'speech', name: 'Speech recognition', what: 'Writes synced lyrics for songs no lyrics site has (Whisper + a voice detector).', rec: true },
    { id: 'hindi', name: 'Hindi script pack', what: 'Shows romanised Hindi lyrics in Devanagari.', rec: false },
    { id: 'diarization', name: 'Who\'s singing', what: 'Tells singers apart, so duets are coloured per voice.', rec: false },
    { id: 'isolation', name: 'Vocal isolation', what: 'Cleaner transcription on loud mixes. The biggest by far.', rec: false },
  ];
  const mrows = new Map();
  const modelList = $('setup-models');
  const modelGo = $('setup-models-go');

  async function showModels() {
    const st = window.player.setupStatus ? await window.player.setupStatus().catch(() => null) : null;
    const info = new Map(((st && st.models) || []).map((m) => [m.id, m]));
    if (st && st.hindi) info.set('hindi', { installed: st.hindi.installed, bytes: st.hindi.downloadBytes, missingBytes: st.hindi.installed ? 0 : st.hindi.downloadBytes });
    modelList.replaceChildren(...MODELS.map((m) => {
      const i = info.get(m.id) || {};
      const row = el('label', 'setup__model');
      const box = el('input');
      box.type = 'checkbox';
      box.checked = !i.installed && m.rec;
      box.disabled = Boolean(i.installed);
      const text = el('span', 'setup__model-text');
      text.append(el('strong', '', `${m.name}${m.rec ? ' — recommended' : ''}`), el('span', '', m.what));
      const size = el('span', 'setup__size', i.installed ? '✓ installed' : i.bytes ? mb(i.missingBytes || i.bytes) : '');
      const bar = el('progress', 'setup__bar');
      bar.max = 100;
      bar.value = 0;
      bar.hidden = true;
      row.append(box, text, size, bar);
      mrows.set(m.id, { box, size, bar, installed: Boolean(i.installed) });
      return row;
    }));
    updateModelButton();
  }
  modelList.addEventListener('change', updateModelButton);

  function updateModelButton() {
    const want = [...mrows.values()].filter((r) => r.box.checked && !r.installed).length;
    modelGo.disabled = want === 0;
    modelGo.textContent = want ? `Download ${want} selected` : 'Nothing to download';
  }

  modelGo.addEventListener('click', async () => {
    const ids = [...mrows.entries()].filter(([, r]) => r.box.checked && !r.installed).map(([id]) => id);
    for (const id of ids) {
      const r = mrows.get(id);
      r.box.disabled = true;
      r.bar.hidden = false;
      r.size.textContent = 'starting…';
    }
    modelGo.disabled = true;
    const fetchIds = ids.filter((id) => id !== 'hindi');
    if (fetchIds.length) await window.player.setupDownloadModels(fetchIds).catch(() => {});
    if (ids.includes('hindi')) window.player.hindiPackDownload().catch(() => {});
  });

  function modelEvent(id, d) {
    const r = mrows.get(id);
    if (!r || !d) return;
    if (d.stage === 'progress' || d.stage === 'downloading') {
      r.bar.hidden = false;
      r.bar.value = d.percent || 0;
      r.size.textContent = `${Math.round(d.percent || 0)}%`;
    } else if (d.stage === 'building') {
      r.size.textContent = 'unpacking…';
    } else if (d.stage === 'done') {
      r.installed = true;
      r.bar.hidden = true;
      r.size.textContent = '✓ installed';
    } else if (d.stage === 'error') {
      r.bar.hidden = true;
      r.box.disabled = false;
      r.size.textContent = `✗ ${d.message || 'failed'} — try again`;
      updateModelButton();
    }
  }
  if (window.player && window.player.onSetupModel) window.player.onSetupModel((d) => modelEvent(d && d.id, d));
  if (window.player && window.player.onHindiPack) window.player.onHindiPack((d) => modelEvent('hindi', d));

  /* ------------------------------------------------------------- 6 extras */

  function showExtras() {
    const box = $('setup-extra-keys');
    if (box.childElementCount) return;
    box.append(
      keyRow({ name: 'YOUTUBE_API_KEY', label: 'YouTube API key', hint: '▶ Video finds each song\'s official video by itself', ph: 'AIza…' }, false),
      keyRow({ name: 'ACOUSTID_API_KEY', label: 'AcoustID key', hint: 'Identifies songs a player reports badly, by their sound', ph: 'acoustid.org/new-application' }, false),
    );
    window.player.setupStatus && window.player.setupStatus().then((st) => {
      const have = new Set((st && st.keys) || []);
      const [yt, ac] = box.querySelectorAll('.setup__key');
      if (have.has('YOUTUBE_API_KEY')) yt.querySelector('.setup__note').textContent = '✓ set';
      if (have.has('ACOUSTID_API_KEY')) ac.querySelector('.setup__note').textContent = '✓ set';
    }).catch(() => {});
  }

  /* --------------------------------------------------------------- 7 done */

  async function showDone() {
    const list = $('setup-summary');
    const st = window.player.setupStatus ? await window.player.setupStatus().catch(() => null) : null;
    const cli = st && st.localcli && st.localcli.consented ? (CLI_NAMES[st.localcli.id] || st.localcli.id) : null;
    const installed = ((st && st.models) || []).filter((m) => m.installed).length + (st && st.hindi && st.hindi.installed ? 1 : 0);
    const lines = [
      `Performance: ${PROFILES[chosenProfile] ? PROFILES[chosenProfile].name : 'unchanged'}`,
      `Listening: ${audioEnabled ? 'on' : 'off'}`,
      `AI: ${[st && st.provider, cli].filter(Boolean).join(' + ') || 'not set up'}`,
      `Offline models: ${installed} installed`,
    ];
    list.replaceChildren(...lines.map((t) => el('li', '', t)));
  }

  const ENTER = {
    perf: () => { if (!measured) measure(); else showProfiles(); },
    listen: showListening,
    ai: showAi,
    models: showModels,
    extras: showExtras,
    done: showDone,
  };

  /* Settings → "Run setup again". */
  const again = $('keybox-setup');
  if (again) again.addEventListener('click', open);

  /* An install from before the wizard existed never saw it: offer it on the
     next what's-new card, once, until setup has been run or skipped. */
  const fromWhatsNew = $('whatsnew-setup');
  if (fromWhatsNew) {
    let done = true;
    try { done = localStorage.getItem(DONE_KEY) === '1'; } catch { /* no storage: do not offer */ }
    fromWhatsNew.hidden = done;
    fromWhatsNew.addEventListener('click', open);
  }

  window.SetupWizard = Object.assign(window.SetupWizard, {
    open, close, isOpen: () => !panel.hidden,
    /** First run: the wizard, instead of the welcome card. */
    maybeOpenFirstRun() {
      let done = false;
      try { done = localStorage.getItem(DONE_KEY) === '1' || localStorage.getItem('welcomeSeen') === '1'; } catch { done = true; }
      if (!done) open();
      return !done;
    },
  });
})();
