# Changelog

All notable changes to Lyric Overlay. Versions follow [semantic versioning](https://semver.org/).






## 0.66.0 — 2026-12-13

- **Setup wizard.** The first launch walks through performance, listening,
  AI and offline models, and ⚙ Settings → **Run setup again** brings it back.
  Performance is measured, not guessed: it times a heavy look on your machine
  and recommends Best quality, Balanced or Battery saver. The AI step finds
  Claude Code, GitHub Copilot (`gh models`), Gemini CLI, Antigravity and Ollama
  on the computer, lets you pick and test one, and takes Gemini, Claude, Groq
  or HuggingFace keys (until now only a HuggingFace key could be entered in the
  app). Offline models download up front with progress bars, instead of the app
  asking in the middle of a song.
- **Music video, edited to the beat.** The sixteen toy effects (thermal, neon
  halftone, tunnel...) are replaced by the tools editors actually use, stacked:
  film grades (teal & orange, Kodak 2383, Fuji Eterna, bleach bypass,
  cross-process, day for night, silver mono, warm vintage), grain, halation,
  vignette, chromatic aberration, gate weave and letterbox bars, plus beat
  edits: punch-ins, shake and flash frames on the drop, stutter fills, a freeze
  frame, and multicam cuts every 1, 2 or 4 bars. A second deck of the same video
  plays ahead or behind and swaps in on the downbeat, so cuts land on time. Each
  section change gets a whip pan, zoom-through, flash, glitch or dip to black.
  Eight one-click styles (Cinematic, 16mm film, Velocity edit, Hype, VHS, Noir,
  Dreamy, Clean) set all of it, and Fine-tune opens every control. On YouTube,
  where the video's pixels can't be read, the grade, punch, shake, letterbox,
  grain and flashes still apply. Respects the OS reduce-motion setting.
- **Real previews in ☰ Browse, for every look, from the start.** Each Overlay,
  Shaders and Prism card shows a picture of the look itself, rendered from the
  real engines reacting to music (`scripts/render-look-previews.mjs`), instead
  of a coloured gradient until the look had been played. Mix and Remix show
  four of the looks they rotate through.

## 0.65.0 — 2026-11-20

- **Erase everything, in one click (well, two).** Settings → Privacy →
  **Erase everything** deletes every cache, setting, API key, listening
  history, preview and downloaded model, then restarts. The wipe runs at the
  next launch, before anything has opened a file — on Windows an open file
  can't be deleted, and a half-done erase that looks finished is the worst
  thing a privacy button can do. It only ever touches the app's own folder.
- **Crash reports carry nothing about you.** The opt-in remote crash report
  already left out song, artist and lyrics, but the error text itself could
  name your user folder or a file like `Artist - Title.mp3`. Your home path,
  account name and every media file name are now stripped before anything
  leaves the machine. The local crash log keeps the full text.
- **A privacy policy that matches the app.** Rewritten to cover everything
  the app actually contacts: AcoustID (audio fingerprint), YouTube search and
  the video relay page, Wikipedia, Anthropic, the command-line AI tools,
  model downloads, opt-in crash reports (90-day retention) and the local
  listening history. A 🔒 Privacy policy button in Settings opens it.
- **Previews for every look, not just MilkDrop.** ☰ Browse in Overlay,
  Shaders and Prism now shows a real snapshot of each look the first time it
  has been on screen for a few seconds, in place of a placeholder gradient.
  Snapshots are kept locally alongside MilkDrop's.
- **Readable dropdowns on Linux.** Every select was drawn by the light GTK
  theme — white on the dark UI. They are dark now, with the accent on the
  chosen option.

## 0.64.0 — 2026-11-19

- **The cover, in motion — two new looks.** **Cover Earth** dives endlessly
  into the album art, Google Earth style: the cover holds a smaller copy of
  itself at its centre, which fades in as the camera nears it, so the loop
  never jumps and the cover's middle (usually a face) is never hidden. The
  dive is tempo-locked, surges on each kick, and on a drop throws itself
  into reverse — the pull back out to orbit. **Cover Glass** is the Apple
  Music look: a soft, slowly flowing wash of the cover's own colours behind
  the sharp, rounded cover, which breathes with the beat, slowly zooms, and
  catches a sheen of light on a drop. The 🎬 Director now uses Cover Glass
  for quiet passages too.
- **Ten new effects on a downloaded music video, three of them only
  possible from disk.** **Echo trails** (each frame over a zooming, turning
  copy of the last — the VJ feedback loop), **Time warp** (slit-scan: every
  row a different moment of the last second) and **Datamosh** (old pixels
  slide along the motion and only refresh where the video changes) all need
  the video's past frames, which YouTube's player never gives up. Plus
  **Neon glow**, **Neon halftone**, **Glitch**, **Zoom rush**, **Tunnel**,
  **Dive** (an endless zoom into the video) and **Thermal**. All measured at
  a full 61-62 fps in WebKitGTK on 720p footage.
- **Five new neon-family grades:** Ultra neon, Cyber (pink/cyan), Acid,
  Sunset and Neon negative.
- **Video Director:** builds now rush (Zoom rush), drops glow (Neon glow),
  outros trail (Echo).

## 0.63.1 — 2026-11-19

- **▶ Video from disk actually plays on Linux.** yt-dlp saves YouTube's
  video-only stream as a *fragmented* MP4, which WebKitGTK cannot play from
  memory: it ran ~5 seconds, jumped to the end, was seeked back, and looped
  like that — the video stuttered or never showed. Downloads are now
  rewritten as a regular MP4 with your own ffmpeg (a stream copy, about a
  fifth of a second; nothing is re-encoded), and videos you already
  downloaded are fixed the next time they play. A fragmented file you link
  with 📁 Open file… plays from a fixed copy — your own file is never
  touched. Without ffmpeg the app says so and falls back to YouTube instead
  of looping.
- **Smooth video playback on Linux.** Keeping the video in time used to
  nudge its speed ten times a second, and on WebKitGTK every speed change
  stalls the picture: measured 4 fps instead of 25. It now only corrects
  drift past 0.12s, at one gentle ±5%, back to full frame rate.
- **Switch between your file and YouTube.** A song with both a downloaded or
  linked video and a YouTube one gets a ▶ Switch to YouTube / 💾 Switch to
  downloaded copy button in the ▶ Video panel, remembered per song.

## 0.63.0 — 2026-11-19

- **🎬 Director 2.0 — it directs a song from its first play, and every cut
  lands.** It used to learn a song's sections only after hearing half of it,
  so a new song from Spotify or YouTube sat on one look; it now reads the
  sections off what you are hearing as it plays (judged against the song's
  own loudest part, held long enough never to flicker). Scene changes wait
  for the next bar line, and each one is covered: a white hit into a drop, a
  dip to black into a quiet part, a bloom in the song's colour otherwise — so
  a switch (and a shader warming up) is never a raw cut. A drop now cuts in
  once per section and never in a quiet one. Fixed: the song's own look no
  longer jumps back over the Director's scene when its mood arrives.
- **Video Director.** With ▶ Video and 🎬 Director both on, the video's
  style follows the song too: dreamy and alone in the intro, natural under
  soft visuals in a verse, tightening through a build, neon under full
  visuals with a harder kick punch on the drop, noir in a break.

- **▶ Video can play from your disk.** ⬇ Download saves the song's video
  with *your own* `yt-dlp` (shown when it is installed — `pacman -S yt-dlp`,
  `pip install yt-dlp` or `winget install yt-dlp`; the app never ships a
  downloader) and plays it from there; 📁 Open file… links any video you
  already have. A file is kept in time far more tightly than the YouTube
  player — it is steered by its playback speed instead of re-seeked, and
  learns how late a seek lands — works offline, and is remembered per song.

- **Effects on the video itself.** With a downloaded or linked video, ▶ Video
  can bend the footage: Kaleido, RGB split, Mosaic, Neon edges, Mirror —
  all moving with the kick, the bass and the drop. On *Auto* the 🎬 Director
  picks one per section: the split tightening through a build, the
  kaleidoscope on the drop, neon outlines in a break.

- **Find works without an API key** when yt-dlp is installed: it searches
  with your yt-dlp and ranks the results the same way. Ranking fixed: a
  re-upload copying the official title could tie with the real video and
  win; the artist's own channel now counts for more than their name in a
  title, and popularity breaks ties.

## 0.62.2 — 2026-11-19

- **Fix: ▶ Video showed YouTube's "Video player configuration error" on
  Linux and macOS.** YouTube only plays embeds on a real website, and the
  app's page isn't one there. The video now plays through a small relay page
  on the Lyric Overlay website, the same way on every platform.

## 0.62.1 — 2026-11-19

- **Fix: ▶ Video showed a black screen instead of the music video.** The
  page's security policy didn't allow YouTube's player frame, so it was
  blocked without any error. The video now plays.

## 0.62.0 — 2026-11-18

- **▶ Music video — the song's video, playing in time under the visuals.**
  More → ▶ Video. YouTube's own player, muted, full-screen behind
  everything, kept in sync with whatever you are actually listening to
  (Spotify, a browser, the app's own player): it follows the song's
  position, pauses and plays with it, and re-seeks if it drifts by more than
  half a second. Nothing is downloaded. The app's visuals blend over it
  (soft, full, or video only), it gets a colour grade (Neon, Song colours,
  Noir, Dream, VHS) and it punches in on the kick. Music videos rarely match
  the album track exactly — an intro, a skit, a longer outro — so the first
  guess treats extra length as an intro, and `[` / `]` nudge it a quarter
  second at a time; the video and its sync are remembered per song. With a
  YouTube API key (⚙ Settings, free) the official video is found
  automatically — ranked over lyric videos, live cuts, covers, sped-up
  edits and audio-only uploads by title, channel, wording and length;
  without one, paste the link once.
- **Cover 3D** — a new Overlay look: the song's cover art as a lit relief
  you fly over. A depth map estimated from the cover (bright, saturated,
  central parts come forward; fine detail gets its own small relief) is
  ray-marched for real parallax: the camera sways, dollies in on the kick,
  the relief deepens on a drop, and a circling light picks out the shapes.
  The Director uses it for calm sections too.
- **🎬 Director: the look follows the song.** Press `D`, or 🎬 in ☰ Browse,
  and the app directs the visuals like a VJ who has heard the song before:
  calm Prism or an Overlay look for the intro, breaks and outro; flowing
  shaders for verses; tunnels and pulses for builds; the heaviest scenes
  (lasers, hyperspace, lightning) on drops. It reads the sections the app
  already learns for every song, the mood picks Prism's colours, and the
  genre sets how hard a drop goes (lasers for metal and EDM, a full-tilt
  Prism for jazz or lo-fi). The same song is directed the same way every
  time. Nothing is saved: turn it off, or pick a look yourself, and you are
  back on your own look.
- **Prism Remix.** The first card in Prism's browser: one mode morphing into
  the next on every drop and section change — a twist and zoom from one shape
  into a related one (it changes one or two of form, warp and palette, never
  all three), so it evolves instead of cutting. A plain Prism mode costs
  exactly what it did; the second mode is only drawn during a morph.
- **Lyrics that take the beat.** Every kick now lands on the word being sung,
  and a drop or a hard kick ripples through the whole line. The style fits
  the song: *shatter* for metal and hard music, *glitch* for electronic,
  *float* for calm and lo-fi, *bounce* otherwise. ⚙ Settings → Lyric
  typography picks one or turns it off; Reduce Motion keeps it to a gentle
  lift.
- **Fixed: `B` opened ☰ Browse and changed the backdrop at the same time**
  (0.61.0 gave Browse the key Backdrop already had). Browse is now `M`.

## 0.61.0 — 2026-11-18

- **Performance, measured** (Chromium, before → after):
  - **Multi-pass shaders render at the canvas's real resolution.** The ISF
    renderer sized its pass buffers from the canvas's CSS size, so when the
    frame-rate governor dropped the shader canvas to 960x540 the Spectrogram
    and Waveform scenes still drew 1920x1080 buffers every frame — 4x the
    pixels for nothing on screen. Buffers now follow the drawing buffer
    (verified: 1920x1080 → 960x540, output unchanged).
  - **Less JavaScript per shader frame.** Pass sizes are memoised and uniform
    locations cached per program instead of asked of the driver for every
    uniform every frame: FFT Spectrogram ~21 → ~12µs, Hyperspace ~6 → ~3µs.
  - **Studio draws only what moves.** Panels, labels, 96 unlit pads, mixer
    wells and 48 piano keys are painted once into a cached layer per window
    size; the frame draws clips, lit pads, meters and notes. ~2.4 → ~1.5ms a
    frame at 1080p, pixel-identical output.
  - **☰ Browse opens and filters instantly.** Cards are built once per mode
    and filtered in place, and off-screen cards skip layout: reopening 576
    Prism modes ~17 → 0.7ms, a search keystroke ~3 → 0.9ms.
  - **The backdrop canvas no longer sheds resolution in a cascade.** Its
    governor dropped a rung on every slow frame (two rungs 76ms apart in one
    sag, measured), the reallocation itself causing the next slow frame; it
    is now rate-limited and rung-blocked like the swirl governor (373ms apart,
    no climb back for 30s), and a resize that changes nothing no longer
    reallocates.
- **Eight new shaders** in Shaders (34 now): **Aurora** (light curtains over a
  starfield), **Skyline** (a city of equalizer towers on a reflective floor),
  **Ripples** (interfering rings from five strike points), **Hex Pulse** (a
  honeycomb lit by a wave every beat), **Lightning** (forked arcs, a new
  strike per kick), **Fractal Bloom** (an eight-fold kaleidoscopic fractal),
  **Glitch** (torn colour bars and RGB split) and **Lava Lamp** (merging
  blobs). Each rendered headless at rest and on a kick to check it draws and
  answers the beat.
- **A shader that fails to compile no longer leaves the screen dead.** The
  vendored ISF renderer can throw on a driver error message it cannot parse,
  which skipped the fall-back to the previous shader.
- **Four modes, each with a browser — instead of a 21-step ◈ cycle.** ◈ now
  steps between **Overlay** (the app's own lyric looks: Liquid, Vinyl, Stage,
  Studio, ...), **MilkDrop**, **Shaders** and the new **Prism**, and lands on
  the last look you used in each. **☰ Browse** (or `B`) opens a searchable
  grid of what is inside the mode on screen — the same idea as the MilkDrop
  browser, for every mode. Shaders are no longer separate looks: pick one in
  the browser, or Mix to rotate through all of them with the music. A song's
  saved look from before (e.g. "Laser Show") opens as Shaders on that shader.
- **Prism: a new library of 576 modes.** One new shader with 12 forms
  (rings, spiral, grid, hex, cells, tunnel, rays, waves, plasma, flower,
  starfield, weave), 6 warps (swirl, fisheye, 6- and 8-way kaleidoscope,
  mirror) and 8 palettes (song colours, fire, ice, neon, sunset, mono,
  rainbow, acid) — every combination is a mode, every one answers the kick
  and bass, and switching between them is instant (three numbers handed to
  the GPU, nothing to compile or download). Rendered all forms × warps in
  headless Chromium: none blank, no two alike.
- **Insights is gone.** The listening-stats panel (top artists, genres,
  streaks) is removed, with its button, settings copy and backend command.
  The local listening log stays: it is what Similar songs is built on, and
  ⚙ Settings → Clear my history still erases it.
- **Lyrics found automatically where only a manual search found them.** The
  automatic lookup made one search, built from the title plus the player's
  raw artist string — and an artist like "Arijit SinghVEVO", "Artist - Topic"
  or a long collaboration credit makes LRCLIB's search come back empty
  (measured: 0 results, against 20 for the same song searched cleanly). It
  now tries LRCLIB's structured title/artist search first, then title + main
  artist, title + full credit, the halves of an "Artist - Song" video title,
  and the title alone — keeping the best-scoring match and stopping early on
  an exact one. Checked on real LRCLIB responses: two songs the old lookup
  missed are found, and none gets a worse match than before.

## 0.60.0 — 2026-11-07

- **Studio: your song as an FL Studio session, live.** A new look in the ◈
  cycle that draws the playing song the way producer reels show a DAW: a
  **playlist** that lays out the arrangement bar by bar (Intro / Verse /
  Chorus / Drop, by how loud each bar is against the song's own peak), a
  **channel rack** whose 16 steps are written from what is actually heard
  (kick from the kick detector; clap, hats, bass and percussion from onsets
  in their own frequency bands), a **piano roll** of the melody's strongest
  pitch on each 16th note, and a **mixer** with peak hold. Nothing is authored
  per song. Without audio capture it falls back to a four-on-the-floor on the
  lyric beat clock.
- **Auto-update on Arch.** The pacman package had no updates at all; its
  updater was compiled out because pacman owns the binary. It now checks
  GitHub, downloads the new package in the background, verifies its signature
  with the same key and library every other platform's updater uses (release
  CI now signs the `.pkg.tar.zst`), and offers **Install & restart**, which
  installs through `pkexec pacman -U`. A tampered or unsigned package is
  refused. Each release also carries a pacman repository, so
  `pacman -Syu` can keep it updated instead (README, "Arch Linux").
- **Update checks every 6 hours,** not just at launch: the app lives in the
  tray for days, and a long session never heard about a release.
- **The update card says what's new.** Releases now carry their CHANGELOG
  section instead of "See CHANGELOG.md", and the card shows its headlines.
- **One-step releases.** A release run publishes itself once every build is
  green, with a `SHA256SUMS` file for every download; a failure leaves a draft
  for a look.
## 0.59.0 — 2026-10-23

- **Max intensity, the new default.** A tier above Intense: shader levels
  lifted harder (a quiet band level of 0.3 arrives as ~0.82, against ~0.65 on
  Intense, with headroom kept so beats still stand out), a 2.8x kick push into
  MilkDrop, presets changing every ~10s, and a **kick zoom**: the whole visual
  punches forward up to 6% on every kick. The zoom is a compositor transform,
  so it adds no shader or MilkDrop work. Reduce Motion still tames all of it. If you
  picked Intense before, choose Max in ⚙ Settings → Visual intensity.
- **Faster shaders, measured.** Frame time through the real shader engine at
  480x270 (SwiftShader, median of repeated runs): Neon Rings 38.5 → 18.8 ms
  (it looped all 20 rings per pixel; now only the ~10 that can reach it),
  Club 12.6 → 5.0 ms (20 `atan` per pixel down to 2), Spectrum 3D
  17.4 → 13.3 ms. Audio shaders now upload the analyser's bytes straight into
  a one-channel texture instead of going through a 2D canvas: per-frame
  JavaScript for an FFT shader fell from 277 µs to 42 µs, and FFT Color Lines
  (6.4 → 4.0 ms) and Radial Spectrogram (7.0 → 5.1 ms) render faster. Across
  all 26 shaders the summed frame time went from 198.5 to 163.1 ms.

## 0.58.0 — 2026-10-20

- **अ no longer freezes the app or fails with "all providers failed".**
  Transliteration ran inside a command on Tauri's main thread, so the whole
  window froze while it waited on an AI service, and hosted models then
  refused anyway, because reproducing a song's lyrics is against their
  copyright rules. It is now done on your device in milliseconds, with no AI
  and no key. The EN translation button had the same freeze; also fixed.
- **Offline Hindi engine, with an optional Hindi pack.** A built-in table of
  the few hundred commonest lyric words, plus spelling rules whose
  conjunct-or-not table was learned from 1.3M real word pairs. Exact match on
  the hardest benchmark (Aksharantar's held-out unseen words) went from 18.6%
  for plain letter-by-letter rules to 23.5%. The optional Hindi pack (33 MB,
  asked on startup, or ⚙ Settings → Hindi) is built on your machine into a
  lexicon of 1,080,141 words from AI4Bharat's Aksharantar (CC0/CC-BY).
- **Launches on your best GPU.** On a hybrid laptop the app now turns on PRIME
  offload to the discrete GPU itself on Linux (NVIDIA or Mesa), and asks
  WebView2 for the high-performance GPU on Windows. `prime-run`,
  `DRI_PRIME` or `LYRIC_OVERLAY_GPU=default` still win.
- **Spectrum 3D, rebuilt.** The old version was 48 thin bars along the horizon.
  It is now a spectrum reactor: the live spectrum as a full circle of bars
  around a pulsing core, with echoes rushing outward like a tunnel and a
  shockwave every beat.
- **Brighter, harder shaders.** Hyperspace, Kaleidoscope and Neon Rings react
  much more to the beat. Ring Tunnel no longer floods the screen with a single
  colour on a kick.
- **Website** now lists the Arch package, Linux now-playing, the laser scenes
  and offline Hindi, and shows the latest release's notes straight from this
  changelog.
## 0.57.0 — 2026-10-20

- **Laser scenes, 360 degrees.** Five new shader scenes in the ◈ cycle and
  Shader Mix: **Laser Show** (beam fans from the centre and all four corners,
  the whole screen, multiplying and flaring on kicks), **Laser Tunnel**,
  **Laser Grid**, **Starburst** and **Vortex**.
- **Club hits harder**: 20 stage beams instead of 12, plus a 360-degree
  mirror-ball fan from the centre.
- **Shader scenes react harder on Intense.** A mastered track's bass sits
  around 0.3-0.5, so beams barely moved; on Intense the band levels and kick
  are now lifted before they reach a shader (0.3 arrives as ~0.65). Normal is
  unchanged, Chill is softer. Strobes stay capped at the beat rate and Reduce
  Motion still tames them.

## 0.56.0 — 2026-10-18

- **The visuals hit on the beat.** MilkDrop was fed the raw system waveform,
  and on a loud, mastered track kick frames were no louder than the frames
  between them (measured: 0.89x), so presets barely reacted. The waveform is
  now levelled and boosted on every detected kick: 1.73x on kick frames for
  the same track.
- **Visual intensity setting** (⚙): Intense (default) hits harder and changes
  the MilkDrop preset on strong beats every ~15 seconds; Normal is the old
  behaviour; Chill is gentle.
- **New scenes:** Hyperspace, Club, Kaleidoscope and Spectrum 3D, plus Shader
  Mix, which rotates through all 21 shaders — ten written for the app (also
  Plasma Pulse, Ring Tunnel, Synthwave, Neon Rings, Shatter, Inferno) and
  eleven MIT generators from Vidvox's ISF collection. They run on a new ISF
  (Interactive Shader Format) engine, the format VDMX and Resolume use. Club
  strobes on the beat, capped at the beat rate and softened by your OS's
  Reduce Motion setting.
- **Steadier sharpness.** The frame-rate estimate behind the resolution
  controls could drift to 2x the real refresh rate on Linux, after which the
  visuals stopped stepping back up to full resolution. Fixed; every scene
  measured at a steady 60 fps at full resolution.

## 0.55.0 — 2026-10-18

- **MilkDrop is the default look for new songs**, and every song opens on a
  random preset from the whole 1755-preset catalogue instead of one of two
  fixed starting points. The scene list has one MilkDrop entry instead of two.
- **Shuffle draws from everything, at random.** With two liked presets the old
  favourites-only pool alternated between exactly those two; likes now only
  mark presets under ♥ in the browser, and hidden presets stay out.
- **✳ MilkDrop is always on the bar.** It switches the song to MilkDrop if
  needed and opens the preset browser (also `V`).
- **Sharper backdrop.** The swirl field's resolution ladder only climbed above
  77 fps, which a 60 Hz display, and WebKitGTK on any display, never reaches,
  so it sat at 55% resolution stretched to fit. It now climbs whenever frames
  hold the display's rate, up to full resolution: measured in the app, 60 fps
  with the same 18-19 ms worst frame as before.
- **Lyrics survive a flaky network.** A lookup that cannot reach LRCLIB now
  says so and retries after 10, 30 and 60 seconds while the song plays,
  instead of reporting "no synced lyrics found".
- **"Couldn't find lyrics or a cover" popup** with one-click Search lyrics /
  Find cover. The lyric search refills and runs for each new song, and the
  cover picker takes free text.
- **Claude CLI works on Linux and macOS.** The CLI choice was saved under the
  Windows-only `%APPDATA%`, so connecting it was silently forgotten elsewhere.
  `claude` is now also found in `~/.local/bin` when a desktop launch's PATH
  lacks it. A Claude CLI card in the 🔑 panel has Connect, Test and a model
  picker (Opus 5.5 by default); the API-key path moves to Opus 5.5 too.

## 0.54.1 — 2026-10-17

- **Linux ran at 2-3 fps.** WebKitGTK repaints every frosted-glass
  (`backdrop-filter`) region on each frame the animated backdrop changes, and
  the controls have about 17 of them. Measured in the app on a GTX 1650 Ti +
  UHD 630 laptop under Hyprland: 3 fps with the blurs, 54-55 fps without.
  They are now off on Linux only; the panels behind them were already ~94%
  opaque, so the look barely changes. Windows is unaffected.
- **No more panic on every Arch package launch.** The startup update check
  reached into the self-updater even in builds that compile it out, logging
  `state() called before manage()`. It now skips the check there.

## 0.54.0 — 2026-10-17

- **Native Arch Linux package.** Releases now include a `.pkg.tar.zst` built
  from `packaging/arch/PKGBUILD` in an Arch container, linked against Arch's
  own WebKitGTK. Install with `pacman -U`; it leaves updates to pacman
  (new `distro` cargo feature compiles out the self-updater).

## 0.53.1 — 2026-10-08

- **NVIDIA on Linux ran about 7x slower than it should.** 0.53.0 avoided the
  Wayland startup crash by disabling WebKit's DMABUF renderer, which dropped
  rendering to the software path: measured 6 fps (the same as forced software
  rendering) on a GTX 1650 Ti, 165 Hz panel. The crash comes from egl-wayland's
  explicit sync, so only that is disabled now and the GPU buffer path is kept:
  43 fps, with the GPU actually busy.

## 0.53.0 — 2026-10-08

- **Audio-reactive visuals on Linux.** "Auto Capture is unavailable" is gone:
  the app now records the default output's monitor through `parec` (PulseAudio
  or PipeWire) and feeds it through the same spectrum/waveform and song
  recording path as Windows. Needs `parec` (package `pulseaudio-utils`).
- **Launches on the NVIDIA card under Wayland.** WebKitGTK aborted with a
  Wayland protocol error on NVIDIA's proprietary driver; the app now turns off
  WebKit's DMABUF renderer when it is started on the discrete GPU (PRIME
  offload), keeping GPU compositing. An explicit setting is respected.
- **Linux launcher.** The deb/rpm desktop entry prefers the discrete GPU, and
  now has real categories and a correct description.

## 0.52.0 — 2026-10-08

- **Now-playing detection on Linux.** Detection was SMTC-only, so on Linux
  no track was ever reported. It now reads MPRIS over the D-Bus session bus,
  which covers Spotify, browsers, VLC, mpv and any other MPRIS player, and
  feeds the same pipeline as SMTC. Windows behaviour is unchanged.

## 0.51.0 — 2026-08-27

- **Settings could not be closed.** A live panel-chrome audit found Settings
  was the one panel in the app reachable only via Esc or re-clicking its own
  chip — every other panel already had an explicit ✕. Fixed, and Pre-sync
  got the same header treatment.
- **Settings, Pre-sync, and Song-info could stack directly on top of each
  other.** All three float in the same anchored screen slot with nothing
  stopping two from opening at once — reproducible on the app's own default
  path (open a track, let "About this song" auto-show, then open Settings).
  Cover art, MilkDrop presets, and Search-lyrics share an identical
  right-rail slot with the same bug, caught while fixing the first. Both
  families now close whichever sibling is open before showing another.
- **Search-lyrics and Cover art now show a busy indicator while searching.**
  Both used to give zero feedback during a real, sometimes slow LRCLIB/
  artwork network search — a blank panel indistinguishable from broken. A
  small shared sweep indicator now covers both, opt-in per panel.
- **Settings is now a persistent, always-visible chip, top-left.** It gates
  every AI feature (translation, transliteration, mood) but lived two clicks
  deep in the More menu with no on-screen hint it existed, and was never
  mentioned in the first-run welcome card — both fixed.
- Verified live against the real app over Chrome DevTools Protocol, not just
  read from source: the close button, the panel-collision fix, the busy
  indicator's full real-network round trip, and the new corner entry point
  were each driven and screenshotted against a running `tauri dev` build.
- Test counts: 210 JS (unchanged), 441 Rust passing + 23 `#[ignore]`d
  workspace-wide (unchanged — this release is renderer-only). `cargo clippy
  --workspace --all-targets --no-deps -- -D warnings` clean.

## 0.50.0 — 2026-08-26

- **A real main-thread stall, root-caused and fixed.** Playing a local file
  could freeze the entire app — every command, all rendering — for 40 to 85
  seconds. Cause: `analyze_local_file`/`read_local_file` (a full symphonia
  decode plus four DSP passes over the whole song) were plain
  `#[tauri::command]`s, and a Tauri command without the `async` keyword runs
  on the main thread. Fixed with `#[tauri::command(async)]`, matching the
  pattern already used elsewhere in this codebase. The same audit caught the
  same bug class in `search_lyrics`/`choose_lyrics_candidate` (blocking
  LRCLIB requests, up to a 15s timeout) and `localcli_detect` (spawns a
  `where` process per adapter) — all fixed the same way. Verified against
  both a dev and a release build: round trips during local playback now stay
  in single-digit milliseconds through the whole decode+analysis window,
  instead of hanging.
- **"Similar songs" — a new panel next to About.** On demand, lists
  past-played songs from your local listening history whose mood and/or
  genre match what's currently playing, most-recent first. Reuses the
  existing unlimited listening log and per-track mood/genre cache — no new
  storage. Matching mirrors the preset picker's own mood/genre
  intersect-then-fallback order exactly, so "similar" means the same thing
  here as it already does for a song's own visuals.
- **"About this song" now shows itself.** The Wikipedia panel used to need a
  click every time; it now pops open once per song on its own, whenever
  Wikipedia actually has something — silent on a miss rather than opening to
  say "nothing found."
- **The perf harness no longer leaks orphaned app processes.** `stop()` used
  to fire `taskkill` and hope; a `tauri dev` supervisor exiting before the
  real app process meant an orphan could survive teardown and hold the next
  run's DevTools port. `stop()` now resolves the real app PID from spawn
  time and polls until it's actually confirmed gone.
- Test counts: 210 JS (unchanged), 441 Rust passing + 23 `#[ignore]`d
  workspace-wide (was 429 + 23). `cargo clippy --workspace --all-targets
  --no-deps -- -D warnings` clean.

## 0.49.0 — 2026-08-25

- **Genre detection.** MusicBrainz recording-tag lookup first (keyless, same
  request shape as the existing MusicBrainz artwork/credit search), an LLM
  classification as a fallback for whatever MusicBrainz has never heard of.
  Cached per song, the same way mood and per-line attribution already are.
- **Listening stats — a new Insights panel.** A second, unlimited local play
  log (separate from the existing 500-play predictor log, which is
  untouched) records every play with a timestamp. The Insights panel (More
  menu) shows total plays, hours listened, a daily streak, top
  artists/genres/songs, and a day-of-week pattern. Settings gained a "Clear
  my history" control — local-only, unlimited retention, so it stays
  reversible on demand. Library cards now show a genre tag when known.
- **Genre-biased visuals.** The preset picker's existing mood-bias system
  (each song's look leans toward a curated subset for its mood, deterministic
  per track) now also biases by genre, with mood and genre intersecting when
  both are known. Free-form genre text is classified into a small set of
  visual character buckets first (urban, electronic, smooth, intense,
  organic, global, classical, pop).
- **"About this song" — a Wikipedia panel, keyless.** Searches for a
  song-specific article first, accepts it only if the artist's name actually
  appears in the summary (a wrong disambiguation hit is worse than none),
  otherwise falls back to the artist's own bio. On-demand, not fetched in the
  background; cached per song once looked up.
- Three real bugs found only by actually running the new UI, not by review:
  a `[hidden]`-attribute-vs-`display:flex` CSS specificity trap on the
  Insights panel (author CSS always beats the browser's default regardless
  of specificity — the empty-state message and the stats body rendered
  stacked on top of each other); the About panel's HUD-footer placement
  needing the same cursor-idle-visibility fix `#presync` already has; and a
  CSP gap silently blocking the About panel's thumbnail image (no console
  error either — CSP violations don't fire `window.onerror`). All three
  fixed and re-verified live via the perf harness's CDP tooling, with
  screenshots.
- Test counts: 210 JS (was 203), 429 Rust passing + 23 `#[ignore]`d workspace-
  wide (was 406 + 21) — 2 of the new `#[ignore]`d Rust tests are live network
  checks against the real Wikipedia API, run and passing this session, not
  just unit-tested in isolation (artist bio + song article, both correct).
  `cargo clippy --workspace --all-targets --no-deps -- -D warnings` clean.

## 0.48.0 — 2026-08-24

- **A live bug, found from a screenshot and fixed the same session.** A
  translation failure concatenates every LLM provider's own error text (a
  full Gemini JSON error body, a multi-sentence Claude policy refusal) and
  hands it straight to the status line — which has no width cap or CSS
  truncation, since it was built for short messages like "translating…".
  The ~500-character result wrapped across three lines and took over the top
  of the screen. Not a translation bug: `translate.rs`/`llm.rs` return a
  clean error the whole way through; nothing writes into the lyric cues.
  Capped the status line at 140 characters at the source, so every caller
  that pipes a raw `.message` through — transliteration, transcription,
  import, folder-watch, not just this one — is covered, not just patched
  once. The full text still reaches the console.
