/* Tiny WebAudio synth: no audio files, every sound is oscillators + noise. */
(function () {
  "use strict";
  window.LW = window.LW || {};
  var ctx = null, muted = false;
  function ensure() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, vol, slideTo, delay) {
    if (muted || !ensure()) return;
    var t = ctx.currentTime + (delay || 0);
    var osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(vol || 0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  }
  function noise(dur, vol, delay) {
    if (muted || !ensure()) return;
    var t = ctx.currentTime + (delay || 0);
    var len = Math.floor(ctx.sampleRate * dur);
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ctx.createBufferSource(); src.buffer = buf;
    var gain = ctx.createGain(); gain.gain.value = vol || 0.1;
    var filter = ctx.createBiquadFilter(); filter.type = "lowpass";
    filter.frequency.value = 900;
    src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
    src.start(t);
  }
  LW.sound = {
    toggleMute: function () { muted = !muted; return muted; },
    isMuted: function () { return muted; },
    play: function () { tone(520, 0.12, "triangle", 0.1, 780); },
    draw: function () { noise(0.08, 0.05); },
    hit: function () { noise(0.16, 0.16); tone(140, 0.16, "square", 0.07, 70); },
    bigHit: function () { noise(0.3, 0.22); tone(90, 0.35, "sawtooth", 0.12, 45); },
    block: function () { tone(220, 0.14, "triangle", 0.12, 180); noise(0.06, 0.05); },
    hurt: function () { tone(300, 0.2, "sawtooth", 0.1, 150); },
    sip: function () { tone(900, 0.3, "sine", 0.09, 300); },
    coin: function () { tone(1180, 0.09, "square", 0.05); tone(1560, 0.14, "square", 0.05, null, 0.07); },
    death: function () { tone(420, 0.5, "triangle", 0.12, 60); noise(0.3, 0.08); },
    turn: function () { tone(392, 0.12, "triangle", 0.08); tone(587, 0.16, "triangle", 0.08, null, 0.09); },
    select: function () { tone(660, 0.06, "sine", 0.05); },
    error: function () { tone(160, 0.15, "square", 0.06, 120); },
    victory: function () {
      [523, 659, 784, 1046].forEach(function (f, i) {
        tone(f, 0.35, "triangle", 0.11, null, i * 0.13);
      });
    },
    defeat: function () {
      [392, 330, 262, 196].forEach(function (f, i) {
        tone(f, 0.45, "triangle", 0.11, null, i * 0.2);
      });
    }
  };
})();
