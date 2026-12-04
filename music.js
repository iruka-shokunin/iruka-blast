/* 通信イルカのパズル 其の弐 〜ブラスト〜 — BGM (v1.1.6)
   Old-jazz songs made by the author with Suno (paid Pro plan), packed as MP3 files in audio/.
   Player API (same as before): IrukaMusic.Player(() => audioContext) -> play(id) / stop / setOn / setVolume / pause / kick.
   Song ids: map (タイトル・マップ), level1..3 (通常レベル, rotated), boss (ボス・大ボス), rest1..2 (ひと休み, rotated). */
(function (root) {
'use strict';
const TRACKS = {
  map: { file: 'harbor-lights-swing.mp3', title: 'Harbor Lights Swing', scene: 'タイトル・マップ' },
  level1: { file: 'saturday-night-sway.mp3', title: 'Saturday Night Sway', scene: '通常レベル' },
  level2: { file: 'clarinet-under-the-streetlight.mp3', title: 'Clarinet Under the Streetlight', scene: '通常レベル' },
  level3: { file: 'trombone-after-hours.mp3', title: 'Trombone After Hours', scene: '通常レベル' },
  boss: { file: 'last-call-blues.mp3', title: 'Last Call Blues', scene: 'ボス・大ボス' },
  rest1: { file: 'midnight-at-the-old-lounge.mp3', title: 'Midnight at the Old Lounge', scene: 'ひと休みレベル' },
  rest2: { file: 'snowy-station-ballad.mp3', title: 'Snowy Station Ballad', scene: 'ひと休みレベル' },
};
// scene -> rotation order (consecutive levels of the same kind get the next song)
const ROTATION = { map: ['map'], level: ['level1', 'level2', 'level3'], boss: ['boss'], rest: ['rest1', 'rest2'] };
/* ---- FileCore: plays one MP3 at a time with a single <audio> element (no fetch/XHR, no full-song PCM decode) ----
   Web (http/https): the element is routed through the game's AudioContext (MediaElementSource -> gain), so volume,
   ducking and fades work on iPhone too (iOS ignores element.volume) and follow the "playback" audio session.
   App (file:///android_asset): file:// media would be cross-origin for Web Audio (silent), so element.volume is used.
   Loops: the files are pre-cut with a crossfade baked in (end flows into start), so element.loop is seamless. */
function FileCore(TRACKS, base) {
  const IN_APP = typeof location !== 'undefined' && location.protocol === 'file:';
  let el = null, ac = null, gain = null, cur = null, pend = null, lastStop = null, level = .5, duck = 1, fade = 0;
  let fadeTimer = 0, afterFade = null, lastTry = 0, unlocked = IN_APP, err = '', log = [];
  const note = s => { log.push(s); if (log.length > 30) log.shift(); };
  function elem() {
    if (el) return el;
    el = document.createElement('audio'); el.preload = 'auto';
    el.setAttribute('playsinline', ''); el.setAttribute('webkit-playsinline', ''); el.setAttribute('x-webkit-airplay', 'deny');
    el.addEventListener('ended', () => { if (cur && cur.once) { const cb = cur.cb; note('ended ' + cur.id); lastStop = null; cur = null; if (cb) { try { cb(); } catch (e) {} } } });
    el.addEventListener('error', () => { err = 'media error ' + (el.error ? el.error.code : '?') + ' ' + (el.currentSrc || ''); });
    el.addEventListener('playing', () => { err = ''; });
    return el;
  }
  function out() {
    if (!el) return; const v = Math.max(0, Math.min(1, level * duck * fade));
    if (gain) { try { gain.gain.setTargetAtTime(v, ac.currentTime, .025); } catch (e) { gain.gain.value = v; } if (el.volume !== 1) el.volume = 1; }
    else el.volume = v;
  }
  function ramp(to, secs, then) {
    clearInterval(fadeTimer); fadeTimer = 0; afterFade = then || null;
    const done = () => { clearInterval(fadeTimer); fadeTimer = 0; const f = afterFade; afterFade = null; if (f) f(); };
    if (!(secs > 0)) { fade = to; out(); done(); return; }
    const steps = Math.max(1, Math.round(secs * 1000 / 40)), d = (to - fade) / steps; let k = 0;
    fadeTimer = setInterval(() => { k++; fade = k >= steps ? to : fade + d; out(); if (k >= steps) done(); }, 40);
  }
  function attach(c) {
    if (!c || ac === c) return; ac = c;
    if (IN_APP || !c.createMediaElementSource) return;
    try { const n = c.createMediaElementSource(elem()); gain = c.createGain(); gain.gain.value = 0; n.connect(gain); gain.connect(c.destination); el.volume = 1; }
    catch (e) { gain = null; err = 'route: ' + (e && e.message || e); }
  }
  function kick() {
    if (!cur || !el || !el.paused) return; lastTry = Date.now();
    try { const p = el.play(); if (p && p.then) p.then(() => { unlocked = true; }, x => { err = 'play: ' + (x && x.name || x); }); } catch (x) { err = 'play: ' + x; }
  }
  function begin(id, fadeIn, cb) {
    const tr = TRACKS[id], e = elem(), url = base + tr.file;
    const t0 = lastStop && lastStop.id === id ? lastStop.t : 0; lastStop = null;
    cur = { id, once: !!tr.once, cb: cb || null }; note('play ' + id + ' ' + tr.file + (t0 ? ' @' + t0.toFixed(1) : ''));
    e.loop = !tr.once;
    if (e.getAttribute('src') !== url) {
      e.src = url;
      if (t0) e.addEventListener('loadedmetadata', function f() { e.removeEventListener('loadedmetadata', f); try { e.currentTime = t0; } catch (x) {} });
    } else { try { e.currentTime = t0; } catch (x) {} }
    fade = 0; out(); kick(); ramp(1, fadeIn);
  }
  // play(id, cb, fadeIn): no-op if already playing id (retries a refused play() at most once a second)
  function play(id, cb, fadeIn) {
    if (!TRACKS[id]) return;
    if (fadeIn == null) fadeIn = TRACKS[id].once ? .05 : 1.2;
    if (pend) { pend = { id, cb, fadeIn }; return; }
    if (cur && cur.id === id) { if (cb && !cur.cb) cur.cb = cb; if (el.paused && Date.now() - lastTry > 900) kick(); return; }
    if (cur && el && !el.paused) { pend = { id, cb, fadeIn }; cur = null; ramp(0, .6, () => { const p = pend; pend = null; el.pause(); if (p) begin(p.id, p.fadeIn, p.cb); }); return; }
    begin(id, fadeIn, cb);
  }
  // stop(fast): fast = pause right now (background/app pause); remembers the position so the same song resumes there
  function stop(fast) {
    if (!cur && !pend) { if (fast && el && !el.paused) { ramp(0, 0); el.pause(); } return; }
    pend = null;
    if (cur && el) lastStop = { id: cur.id, t: el.currentTime || 0 };
    if (cur) note('stop ' + cur.id + (fast ? ' fast' : ''));
    cur = null; if (!el) return;
    if (fast) { ramp(0, 0); el.pause(); } else ramp(0, .7, () => { if (!cur && !pend) el.pause(); });
  }
  // call inside a tap: iOS Safari only lets an <audio> element start from a user gesture the first time
  function unlock() {
    if (unlocked) return; const e = elem();
    if (cur) { if (e.paused) kick(); return; }
    if (!e.getAttribute('src')) { const k = Object.keys(TRACKS)[0]; e.src = base + TRACKS[k].file; }
    fade = 0; out();
    try { const p = e.play(); if (p && p.then) p.then(() => { unlocked = true; if (!cur && !pend) e.pause(); }, () => {}); } catch (x) {}
  }
  function setLevel(v) { level = Math.max(0, Math.min(1, v)); out(); }
  function setDuck(d) { if (d === duck) return; duck = d; out(); }
  function info() { return { current: cur ? cur.id : null, pending: pend ? pend.id : null, src: el ? el.getAttribute('src') : null, paused: el ? el.paused : null, t: el ? +(el.currentTime || 0).toFixed(1) : 0, vol: +(level * duck * fade).toFixed(3), routed: !!gain, unlocked, err, log: log.slice() }; }
  return { attach, play, stop, unlock, setLevel, setDuck, info, get current() { return pend ? pend.id : cur ? cur.id : null; }, get el() { return el; } };
}
/* ---- player API used by the game: IrukaMusic.Player(() => audioContext) ---- */
function Player(getCtx) {
  const C = FileCore(TRACKS, 'audio/'); let want = null, on = true, paused = false, vol = .6;
  function setup() { const ac = getCtx(); if (ac) C.attach(ac); C.setLevel(vol * .9); return true; }
  function sync(fast) {
    setup();
    const desired = on && !paused ? want : null;
    if (!desired) { C.stop(fast); return; }  // stop() is a no-op when idle; fast also cuts a fade-out in progress
    C.play(desired);
  }
  return {
    TRACKS, ROTATION,
    play(name) { want = TRACKS[name] ? name : null; sync(); },
    stop() { want = null; sync(); },
    setOn(v) { on = !!v; sync(); },
    setVolume(v) { vol = Math.max(0, Math.min(1, v)); C.setLevel(vol * .9); },
    pause(v, fast) { paused = !!v; sync(fast); },
    kick() { sync(); },
    unlock() { setup(); C.unlock(); },
    get current() { return want; },
    get playing() { return C.current; },
    info: C.info,
    get el() { return C.el; },
  };
}
const api = { TRACKS, ROTATION, Player };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.IrukaMusic = api;
})(typeof window !== 'undefined' ? window : this);