- **MilkDrop's actual blur cause, fixed — not just a quality slider.**
  MilkDrop was hardcoded to `pixelRatio: 1` and, outside Lite mode, a plain
  CSS-pixel-accurate canvas. On any scaled Windows display (125%/150%,
  common on laptops) that renders at a fraction of the physical pixels and
  gets stretched — which reads as washed out. Replaced the old lite-only
  0.55/1 binary with a real quality tier: `performance` (0.55, old Lite
  behavior), `standard` (1, CSS-accurate), `high` (actual device pixel
  ratio, capped at 2x — the sharp option), and `auto` (new default) — stays
  sharp always, including for a song that needed no processing at all, and
  drops one tier only while transcription is actually running. Paired with
  an explicit frame-rate cap (60/30/auto-uncapped, default 60). Both live in
  Settings under a new "Visuals" section. Verified live through the full
  postMessage boundary into MilkDrop's own iframe, not just the JS logic in
  isolation.
- Test counts unchanged: 203 JS, 427 Rust (406 passing, 21 `#[ignore]`d).
  `cargo clippy --workspace --all-targets --no-deps -- -D warnings` clean.

## 0.47.1 — 2026-08-24

Follow-up to 0.47.0, from an audit of error-handling gaps ahead of shipping
to real users. Five fixes, each verified live rather than assumed correct.

