/**
 * WeddingMusic — Dual-Mode Serene Audio Engine
 * 1) Mencoba memutar file MP3 kustom dari config.music.customAudioPath (assets/music.mp3).
 * 2) Bila file MP3 belum tersedia, otomatis menjalankan Web Audio API
 *    Romantic Ambient Piano & Warm Strings Synthesizer (lembut, syahdu, tanpa klik).
 */
(function () {
  'use strict';

  var config = (window.WEDDING_CONFIG && window.WEDDING_CONFIG.music) || {
    customAudioPath: 'assets/music.mp3',
    fallbackSynth: true,
    title: 'Serenade in Ivory (Ambient Piano)'
  };

  var audioEl = null;
  var usingSynth = false;
  var playing = false;
  var pausedByVisibility = false;
  var synthCtx = null;
  var masterGain = null;
  var delayNode = null;
  var loopTimer = null;
  var chordIndex = 0;
  var customProbeFailed = false;
  var listeners = [];

  // Chord progression: Dmaj7 -> A/C# -> Bm7 -> Gmaj7 -> Em7 -> A7sus4
  // Frequencies in Hz for lush, calm, romantic piano & strings voicing (~60 BPM)
  var CHORDS = [
    {
      bass: 146.83, // D3
      pad: [220.00, 277.18, 329.63, 369.99], // A3, C#4, E4, F#4
      arp: [293.66, 369.99, 440.00, 554.37, 659.25, 554.37, 440.00, 369.99]
    },
    {
      bass: 138.59, // C#3
      pad: [220.00, 277.18, 329.63, 440.00], // A3, C#4, E4, A4
      arp: [329.63, 440.00, 554.37, 659.25, 554.37, 440.00, 329.63, 277.18]
    },
    {
      bass: 123.47, // B2
      pad: [220.00, 246.94, 293.66, 369.99], // A3, B3, D4, F#4
      arp: [293.66, 369.99, 440.00, 587.33, 493.88, 440.00, 369.99, 293.66]
    },
    {
      bass: 98.00,  // G2
      pad: [196.00, 246.94, 293.66, 369.99], // G3, B3, D4, F#4
      arp: [246.94, 293.66, 369.99, 493.88, 587.33, 493.88, 369.99, 293.66]
    },
    {
      bass: 82.41,  // E2
      pad: [196.00, 246.94, 293.66, 329.63], // G3, B3, D4, E4
      arp: [246.94, 329.63, 392.00, 493.88, 587.33, 493.88, 392.00, 329.63]
    },
    {
      bass: 110.00, // A2
      pad: [220.00, 293.66, 329.63, 392.00], // A3, D4, E4, G4
      arp: [293.66, 329.63, 392.00, 440.00, 554.37, 440.00, 329.63, 277.18]
    }
  ];

  function notify() {
    for (var i = 0; i < listeners.length; i++) {
      try {
        listeners[i]({
          playing: playing,
          mode: usingSynth ? 'synth' : 'mp3',
          title: config.title
        });
      } catch (_) {}
    }
  }

  function ensureSynthGraph() {
    if (synthCtx) return;
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    synthCtx = new AudioCtx();
    masterGain = synthCtx.createGain();
    masterGain.gain.setValueAtTime(0.0001, synthCtx.currentTime);

    // Gentle low-pass warmth filter
    var masterFilter = synthCtx.createBiquadFilter();
    masterFilter.type = 'lowpass';
    masterFilter.frequency.setValueAtTime(2200, synthCtx.currentTime);
    masterFilter.Q.setValueAtTime(0.6, synthCtx.currentTime);

    // Subtle stereo-feeling feedback delay reverb tail
    delayNode = synthCtx.createDelay(1.2);
    delayNode.delayTime.setValueAtTime(0.42, synthCtx.currentTime);

    var feedbackGain = synthCtx.createGain();
    feedbackGain.gain.setValueAtTime(0.34, synthCtx.currentTime);

    var delayFilter = synthCtx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.setValueAtTime(1400, synthCtx.currentTime);

    var wetGain = synthCtx.createGain();
    wetGain.gain.setValueAtTime(0.28, synthCtx.currentTime);

    masterGain.connect(masterFilter);
    masterFilter.connect(synthCtx.destination);
    masterFilter.connect(delayNode);
    delayNode.connect(delayFilter);
    delayFilter.connect(feedbackGain);
    feedbackGain.connect(delayNode);
    delayFilter.connect(wetGain);
    wetGain.connect(synthCtx.destination);
  }

  function playPianoNote(freq, startTime, duration, peakGain) {
    if (!synthCtx || !masterGain) return;

    // Fundamental soft sine + warm triangle overtone
    var osc1 = synthCtx.createOscillator();
    var osc2 = synthCtx.createOscillator();
    var noteGain = synthCtx.createGain();
    var noteFilter = synthCtx.createBiquadFilter();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    var overtoneGain = synthCtx.createGain();
    overtoneGain.gain.setValueAtTime(0.11, startTime);
    overtoneGain.gain.exponentialRampToValueAtTime(0.001, startTime + duration * 0.55);

    noteFilter.type = 'lowpass';
    noteFilter.frequency.setValueAtTime(Math.min(freq * 5.2, 3200), startTime);
    noteFilter.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.4, 380), startTime + duration);

    noteGain.gain.setValueAtTime(0.0001, startTime);
    noteGain.gain.linearRampToValueAtTime(peakGain, startTime + 0.045);
    noteGain.gain.exponentialRampToValueAtTime(peakGain * 0.35, startTime + duration * 0.38);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc1.connect(noteFilter);
    osc2.connect(overtoneGain);
    overtoneGain.connect(noteFilter);
    noteFilter.connect(noteGain);
    noteGain.connect(masterGain);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.08);
    osc2.stop(startTime + duration + 0.08);
  }

  function playWarmPad(freqs, bassFreq, startTime, duration) {
    if (!synthCtx || !masterGain) return;

    var allFreqs = [bassFreq].concat(freqs);
    for (var i = 0; i < allFreqs.length; i++) {
      var osc = synthCtx.createOscillator();
      var g = synthCtx.createGain();
      var f = synthCtx.createBiquadFilter();

      osc.type = i === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(allFreqs[i], startTime);
      // Slight gentle detune for warm strings shimmer
      osc.detune.setValueAtTime((i % 2 === 0 ? 1 : -1) * 3.5, startTime);

      f.type = 'lowpass';
      f.frequency.setValueAtTime(i === 0 ? 320 : 880, startTime);

      var peak = i === 0 ? 0.075 : 0.022;
      g.gain.setValueAtTime(0.0001, startTime);
      g.gain.linearRampToValueAtTime(peak, startTime + 1.15);
      g.gain.setValueAtTime(peak * 0.9, startTime + duration - 1.25);
      g.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(f);
      f.connect(g);
      g.connect(masterGain);

      osc.start(startTime);
      osc.stop(startTime + duration + 0.15);
    }
  }

  function scheduleChordBar() {
    if (!playing || !usingSynth || !synthCtx) return;

    var chord = CHORDS[chordIndex % CHORDS.length];
    chordIndex = (chordIndex + 1) % CHORDS.length;

    var now = synthCtx.currentTime + 0.05;
    var barDuration = 5.4; // Slow serene ~44-55 BPM feel

    playWarmPad(chord.pad, chord.bass, now, barDuration + 0.4);

    // Gentle piano melody arpeggio
    var step = 0.62;
    for (var i = 0; i < chord.arp.length; i++) {
      var t = now + i * step;
      var vel = i === 0 ? 0.088 : (i % 4 === 0 ? 0.07 : 0.048);
      playPianoNote(chord.arp[i], t, 2.8, vel);
    }
  }

  function startSynth() {
    if (!config.fallbackSynth) return;
    if (playing && usingSynth) return;
    ensureSynthGraph();
    if (!synthCtx) return;

    usingSynth = true;
    playing = true;

    if (synthCtx.state === 'suspended') {
      synthCtx.resume().catch(function () {});
    }

    var now = synthCtx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(Math.max(masterGain.gain.value, 0.0001), now);
    masterGain.gain.linearRampToValueAtTime(0.58, now + 1.2);

    if (loopTimer) {
      clearInterval(loopTimer);
      loopTimer = null;
    }

    scheduleChordBar();
    loopTimer = setInterval(scheduleChordBar, 5200);
    notify();
  }

  function pauseSynth() {
    playing = false;
    if (loopTimer) {
      clearInterval(loopTimer);
      loopTimer = null;
    }
    if (synthCtx && masterGain) {
      var now = synthCtx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(Math.max(masterGain.gain.value, 0.0001), now);
      masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    }
    notify();
  }

  function start() {
    if (playing) return;
    pausedByVisibility = false;

    // Synchronously unlock Web Audio inside the user click/tap gesture for iOS Safari & Android Chrome
    if (config.fallbackSynth) {
      ensureSynthGraph();
      if (synthCtx && synthCtx.state === 'suspended') {
        synthCtx.resume().catch(function () {});
      }
    }

    // If we already know custom MP3 is unavailable, jump straight to synth
    if (usingSynth || customProbeFailed || !config.customAudioPath) {
      startSynth();
      return;
    }

    if (!audioEl) {
      audioEl = new Audio(config.customAudioPath);
      audioEl.loop = true;
      audioEl.volume = 0.65;
      audioEl.preload = 'auto';
      audioEl.addEventListener('error', function () {
        customProbeFailed = true;
        if (!usingSynth && config.fallbackSynth) {
          startSynth();
        }
      }, { once: true });
    }

    var playPromise = audioEl.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise.then(function () {
        usingSynth = false;
        playing = true;
        notify();
      }).catch(function () {
        // File missing or blocked — activate warm ambient piano synth
        customProbeFailed = true;
        if (config.fallbackSynth) {
          startSynth();
        }
      });
    } else {
      usingSynth = false;
      playing = true;
      notify();
    }
  }

  function pause(fromVisibility) {
    if (!playing) return;
    pausedByVisibility = Boolean(fromVisibility);
    if (usingSynth) {
      pauseSynth();
      return;
    }
    if (audioEl) {
      audioEl.pause();
    }
    playing = false;
    notify();
  }

  function toggle() {
    if (playing) {
      pause(false);
    } else {
      start();
    }
    return playing;
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      if (playing) pause(true);
    } else if (pausedByVisibility) {
      pausedByVisibility = false;
      start();
    }
  });

  function isPlaying() {
    return playing;
  }

  function onChange(fn) {
    if (typeof fn === 'function') {
      listeners.push(fn);
    }
  }

  window.WeddingMusic = {
    start: start,
    pause: pause,
    toggle: toggle,
    isPlaying: isPlaying,
    onChange: onChange
  };
})();
