/* =========================================================
   Music — "We Wish You a Merry Christmas" (traditional,
   public domain), synthesised live with the Web Audio API.
   Soft music-box / celesta melody over a warm pad, gentle
   reverb, looped. No recordings, no copyrighted material.
   ========================================================= */
(function () {
  'use strict';

  var VOLUME = 0.15;          // master gain
  var BPM = 96;
  var SPB = 60 / BPM;         // seconds per beat

  var SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function hz(name) {
    var m = /^([A-G])(#|b)?(\d)$/.exec(name);
    var midi = 12 * (+m[3] + 1) + SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  // [note, beats] in 3/4, key of G. Played an octave up for a music-box sparkle.
  var MELODY = [
    ['D4', 1],
    ['G4', 1], ['G4', .5], ['A4', .5], ['G4', .5], ['F#4', .5],
    ['E4', 1], ['E4', 1], ['E4', 1],
    ['A4', 1], ['A4', .5], ['B4', .5], ['A4', .5], ['G4', .5],
    ['F#4', 1], ['D4', 1], ['D4', 1],
    ['B4', 1], ['B4', .5], ['C5', .5], ['B4', .5], ['A4', .5],
    ['G4', 1], ['E4', 1], ['D4', .5], ['D4', .5],
    ['E4', 1], ['A4', 1], ['F#4', 1],
    ['G4', 2],
    // "Good tidings we bring..."
    ['D4', 1],
    ['G4', 1], ['G4', 1], ['G4', 1],
    ['F#4', 2], ['F#4', 1],
    ['G4', 1], ['F#4', 1], ['E4', 1],
    ['D4', 2], ['A4', 1],
    ['B4', 1], ['A4', 1], ['G4', 1],
    ['D5', 1], ['D4', 1], ['D4', .5], ['D4', .5],
    ['E4', 1], ['A4', 1], ['F#4', 1],
    ['G4', 2]
  ];
  var LOOP_BEATS = 51; // 48 beats of tune + one breathing bar

  var CHORD = {
    G:  ['G2', 'D3', 'B3'],
    C:  ['C3', 'G3', 'E3'],
    A7: ['A2', 'E3', 'G3', 'C#4'],
    D:  ['D3', 'A3', 'F#3'],
    D7: ['D3', 'A3', 'F#3', 'C4'],
    B7: ['B2', 'F#3', 'A3', 'D#4'],
    Em: ['E3', 'B3', 'G3'],
    Bm: ['B2', 'F#3', 'D4']
  };
  // [startBeat, chord, beats]
  var CHORDS = [
    [1, 'G', 3], [4, 'C', 3], [7, 'A7', 3], [10, 'D', 3], [13, 'B7', 3], [16, 'Em', 3], [19, 'C', 1.5], [20.5, 'D7', 1.5], [22, 'G', 3],
    [25, 'G', 3], [28, 'D', 3], [31, 'Em', 3], [34, 'D', 3], [37, 'G', 3], [40, 'Bm', 3], [43, 'C', 1.5], [44.5, 'D7', 1.5], [46, 'G', 6]
  ];

  // Build a single sorted event list.
  var EVENTS = [];
  (function () {
    var beat = 0;
    MELODY.forEach(function (n) {
      EVENTS.push({ t: beat, kind: 'bell', f: hz(n[0]) * 2, d: n[1] });
      beat += n[1];
    });
    CHORDS.forEach(function (c) {
      EVENTS.push({ t: c[0], kind: 'pad', fs: CHORD[c[1]].map(hz), d: c[2] });
    });
    EVENTS.sort(function (a, b) { return a.t - b.t; });
  })();

  var ctx, master, bus, timer, loopStart = 0, ptr = 0;
  var started = false, muted = false, suspendTimer = null;

  function buildGraph() {
    master = ctx.createGain();
    master.gain.value = 0;

    var comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.3;

    var tone = ctx.createBiquadFilter();
    tone.type = 'lowpass'; tone.frequency.value = 5200; tone.Q.value = 0.4;

    bus = ctx.createGain();
    var dry = ctx.createGain(); dry.gain.value = 0.85;
    var wet = ctx.createGain(); wet.gain.value = 0.38;
    var verb = ctx.createConvolver();
    verb.buffer = impulse(2.6, 2.4);

    bus.connect(tone);
    tone.connect(dry); dry.connect(master);
    tone.connect(verb); verb.connect(wet); wet.connect(master);
    master.connect(comp); comp.connect(ctx.destination);
  }

  function impulse(seconds, decay) {
    var rate = ctx.sampleRate, len = Math.floor(rate * seconds);
    var buf = ctx.createBuffer(2, len, rate);
    for (var ch = 0; ch < 2; ch++) {
      var data = buf.getChannelData(ch);
      for (var i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
      }
    }
    return buf;
  }

  // Music-box / celesta voice: sine partials with fast attack and long decay.
  var PARTIALS = [[1, 1, 1.9], [2, 0.32, 1.0], [3, 0.1, 0.55], [4.16, 0.05, 0.3]];
  function bell(f, t, beats) {
    var len = Math.min(2.6, 1.1 + beats * 0.6);
    for (var i = 0; i < PARTIALS.length; i++) {
      var p = PARTIALS[i];
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      var end = t + len * p[2];
      o.type = 'sine';
      o.frequency.value = f * p[0];
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.26 * p[1], t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, end);
      o.connect(g); g.connect(bus);
      o.start(t); o.stop(end + 0.05);
    }
  }

  // Warm, soft pad for the harmony.
  function pad(fs, t, beats) {
    var dur = beats * SPB;
    var g = ctx.createGain();
    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 900;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.05, t + 0.18);
    g.gain.setValueAtTime(0.05, t + Math.max(0.2, dur - 0.15));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.6);
    lp.connect(g); g.connect(bus);
    fs.forEach(function (f, i) {
      var o = ctx.createOscillator();
      o.type = i === 0 ? 'sine' : 'triangle';
      o.frequency.value = f;
      o.detune.value = (i % 2 ? 4 : -4);
      var vg = ctx.createGain(); vg.gain.value = i === 0 ? 1.1 : 0.55;
      o.connect(vg); vg.connect(lp);
      o.start(t); o.stop(t + dur + 0.7);
    });
  }

  function tick() {
    if (!ctx || ctx.state !== 'running') return;
    var now = ctx.currentTime, ahead = now + 0.35;
    for (var guard = 0; guard < 64; guard++) {
      var ev = EVENTS[ptr];
      var t = loopStart + ev.t * SPB;
      if (t < now - 0.05) { loopStart += (now - t) + 0.08; t = loopStart + ev.t * SPB; } // fell behind (tab was asleep)
      if (t > ahead) break;
      if (ev.kind === 'bell') bell(ev.f, t, ev.d); else pad(ev.fs, t, ev.d);
      ptr++;
      if (ptr >= EVENTS.length) { ptr = 0; loopStart += LOOP_BEATS * SPB; }
    }
  }

  function fadeTo(v, time) {
    var now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(v, now + time);
  }

  function start() {
    if (started) { if (!muted && ctx) ctx.resume(); return true; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      // iOS 17+: let the card play even when the ringer switch is on silent.
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
    } catch (e) {}
    try {
      ctx = new AC();
      buildGraph();
      if (ctx.resume) ctx.resume();
      // Unlock on iOS: play one silent sample inside the gesture.
      var b = ctx.createBuffer(1, 1, 22050), s = ctx.createBufferSource();
      s.buffer = b; s.connect(ctx.destination); s.start(0);
    } catch (e) { return false; }

    started = true;
    loopStart = ctx.currentTime + 0.4;
    fadeTo(VOLUME, 2.5);
    timer = setInterval(tick, 50);
    tick();

    document.addEventListener('visibilitychange', function () {
      if (!ctx) return;
      if (document.hidden) ctx.suspend();
      else if (!muted) ctx.resume();
    });
    return true;
  }

  function setMuted(m) {
    muted = !!m;
    if (!ctx) return;
    clearTimeout(suspendTimer);
    if (muted) {
      fadeTo(0, 0.3);
      suspendTimer = setTimeout(function () { if (muted) ctx.suspend(); }, 450);
    } else {
      var r = ctx.resume();
      if (r && r.then) r.then(function () { fadeTo(VOLUME, 0.6); });
      else fadeTo(VOLUME, 0.6);
    }
  }

  window.Music = {
    start: start,
    setMuted: setMuted,
    toggle: function () { setMuted(!muted); return muted; },
    isMuted: function () { return muted; },
    supported: !!(window.AudioContext || window.webkitAudioContext)
  };
})();