- **The in-app update notification was completely dead.**
  `commands/updater.rs` emitted `{available, status}`; `onboarding-cards.js`'s
  `applyUpdateState()` read `{phase, prompt, percent}` — a field-name
  mismatch, not a missing feature. The update card could never show, even
  though the backend correctly detected updates the whole time. Rewritten to
  match the real contract: downloads and installs silently in the background
  (matching the card's own "is downloaded and ready" copy), reports real
  progress via the SDK's chunk callback, and logs a failed install to the
  crash log instead of discarding the error. Verified live: injecting the
  real event shape now correctly shows the card and the progress pill.
- **Corrupt or unsupported local audio files failed completely silently.**
  `player.js`'s `playAt()` had no `'error'` listener on the audio element and
  swallowed every `play()` rejection identically — track info would show,
  nothing would ever play, no status, no auto-skip. Now surfaces a status
  message and skips forward, the same shape as the unreadable-file fix
  earlier this release cycle.
- **`Mutex::lock().unwrap()` poisoning was systemic**, across roughly ten
  files. One panic anywhere while holding a lock would poison it, turning a
  single bad path into "this subsystem is dead until restart" for every
  later command touching that state. Swept to the poison-safe
  `.unwrap_or_else(|e| e.into_inner())`.
- **The inference sidecar could hang forever with no way out.** Its
  response-reading loop blocked on a single read with no timeout, and
  cancellation was only checked *between* frames — so a genuinely wedged
  sidecar (not crashed; a deadlock, not something `Session`'s `Drop` catches)
  left the loop stuck indefinitely regardless of cancellation. The blocking
  read now runs on its own thread, polled with a 3-minute idle timeout; the
  post-loop graceful-shutdown wait (previously unconditional and itself
  unbounded) only runs when a real response actually arrived. Also added the
  missing user-facing cancel affordance: the `hud-work` chip is clickable
  while transcription is running, wired to the job engine's existing
  per-track cancellation, previously unreachable from the UI at all.
- Test counts unchanged from 0.47.0: 203 JS, 427 Rust (406 passing, 21
  `#[ignore]`d). `cargo clippy --workspace --all-targets --no-deps -- -D
  warnings` clean.

## 0.47.0 — 2026-08-24

The render-pause code finally met a real Windows desktop — some of it held
up, most of it turned out to have never been reachable in the first place.

- **P2's occlusion pause was mostly testing nothing.**
  `scripts/perf/verify-p2.mjs` now drives the app through minimize,
  virtual-desktop switch, and exclusive fullscreen over real OS state, not
  just code-reading. Minimize turned out permanently unreachable — the
  window's own `skipTaskbar`/no-decorations config exempts it from every
  Windows subsystem that could trigger it (tried the JS API, Win+D, and
  Win+M — none work). Virtual-desktop switching doesn't cloak it either,
  confirmed by screenshot: the overlay keeps rendering at full opacity on a
  brand-new, empty virtual desktop. That one is by design, not a bug — this
  is an OSD-style overlay meant to follow the user across desktops, the same
  way RTSS/Rainmeter/Discord's overlay do, and pinning it to one desktop
  would break that. Exclusive-fullscreen pause is confirmed working, 3/3
  clean across full/bar/strip. `docs/PERF-UX.md` is corrected to match what
  was actually verified.
- **A slow or failed local file read no longer fails silently.**
  `player.js`'s `playAt()` used to fall straight through to the next track
  with nothing on screen — indistinguishable from the queue simply being
  empty. It now surfaces a status message first.
- Test counts: 203 JS, 427 Rust (406 passing, 21 `#[ignore]`d across the
  workspace's three crates). `cargo clippy --workspace --all-targets
  --no-deps -- -D warnings` clean.

## 0.46.0 — 2026-08-24

A real keymap for the window itself, an honest memory number for the
process tree, and AcoustID proven against real recordings instead of
just the shape of the request.

- **Six single-key shortcuts, plus `?` for a cheat sheet.** `L` Library,
  `/` Search, `K` Settings, `P` Scene, `V` MilkDrop presets (only while
  MilkDrop is the live engine), `B` Backdrop opacity — the six highest-
  value panels, not all nineteen chips, because the cheat sheet itself is
  what makes discovery work. `?` opens an overlay listing these plus the
  five global Ctrl+Alt hotkeys that already existed but that nobody could
  previously find in one place; it also has a chip inside More
  (`btn-shortcuts`) since a keyboard-only affordance is invisible to a
  first-time mouse user. Guarded against firing while a text input has
  focus or a blocking modal is open.
- **Memory finally has a real number, broken down by what's actually
  using it.** The perf harness now classifies every process in the app's
  tree by its `--type=` flag — the same one Chromium/Edge itself uses —
  instead of summing the whole tree into one figure. Measured (release
  build): 625–824MB total working set across scenarios, but the app's own
  process never exceeds ~21MB private; the rest is WebView2's own
  browser/renderer/GPU/utility/crashpad processes, ~250–370MB of it
  before the page's own renderer is even counted. Decision: no code fix —
  this is Chromium's multi-process model, not an app-side leak.
- **AcoustID's real-recording path has run, twice.** Every prior test of
  this chain fingerprinted a synthetic sine sweep, which proves the
  request/response shape but by construction matches nothing. A new
  `#[ignore]`d test decodes a real file, fingerprints it, and asks
  AcoustID for real: two commercial tracks both came back correct (score
  0.93 and 0.98, one an exact title match).
- Test counts: 203 JS, 416 Rust (399 passing, 17 `#[ignore]`d — network/
  API-key/fixture-gated — across the workspace's three crates). `cargo
  clippy --workspace --all-targets --no-deps -- -D warnings` clean.

## 0.45.0 — 2026-08-23

The control surface actually says what it does, MilkDrop's shuffle draws
from more than ten looks, and the startup dip finally has a real answer.

- **Every icon-only chip now carries a visible label.** Import, Search,
  Sprites, Lite, Pre-sync, Cover, Settings, Lyrics and Audio used to be a
  bare glyph with only a tooltip — matches the icon+label style "◈ Liquid"
  and "⇄ Shuffle" already used elsewhere in the bar.
- **MilkDrop's shuffle pool grew from 10 presets to 150, vetted rather than
  dumped.** Cycling the whole 1754-preset catalogue was tried once already
  and walked back — too many are dim, broken on this renderer, or ugly. All
  1754 were surveyed against the real engine this time (luminance + texture
  scoring), 1171 passed a broken/blank filter, and 150 were stratified-
  sampled from the top of that pool and spot-checked by eye. Reproducible
  via `scripts/perf/curate-milkdrop-presets.mjs`.
- **A real focus trap, on every dialog-style panel.** Library, poster,
  pre-sync, lyric search, Settings, the MilkDrop browser, model-consent
  download prompt, welcome/what's-new cards, and both popover menus now
  contain Tab, close on Escape, and return focus to whatever opened them —
  previously only one panel in the whole app did any of that, and Tab could
  walk clean out of an open dialog into the page behind it. The three
  ambient toast notifications (capture nudge, update card, local-CLI offer)
  deliberately keep their non-modal behaviour instead.
- **The startup-frame-rate dip finally has a real answer, not a guess.**
  `npm run perf:startup` now drives real local playback itself
  (`--track <path>`, via `LocalPlayer.enqueue()`) instead of needing a human
  to press play. First pass against a debug build found something alarming
  — a ~30s dead zone where the renderer stopped responding and the track
  aborted — but the same run against a release build, on two different
  tracks, showed nothing of the kind: largest gap between samples was
  under 400ms both times, recovering into the same noisy-but-alive fps
  series the original 2026 measurement showed. The debug-build freeze was
  an unoptimized decode pass, not a shipped bug.
- Two stale `ROADMAP.md` entries corrected: compact display modes
  (full/bar/strip/wallpaper) have been real and reachable in the Tauri
  build for a while — the doc still called them "reversed" from an
  Electron-era decision that didn't carry forward.
- Test counts: 203 JS, 406 Rust — unchanged from 0.44.0, all passing.
  `cargo clippy --workspace --all-targets --no-deps -- -D warnings` clean.

## 0.44.0 — 2026-08-23

Doesn't burn battery to sit there, and perf claims now come with a number.

- **The visualiser now pauses when nobody could be looking at it.** Behind a
  locked screen, behind another app's exclusive fullscreen (a game),
  minimised, or switched away to a different virtual desktop — the default
  fullscreen overlay (and bar/strip) previously ran a full WebGL2 + 2D-canvas
  render loop through all of that regardless. Only wallpaper mode paused
  before; this extends the same idea, with its own policy.
- **On battery, it throttles instead of blanking.** You opened a visualiser
  on purpose, so pausing it outright would be a bug, not a feature — it drops
  to Lite mode instead, says so once on the status line, and a manual toggle
  always wins over the auto-engage from then on, in either direction.
- **A perf harness lives in the repo now** (`npm run perf`), driving the real
  app over WebView2's DevTools protocol and asserting draw cost against a
  committed baseline — the tooling this project's own performance doctrine
  had been missing since a prior harness was lost to never being committed.
- **The startup-frame-rate dip finally gets a measurement tool
  (`npm run perf:startup`)**, and a correction: the update check, the library
  rescan, and the other usual suspects were all already verified non-blocking
  once actually checked against the code, rather than assumed. The tool
  measures the real remaining candidate — work triggered by a track actually
  playing — against a real track, instead of the previous four releases'
  worth of reasoning about it.
- Test counts: 203 JS, 406 Rust across the workspace — unchanged from
  0.43.0; this release is backend/tooling work plus one new interactive
  check (`is_main_window_occluded`, folded into the existing live-desktop-
  state test) that isn't part of the default count.

## 0.43.0 — 2026-08-23

MilkDrop gets a shuffle you can see, a heart you can reach, and stops opening
on the same preset every time.

- **Shuffle is a real setting now, not something you had to infer.** Presets
  did change on drops — but only until the moment you picked one, and then
  they stopped. Silently, with nothing on screen having said they were
  changing in the first place. Choosing a preset amounted to switching the
  feature off forever, which is why it read as broken.
  - There is now a **Shuffle** button with a visible on/off state. Picking a
    preset sets what plays now and shuffle carries on from it; turning shuffle
    off is how you keep one.
  - A preset pinned to a song still wins, and the button greys out and says so
    instead of looking on while doing nothing.
- **Heart the preset you are actually looking at.** Favourites already decided
  what shuffle draws from, so hearting a handful turns 1754 community presets
  into your own rotation — but the only way to do it was to open the browser
  and find that preset's card, which nobody does mid-song. The heart is now
  right there, next to the preset name.
- **A ▸ button to move on immediately**, rather than waiting for the next drop.
- These three appear **only while MilkDrop is on screen** and disappear
  otherwise, so they cost nothing when you are not using it.
- **MilkDrop no longer opens on the same preset every time.** It took the
  first entry of the pool, so every session without a pinned preset started on
  an identical look — out of 1754. It now picks at random from your favourites
  when you have some, the curated set otherwise.
- **"Preset" meant two different things.** This app's own looks and the
  imported MilkDrop catalogue were both called presets, shown on two
  similar-looking buttons, one of them an unlabelled symbol. They are now
  **Scene** (this app's own) and **MilkDrop preset** (the catalogue), said the
  same way everywhere — buttons, browser, and the first-run card, which had
  described one and never mentioned the other.
- **Fixed: "unparseable JSON" from a local AI tool.** Those tools have no
  structured-output mode, so when one answers in plain prose — a usage limit,
  a login prompt, a refusal — it still exits successfully, and the reply was
  thrown away in favour of an error that explained nothing. It now quotes what
  the tool actually said and names the common causes with what to do about
  them.
- Test counts: 203 JS, 406 Rust across the workspace — 281 app (was 269;
  the 12 new ones cover the CLI-reply diagnostics above), 105 sidecar,
  13 protocol, 7 sidecar integration.

## 0.42.0 — 2026-08-23

The controls stop being a guessing game.

- **The bar is five controls instead of nineteen.** It carried nineteen
  unlabelled icons in one undifferentiated row, on top of a visualiser,
  discoverable only by hovering each in turn. Lyrics, audio, preset, Display
  and Library stay out, along with the sync nudge; everything else moved into
  a **More** button next to them.
  - Inside More they are **grouped and labelled** — Words, Look, Library &
    setup — which is what actually makes an icon legible. That costs nothing
    in a popover and would have cost a lot along the bar.
  - Click outside or press Escape to close, and focus returns to the button
    rather than being dropped. Toggles inside stay open so you can flip more
    than one; anything that opens a panel closes it.
- **The 🔑 panel is now a Settings panel, and says so.** It held nine controls
  and only two were keys — the rest were transcription language, vocal
  isolation, launch-on-startup, crash logging and reporting. Its tooltip still
  read "Set HuggingFace API key", which is why nobody would ever have found
  "launch on Windows startup" in there.
  - Titled Settings, marked with a gear, and grouped into AI provider /
    Finding the right song / Transcription / Startup / Diagnostics.
  - Short explanations where a control cannot speak for itself: which
    providers the AI key feeds and that keys never leave the machine, what
    AcoustID is actually for, that transcription only ever runs on songs with
    no synced lyrics anywhere.
  - Corrected the vocal-isolation setting's description, which promised
    something it no longer does: since 0.41.0 the app isolates vocals by
    itself whenever a mix has no detectable voice, so that toggle now only
    forces it on the fallback path — and now says exactly that.
  - Fixed toggles and Save buttons stretching the full width of the panel,
    which made every control read as a banner.
- No functional changes to playback, lyrics or transcription.

## 0.41.0 — 2026-08-22

Songs that could never be auto-transcribed now can be, and every
transcription got several times faster along the way.

- **Sung vocals over dense production can be transcribed at last.** A whole
  class of song — most electronic music with a vocal hook — silently could
  not be. The speech detector the pipeline runs first is exactly that, a
  *speech* detector, and it scores that material flat zero: measured across a
  180-second track with an audible hook, it found **not one voiced moment**.
  Transcription then reported "no speech found in this audio", which blamed
  the track for a limitation of the detector.
  - **The fix is to separate the vocal from the mix first**, and it is
    dramatic: the same track goes from **0% voiced to 72%**, and from *no
    lyrics at all* to a correct transcription.
  - **It only runs when it is needed.** Isolation costs real time and buys
    nothing on tracks the detector already handles (rap, most pop), so it is
    a retry rather than a step — it fires only after the normal pass finds
    nothing. Songs that already worked are untouched and pay nothing.
  - It needs a one-time **165MB** model, asked for separately from the speech
    models, and only ever on a song that would otherwise get no lyrics.
    Declining is remembered. Anyone who already allowed the speech download
    is not asked about that again.
- **Everything the inference process does is now several times faster.** It
  runs at low priority to stay out of the app's way, but it was also entering
  Windows' *background mode*, which pins every thread to the lowest possible
  priority. Measured on one identical unit of work: **4.5s at normal
  priority, 5.4s at low priority, and 51.4s in background mode — 11.5x.**
  Low priority costs 20%; background mode was costing an order of magnitude.
  It is now dropped for the duration of a job and restored between jobs.
  - Whisper transcription is **~4x faster** as a direct result, on every song,
    not just new ones. This had been quietly taxing every transcription the
    app has ever run.
- **Fixed: a looping transcription could bury a song in one repeated line.**
  On a real track the decoder emitted the same line about twenty times with
  broken timings, and that single 30-second window took **119 seconds**. The
  loop guard only looked for phrases up to four tokens long; this one was
  about twelve. Longer phrases are now caught too — while still letting a
  chorus repeat, which is the reason the limit was low to begin with. That
  window went to **1 line in 3.9s**, and the song from 36 lines (30 of them
  garbage) to 6 real ones.
- **Speaker diarization: three real bugs fixed, and then parked honestly.**
  The first run against real music found that it clustered the instrumental
  intro as speakers, that its speaker cap silently changed the algorithm
  mid-song, and that its output overlapped itself. All fixed, and the
  clustering rebuilt. It still does not work: given a duo and told to find
  exactly two voices, it puts 320 windows in one and 1 in the other.
  Isolating the vocals does not help either, so the instrumental was never
  the problem. Documented as parked rather than left looking in-progress.
- Test counts: 203 JS, 387 Rust (269 app, 105 sidecar, 13 protocol) — was
  203 / 355 at 0.40.0.

## 0.40.0 — 2026-08-22

Speaker diarization's backend lands, AcoustID goes live, and a real consent
gap left open at 0.39.0 gets closed.

- **Speaker diarization (§5.8) — a real, tested backend, not wired to a
  caller yet.** No first-party ONNX export of a speaker-embedding model
  exists the way Whisper has one — only small, unverified community
  re-uploads. One was found, actually downloaded, and run end-to-end (a
  deterministic embedding, correctly discriminating two different signals)
  before being pinned with a real SHA-256, the same discipline every other
  model in this app gets. New: a Kaldi-fbank front end (`fbank.rs`),
  embedding + greedy clustering (`diarize.rs`), a diarization request/response
  pair on the inference protocol (bumped to v2), a `diarize_local_file`
  command on its own job, and `attribute::refine_with_diarization` — ready to
  fold audio-based clusters into the existing LLM-based per-line attribution,
  filling in lines the LLM left unresolved without ever overwriting a
  confident answer. **Not yet automatic**: the existing attribution pass
  fires off lyric text alone, before playback, so an already-synced song has
  no audio in hand at that point — the concrete next step, not a stub.
  `diarize_local_file` is callable by hand today.
- **AcoustID went live.** A real API key was entered and the live lookup
  round trip was run against the real service for the first time — it works.
  Confirms the request/response shape; a real song's fingerprint returning a
  *correct* match is the piece still unconfirmed.
- **Fixed: the WebView/WASM Whisper fallback ignored model-download consent
  entirely.** Flagged as a known gap at 0.39.0 — `schedulePreload`'s
  background warm-up and the fallback's actual transcription path both
  downloaded models with no prompt, unlike the native sidecar. A real gate
  now sits at the point a download would actually start; the passive
  warm-up stays silent until a real "yes" is already on record, so it never
  asks out of nowhere.
- Test counts: 203 JS, 355 Rust across the workspace — app 260, sidecar 83,
  protocol 12 (was 203 / 334 at 0.39.0, sidecar+protocol not previously
  broken out).

## 0.39.0 — 2026-08-21

Asks before it downloads, and shows its work while it does.

- **The speech model is no longer fetched silently.** Auto-transcribing an
  unsynced song needs a one-time ~82MB download (Whisper + a voice
  detector); it always has, but nothing ever asked or showed progress. A
  blocking modal — the one dialog in this app with an actual dimmed
  backdrop — now asks first: Download / Not now / Don't ask again, the
  decision remembered so it only asks once. Approving turns the same panel
  into a live per-file download log.
- **Fixed the bug that made it look silent even before the prompt existed.**
  The renderer was listening for progress stages named `download`/
  `downloading`; the backend has always emitted `downloading-model`. Neither
  matched, so the fetch ran with genuinely zero feedback anywhere in the UI
  — easy to mistake for a hang.
- **Known gap:** the WebView/WASM Whisper fallback warms its own separate
  model cache in the background on every startup (`schedulePreload` in
  `renderer.js`), and is not yet gated by this consent — it's pure
  `transformers.js`, no Rust backend involved, and only ever matters when
  native capture or the sidecar isn't available. Left for a follow-up.
- Diarization (§5.8, discussed as a candidate for this release) is **not**
  in this release — still unscoped, deferred rather than rushed.
- Test counts: 203 JS, 334 Rust (was 203 / 331 at 0.38.1).

## 0.38.1 — 2026-08-21

Follow-up to 0.38.0: the watched-folder backfill it shipped ran, but nothing
on screen said so, and one pre-existing bug made it look like it wasn't
running at all.

- **Watched folders now actually sync lyrics, not just audio DSP.** 0.38.0's
  Idle-lane backfill only ever computed beat/key/structure/loudness into a
  cache nothing displays. It never fetched lyrics, so the one thing visible
  in the Library panel — the "lyrics" badge — could never light up for a
  watched file. Added a second per-file Idle-lane job (`Lane::Io`, separate
  from the CPU-bound analysis job) that reuses the same lyrics lookup the
  local-queue lookahead already runs.
- **Every song's badges were wrong, not just watched folders' — `list_synced`
  never actually read `beatmap`/`heatmap` off the cache it returns.** The
  renderer has always asked for `it.hasBeatmap`/`it.hasHeatmap`; since
  neither field existed in the response, every card's beats/shape badge read
  "no" even for a song with a real learned map on disk from being played
  through with audio capture on.
- **The library backfill is now visible.** It ran on background threads with
  nothing on screen saying so — indistinguishable from stuck. It now feeds
  the same `#work` HUD chip and tray tooltip `whisper.js`/pre-sync already
  use for "multiple things running at once," showing live "N lyrics, M audio
  left" counts as it works through a folder.
- **Manual lyrics search.** A third escape hatch alongside "import a .lrc
  file" and the cover-art picker's near-miss grid, for the same two
  failures: automatic lookup finds nothing, or it confidently matches the
  wrong song. Free-text search against LRCLIB, showing which results have
  real timestamps before you pick one, applying a pick to whatever's
  actually playing rather than trusting the searched title/artist.
- Test counts: 203 JS, 331 Rust (unchanged from 0.38.0 — this pass added
  coverage for existing suites rather than net-new modules).

## 0.38.0 — 2026-08-21

Two reported bugs fixed, and the start of Phase 7 (library indexing).

- **Synced lyrics could freeze mid-song and never move again.** The SMTC
  position estimator projected forward from the last real timeline update
  using its age (`staleness_ms`), but capped that projection at 30 seconds and
  fell back to the raw, un-advanced position past it. Most source apps only
  push a fresh timeline on play/pause/seek — not continuously — so any song
  played through for more than 30 seconds without an interaction (i.e. most
  songs) hit that cap and froze there for the rest of the track, even though
  the very next line already correctly bounds the estimate against the
  track's own duration. The cap is gone; only a genuinely unset timestamp is
  now treated as untrustworthy.
- **Devanagari transliteration and English translation could fail outright.**
  The Tauri port never actually implemented an `ANTHROPIC_API_KEY` provider —
  Claude went through Electron's Node SDK before, and the raw-API
  replacement was left as a TODO — while the UI kept telling users to set
  exactly that key for both features. Wired up a real Claude provider
  (Messages API, no SDK) in the same Gemini → Groq → HuggingFace → Claude
  order the old build used. Both features also used to collapse every
  failure into a generic "transliteration/translation failed"; they now
  surface the actual reason (which provider, why).
- **Phase 7, first cut: a library that survives a restart.** Folders can now
  be *watched* rather than only one-off scanned: a persisted folder list is
  re-scanned every 60s, and everything the scan finds is pre-analysed (beat
  map, key, section boundaries, loudness) in the Idle lane — the same pass
  `analyze_local_file` runs on demand, run ahead of time so a local file's
  shape is already known before it's ever played, the same way a streamed
  track precomputed on `Next`/`Idle` already is. New "Watched folders" strip
  in the Library panel shows each folder's analysed/found count with add and
  remove controls. Diarization (§5.8) remains the rest of Phase 7's scope;
  see `docs/JOB-ENGINE.md` §7.16.
- Test counts: 203 JS, 331 Rust (was 203 / 318 at 0.37.0).

## 0.37.0 — 2026-08-20

The job-engine release: background work gets a scheduler, transcription moves
out of the browser engine into a real process, and the app measures four new
things about every local song. Full design notes and the reasoning behind each
decision are in `docs/JOB-ENGINE.md`.

- **Transcription runs natively, and word-level timing works for the first
  time.** Whisper and Silero VAD now run in a separate `lyric-inference`
  process using ONNX Runtime, instead of in the WebView. The WebView path was
  pinned to **one thread** — not a choice, a consequence of the asset protocol
  setting no COOP/COEP, so no `SharedArrayBuffer`, so no WASM threads — and a
  crash there took the whole app with it. The sidecar gets every core, runs at
  `BELOW_NORMAL_PRIORITY_CLASS` with background I/O so it cannot starve the
  render thread, and the OS reclaims all of its memory when it exits.
  - **The WebView path had never successfully transcribed anything.** Word
    timing comes from the decoder's cross-attention weights, and
    `onnx-community/whisper-base` — the model it named — exports none, so
    `return_timestamps: 'word'` threw and failed the entire transcription
    rather than just the word timing. Fixed independently of the rewrite:
    `DEFAULT_MODEL` is now `whisper-base_timestamped` (the same weights,
    exported with `output_attentions=True`) and a failure to get word timing
    falls back to segment timing instead of propagating.
  - **Silero VAD, for correctness as much as speed.** Given 30 s of
    instrumental, Whisper does not return nothing — it invents plausible
    lyrics, confidently, with timestamps. Not asking it is the only fix that
    works. Spans are batched into ≤30 s windows, because Whisper's input is a
    fixed 30 s whether it is full or not; transcribing spans one at a time
    would have been slower than not running the VAD at all.
  - **Models download and verify themselves.** The models directory's own doc
    comment had always claimed this happened and nothing ever wrote to it, so
    every transcription on a fresh install failed with "model file not
    found" — a correct message pointing at the wrong fix. Six files, each
    pinned to an exact source commit and SHA-256-checked.
  - **A crash mid-transcription no longer loses the work.** A SQLite journal
    records the attempt and the decoded PCM file; a row still present at the
    next launch can only mean the process died, and the transcription resumes
    silently into the cache.
- **Songs played through Spotify, a browser or any other app are transcribed
  from the backend's own recording.** That path used to record PCM in a
  `ScriptProcessorNode` and push a multi-megabyte `Float32Array` across IPC so
  Rust could see audio it had already captured itself. Now only a file path
  crosses the boundary. The renderer *asks* the backend whether it can record
  rather than inferring it — both capture paths look identical from the
  renderer, and guessing wrong would have recorded silence with no error
  anywhere.
- **Songs start instantly on a repeat listen.** Lyrics for what plays next are
  fetched before it starts: local playback knows its own queue, and SMTC
  playback is predicted from a 500-entry play history (the song that has
  followed this one at least twice before). A wrong guess costs one request
  and is invisible — precompute writes the cache and never draws anything.
- **Five uncoordinated background threads became one scheduler.** Skipping
  through five tracks used to start five lyric fetches and five artwork
  fan-outs, none cancellable or deduplicated. Now: three lanes (network, CPU,
  inference-at-concurrency-1), keyed dedup, a cancellation tree per track, and
  below-normal CPU threads. Two main-thread stalls were found and fixed while
  porting — a playlist pre-sync that ran a whole list inline on a sync command,
  and an artwork fan-out that spawned a thread only to block on its result.
- **Tempo is measured, not guessed.** A real 138 BPM track was measured being
  read as **174** by the live estimator. A causal estimator drifts by
  construction — it must commit before the evidence that would settle the
  question has arrived. Local files now get an offline dynamic-programming beat
  tracker over the whole song: one tempo for the entire track, and the actual
  beat *positions*, so the beat clock keeps phase even with audio capture off,
  which it previously could not. Costs about 0.15 s for a four-minute song.
- **Musical key, section boundaries and loudness, all measured per song.** The
  tempo chip reads `♩ 128 · F# minor`; the palette is tinted by mode (minor
  cooler, major warmer); the timeline's sections are now cut where the
  *harmony* changes rather than where the loudness does — a verse and a chorus
  at the same level used to read as one section and a crescendo as two; and
  EBU R128 integrated loudness gives each track a gain so a quiet jazz record
  and a loud EDM master drive the visuals with comparable force. Each one
  refuses to answer when it is not sure: an ambient track gets no beat grid,
  an ambiguous song gets no key, and a track that never changes harmony gets no
  boundaries.
- **Song identification from the audio itself** — fingerprint → AcoustID →
  MusicBrainz — for the single largest source of wrong lyrics: SMTC from a
  browser reports the *video* title, and no amount of text cleaning recovers a
  title that was never in the string. **Needs a free AcoustID key** (🔑 panel);
  without one nothing in this path runs and the app behaves exactly as before.
  It only fires on metadata that actually looks browser-shaped, and refuses any
  match below 0.8 confidence or with the wrong duration — a wrong
  identification would rewrite the song's identity for lyrics, artwork, history
  and the cache, and none of those can tell they were lied to.
- **The audio IPC "firehose" was profiled and left alone.** The estimate that
  it cost 1.5–5% of the main thread was **40–130× too high** — measured, it is
  0.038% of one core. Tauri's binary channel turned out to be *slower* than the
  eval-based `emit` it would have replaced. What did ship is the one finding
  the profiling supported: three quarters of every audio frame is a waveform
  only MilkDrop reads, so it is now sent only while something is asking for it.
  2179 → 804 bytes per frame.
- **Both release channels now actually ship the sidecar.** `release.yml` never
  built or bundled it and the MSIX layout never staged it, so a tagged build
  would have installed and run perfectly while silently having none of the
  above — a quieter app, not an error anyone would report.
- **Spotify playlist import and its OAuth stack removed.** Dead weight: it
  needed a client secret the app cannot ship, and the pre-sync paste box does
  the same job with no account.
- Test counts: 203 JS, 318 Rust (was 152 / 61 at 0.36.0).

## 0.36.0 — 2026-08-19

- **CI now actually runs the test suite.** `.github/workflows/ci.yml`: `cargo
  test`, `cargo clippy -D warnings`, and `npm test` on every push/PR.
  `release.yml` alone never ran the 45 Rust tests, 152 JS tests, or a linter
  before publishing a tagged build — this closes that gap. Cleared the
  clippy backlog first: `rust-version` was pinned to 1.77.2 but the crate
  uses `LazyLock` (stabilized 1.80) in 21 places, so the declared MSRV was
  simply wrong; fixed alongside three small idiom cleanups clippy flagged
  correctly (`sort_by_key`, `contains_key` ×2).
- **Genius dropped from the lyric fallback hot path.** Its own module doc
  already confirmed genius.com's search endpoint is Cloudflare-blocked on
  every request (see 0.32.0). `fetch_plain_any` was still calling it on
  every LRCLIB-plain miss, paying a bounded-timeout network round trip for
  zero chance of success. Module and tests stay in the tree — reviving the
  call is a one-line change if Genius's posture ever changes.
- **The website finally shows what the app looks like.** Added a screenshot
  gallery (six real preset shots — Wormhole, Vinyl, Heatmap, Stage, Ghost,
  Liquid) and a "not a lyric app, not a visualizer, both at once"
  positioning section; neither existed before. Also added `og:image`,
  JSON-LD structured data, `robots.txt`, and `sitemap.xml` — social shares
  previously rendered with no preview image at all, and nothing was
  crawlable by design intent versus accident.
- **Optional, privacy-respecting pageview counter.** Extended the existing
  Cloudflare Worker with `/api/pageview` + `/api/stats`, same shape and same
  fail-open posture as the crash-report endpoints it already serves —
  counts only, no cookies, no per-visitor identity, no third-party service.
  Off by default on the page side until the Worker is deployed and
  `SITE_STATS_ENDPOINT` is filled in.
- **`lib.rs` split from 2,262 lines to 197.** All 59 `#[tauri::command]`
  handlers, every piece of shared app state, and the three background-
  thread launchers lived in one file. Split by domain into `state.rs`,
  `watchers.rs`, `tray.rs`, and seven `commands/*.rs` files. The new
  `invoke_handler!` list diffs empty against the old one — same 54
  commands, none lost, renamed, or duplicated. 16 new unit tests added for
  previously-untested pure logic (`track_key`, `parse_track_line`,
  `source_is_whisper_derived`, and others); Rust test count 45 → 61.
- **`renderer.js` split from 7,365 lines to 6,600.** Pulled the MilkDrop
  preset browser (`milkdrop-panel.js`) and the onboarding/notification
  cards (`onboarding-cards.js`) into their own files, following the
  existing plain-top-level-function convention rather than introducing ES
  modules. Caught a real bug in the process: a classic `<script>`'s promise
  microtasks can run before the *next* `<script>` tag has even started
  loading, which broke `showWelcomeOrWhatsNew` when it first moved out —
  found via an actual headless-browser reproduction, not assumed away, and
  fixed by keeping the welcome/what's-new cluster (reached from a
  `getPrefs().then()` callback) in renderer.js while the rest of
  onboarding-cards.js — reached only through real event registrations —
  extracted clean.

## 0.35.0 — 2026-08-18

- **"Now playing" detection is native.** The PowerShell 5.1 process that
  streamed SMTC state over a pipe is gone — it measured ~92MB resident for
  the app's whole life (17% of total footprint) and pinned the app to a
  Windows PowerShell version Microsoft no longer develops (PowerShell 7
  removed the WinRT projection it needed). Detection is now direct WinRT
  calls through the `windows` crate already used for wallpaper mode: same
  events, same shapes, nothing downstream can tell the difference except the
  process no longer existing. Fixed a real startup race the migration
  surfaced along the way: a song already playing when the app launches gets
  exactly one fire-and-forget `track` event, and the old PowerShell spawn
  was slow enough to always lose that race to the page's own load, by
  accident hiding a bug that was always possible. The faster native poll
  sometimes won it instead, so the frontend now explicitly asks the backend
  to replay its last-known state once its own listeners are registered,
  closing the race by construction rather than by luck. Verified against
  live playback via WebView2's remote-debugging protocol — title/artist
  matched Windows' own report exactly, both for a track already playing on
  launch and for a live track change afterward.
- **Wallpaper-mode visuals now respect "reduce motion."** `prefers-reduced-motion`
  was honoured in CSS but reached nothing drawn on the canvas — the drop
  effect's fullscreen flash (plus a white core spike on top of it) and a
  genuinely randomised fullscreen strobe both ignored the OS setting
  completely, the exact large-area rapid-luminance-change profile WCAG 2.3.1
  exists for. Now: the strobe and the whole-stage shake are skipped entirely
  under reduced motion, and the drop flash is capped well below the
  threshold rather than removed, so a drop still reads as "something
  happened" without the flash.
- **Fixed vocal isolation** — the experimental "isolate vocals before
  transcribing" pre-pass had been completely non-functional since it
  shipped: the model filename it fetched didn't exist, so every attempt
  404'd and silently fell back to the raw signal. Rewritten against the
  model's own reference implementation (not just the file name — the
  correct fixed input length, correct four-stem output layout, and correct
  overlap-add windowing were all wrong too) and shape/output-verified
  standalone against the live model.

## 0.34.0 — 2026-08-18

- **Floating bar and taskbar strip display modes are back.** A "Display"
  chip opens a menu (Fullscreen / Floating bar / Taskbar strip) instead of
  the old cycle-through-four button, so every mode is one labelled click
  and the current one stays marked — `Ctrl+Alt+D` still cycles the same
  three from the keyboard. Taskbar strip is a 96px edge along the bottom
  with no interactive chrome (nothing fits at that height), so it's real
  OS-level click-through (`set_ignore_cursor_events`) rather than a
  CSS trick — clicks pass straight through to whatever's underneath,
  taskbar included. Verified live: `Ctrl+Alt+D` correctly cycles and
  persists full → bar → strip → full, window geometry matches exactly
  (strip pinned to the last 96px of the monitor), and a click inside the
  strip's bounds hits the taskbar underneath, not the overlay.
- **Real per-word sync now reaches LRCLIB/NetEase/Kugou lyrics, not just
  Whisper-only tracks.** A song with correct synced lyrics but no per-word
  timing used to be silently skipped by the transcription pass entirely —
  `finalize_transcription` treated "already has real synced lyrics" as a
  reason to do nothing further, so those lines were stuck on the
  syllable-weighted timing estimate forever, and the app kept quietly
  listening on every play for no benefit. Now it attaches real per-word
  timing to the *existing, trusted* line text and timing wherever a line
  cleanly anchors to what Whisper heard — the synced text/timing a real
  source already got right never gets touched or replaced, only enriched.
- **Wallpaper mode now pauses itself on battery, at the lock screen, or
  behind a fullscreen app** — the same three triggers Wallpaper Engine and
  Lively Wallpaper use to avoid being the reason a laptop drains fast or a
  game drops frames. A window reparented behind the desktop icons has no way
  to notice any of this on its own, so a background watcher polls
  `GetSystemPowerStatus`, `OpenInputDesktop`, and the foreground window's
  monitor coverage every 2 seconds and parks the render loop the instant one
  of them applies, resuming automatically the moment none do. Live-verified
  against real OS state (matched the taskbar's actual AC/battery status
  exactly) rather than just compiled.
- **Import your own `.lrc` file for a song.** A new chip next to the cover-art
  picker is an escape hatch for when LRCLIB/NetEase/Kugou all miss or
  mismatch and Whisper hasn't run — pick a real `.lrc` file and it's cached
  as if it were a genuine synced source, including being eligible for the
  same real per-word-timing upgrade a proper synced hit gets. Click again to
  drop it and go back to the automatic sources.

## 0.33.0 — 2026-08-18

- **In-browser Whisper transcription actually works now.** It had been
  completely broken since the Tauri migration without anyone noticing —
  five distinct packaging/CSP bugs, each only visible once the previous one
  was fixed (a missing import map for two bare module specifiers, a wrongly
  vendored `onnxruntime-common` copy that failed with an unrelated-looking
  quantization error, a missing WASM variant, and HuggingFace's newer "Xet"
  CDN falling outside the old CSP allowlist). Confirmed live end-to-end:
  model download, WASM session creation, and inference all work.
- **Redesigned the app's UI chrome** — HUD chips, the key/pre-sync panels,
  the library/cover-art/preset pickers, first-run and update cards — in a
  flat, warm-dark monochrome style with crisp borders and minimal shadow.
  Every emoji glyph in the chrome (🔑📋♪🖥🎲📌 and the transport controls)
  is now a plain monochrome icon. The lyric display, swirl backdrop, and
  band meters are unchanged — that's the product's own visual identity,
  not chrome.
- **Corrected the record on Genius as a lyrics source**: it's blocked by a
  Cloudflare JS challenge and was never actually working, despite being
  listed as shipped. Left in place (it fails closed, at the cost of one
  bounded-timeout network call on a miss) but no longer claimed as a real
  source until something changes on Genius's end.

## 0.32.0 — 2026-08-17

- **Fixed: importing local media appeared to freeze the app.** The native
  file/folder picker was opening *behind* the always-on-top overlay window —
  invisible and unclickable, not actually hung. This was the exact bug that
  failed Microsoft Store certification's media-import check; fixed by
  dropping always-on-top for the picker's duration, the same fix already
  applied to the Spotify sign-in browser window.
- **Fixed: Spotify "Connect" never completed.** The OAuth redirect listener
  bound a random port on every attempt, which Spotify's exact-match
  redirect-URI check always rejects. Now binds one of three fixed,
  registerable ports.
- **Real per-word lyric sync**, where a Whisper transcription anchors a line
  cleanly enough to trust: measured timing on individual words instead of
  the syllable-weighted estimate every line used before.
- **An LLM can now clean up Whisper's mishearings** on songs with no real
  lyrics available to check the transcript against, reusing whichever
  provider is already configured — the ear/brain split behind LyricWhiz.
- Spotify playlist imports now **auto-refresh** every few minutes instead of
  needing a manual re-import.
- **A song's mood now nudges which visual preset it's handed** — energetic
  songs lean toward busier looks, calm ones toward sparser ones — on top of
  the motion character mood already shaped.
- **A crash/error log**, always kept locally and openable from the 🔑 panel,
  plus an opt-in (off by default) toggle to also send it to the developer
  automatically — no track, artist, title, or lyric text ever leaves the
  machine through that path.
- Three new artist sprites: Emiway Bantai, Naezy, Brodha V.
- The website now states the signed installer's real size (~6MB).

## 0.31.2 — 2026-08-16

- **Removed the emoji reaction burst entirely.** The 0.31.1 fix cut its
  per-frame font cost, but it was still reported as a heavy slowdown in
  practice — pulled the effect rather than tuning it further. Confetti and
  the rest of the drop celebration (ripples, dancer troupe burst, hue jump)
  are unaffected.
- **Backdrop perf sweep**: several small hot-path fixes in the animated
  backdrop — skipped redundant canvas colour-state writes in the galaxy
  field, replaced four per-frame particle/clone-list rebuilds with in-place
  compaction, hoisted a couple of frame-constant colour computations out of
  per-object loops, and memoised a repeated 96-bin scan in the song heatmap.
  No visual change; less CPU spent reproducing the same frame.

## 0.31.1 — 2026-08-15

- **Fixed: Spotify sign-in was invisible.** The overlay's always-on-top
  setting was hiding the browser window Spotify's login opened in — not
  broken, not laggy, just unclickable behind the overlay the whole time.
- **Fixed a real perf bug in the emoji reaction burst** (shipped in 0.31.0):
  setting the emoji font per particle per frame was drastically expensive —
  measured 58ms for 120 particles, blowing the frame budget 3.5x. Down to
  under 2ms for the same load.

## 0.31.0 — 2026-08-15

- **Import a playlist straight from Spotify** into the pre-sync panel — register
  a free Spotify Developer app, paste the Client ID into the 🔑 panel, connect,
  pick a playlist, and its tracks land in the pre-sync box ready to fetch. Uses
  a local loopback redirect rather than a custom URI scheme (the alternative
  has a known bug on NSIS installs — the one most people are running).
- **Desktop notifications for background work that's actually worth
  interrupting for** — just transcription today, silent, not an alarm.
- **A local-CLI fallback offer, for real this time.** If every configured
  provider (cloud or local) fails and you have Claude/Gemini/Ollama/`gh
  models`/Antigravity installed but haven't picked one, the app now actually
  offers it once per session instead of staying silent about the option.
- **Emoji reaction burst** on drops and hype lines — 🔥⚡💥✨🎉 on a drop,
  🔥🎤💯🙌🚀 on an energetic line, physics-matched to the existing confetti.
- **Wallpaper mode now targets the monitor you're actually using**, not
  always the primary display, on multi-monitor setups.
- **Vocal isolation respects Lite mode** — skipped outright when Lite mode is
  on, rather than spending the CPU regardless.
- **Groq's default model upgraded** to `openai/gpt-oss-120b` — cheaper, faster,
  same context as the old default, verified against Groq's own docs.
- **Whisper and Demucs models pre-warm in the background** a few seconds
  after startup (only for features you actually have on), so the first real
  transcription or vocal-isolation pass doesn't pay for the download.
- Fixed: the 🔑 panel's "saved" confirmation was silently broken (a backend
  return-type mismatch) — keys were saving correctly the whole time, only the
  confirmation message was wrong.

## 0.30.1 — 2026-08-15

- **Fixed: wallpaper mode had no way out.** If pointer forwarding to a window
  reparented behind the desktop icons ever stalled, the only click target
  that could get you back (the wallpaper toggle chip) was itself unreachable
  — no keyboard fallback existed either. Added `Ctrl+Alt+M` as a global
  hotkey that toggles wallpaper mode regardless of pointer/click state, and
  fixed the underlying state reset so leaving wallpaper mode always lands in
  a clean, interactive fullscreen window even from mid-interaction edge cases.

## 0.30.0 — 2026-08-15

- **Wallpaper mode is back, for real this time.** Fullscreen-only (0.28.0)
  quietly left it completely dead — the pointer-forwarding loop that makes a
  reparented window clickable was never actually started, and there was no
  way to turn it on even before that. New `🖥 Wallpaper` toggle chip.
- **Fixed a bug re-transcribing every song, every play.** With ♫ on, a track
  that already had correct synced lyrics was silently re-transcribed via
  Whisper and overwritten with a lower-accuracy guess on every single replay.
- **MilkDrop now respects Lite mode** instead of always rendering at full
  internal resolution regardless of the ⚡ chip.
- **Whisper transcription moved off the render thread** (WASM proxy mode) so
  a transcription pass no longer freezes the visuals while it runs.
- **Whisper transcription-language picker** — a real UI control for the
  setting that already existed but was only reachable by hand-editing config.
- **Experimental: isolate vocals before transcribing.** Off by default; tries
  to separate vocals from the mix before Whisper runs, aimed at fast rap and
  dense EDM mixes where Whisper's accuracy drops the most.
- **Playlist pre-sync, beat maps, and the local-CLI AI fallback (Claude /
  Gemini / Ollama / `gh models` / Antigravity) all actually work now** — each
  had shipped as an empty stub on the Tauri port.
- **Native per-song audio analysis** (symphonia) — local-file playback
  decodes and analyses off the UI thread instead of through the renderer's
  Web Audio pass.

## 0.29.0 — 2026-08-14

- **Auto-gained native audio.** The WASAPI loopback spectrum now self-calibrates
  to whatever the system's actual loudness is instead of assuming a fixed
  volume range, and capture logs a diagnostic heartbeat to help track down any
  remaining "not reacting" reports. (Waveform/MilkDrop feed was unaffected —
  only the frequency spectrum used the fixed range.)
- **Launch on Windows startup.** A toggle in the settings panel starts Lyric
  Overlay automatically when you log in. Not available on the Microsoft Store
  build, which uses its own startup mechanism.
- **Stop rendering the instant the overlay is hidden.** Ctrl+Alt+H (or the tray
  icon) now fully stops the render loop rather than idling it — no more waking
  up every frame just to do nothing while the overlay is out of the way.

## 0.28.0 — 2026-08-14

- **Fullscreen only, for now.** The Floating bar, Taskbar strip, and Desktop
  display modes are removed — the overlay runs fullscreen, and you hide or show
  it with the tray icon or Ctrl+Alt+H. Any saved mode opens as fullscreen.
- **Native system-audio capture — no share-picker.** Turning on ♫ now taps your
  system output directly via WASAPI loopback instead of the "choose what to
  share" prompt. It falls back to the old capture if the native path is
  unavailable.

## 0.27.5 — 2026-08-14

- **Removed the "Desktop" display mode.** It sent the overlay behind the desktop
  icons, where its buttons became unclickable with no obvious way back. Any saved
  "Desktop" preference now opens as Fullscreen. (Fixes a Microsoft Store
  certification block.)
- **Report AI content.** The AI-settings panel now has a "Report content" control
  for flagging inappropriate translation / transliteration / mood output.

## 0.27.4 — 2026-08-13

- **Signed Windows installers.** Windows builds are now Authenticode-signed via
  SignPath, so the installer carries a publisher identity ("Dhruv Choudhary")
  instead of being unsigned. The signature is applied before the updater
  signature, so auto-update stays valid. (The certificate is self-signed for
  now, so Windows SmartScreen may still warn on first download.)

## 0.27.3 — 2026-08-13

- **Fixed audio capture failing to start.** The picker-bypass experiment in
  0.27.2 made the capture request reject outright ("audio capture unavailable");
  reverted to the working request. Enabling `♫` shows the source picker and then
  captures — a native, picker-free path is in progress.

## 0.27.2 — 2026-08-13

- **macOS and Linux builds.** The release pipeline now produces installers for
  all three platforms (the bundle target was Windows-only before). On macOS/Linux
  the now-playing detection and wallpaper mode are not wired yet; the visuals,
  lyrics, artwork and translation work.
- **Audio-capture picker.** Further work to skip the "Choose what to share"
  dialog when enabling `♫` capture.

## 0.27.0 — 2026-08-12

Punchier reactivity, a smoother capture flow, and cross-platform groundwork.

### Added

- **The backdrop hits harder on the beat.** Each kick now thumps the whole
  field inward and fires a shockwave ring from the centre, with a brighter
  per-kick flash and bigger build-up/drop swings — the visuals lean into the
  drops instead of just shimmering through them.
- **No more "Choose what to share" pop-up.** Enabling audio capture (♫) used to
  show the browser's screen-share picker every time; it now selects the source
  automatically, so capture just starts.
- **Cross-platform build pipeline.** A CI workflow builds and signs the app for
  Windows, macOS and Linux on a release tag. The Windows-only features (now-
  playing detection, wallpaper mode) don't have their macOS/Linux equivalents
  yet — the visuals, lyrics, artwork and translation work everywhere.

### Changed

- **Faster, tighter build.** The release binary is compiled with link-time
  optimisation and stripped symbols.

## 0.26.0 — 2026-08-12 — Tauri rebuild

The whole app moved off Electron onto **Tauri**. Same overlay, same visuals — a
fraction of the size.

### Changed

- **The installer is ~30 MB instead of ~116 MB.** The app now uses the Windows
  system WebView2 runtime instead of bundling a full copy of Chromium. The
  visual layer (the WebGL swirl, the galaxy, MilkDrop, the lyric column) is
  unchanged — it is the same web renderer, just hosted by Tauri.
- **The backend is now Rust.** SMTC "now playing" detection, the three synced
  lyric sources (LRCLIB, NetEase, Kugou), cover art, the LLM features
  (translation, per-line attribution, mood, transliteration), wallpaper mode,
  the tray, global hotkeys, local-file playback, the MilkDrop catalogue, the
  updater and key storage were all reimplemented natively.

### Notes

- **Auto-transcription (Whisper) now runs in the app itself** via WebAssembly,
  so there is no separate 22 MB native runtime in the installer — the speech
  model downloads on first use and is cached.
- Existing 0.25.0 installs do not auto-migrate (the two builds use different
  update mechanisms); install 0.26.0 fresh to move to the Tauri build.

## 0.25.0 — 2026-08-12

Smoother transitions, a faster track start, and wider synced-lyric coverage.

### Added

- **Wider synced-lyric coverage from plain lyrics.** When no source has *synced*
  lyrics but the real words exist as plain text — LRCLIB's plain catalogue is
  far larger than its synced one — the app now finds and caches them instead of
  reporting a flat miss. With `♫` capture on, a Whisper pass times those correct
  words to the music (see `align.js`), so the song scrolls the right lyrics
  rather than a best-effort transcription. The status says so: "lyrics found —
  timing them to the music" instead of "no synced lyrics".

- **Live-play confirmation for the model-driven features.** Per-line singer
  attribution and measured word-level sync used to land invisibly. They now
  announce themselves briefly ("singers identified — …", "word-sync active") so
  a single play confirms they fired.

### Changed

- **Beat-synced preset transitions cross-fade over a musical phrase.** A
  drop-triggered MilkDrop switch now fades across four beats, scaled to the
  measured tempo, so the new preset arrives on a bar boundary with the music
  rather than at a fixed 2.7s wall-clock offset.

### Fixed

- **Smoother track starts.** Deriving a cover's palette ends in a `getImageData`
  call, which forces a GPU→CPU readback and stalls the frame. It ran on the same
  frame that blurred the new cover, while the main process was mid decode /
  analysis / lyric fetch — part of the measured first-few-seconds frame dip. The
  palette pass now waits for an idle slot; the visible backdrop still appears
  immediately.

## 0.24.0 — 2026-08-12

Bug fixes and UX, from real-use feedback on 0.23.0.

### Fixed

- **Coloured rectangles across the screen.** The GPU galaxy added in 0.23.0
  drew as `GL_POINTS`, and point-sprites render as untextured squares under
  ANGLE (the Direct3D backend Electron uses on Windows) on many drivers. It is
  reimplemented as **instanced quads** — ordinary two-triangle geometry, which
  every driver renders correctly, so the square bug cannot occur. Same
  golden-angle spiral, still on the GPU. (If a compile ever fails, it still
  falls back to the CPU galaxy.)

- **The Gemini CLI fallback failed with "not enough arguments".** Its `-p` flag
  needs the prompt as its value, but the app's prompts are multi-line JSON that
  cannot be passed as a Windows command-line argument. Gemini is now fed the
  prompt on stdin like the others. Claude remains the verified one.

- **Updates apply silently now.** The installer is one-click, so auto-update no
  longer runs a wizard you had to click through — it downloads and installs on
  restart without interaction.

- **Switching to desktop mode was slow.** Entering it asked the Windows shell to
  spawn the wallpaper surface with a one-second timeout, three times — up to
  three seconds of frozen UI whenever the shell was momentarily busy. It now
  aborts immediately if the shell isn't answering and caps the wait at 250ms;
  measured, the switch dropped to 7–36ms.

### Changed

- **Language toggles moved to the top-right, always visible.** Script (अ) and
  English translation (EN) were in the bottom HUD, which hides until you move
  the mouse — the two most-used controls were the hardest to reach. They now sit
  in the top-right corner, always on, one click away.

- **Display size is a menu, not a cycle.** The size chip opens a menu —
  Fullscreen, Floating bar, Taskbar strip, Desktop — each a labelled click with
  the current one marked, instead of cycling through four modes and hoping.
  Compact modes are reachable again. `Ctrl+Alt+M` still quick-toggles the
  desktop.

- **The local-AI picker is clearer, and reachable on demand.** When it offers a
  CLI, the verified one (Claude) is listed first and marked ✓; the others are
  labelled best-effort or experimental. And it no longer only appears after a
  failure — the 🔑 key panel now has a "Local AI" row to pick (or turn off) a
  CLI any time.

## 0.23.0 — 2026-08-12

### Added

- **Karaoke-grade word fill.** The word being sung now wipes left→right across
  itself over its own duration — bright where it has been sung, dim where it
  has not, with a glowing edge at the front — instead of the old all-at-once
  highlight. Driven per frame from the word's timing (real where a source
  provided it, syllable-weighted estimate otherwise), quantised so it costs one
  style write on one element per frame. Verified on a real synced track.

- **Per-mood visual profiles.** The song's mood and energy now shape *how* the
  visuals move, not just their colour: a calm song churns and strobes less, a
  driving or dark one more, at the same energy. The mood is classified into a
  character (calm / energetic / dark / bright / neutral) and folded into the
  motion the field already computes; drops still hit hard regardless. Unblockable
  end to end now via the local-CLI sentiment path.

- **A GPU starfield.** A deep-space layer of sparse, twinkling stars now drifts
  behind the swirl field — rendered inside the shader, so it costs the CPU
  nothing where the old star layers cost a draw per point. A shader that fails
  to compile degrades to the 2D wash rather than breaking anything.

- **The phyllotaxis galaxy runs on the GPU.** The 260-point Fibonacci spiral —
  the heaviest always-on 2D layer, one draw per point — is now a GL_POINTS pass
  inside the swirl's WebGL context, its positions in a VBO and its motion
  computed in the shader. Same golden-angle look, the CPU freed of it. It falls
  back to the old CPU version if the GPU pass cannot build, and the two never
  draw at once. Together these are the "2D layers onto the GPU" work landing.

### Notes

- This is the first half of the "karaoke-grade sync" and "visual depth" work.
  The heavier pieces — real word-level timing from a source, vocal isolation for
  cleaner transcription, and more of the 2D layers moved onto the GPU — are
  scoped in NEXT_STEPS.md and land across the next releases.

## 0.22.0 — 2026-08-12

The release that made desktop mode actually usable, and made switching modes
stop throwing your song away.

### Fixed

- **Switching modes lost everything.** Entering desktop/wallpaper mode rebuilt
  the whole window — because the code believed a transparent window could not be
  a wallpaper. It can (it composites over your real Windows wallpaper), so the
  window is now created once and never rebuilt. The playing song, its position,
  the lyrics, audio capture and any open panel all survive a switch now; before,
  each toggle was effectively a restart to a blank state.

- **Coming back to the overlay showed nothing.** Leaving desktop mode left the
  window at the bottom of the z-order, so the overlay returned behind every
  other window. It is now raised back to the front in the same native step that
  detaches it from the desktop.

- **Desktop mode was half-unusable.** Panels like the library and the 1754-preset
  browser could be opened but not scrolled, because forwarded mouse input
  covered clicks but not the wheel. Opening a panel now briefly brings the whole
  window to the front so everything works — scroll, drag, clicks — and it
  settles back behind your icons when you close it.

- **A picked MilkDrop preset reverted to the original.** You'd choose a preset,
  it would show, then a second or two later snap back. The FPS governor swaps
  MilkDrop for a cheap fallback whenever the frame rate dips below 24 — and
  MilkDrop dips often — and swapping back was wiping your choice and reloading
  the look's default. Your pick now survives that bounce; only changing the look
  itself clears it.

### Changed

- **One mode, plus a desktop toggle.** The size chip and `Ctrl+Alt+M` now simply
  flip between the fullscreen overlay and living on your desktop, instead of
  cycling four modes. The floating bar and taskbar strip are still in the code
  but off the main path, so you can't land on a half-finished one by clicking
  once too many.

- **MilkDrop opens on a good preset.** The catalogue is 1754 presets and a large
  share of them are dim, broken here, or ugly, so opening on a random one landed
  on a dud more often than not. A curated shortlist of ten reliably-good presets
  is now what the dice, the beat-synced cycle and the opening look draw from —
  until you like some of your own, after which yours take over. The browser
  still offers all 1754.

### Added

- **A friendly "what's new" card after an update.** A returning user sees a
  short, warm summary of what changed — separate from the first-run welcome,
  shown once per new version.

- **Local AI fallback when the cloud fails.** When every configured cloud
  provider is unavailable — a spent quota, a bad key, no network — and you have
  a developer CLI installed, the app offers to use it instead of letting the AI
  features (translation, transcript correction, per-line artist attribution) go
  dark. It supports Claude, Gemini, Ollama, GitHub Models (`gh`) and Antigravity,
  tries them only after the cloud, and never runs one without you picking it
  first. Verified end to end with `claude`. This is also the first path that
  makes per-line attribution work on a machine with no working cloud key.

## 0.21.0 — 2026-08-11

The release where three things everyone believed turned out to be wrong, and
finding that out was worth more than the features.

### Fixed

- **Updates never arrived, and would not have said so.** Three defects, one
  missing surface. The **`.exe.blockmap` was never published** — electron-updater
  fetches it to transfer only the chunks that changed, so that request has 404'd
  on every client since auto-update shipped, and every update re-downloaded all
  114MB. `allowToChangeInstallationDirectory` let the update installer ask for a
  directory again, which is how an update lands *beside* the app rather than
  over it and leaves you uninstalling by hand. And it checked exactly once, at
  startup, on an app people leave running for days that ships most days.

  None of it was ever on screen either: the state lived inside the tray's
  right-click menu, on an app whose entire surface is a full-screen overlay.
  There is now a pill while an update downloads and a card with **Restart now /
  Later** once it is ready. Later is remembered per version, so it asks about
  each build once.

- **The visual governor was feeding itself.** Profiling a real song put
  `swirl.js`'s `resize` at 289ms of self time — for a function that reallocates
  a WebGL drawing buffer and should fire a handful of times a session. Its own
  comment claimed it never changed faster than once a second; the code only
  guarded the way *up*. So one long frame dropped a resolution rung, the
  reallocation cost another long frame, and that dropped the next: each round
  trip a visible hitch. Rate-limited both ways now.

- **The wrong artist was on the mic.** 0.20.0 listed this as known: every artist
  had a silhouette, but the dancer singing was picked by line number, so a
  three-artist track was right one line in three by accident.

### Added

- **1754 presets, up from 395.** The four bundles 0.19.0 shipped were not the
  catalogue — `butterchurn-presets` also ships the corpus they were compiled
  from, and **1360 more looks had been sitting in `node_modules` unused**. They
  ship as files read on demand, so the resident cost is a list of names; three
  bundles are deleted in the same change. Measured, this costs the installer
  approximately nothing and removes 2.3MB of startup parsing.

- **A preset browser you choose with your eyes.** Names written by strangers in
  2003 tell you nothing about what a preset looks like, so the browser renders
  previews — by the engine itself, cached to disk, and only for cards you
  actually scroll to. Like the ones you love, hide the ones you never want
  again (hidden ones leave the dice and the beat-synced cycle too), and once
  anything is liked the cycle draws only from those. The arrow keys step through
  and load each one as you reach it, which is the part a list of names could not
  do at all.

- **Wallpaper mode.** `Ctrl+Alt+M` now cycles to a fourth mode that renders
  behind the desktop icons rather than over everything — the app becomes
  something that is simply on. It stays clickable: a window parented into the
  desktop receives no mouse input at all, so the pointer is forwarded and the
  chips, library and preset browser all still work.

- **Per-line artist attribution.** One cached pass works out who sings each
  line, and the named dancer takes the mic. Credited artists and dancers are not
  the same list — a registry duo is one credit and two dancers — so the mapping
  matches on names and declines rather than guessing. **Not yet verified end to
  end:** both configured providers are currently failing here (quota, and a
  token without the Inference Providers scope). It starts working with no code
  change once a key does.

- **Kugou as a third synced lyric source.** After LRCLIB and NetEase, keyless.
  Verified live: 77 correct cues for ALL THE TIME, 45 for Blinding Lights.

### Changed

- **The WASAPI item is dropped, because the problem does not exist.** The
  roadmap called the screen-share prompt adoption blocker #3 and named a native
  loopback addon as one of only two places native code earned its keep. That was
  written before `main.js` grew a display-media handler which auto-approves with
  no picker. Measured rather than argued about: a real cursor click on `♫`
  through SendInput, then a full-screen photograph 1.2s later — no dialog
  anywhere, capture already running.

- **Musixmatch was checked and not adopted.** The API answers, but the free tier
  returns a 30% excerpt of *plain* lyrics and no synced subtitles at all, which
  is useless to an app that shows a whole song in time with it.

### Known

- The optional transcription pack is still not split out; the installer keeps
  the 22.7MB ONNX runtime. It is a module-loading change rather than a packaging
  one and cannot be verified without installing and transcribing a real song —
  see NEXT_STEPS.md.
- Attribution has never made a successful provider call on this machine.

## 0.20.0 — 2026-08-11

The first release verified against a real song playing in the real app, start to
finish. That immediately found a bug five releases of harness testing had not.

### Fixed

- **The tempo was drifting badly, and the visuals ran on it.** The offline
  analysis measures a track in ~100ms and gets it right; the live estimator then
  re-derived a tempo from a rolling 12-second window every second and overwrote
  it. On a 138 BPM track it reported 60, 64, 86, 147, 172 and 179 across one
  play — confident and wrong — dragging the beat clock and the BPM chip from
  138 to 174. The platter and the dancers run on that number.

  `Tempo` now takes the whole-song measurement as a prior, and once the tempo is
  known the renderer tracks only the *phase*, which is the part that genuinely
  has to follow the music. The chip now reads 138 for the entire song. The raw
  live estimate still bounces between 62 and 177 in the same run, which is the
  point — the noise is real and the clock is now insulated from it.

- **Auto-update was doing nothing.** 0.19.0 shipped it and published the release
  with only the installer attached; electron-updater reads `latest.yml`, so
  every check found nothing, silently. The manifest is now published, and
  `npm run release:assets` uploads both together so it cannot recur.

### Added

- **A browser for the 395 MilkDrop presets.** 0.19.0 shipped the catalogue and
  no way into it — two named entry points and everything else reachable only by
  waiting for a drop. Search it, click to switch, roll the dice, and pin one to
  a song so it comes back next play. A pin outranks both the preset's own
  starting point and the beat-synced cycle: a pin overridden by a drop four bars
  later would be worse than not offering pinning.

- **A legibility scrim in MilkDrop mode.** The swirl field is soft and
  low-contrast by design. MilkDrop presets are neither, and white text over a
  bright fractal was unreadable in a way this app's own visuals never were.

- **NetEase as a second synced lyric source.** Coverage was the weakest axis:
  one and a half sources against Sonar's three. A second *synced* source is
  worth more than a second plain one — a plain source still has to be aligned by
  Whisper, minutes of CPU and only from the next play, where this scrolls
  immediately and offline. Strongest exactly where LRCLIB is weakest: Mandarin,
  Cantonese, K-pop and the Asian long tail. Runs only after LRCLIB misses.

- **Every artist has a silhouette now, not just a colour.** The registry has six
  hand-authored entries; a real library has far more, and everyone else got the
  same figure recoloured — which at 40 pixels tall reads as one dancer in a
  dozen shirts. Seven head styles, glasses and hair tone, all derived from the
  artist's name, so nothing is stored and an artist looks the same everywhere.

- **Eight bands, a spectral centroid and spectral flux.** The centroid steers
  the global hue: it is the one measure that separates a filtered breakdown from
  a full-range drop when both are equally loud.

- **Compact modes are usable.** The bar carries the translation under the line
  plus sync and translation chips. The strip deliberately gets neither — 54px of
  click-through surface has no room and nothing there could be clicked.

### Changed

- **The wormhole has its background back.** The transparent background shipped
  in 0.19.0 and was reverted on sight: a tunnel floating on the bare desktop
  reads as a widget sitting on the screen, where with the field behind it the
  smoke has something to be smoke *in*. The field is thinned much harder for
  solo looks — 0.42 still left it at 0.35 and swallowed the tunnel whole.

- **Installer stays at 114 MB.** The DirectML provider remains unpackaged.

### Known

- Fullscreen MilkDrop dips to 30–44fps several times per song before recovering.
  The governor only steps in below 24. Not diagnosed; see NEXT_STEPS.md.
- Per-line artist attribution is not done, so on a multi-artist track the dancer
  on the mic is still chosen by line number rather than by who is singing.

## 0.19.0 — 2026-08-11

### Added

- **MilkDrop presets — 395 of them.** On visuals alone this app had one
  aesthetic. projectM ships thousands of presets and Plane9 ships 250 scenes,
  and variety is the entire axis a visualiser is judged on; that gap could not
  be closed by writing more layers by hand. Butterchurn is MilkDrop 2
  reimplemented in WebGL2 and MIT licensed, so a few MB buys the whole
  ecosystem — and nobody else occupies the result, because every lyric app is a
  text renderer and not one visualiser shows the words.

  The swirl field stays the default and stays the identity: it times itself to
  lyric density, which no MilkDrop preset does or can. Tests enforce that it
  remains the default and the majority, and MilkDrop looks are never handed out
  at random.

  The engine runs inside its own frame. MilkDrop presets are equation *sources*
  that get compiled to JavaScript, so they need `unsafe-eval`; granting that to
  the overlay page would extend it to every line handling network-sourced
  lyrics and artwork. `milkdrop.html` relaxes the policy for itself alone, has
  no network access at all, and never sees a string that came off the network —
  audio crosses as raw numbers.

- **Compact display modes.** The app took over the screen or it did nothing.
  `Ctrl+Alt+M` now cycles fullscreen → floating bar → click-through taskbar
  strip. The strip forwards mouse events rather than eating them, because a bar
  pinned along the bottom edge sits exactly where taskbar buttons are.

- **Pick your own cover art.** The artwork search returned one winner; when it
  was wrong there was nothing you could do. The `▣` chip shows what all three
  sources actually found — including the near-misses the automatic pick rejects
  on purpose, which are exactly what you need when it got it wrong. Your choice
  is remembered per song and recolours the app, because the cover drives the
  palette.

- **An LLM fixes what Whisper misheard.** Whisper is a speech model, and on sung
  vocals it mishears *phonetically* — the output rhymes with the truth. A model
  told the song's title and artist can often reconstruct the real line. Runs
  only when there were no real lyrics to match, since correcting known-correct
  words can only make them wrong.

- **Auto-update**, against GitHub Releases, surfaced in the tray. Downloads
  automatically, installs only when you restart.

- **A first-run card**, naming the chips that are not self-evident and the two
  hotkeys.

### Changed

- **Wormhole is a smoky tunnel now, over a transparent background.** Smoke
  cannot be stroked — it has no edge — so the bands are pre-rendered bitmaps
  with real Gaussian blur, and scaling one up to a near ring is itself a blur,
  which is how depth of field behaves and the opposite of what a stroke does.
  Wisps drift between the walls so the tunnel has an inside. `soloLayer` was
  suppressing the wash but not the GPU field, which is not a layer flag and was
  laying a colour film over the desktop regardless; a new `transparentBg` flag
  removes it, so the desktop is the background.

### Performance

- **The app no longer renders while hidden.** `backgroundThrottling` is
  deliberately off so the visuals keep moving while another app has focus — the
  unnoticed cost being that Chromium will not park us when the window is
  *hidden* either. `Ctrl+Alt+H` left the swirl shader, the galaxy, the sprites
  and the beat clock drawing at full rate into a surface nobody could see, for
  as long as the overlay stayed hidden.

- **Compact modes are the biggest performance change here**, not just a feature.
  Profiling puts native compositing at ~850 ms/s against ~45 ms/s for all app
  JavaScript combined, so the only lever left is compositing fewer pixels. Both
  WebGL contexts and the 2D canvas are removed, not hidden — an untouched
  full-screen canvas is still composited every frame.

- **The progress bar** is quantised to 0.1% instead of written every vsync,
  which settles at ~5 style invalidations a second instead of ~50.

- **Installer 123.3MB → 114.2MB**, while adding 2.5MB of preset packs.
  `DirectML.dll` and its shader compiler are no longer packaged: transcription
  is CPU-only because DirectML loads and then fails allocation, measured.

## 0.18.0 — 2026-08-11

### Added

- **Play your own songs — and the app knows them before they start.** Open files
  or a folder and the overlay plays them itself, rather than only watching what
  another app is doing.

  The reason this matters is not convenience. Everything the app *learns* — the
  energy arc behind the timeline, the measured tempo the platter and the dancers
  run on, and the anticipation that reads a stored map forwards — has until now
  needed `♫` loopback capture and a full listen, so a first play got none of it.
  With a local file the decoded samples are already in hand, so the whole track
  is measured offline in a fraction of a second: **the timeline is full, the
  tempo is locked and a drop can be anticipated on play one**, with no capture
  and no permission prompt.

  Position also comes from the audio element itself, which is exact, where SMTC
  is a 250ms poll.

  The measurement is deliberately plain arithmetic over the samples rather than
  Web Audio filters, so it is unit-tested in Node with no browser: a 120 BPM
  click train recovers at 120 ± 3 through the *same* tempo estimator the live
  beat clock uses.

- **A library worth opening.** The old one was a `<ul>` capped at 30% of the
  window height, inside the pre-sync panel, inside a HUD that stays invisible
  until the cursor moves. Songs are what this app is about.

  It is now a proper panel: a card grid with search, badges showing what is
  known about each song (lyrics cached · beat map · energy arc), and — since the
  app can play files now — click a card to play it. Songs known only from an
  earlier play are shown but not playable, which is honest about what clicking
  would do.

- **A system tray icon.** The overlay has no window chrome and hides on a
  hotkey, so once running nothing on screen said it existed. The tray shows the
  current song and any background work, and only transcription finishing raises
  an OS notification — "finding lyrics" fires on every track and would train you
  to dismiss everything this app ever says.

- **Wormhole is ghost-like now, in both senses.** A new `soloLayer` flag draws
  the named layer and the words and suppresses every always-on extra — no
  dancers, stars, glows, ripples or timeline. It is deliberately weaker than
  `bare`, which removes the 2D canvas entirely and therefore cannot serve a mode
  that has a picture. The rings are also wider, dimmer and softer, and the field
  is thinned in solo looks: at full strength the shader simply swallowed the
  tunnel.

- **The `EN` chip says why a translation is missing.** Translations are matched
  to lyrics by index, so a list of a different length is unusable and gets
  hidden — correct, but silent, which made "do translation and sync work
  together?" unanswerable from the UI. It now reads *"42 lyric lines, 39
  translated — can't line them up"*.

### Performance

- **The dancers were the most expensive thing in the app.** `SpriteActor.draw`
  measured ~49 ms/s — more than every backdrop layer combined. Confirmed by
  profiling Ghost, where it vanishes entirely and idle time rises by 60 ms/s.

  | | before | after |
  | --- | --- | --- |
  | `SpriteActor.draw` | 49.25 ms/s | **0.48 ms/s** |

  Four causes, all doing per-dancer, per-frame work for a picture that barely
  changes: the name plate (a font assignment, a `measureText` text-shaping pass,
  a rect and a fill), the ground shadow (a path build and fill), the drop glow
  (`ctx.shadowBlur` — a real-time Gaussian blur, the most expensive operation
  the 2D context has, applied to every dancer on exactly the frame that is
  already busiest), and a fresh pose object per dancer per frame. All are now
  bitmaps or reused scratch objects.

- **A resolution ladder for the 2D backdrop**, mirroring the one the swirl
  already had. Compositing the two full-screen layers is ~850 ms/s against
  ~50 ms/s for all app JavaScript, and backing-store size is the only lever on
  it. Shallower and slower to engage than the swirl's, because this canvas
  carries pixel-art dancers that soften visibly, and it resizes only the backing
  store — the full resize reseeds every particle layer, which would make a
  frame-rate dip announce itself as the starfield reshuffling.

## 0.17.0 — 2026-08-11

### Added

- **Wormhole — a tunnel flying toward you.** Rings travel out of a vanishing
  point behind the lyric, each rotated a little further than the last so the
  whole thing twists as it comes. The perspective is what sells it: radius goes
  as z², so rings bunch at the throat and accelerate toward the edge — spaced
  linearly they read as circles getting bigger, not as travel.

  It is the look where **anticipation** is the headline. The tunnel constricts
  and winds up in the seconds *before* a drop the stored heat map already knows
  about, so the acceleration leads the music instead of reacting to it. A drop
  then punches it forward.

  Cheap: 0.56 ms of CPU per second, less than the bokeh layer it sits with.

- **The Vinyl platter is half again as large**, and the label is a bigger share
  of it — a 288px disc with a 109px label becomes a 374px disc with a 157px
  label at 1280×720. The cover art is the entire point of that mode and it was
  rendering as a coaster in a lot of black.

  A long lyric line can now cross the platter's top-right corner. That is
  accepted rather than designed around: the artwork matters more, and the lyric
  carries its own shadow. The comment claiming the deck "never sits behind the
  lyric" was already optimistic and has been corrected.

### Performance

- **The galaxy was the most expensive thing in the app, and it was invisible.**
  0.16.0's audit measured Concert at 300 `fill` + 300 `arc` per frame and left
  it alone. That measurement understated it badly: the dominant cost was not a
  canvas call at all. `drawGalaxy` called `shiftHex` **once per particle per
  frame** — a full RGB→HSL→hex round trip ending in a string build — plus a
  `hexA` each. At 260 particles that is roughly 31,000 string-building colour
  operations a second, in a layer three presets use.

  Measured with the DevTools profiler, self time per function:

  | | before | after |
  | --- | --- | --- |
  | `drawGalaxy` | 17.62 ms/s | **2.44 ms/s** |
  | `drawConstellation` | 2.94 ms/s | **0.85 ms/s** |
  | `hexA` | 1.63 ms/s | *off the profile* |

  About 17 ms of CPU returned per second of playback in Concert. The hue is
  bucketed into 12 steps across the 90° the particles span, alpha rides
  `globalAlpha` instead of a fresh colour string, and the dots use `fillRect` —
  the trade this file already documents for the stars layer.

  The constellation's links were one string build and one `stroke` each, up to
  378 of them; they are now batched into 8 opacity buckets and stroked 8 times.

  Dots are sized by **equal area**, not equal width: a square of side 2r covers
  27% more than the circle it replaces, and at first pass the galaxy visibly
  read heavier than it used to.

## 0.16.0 — 2026-08-10

### Performance

- **0.15.0's new modes cost about what Liquid does again.** They shipped
  against this codebase's own idiom — it already caches the vignette on resize
  and pre-renders glow sprites by colour — and the new draw paths did neither.
  Measured by call count rather than frame rate, because repeated identical runs
  vary 3–4× in fps here and cannot rank two presets:

  | preset | fillRect | arc | stroke | gradients |
  | --- | --- | --- | --- | --- |
  | Heatmap | 164 → **72** | 16 | 6 | 0.2 |
  | Vinyl | 166 → **72** | 31 → **21** | 18 → **10** | 1 → **0** |
  | Stage | 72 | 17 | 6 | 4 → **0.1** |

  The timeline and the vinyl platter are pre-rendered bitmaps now; the platter's
  sheen is baked flat and *rotated* at blit time rather than rebuilding a
  gradient every frame. The stage beams and floor keep cached colour stops and
  vary their brightness through `globalAlpha`. `HeatMap.cells()` is memoised
  against the revision counter `sections()` already used — it had been
  allocating 96 objects and an array sixty times a second to return identical
  values.

  The first attempt at this cached nothing: the keys used `accentLive`, which is
  the accent shifted by a hue that drifts every frame. Anything cached by colour
  now keys on a snapped hue.

### Added

- **The app asks about `♫`, once.** Almost everything it learns needs loopback
  capture — the energy arc behind the timelines, the measured tempo the platter
  and the dancers run on, and the anticipation that reads a stored map forwards.
  With capture off none of that happens, and nothing on screen said so, so
  anyone who never found one chip in a row that stays hidden until the cursor
  moves silently got none of it.

  After twenty seconds of playback, a dismissible prompt offers to turn it on.
  Asked once per install and never raised again, whichever way it is answered —
  including when the `♫` chip is found unprompted. It is deliberately not
  enabled by default: starting a recording of system audio without being asked
  is not the app's call to make.

## 0.15.0 — 2026-08-10

### Fixed

- **The heatmap was never saved or written back — so it knew nothing.** 0.14.0
  described a visualiser that learns the shape of a song and is "remembered
  afterwards". It was not. `load()` and `takeForSave()` were written and
  exported, and nothing ever called either one; `heatmap` was missing from the
  cache's persisted fields, and every track change allocated a fresh empty map.

  The mode could therefore only ever show the play you were in the middle of.
  Its entire premise — *play it again and the whole arc is already known* —
  silently did not hold, on any song, ever. The claim in the 0.14.0 notes below
  was wrong; this release makes it true.

- **A song's first listen could not learn anything.** Found while testing the
  fix above, in the fix itself: the main process sends `heatmap: null` when it
  has nothing stored, and treating that as "clear the map" wiped the empty map
  the track had just been given. "Nothing stored yet" and "forget this" are not
  the same instruction, and only the second one clears now.

### Changed

- **Heatmap is an ordinary visual preset again.** It had been built on Ghost's
  `bare` flag — the switch that removes the 2D canvas from the page — and then
  had to undo it mid-frame to draw anything at all. That made it the one preset
  whose flags did not describe what it drew, and it silently cost the mode
  everything the bare branch returns before: the dancers, ripples, drop flash,
  confetti, colour glows and cover art.

  It is now a layer like `aurora` or `galaxy`, so it composes with the rest and
  is available inside other looks. **Ghost is unchanged** and remains the only
  structurally different mode, which is the right shape for it: taking the
  canvas out of the page is the whole point of Ghost.

- **The song is drawn along the bottom edge, not as a ring around the lyrics.**
  A ring puts the loudest moment of a track at whatever angle the clock happens
  to point at, which is a poor way to compare two moments, and it competes with
  the text for the middle of the screen. Left to right is how everyone already
  reads a song. The dancers stand in front of it, so the skyline reads as the
  floor they are on.

### Added

- **Anticipation — the first thing here that knows what has not happened yet.**
  Every other input describes the sample being held. A stored heat map has
  already heard the rest of the song, so a rise can be played *into* rather than
  discovered a frame late: the field tightens, and the troupe gathers to the
  middle of the stage and coils, while the build-up is still climbing.

  Measured end to end on a learned track: standing at 76s, the app reports a
  rise of 0.79 with the peak **4 seconds away** — before it arrives.

  It feeds the existing build-up channel rather than adding a parallel one, so
  the strongest source wins: a remembered map never talks over a real build the
  app can currently hear. Songs that have not been heard get nothing rather than
  a guess.

- **Song structure, named.** The bins are clustered into sections — intro,
  verse, build, drop, break, outro — and the current one is labelled under the
  timeline, with a countdown replacing the label when a drop is within eight
  seconds. Derived from the same bins rather than stored separately, so it costs
  nothing extra to learn and cannot drift out of step with the heatmap. Nothing
  is claimed until half the track has actually been heard: a section list built
  from a quarter of a song is fiction.

- **Vinyl — the cover art as a record on a deck.** It turns the whole time the
  song plays, at a rate the music sets: one revolution every four beats once the
  tempo has locked, which at ordinary tempos lands near a real platter's 33⅓
  rpm. That is the difference between a record and a progress dial — it moves
  because the music does. The tonearm creeps inward as the song plays, and a
  drop nudges the platter forward. Parked to the left, so crisp artwork never
  sits behind the lyric it would compete with.

- **Stage — the dancers as the subject.** A lit floor, three spotlights that
  punch on the kick, and the troupe enlarged and brought down onto the floor
  line. Everywhere else the dancers are decoration at the bottom of a backdrop;
  here they are what you are watching.

- **The dancers are on the beat, not near it.** Every move ran on a private
  free-running oscillator of roughly one cycle a second, so the element people
  watch most closely was the one least connected to the music. All twenty-two
  moves now run on musical time and cycle a whole number of times per beat,
  driven by the same measured beat clock as everything else. The free-running
  clock survives only as the fallback for when no tempo has been measured.

  Each dancer carries a fraction of a beat of personal lateness, so a troupe
  reads as several people feeling one beat rather than one sprite drawn eight
  times.

- **A safeguard against the wrong recording.** A stored map is refused when the
  track length disagrees with what is playing by more than two seconds. Same
  title, same artist, different arrangement is a real case — radio edit, extended
  mix, live cut — and replaying a stored arc over the wrong recording would put
  the drop confidently in the wrong place. The song relearns itself instead.

- **The now-playing corner is one row.** A small animated indicator, then the
  title and artist side by side on the same line, instead of two stacked lines
  with nothing to say whether anything was playing. The bars animate only while
  playback is actually running.

## 0.14.0 — 2026-08-10

### Fixed

- **Songs were re-transcribed on every single replay.** When word alignment came
  out below its coverage floor, nothing was recorded — so the song still had no
  word timings, and the next play recorded the audio again, ran Whisper again,
  and failed again. Minutes of CPU burned on every replay of a song already
  known to be unalignable. Introduced in 0.13.0; the failure is now remembered,
  and since transcription is deterministic a retry could only have reached the
  same answer.

### Added

- **The measured tempo is now visible.** 0.13.0 measured it and never showed it,
  so there was no way to tell whether the beat clock had locked. A `♩` chip
  shows the BPM, and hides itself when nothing is locked rather than leaving a
  stale number on screen.

- **Background work is visible.** Finding lyrics, listening, downloading a speech
  model, transcribing, aligning, translating — all of it reported through one
  status line where each message overwrote the last, so work taking minutes
  looked like nothing happening. Jobs are now tracked separately and shown
  together:

  ```
  ⟳ finding lyrics · transcribing 40% · translating
  ```

- **Bass / mid / air meters at the top edge**, replacing the equalizer bars that
  ran across the backdrop — the same information in a fraction of the screen and
  none of the fill rate. Vertical columns in the display face, tinted from the
  live palette so they recolour with the song. The decibel scale is real
  (20·log10 of the band envelope), floored at −60 dB.

- **Heatmap — a new visualiser that learns the shape of a song.** Energy is
  binned against *position in the track* rather than wall-clock time, so what is
  recorded belongs to the song: play it again and the whole arc is already
  known. Drawn as a ring around the lyrics, cell length carrying energy and
  brightness carrying how far the playhead has reached — so on a replay the drop
  is on screen while the build-up is still playing.

  Each cell holds its *peak*, not an average: a heatmap of averages washes out
  to flat grey, because the interesting thing about a drop is precisely the peak
  that averaging removes. Cells never heard are drawn faintly rather than
  skipped, so a song heard once reads as "not known yet" instead of broken.

  Needs audio capture (`♫`) to learn, and is remembered afterwards.

  > **Correction (0.15.0).** It was not remembered. Nothing saved the map and
  > nothing loaded one, so the mode only ever showed the play in progress and
  > the replay behaviour described above never happened. Fixed in 0.15.0, where
  > the ring also became a bottom timeline.

## 0.13.0 — 2026-08-10

### Added

- **The tempo is measured now, not guessed.** The beat clock derived its period
  from words-per-line ÷ line duration, so it drifted with how wordy a line
  happened to be and every reactive layer pulsed *near* the music rather than on
  it. Now that kick detection works, the onsets carry the tempo: the beat clock
  locks to the measured BPM, runs in real time and phase-aligns to the beat.

  Verified against synthetic trains at 90/120/128/140/174 BPM (exact recovery,
  including with jitter and every 4th kick missing) and on a real house track,
  where it holds 137.6 BPM with independent windows agreeing at 137.6 / 137.0 /
  138.2. It refuses to lock while evidence is thin rather than guessing.

- **Word-level sync: correct words on measured timing.** No lyric source carries
  word timing — a survey of 153 synced LRCLIB entries found zero using the
  enhanced-LRC word extension. Whisper measures *when* each word was sung to
  within tens of ms but mishears the words over music. Aligning the two gives
  correct text on measured timing.

  Songs are aligned once, in the background, and cached — the same
  learn-on-first-listen shape as the beat map, so every later play is
  word-synced instantly and offline. Alignments below 50% coverage are rejected
  as mostly guesswork.

- **Romanized Hindi translates offline, with no API key.** The offline model
  reads Devanagari only, and most of what LRCLIB carries for Indian songs is
  romanized, so the key-free path previously covered native-script songs and
  little else. A rule-based transliterator converts the script first:

  | input | before | after |
  | --- | --- | --- |
  | "Tera naam mere dil mein hai" | "So this is a negative divisible by the negative." | **"Your name is in my heart"** |

  A quality trade rather than a free win — the transliteration is an
  approximation, and a working LLM provider still translates romanized lyrics
  better. This route is taken when the alternative is no translation at all.

### Changed

- Word highlighting uses measured timings when a song has been aligned, and
  falls back to the syllable estimate otherwise.

### Performance

- The lyric column styles only the five lines that can be seen. It previously
  walked every line in the song on each change — on a 90-line track, ~85
  elements written four properties each, to values they already held, with the
  resulting style recalculation landing on the exact frame the lyric advances.

### Fixed

- **The active lyric line could fail to render.** Lines start hidden and only
  the *neighbour* branch cleared that, so a line reached without first being a
  neighbour went active while still hidden — the first line of a song, or any
  line landed on by a seek.

## 0.12.1 — 2026-08-10

### Fixed

- **One dead API key could silently disable every LLM feature.** The provider
  list (Gemini → Groq → HuggingFace → Claude) was treated as a *selection*
  rather than a *chain*: the highest-precedence configured provider was picked,
  and if it failed the request failed with it.

  Found on a real setup where a Gemini key had exhausted its free quota. It
  returned `429` on every call, so translation, transliteration and mood were
  all dead — even though a HuggingFace token was configured and next in line.
  It was never tried. Nothing surfaced the reason; the features simply did
  nothing.

  Every configured provider is now tried in order and the first success wins.
  Failures are logged instead of swallowed, and when all of them fail the error
  names each provider and its reason, so a dead key is diagnosable instead of
  invisible:

  ```
  gemini: 429 You exceeded your current quota
  huggingface: 403 This authentication method does not have sufficient
               permissions to call Inference Providers
  ```

  Note for HuggingFace tokens: calling Inference Providers needs a
  **fine-grained** token with the *"Make calls to Inference Providers"*
  permission. A plain read token returns 403.

## 0.12.0 — 2026-08-10

### Fixed

- **Audio-reactive mode did nothing on loud music — and made things worse.**
  Kick detection used a *ratio* test (`bass > bassEMA * 1.35`). A ratio has no
  headroom once the signal saturates, and modern masters blow straight through
  the analyser's default −100..−30 dB window: measured on a commercial house
  track, the bass bins sat pegged between 0.94 and 1.00 for the entire song, so
  the running floor sat at ~0.96 and the test became *"is 0.98 > 1.30"*.
  Unreachable. The detector was structurally dead on exactly the genres with the
  strongest kicks, and because live audio *suppresses* the synthetic beat clock,
  switching audio-reactive mode on left the visuals less reactive than leaving
  it off.

  Fixed by opening the analyser window to −95..−12 dB, lowering smoothing
  (0.72 → 0.55 — it was blunting the transients being looked for), and testing
  onsets by **difference** rather than ratio, which means the same thing at any
  level. Measured after, counting rising edges on the same track:

  | position | kicks/sec | |
  | --- | --- | --- |
  | t=30s | **2.2** | ~130 BPM four-on-the-floor is ~2.2 Hz |
  | t=50s | 0.8 | breakdown — arrangement thins, as expected |

  Before the fix, the measured kick value was `0.00` for the whole song.

### Added

- **Ghost carries the drums.** Every punchy element — ripples, confetti, the
  strobe flicker, the dancers — draws on the 2D canvas that Ghost removes, so
  the beat fired with nowhere to show. A per-preset kick gain amplifies the
  cloud's own beat response, so the field punches in and blooms on each hit.
  Other looks are unchanged.

- **Offline Hindi → English translation, no API key.** Devanagari lyrics are now
  translated on-device by a small Marian model (~75 MB, downloaded once on first
  use). The `EN` chip works on those songs with no key configured at all.

  Gated deliberately: the model reads Devanagari only. On romanized Hindi or on
  English it returns confident nonsense rather than failing, so anything that is
  not predominantly Devanagari still goes to the configured LLM provider. This
  does **not** yet cover romanized lyrics, which is most of what LRCLIB carries
  for Indian songs.

### Changed

- **Word highlighting is weighted by syllables, not characters.** Splitting a
  line by character count gave "strength" (8 characters, 1 syllable) eight times
  the time of "a". Sung duration tracks syllables. On a real line with a 3s
  budget: `strength` 774ms → 333ms, `through` 677ms → 333ms, and `I` rose from
  97ms — too brief to see — to 333ms.

  Devanagari and Gurmukhi are counted exactly, since a syllable *is* an akshara.
  The English silent-'e' rule is deliberately omitted: romanized Hindi and
  Punjabi pronounce that trailing 'e' ("jale", "dukhe", "bane" are all two
  syllables), and weights are relative within a line.

- Word highlighting no longer touches the DOM every frame. It ran
  `querySelectorAll` and re-parsed two attributes per word per frame — for a
  10-word line, 600 queries and 1200 string parses a second to produce about ten
  actual changes.

## 0.11.1 — 2026-08-10

### Changed

- **The lowest backdrop-opacity level is now called *faint*, not *ghost*.**
  0.11.0 introduced a visual preset also called Ghost, leaving two chips
  offering the same word for unrelated things — `◐` for how see-through the
  overlay is, `◈` for a lyrics-only look.

  The opacity label is the one that moved because it is the one that is safe to
  move: that choice persists as an index, so renaming it changes nothing on
  disk. The preset id persists as a string, in `localStorage` and in the
  per-track look overrides, so renaming *that* would have silently discarded
  every look pinned to a song — and it would have contradicted the 0.11.0
  release notes and the installer already in the wild.

- README now documents all nine control chips (it listed four) and describes
  each visual preset.

## 0.11.0 — 2026-08-10

### Added

- **Ghost preset — lyrics and the cloud, nothing else.** A lyrics-only look:
  the GPU cloud field plus the scrolling lyric and title flow, with every
  visualizer gone. Pick it from the preset chip.

  Turning off the layer flags was not enough on its own. The 2D canvas carries
  always-on work no flag covers — stars, colour glows, the vignette, ripples,
  confetti, shooting stars, the dancers — and even with all of it skipped it is
  still a full-screen compositor layer being cleared and blended every frame.
  Ghost takes the canvas out of the page entirely.

  Measured cost of one backdrop frame at 1920×1080, stable across runs:

  | preset | JavaScript per frame |
  | --- | --- |
  | Concert | 2.8 ms |
  | Liquid | 1.4 – 2.1 ms |
  | **Ghost** | **0.07 – 0.11 ms** |

  Ghost is excluded from the random per-song look, because it is a mode you
  choose rather than one you should be handed.

- **Dynamic cloud resolution.** A four-rung ladder (0.30 / 0.40 / 0.55 / 0.70)
  sheds pixels when frames run long and earns them back when there is headroom.
  Fill cost falls with the square of the scale and the field is soft enough that
  the upscale is invisible, so a heavy moment keeps the full effect at fewer
  pixels instead of having layers switched off.

### Fixed

- **The frame-rate governor could latch, and stay latched.** Frame timing was
  measured between *drawn* frames, so once the throttle engaged the app only
  ever measured its own throttled output: dropping below 30fps set a 32ms
  throttle, which produced ~31fps, which held the average under 45 indefinitely.
  The app could not discover it had headroom again, so it stayed frame-skipped
  with visual quality pinned at its lowest setting long after whatever caused
  the dip had passed.

  Timing is now split in two — the cost of drawing a frame, and the rate frames
  are actually presented at — and neither feeds back into itself, so recovery is
  immediate.

### Notes on performance

Removing ~95% of the CPU rendering work (Ghost) did **not** reliably improve the
presented frame rate in testing: repeated interleaved runs disagreed by more
than the difference between presets. Frame rate here is dominated by something
downstream of the app's drawing — GPU raster and compositing a full-screen
transparent always-on-top window. Total CPU rendering cost is roughly 3ms of a
16.7ms frame budget, so rewriting the drawing in a native language would
optimise something that is already not the constraint.

## 0.10.1 — 2026-08-10

A bug-fix release. The headline fix affects every synced song.

### Fixed

- **Blank lines took over the screen mid-song.** LRC files mark the end of a sung
  line with a timestamped line that has no text:

  ```lrc
  [00:14.15] Yeah
  [00:17.73]                        <- "Yeah" stops here; music until the next line
  [00:27.85] I've been tryna call
  ```

  Those markers were parsed as ordinary cues, so they became *active lyric lines
  with no text*. That blanked the lyric column and simultaneously suppressed the
  song-title hero — which only appears when no line is active — leaving the
  screen showing nothing at all for the length of the gap. All ten LRCLIB entries
  sampled while fixing this carried between one and eight of these markers, so
  every song was affected, several times per song.

  Markers now become an `endMs` on the line they close. The song-title hero takes
  the centre the moment singing stops, instead of a blank.

- **Word highlighting smeared across instrumental gaps.** With no end time, a
  line's words were spread over the whole distance to the next line, so the last
  word of a verse stayed "being sung" for several seconds of instrumental. Word
  timing now uses the real end of the line.

- **False drops fired during ordinary verses.** The instrumental gap that
  triggers a drop was measured from where the previous line *started* rather than
  where it *ended*, counting the line's own length as silence. Long lines could
  trip the 5-second threshold on their own.

- **Line energy was measured against the wrong duration.** A short line followed
  by a long instrumental read as slow and low-energy, damping the visuals right
  where a track usually gets bigger. It is now measured against the sung length.

- **The English translation line could caption the wrong lyric.** Translations
  are looked up by index, and a Devanagari track fetched as its own LRCLIB entry
  can have a different line count from the Latin one. Mismatched lists are now
  hidden rather than shown against the wrong lines.

- **Devanagari mode lost gap handling.** The transliterated cue list dropped the
  timing fields it did not use, so switching script disabled the fixes above.

- **Stale data could land on the wrong track.** Async payloads (lyrics, artwork,
  mood, beat maps) were matched to the current track by title alone, so two
  consecutive tracks sharing a title — covers, remixes, the `Intro` /
  `Interlude` tracks on most rap albums — could cross over. Artist is now
  compared too.

### Notes

- Songs already in the on-disk cache are repaired on read, so an existing library
  is fixed in place with no re-fetch and no loss of cached translation,
  transliteration or mood work.

## 0.10.0

- Named visual presets replace the random layer shuffle; each song remembers its
  own look.
- Frame-rate work: the per-line blur is applied only to visible lines instead of
  every line in the song.

## 0.9.0

- Second lyric source: LRCLIB *plain* (unsynced) lyrics force-aligned to Whisper
  timings, giving correct words on songs that have no synced entry.
- Transcription quality: better model, vocal gating, no phrase loops.

## 0.8.x

- GPU swirl backdrop (WebGL2), artist pixel-sprite dancers, on-disk lyric cache.

## 0.7.0 and earlier

- Initial releases: SMTC media detection, LRCLIB synced lyrics, the scrolling
  lyric column, beat-aware visuals, Devanagari transliteration and English
  translation.
