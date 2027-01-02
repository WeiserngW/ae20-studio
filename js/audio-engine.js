// AE-20 Live Stage & Studio Suite — Module: js/audio-engine.js
import { S, bus } from "./state.js";
import { showToast } from "./state.js";
import { fitFavoriteGridToViewport, renderMixerConsole } from "./library-editor.js";
import { sendAe20DT1, sendControlChange, sysexEnabled } from "./midi-sysex.js";
import { activeChordId, midiNumToName } from "./stage-setlist.js";
// ============================================================================
// 🎹 12-KEY WARM AMBIENT PAD SYNTH (Web Audio API — Zero AE-20 Parts Used!)
// ============================================================================
const APAD_KEYS = [
  { name: "C",  midi: 48 }, { name: "Db", midi: 49 }, { name: "D",  midi: 50 },
  { name: "Eb", midi: 51 }, { name: "E",  midi: 52 }, { name: "F",  midi: 53 },
  { name: "Gb", midi: 54 }, { name: "G",  midi: 55 }, { name: "Ab", midi: 56 },
  { name: "A",  midi: 57 }, { name: "Bb", midi: 58 }, { name: "B",  midi: 59 }
];
let apadCtx = null;
let apadMasterGain = null;
let apadSwellGain = null;
let apadFilter = null;
let apadActiveVoice = null;
let apadActiveKey = null;
let externalSampleTrigger = null;

async function triggerStageSampleById(sampleId) {
  if (typeof externalSampleTrigger === "function") {
    return await externalSampleTrigger(sampleId);
  }
  return false;
}

// Phase 2: Breath-Driven Pad Swell (CC#2) + Sync Pad Root with Live Chord Voicing
const apadSwellState = {
  enabled: false,
  depth: 0.75,      // 0.0 .. 1.0
  floor: 0.22,      // 0.0 .. 0.80
  releaseMs: 900,   // 150 .. 2500 ms
  syncRoot: false,
  env: 0,
  rafId: 0,
  lastTs: 0
};

async function ensureApadAudio() {
  try {
    if (navigator.audioSession) navigator.audioSession.type = "playback";
  } catch (_) {}

  if (!apadCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    apadCtx = new AC();

    // Soft master limiter so Ambient Pad + Wind Chimes are loud, rich, and never clip
    const comp = apadCtx.createDynamicsCompressor();
    comp.threshold.value = -10;
    comp.knee.value = 12;
    comp.ratio.value = 4;
    comp.connect(apadCtx.destination);
    apadCtx._masterOut = comp;

    apadFilter = apadCtx.createBiquadFilter();
    apadFilter.type = "lowpass";
    apadFilter.frequency.value = parseFloat(document.getElementById("apadToneSlider")?.value || "900");
    apadFilter.Q.value = 0.7;

    // Gentle organic filter LFO breathing (0.11 Hz)
    const lfo = apadCtx.createOscillator();
    const lfoGain = apadCtx.createGain();
    lfo.frequency.value = 0.11;
    lfoGain.gain.value = 180;
    lfo.connect(lfoGain);
    lfoGain.connect(apadFilter.frequency);
    lfo.start();

    apadSwellGain = apadCtx.createGain();
    apadSwellGain.gain.value = apadSwellState.enabled ? apadSwellState.floor : 1.0;

    apadMasterGain = apadCtx.createGain();
    const vol = (parseFloat(document.getElementById("apadVolSlider")?.value || "70") / 100) * 0.85;
    apadMasterGain.gain.value = vol;

    apadFilter.connect(apadSwellGain);
    apadSwellGain.connect(apadMasterGain);
    apadMasterGain.connect(comp);
  }
  if (apadCtx.state === "suspended") {
    await apadCtx.resume();
  }
  // iOS Safari unlock silent 1-sample buffer
  try {
    const b = apadCtx.createBuffer(1, 1, apadCtx.sampleRate);
    const s = apadCtx.createBufferSource();
    s.buffer = b;
    s.connect(apadCtx.destination);
    s.start(0);
  } catch (_) {}
}

function fadeOutApadVoice(voice, durSec = 2.0) {
  if (!voice || !apadCtx) return;
  const now = apadCtx.currentTime;
  try {
    voice.gain.gain.cancelScheduledValues(now);
    voice.gain.gain.setValueAtTime(Math.max(0.0001, voice.gain.gain.value), now);
    voice.gain.gain.exponentialRampToValueAtTime(0.0001, now + durSec);
    setTimeout(() => {
      voice.oscs.forEach((o) => { try { o.stop(); o.disconnect(); } catch (_) {} });
      try { voice.gain.disconnect(); } catch (_) {}
    }, (durSec + 0.15) * 1000);
  } catch (_) {}
}

function updateApadUI() {
  const lbl = document.getElementById("apadActiveKeyLbl");
  if (lbl) lbl.textContent = apadActiveKey ? `Key ${apadActiveKey}` : "OFF";
  const thumbBtn = document.getElementById("btnThumbPad");
  if (thumbBtn) {
    thumbBtn.classList.toggle("on-pad", !!apadActiveKey);
    thumbBtn.textContent = apadActiveKey ? `🎹 ${apadActiveKey}` : "🎹 Pad";
  }
  document.querySelectorAll(".apad-key-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.pkey === apadActiveKey);
  });
  bus.dispatchEvent(new CustomEvent("pedal:status-sync"));
}

async function triggerApadKey(keyObj, opts = {}) {
  if (!opts.crossfadeOnly && apadActiveKey === keyObj.name) {
    stopApad();
    return;
  }
  if (opts.crossfadeOnly && apadActiveKey === keyObj.name) return;
  await ensureApadAudio();
  if (apadActiveVoice) fadeOutApadVoice(apadActiveVoice, 1.8);

  const rootHz = 440 * Math.pow(2, (keyObj.midi - 69) / 12);
  const voiceGain = apadCtx.createGain();
  const now = apadCtx.currentTime;
  voiceGain.gain.setValueAtTime(0.001, now);
  voiceGain.gain.linearRampToValueAtTime(1.0, now + 1.4);
  voiceGain.connect(apadFilter);

  // 4 layered warm voices: Sub Root (-1 oct) + Root + 5th (+5c) + Octave Shimmer (-4c)
  const specs = [
    { type: "sine",     freq: rootHz * 0.5,        detune: 0,  amp: 0.42 },
    { type: "triangle", freq: rootHz,              detune: -5, amp: 0.36 },
    { type: "sawtooth", freq: rootHz * 1.4983,     detune: 5,  amp: 0.22 }, // Perfect 5th
    { type: "sine",     freq: rootHz * 2.0,        detune: -4, amp: 0.26 }  // Octave shimmer
  ];
  const oscs = specs.map((s) => {
    const o = apadCtx.createOscillator();
    const g = apadCtx.createGain();
    o.type = s.type;
    o.frequency.value = s.freq;
    o.detune.value = s.detune;
    g.gain.value = s.amp;
    o.connect(g);
    g.connect(voiceGain);
    o.start(now);
    return o;
  });

  apadActiveVoice = { oscs, gain: voiceGain };
  apadActiveKey = keyObj.name;
  updateApadUI();
  startApadSwellLoop();
  if (!opts.silent) showToast(`🎹 Ambient Pad → Key ${keyObj.name} (Crossfade 2s)`);
}

function startApadSwellLoop() {
  if (apadSwellState.rafId || typeof requestAnimationFrame !== "function") return;
  apadSwellState.lastTs = performance.now();
  const tick = (nowTs) => {
    if (!apadActiveKey || !apadCtx) {
      apadSwellState.rafId = 0;
      return;
    }
    const dt = Math.min(0.1, Math.max(0.001, (nowTs - apadSwellState.lastTs) / 1000));
    apadSwellState.lastTs = nowTs;

    const baseCutoff = parseFloat(document.getElementById("apadToneSlider")?.value || "900");
    const audioNow = apadCtx.currentTime;

    if (apadSwellState.enabled) {
      const target = S.liveNoteActive ? Math.max(S.breathNormEma || 0, (S.liveBreathLevel || 0) / 127) : 0;
      const tau = target > apadSwellState.env ? 0.045 : Math.max(0.15, apadSwellState.releaseMs / 1000);
      const k = 1 - Math.exp(-dt / tau);
      apadSwellState.env += (target - apadSwellState.env) * k;
      if (apadSwellState.env < 0.001 && target === 0) apadSwellState.env = 0;

      const depth = apadSwellState.depth;
      const floor = apadSwellState.floor;
      // At depth=0 -> 1.0; at depth=1 -> sweeps smoothly from floor..1.0
      const shapedGain = (1 - depth) * 1.0 + depth * (floor + (1 - floor) * apadSwellState.env);
      const shapedCutoff = Math.min(6500, baseCutoff + apadSwellState.env * depth * 1750);

      if (apadSwellGain) apadSwellGain.gain.setTargetAtTime(shapedGain, audioNow, 0.025);
      if (apadFilter) apadFilter.frequency.setTargetAtTime(shapedCutoff, audioNow, 0.035);

      const meterEl = document.getElementById("apadBreathMeterFill");
      if (meterEl) meterEl.style.width = `${Math.round(apadSwellState.env * 100)}%`;
    } else {
      if (apadSwellGain) apadSwellGain.gain.setTargetAtTime(1.0, audioNow, 0.05);
    }

    apadSwellState.rafId = requestAnimationFrame(tick);
  };
  apadSwellState.rafId = requestAnimationFrame(tick);
}

function stopApad() {
  if (apadActiveVoice) {
    fadeOutApadVoice(apadActiveVoice, 2.0);
    apadActiveVoice = null;
  }
  apadActiveKey = null;
  updateApadUI();
}

function initAmbientPadSynth() {
  const grid = document.getElementById("apadKeysGrid");
  if (grid) {
    grid.innerHTML = "";
    APAD_KEYS.forEach((k) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "apad-key-btn";
      btn.dataset.pkey = k.name;
      btn.textContent = k.name;
      btn.onclick = () => triggerApadKey(k);
      grid.appendChild(btn);
    });
  }
  const toggleBtn = document.getElementById("btnThumbPad");
  const bar = document.getElementById("ambientPadBar");
  if (toggleBtn && bar) {
    toggleBtn.onclick = () => bar.classList.toggle("hidden");
  }
  const stopBtn = document.getElementById("btnApadStop");
  if (stopBtn) stopBtn.onclick = () => { stopApad(); showToast("🎹 Ambient Pad Fade Out"); };

  const volSl = document.getElementById("apadVolSlider");
  if (volSl) {
    volSl.value = "70";
    volSl.oninput = (e) => {
      if (apadMasterGain && apadCtx) {
        const v = (parseFloat(e.target.value) / 100) * 0.85;
        apadMasterGain.gain.setTargetAtTime(v, apadCtx.currentTime, 0.08);
      }
    };
  }
  const toneSl = document.getElementById("apadToneSlider");
  if (toneSl) {
    toneSl.oninput = (e) => {
      if (apadFilter && apadCtx && !apadSwellState.enabled) {
        apadFilter.frequency.setTargetAtTime(parseFloat(e.target.value), apadCtx.currentTime, 0.08);
      }
    };
  }

  // Phase 2: Breath Swell & Sync Root controls
  const swellBtn = document.getElementById("btnApadBreathSwell");
  const depthSl = document.getElementById("apadDepthSlider");
  const floorSl = document.getElementById("apadFloorSlider");
  const relSl = document.getElementById("apadReleaseSlider");
  const syncBtn = document.getElementById("btnApadSyncRoot");

  if (swellBtn) {
    swellBtn.onclick = () => {
      apadSwellState.enabled = !apadSwellState.enabled;
      swellBtn.classList.toggle("active", apadSwellState.enabled);
      swellBtn.textContent = apadSwellState.enabled ? "🌬️ Breath Swell: ON" : "🌬️ Breath Swell";
      if (!apadSwellState.enabled) {
        const meterEl = document.getElementById("apadBreathMeterFill");
        if (meterEl) meterEl.style.width = "0%";
        if (apadFilter && apadCtx) {
          apadFilter.frequency.setTargetAtTime(parseFloat(document.getElementById("apadToneSlider")?.value || "900"), apadCtx.currentTime, 0.08);
        }
      } else {
        startApadSwellLoop();
      }
      showToast(apadSwellState.enabled ? "🌬️ เปิด Breath-Reactive Ambient Pad Swell (CC#2)" : "ปิด Breath Swell (Pad ดังคงที่)");
    };
  }
  if (depthSl) {
    depthSl.oninput = (e) => {
      apadSwellState.depth = Math.max(0, Math.min(1, parseFloat(e.target.value) / 100));
      const vEl = document.getElementById("apadDepthVal");
      if (vEl) vEl.textContent = `${Math.round(apadSwellState.depth * 100)}%`;
    };
  }
  if (floorSl) {
    floorSl.oninput = (e) => {
      apadSwellState.floor = Math.max(0, Math.min(0.85, parseFloat(e.target.value) / 100));
      const vEl = document.getElementById("apadFloorVal");
      if (vEl) vEl.textContent = `${Math.round(apadSwellState.floor * 100)}%`;
    };
  }
  if (relSl) {
    relSl.oninput = (e) => {
      apadSwellState.releaseMs = Math.max(150, Math.min(2500, parseInt(e.target.value, 10) || 900));
      const vEl = document.getElementById("apadReleaseVal");
      if (vEl) vEl.textContent = `${apadSwellState.releaseMs}ms`;
    };
  }
  if (syncBtn) {
    syncBtn.onclick = () => {
      apadSwellState.syncRoot = !apadSwellState.syncRoot;
      syncBtn.classList.toggle("active", apadSwellState.syncRoot);
      syncBtn.textContent = apadSwellState.syncRoot ? "🔗 Sync Chord: ON" : "🔗 Sync Chord";
      showToast(apadSwellState.syncRoot ? "🔗 ซิงก์คีย์ Pad ตามคอร์ด (Live Chord Voicing / Harmonizer) อัตโนมัติ" : "ปิดซิงก์คีย์ Pad อัตโนมัติ");
    };
  }

  let rootSyncTimer = null;
  const syncPadToPitchClass = (pitchClass) => {
    if (!apadSwellState.syncRoot || !apadActiveKey) return;
    const pc = ((pitchClass % 12) + 12) % 12;
    const keyObj = APAD_KEYS[pc];
    if (keyObj && keyObj.name !== apadActiveKey) {
      triggerApadKey(keyObj, { crossfadeOnly: true, silent: true });
    }
  };

  bus.addEventListener("chord:root-change", (ev) => {
    const pc = ev.detail?.pitchClass;
    if (typeof pc === "number") syncPadToPitchClass(pc);
  });

  bus.addEventListener("ae20:note-on", (ev) => {
    if (!apadSwellState.syncRoot || !apadActiveKey) return;
    if (activeChordId && activeChordId !== "solo") {
      clearTimeout(rootSyncTimer);
      const note = ev.detail?.note ?? 60;
      rootSyncTimer = setTimeout(() => {
        if (S.liveNoteActive && S.liveMidiNote === note) {
          const concertPc = ((note + (S.currentTranspose || 0)) % 12 + 12) % 12;
          syncPadToPitchClass(concertPc);
        }
      }, 200);
    }
  });

  // ✨ Realistic Metallic Mark Tree / Wind Chimes Synth + Lush 3.8s Hall Reverb + Tight 0.48s Percussion Room
  let chimeReverbNode = null;
  let tightRoomReverbNode = null;
  let chimeWetGain = null;
  let tightRoomWetGain = null;
  let chimeDryGain = null;

  async function ensureChimeReverb() {
    await ensureApadAudio();
    if (chimeReverbNode) return;
    const sr = apadCtx.sampleRate;
    const outDest = apadCtx._masterOut || apadCtx.destination;

    // 1. Lush 3.8s Concert Hall Convolver (for Wind Chimes, Cymbal Swell, Harp)
    const duration = 3.8;
    const len = Math.floor(sr * duration);
    const impulse = apadCtx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len;
        const env = Math.pow(1 - t, 2.4);
        const white = (Math.random() * 2 - 1);
        lp = lp * 0.65 + white * 0.35;
        data[i] = lp * env;
      }
    }
    chimeReverbNode = apadCtx.createConvolver();
    chimeReverbNode.buffer = impulse;

    // 2. Tight 0.48s Studio Room Convolver (for crisp rhythmic Tambourine without long muddy tail!)
    const tightDur = 0.48;
    const tightLen = Math.floor(sr * tightDur);
    const tightImpulse = apadCtx.createBuffer(2, tightLen, sr);
    for (let ch = 0; ch < 2; ch++) {
      const tData = tightImpulse.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < tightLen; i++) {
        const t = i / tightLen;
        const env = Math.pow(1 - t, 3.8); // fast, punchy studio room decay
        const white = (Math.random() * 2 - 1);
        lp = lp * 0.52 + white * 0.48;
        tData[i] = lp * env;
      }
    }
    tightRoomReverbNode = apadCtx.createConvolver();
    tightRoomReverbNode.buffer = tightImpulse;

    chimeWetGain = apadCtx.createGain();
    chimeWetGain.gain.value = 1.25;

    tightRoomWetGain = apadCtx.createGain();
    tightRoomWetGain.gain.value = 0.72;

    chimeDryGain = apadCtx.createGain();
    chimeDryGain.gain.value = 0.78;

    chimeReverbNode.connect(chimeWetGain);
    chimeWetGain.connect(outDest);
    tightRoomReverbNode.connect(tightRoomWetGain);
    tightRoomWetGain.connect(outDest);
    chimeDryGain.connect(outDest);
  }

  async function playWindChimesSweep(direction = "up") {
    await ensureChimeReverb();
    const style = document.getElementById("chimeStyleSelect")?.value || "marktree";
    const now = apadCtx.currentTime + 0.02;
    const volScale = Math.max(0.45, (parseFloat(document.getElementById("apadVolSlider")?.value || "70") / 100) * 1.35);

    const flashBtn = (ms) => {
      const thChime = document.getElementById("btnThumbChime");
      if (thChime) {
        thChime.classList.add("ringing");
        setTimeout(() => thChime.classList.remove("ringing"), ms);
      }
    };

    if (style === "swell") {
      // 🌊 Realistic Suspended Cymbal Roll Swell (Multi-band metallic bronze noise + 4s Hall Reverb)
      const dur = 2.6;
      const len = Math.floor(apadCtx.sampleRate * dur);
      const noiseBuf = apadCtx.createBuffer(2, len, apadCtx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = noiseBuf.getChannelData(ch);
        for (let i = 0; i < len; i++) {
          const t = i / len;
          // Subtle fast mallet roll modulation (~26 Hz) + exponential swell crest
          const roll = 0.72 + 0.28 * Math.sin(t * dur * Math.PI * 2 * (22 + ch * 5));
          d[i] = (Math.random() * 2 - 1) * roll;
        }
      }
      const src = apadCtx.createBufferSource();
      src.buffer = noiseBuf;

      // Bronze cymbal resonant bandpass bank
      const masterG = apadCtx.createGain();
      masterG.gain.setValueAtTime(0.001, now);
      masterG.gain.exponentialRampToValueAtTime(0.65 * volScale, now + 2.15);
      masterG.gain.exponentialRampToValueAtTime(0.001, now + dur);

      [3200, 5400, 8200, 11200].forEach((freq, idx) => {
        const bp = apadCtx.createBiquadFilter();
        bp.type = idx === 3 ? "highshelf" : "bandpass";
        bp.frequency.value = freq;
        bp.Q.value = idx === 0 ? 1.8 : 2.6;
        src.connect(bp);
        bp.connect(masterG);
      });

      masterG.connect(chimeDryGain);
      masterG.connect(chimeReverbNode);
      src.start(now);
      src.stop(now + dur + 0.05);
      flashBtn(2600);
      showToast("🌊 Cymbal Swell (ฉาบม้วน + Hall Reverb)");
      return;
    }

    if (style === "harp") {
      // 🎻 Concert Harp Maj9 Glissando (Matches active Pad / Harmonizer key!)
      const keyObj = APAD_KEYS.find((k) => k.name === apadActiveKey) || APAD_KEYS[smartHarmState?.keyRoot || 0] || APAD_KEYS[0];
      const baseMidi = keyObj.midi; // C3..B3
      const maj9Steps = [0, 2, 4, 7, 11, 12, 14, 16, 19, 23, 24, 26, 28, 31, 35, 36];
      const notes = direction === "up" ? maj9Steps : [...maj9Steps].reverse();
      const total = 1.05;

      notes.forEach((st, i) => {
        const frac = i / (notes.length - 1);
        const onset = now + frac * total;
        const f0 = 440 * Math.pow(2, (baseMidi + st - 69) / 12);
        const decay = 2.4 + (1 - frac) * 0.8;

        const g = apadCtx.createGain();
        g.gain.setValueAtTime(0.0001, onset);
        g.gain.linearRampToValueAtTime(0.18 * volScale, onset + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, onset + decay);

        const lp = apadCtx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(Math.min(9000, f0 * 6), onset);
        lp.frequency.exponentialRampToValueAtTime(Math.max(400, f0 * 1.4), onset + 0.45);

        const osc = apadCtx.createOscillator();
        osc.type = "triangle";
        osc.frequency.value = f0;
        osc.connect(lp);
        lp.connect(g);

        g.connect(chimeDryGain);
        g.connect(chimeReverbNode);
        osc.start(onset);
        osc.stop(onset + decay + 0.05);
      });
      flashBtn(1400);
      showToast(`🎻 Harp Glissando (${keyObj.name} Maj9 ${direction === "up" ? "↗" : "↘"})`);
      return;
    }

    if (style === "subdrop") {
      // 💥 Cinematic Sub Impact Drop (92 Hz -> 31 Hz + Warm Hall Tail)
      const dur = 2.2;
      const osc = apadCtx.createOscillator();
      const g = apadCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(94, now);
      osc.frequency.exponentialRampToValueAtTime(31, now + 1.65);

      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.85 * volScale, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur);

      osc.connect(g);
      g.connect(chimeDryGain);
      g.connect(chimeReverbNode);
      osc.start(now);
      osc.stop(now + dur + 0.05);
      flashBtn(1500);
      showToast("💥 Cinematic Sub Drop");
      return;
    }

    // 🔔 Default: Real Brass Mark Tree (Crisp FM Metallic Rods + Shimmering High-Pass Noise)
    const barCount = 38;
    const totalSweep = 1.35;
    for (let i = 0; i < barCount; i++) {
      const frac = i / (barCount - 1);
      const barFrac = direction === "up" ? frac : (1 - frac);
      const onset = now + Math.pow(frac, 1.08) * totalSweep + (Math.random() * 0.022);
      // Real TreeWorks / LP Mark Tree sits high & metallic (2800 Hz -> 8800 Hz, non-pitched shimmer)
      const f0 = 2800 * Math.pow(3.15, barFrac) * (0.97 + Math.random() * 0.06);
      const decay = 1.6 + (1 - barFrac) * 1.1 + Math.random() * 0.5;

      const barGain = apadCtx.createGain();
      const peakAmp = (0.095 + Math.random() * 0.05) * volScale;
      barGain.gain.setValueAtTime(0.0001, onset);
      barGain.gain.linearRampToValueAtTime(peakAmp, onset + 0.002);
      barGain.gain.exponentialRampToValueAtTime(0.0001, onset + decay);

      let destNode = barGain;
      if (typeof apadCtx.createStereoPanner === "function") {
        const panner = apadCtx.createStereoPanner();
        panner.pan.value = (direction === "up" ? -0.8 + frac * 1.6 : 0.8 - frac * 1.6);
        barGain.connect(panner);
        destNode = panner;
      }
      destNode.connect(chimeDryGain);
      destNode.connect(chimeReverbNode);

      // Metallic FM carrier + inharmonic modulator (gives crisp real brass-rod "tink-shimmer" instead of cute music box!)
      const car = apadCtx.createOscillator();
      const mod = apadCtx.createOscillator();
      const modG = apadCtx.createGain();
      car.type = "sine";
      mod.type = "sine";
      car.frequency.value = f0;
      mod.frequency.value = f0 * 2.756;
      modG.gain.setValueAtTime(f0 * 0.9, onset);
      modG.gain.exponentialRampToValueAtTime(12, onset + 0.14); // metallic strike decays fast into pure shimmer!

      mod.connect(modG);
      modG.connect(car.frequency);
      car.connect(barGain);
      car.start(onset);
      mod.start(onset);
      car.stop(onset + decay + 0.05);
      mod.stop(onset + 0.2);
    }

    flashBtn(1550);
    showToast(`🔔 Real Brass Mark Tree ${direction === "up" ? "↗" : "↘"} (Hall Reverb)`);
  }

  const chUp = document.getElementById("btnWindChimeUp");
  const chDn = document.getElementById("btnWindChimeDown");
  const thCh = document.getElementById("btnThumbChime");
  if (chUp) chUp.onclick = () => playWindChimesSweep("up");
  if (chDn) chDn.onclick = () => playWindChimesSweep("down");

  // ==========================================================================
  // ✨ STAGE SAMPLE PADS (8 Studio Presets + Custom .mp3/.wav Offline IndexedDB)
  // ==========================================================================
  const PRESET_SAMPLES = [
    { id: "preset_windchimes",      icon: "🔔", name: "Chimes รูด↗", url: "./samples/01-real-windchimes.m4a",      loop: false, reverb: true  },
    { id: "preset_windchimes_down", icon: "🔔", name: "Chimes รูด↘", url: "./samples/01b-real-windchimes-down.m4a", loop: false, reverb: true  },
    { id: "preset_airhorn",         icon: "📢", name: "Horn ปิ้วๆๆ", url: "./samples/02-dj-airhorn.m4a",           loop: false, reverb: false },
    { id: "preset_applause",        icon: "👏", name: "ปรบมือ",      url: "./samples/03-applause.m4a",             loop: false, reverb: false },
    { id: "preset_cheer",           icon: "🎉", name: "เย่! Cheer",  url: "./samples/04-crowd-cheer.m4a",          loop: false, reverb: false },
    { id: "preset_rimshot",         icon: "🥁", name: "ตึ่งโป๊ะ!",    url: "./samples/05-rimshot.m4a",              loop: false, reverb: false },
    { id: "preset_drumroll",        icon: "🪘", name: "Drum Roll",   url: "./samples/06-drum-roll.m4a",            loop: false, reverb: false },
    { id: "preset_tambourine",      icon: "🪇", name: "Tambourine",  url: "./samples/08-tambourine.m4a",           loop: false, reverb: true, reverbMode: "tight", reverbSend: 0.18 },
    { id: "preset_cymbal",          icon: "🌊", name: "Cymbal Swell",url: "./samples/02-cymbal-swell.m4a",         loop: false, reverb: true  },
    { id: "preset_subdrop",         icon: "💥", name: "Sub Drop",    url: "./samples/04-sub-drop.m4a",             loop: false, reverb: false },
    { id: "preset_harp",            icon: "🎻", name: "Harp Gliss",  url: "./samples/05-harp-gliss.m4a",           loop: false, reverb: true  },
    { id: "preset_rain",            icon: "🌧️", name: "Soft Rain",   url: "./samples/07-soft-rain.m4a",            loop: true,  reverb: false }
  ];

  const SAMPLER_DB_NAME = "ae20_stage_sampler_db";
  const SAMPLER_STORE = "custom_samples";
  let customSamples = [];
  const sampleBufferCache = new Map(); // id -> AudioBuffer
  const activeSampleVoices = new Map(); // id -> { src, gain, isLoop, endTimer }
  let samplerReverbOn = true;
  let samplerMasterGain = null;

  function openSamplerDb() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) return resolve(null);
      const req = indexedDB.open(SAMPLER_DB_NAME, 1);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(SAMPLER_STORE)) {
          db.createObjectStore(SAMPLER_STORE, { keyPath: "id" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function loadCustomSamplesFromDb() {
    try {
      const db = await openSamplerDb();
      if (!db) return [];
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(SAMPLER_STORE, "readonly");
        const req = tx.objectStore(SAMPLER_STORE).getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
      });
    } catch (_) {
      return [];
    }
  }

  async function saveCustomSampleToDb(record) {
    const db = await openSamplerDb();
    if (!db) return;
    return new Promise((resolve, reject) => {
      const tx = db.transaction(SAMPLER_STORE, "readwrite");
      tx.objectStore(SAMPLER_STORE).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function deleteCustomSampleFromDb(id) {
    const db = await openSamplerDb();
    if (!db) return;
    return new Promise((resolve, reject) => {
      const tx = db.transaction(SAMPLER_STORE, "readwrite");
      tx.objectStore(SAMPLER_STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function ensureSamplerAudio() {
    await ensureChimeReverb();
    if (!samplerMasterGain) {
      samplerMasterGain = apadCtx.createGain();
      const volPct = parseFloat(document.getElementById("samplerVolSlider")?.value || "85") / 100;
      samplerMasterGain.gain.value = volPct * 1.15;
      samplerMasterGain.connect(apadCtx._masterOut || apadCtx.destination);
    }
  }

  function updateSamplerStatusUi() {
    const lbl = document.getElementById("samplerStatusLbl");
    const playingCount = activeSampleVoices.size;
    if (lbl) {
      if (playingCount > 0) {
        lbl.textContent = `กำลังเล่น ${playingCount} เสียง`;
      } else {
        const total = PRESET_SAMPLES.length + customSamples.length;
        lbl.textContent = customSamples.length > 0
          ? `พร้อมใช้ (${PRESET_SAMPLES.length} Preset + ${customSamples.length} ของคุณ)`
          : `พร้อมใช้ (${total} Preset)`;
      }
    }
    if (thCh) {
      thCh.classList.toggle("ringing", playingCount > 0);
    }
  }

  function stopSampleVoice(id, fadeSec = 0.45) {
    const v = activeSampleVoices.get(id);
    if (!v) return;
    if (v.endTimer) clearTimeout(v.endTimer);
    try {
      const now = apadCtx ? apadCtx.currentTime : 0;
      if (apadCtx && v.gain) {
        v.gain.gain.cancelScheduledValues(now);
        v.gain.gain.setValueAtTime(Math.max(0.0001, v.gain.gain.value), now);
        v.gain.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
      }
      setTimeout(() => {
        try { v.src.stop(); } catch (_) {}
        try { v.src.disconnect(); } catch (_) {}
      }, Math.ceil(fadeSec * 1000) + 40);
    } catch (_) {}
    activeSampleVoices.delete(id);
    const padEl = document.querySelector(`.sampler-pad[data-sample-id="${id}"]`);
    if (padEl) padEl.classList.remove("playing");
    updateSamplerStatusUi();
  }

  function stopAllSamples(fadeSec = 0.45) {
    Array.from(activeSampleVoices.keys()).forEach((id) => stopSampleVoice(id, fadeSec));
  }

  async function decodeSampleEntry(entry) {
    if (sampleBufferCache.has(entry.id)) return sampleBufferCache.get(entry.id);
    await ensureSamplerAudio();
    let arrBuf;
    const inlineB64 = window.AE20_PRESET_SAMPLES_B64 && window.AE20_PRESET_SAMPLES_B64[entry.id];
    if (entry.arrayBuffer) {
      arrBuf = entry.arrayBuffer.slice(0);
    } else if (inlineB64) {
      const bin = atob(inlineB64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      arrBuf = bytes.buffer;
    } else if (entry.url) {
      const res = await fetch(entry.url);
      if (!res.ok) throw new Error(`โหลดไฟล์ ${entry.name} ไม่สำเร็จ (${res.status})`);
      arrBuf = await res.arrayBuffer();
    } else {
      throw new Error("ไม่พบข้อมูลไฟล์เสียง");
    }
    const decoded = await apadCtx.decodeAudioData(arrBuf);
    sampleBufferCache.set(entry.id, decoded);
    return decoded;
  }

  async function triggerSamplePad(entry) {
    try {
      await ensureSamplerAudio();
      // If loop is already playing, toggle it OFF smoothly
      if (entry.loop && activeSampleVoices.has(entry.id)) {
        stopSampleVoice(entry.id, 0.55);
        showToast(`⏹ หยุดลูป ${entry.icon} ${entry.name}`);
        return;
      }
      // If one-shot is already playing, stop previous voice fast & retrigger
      if (activeSampleVoices.has(entry.id)) {
        stopSampleVoice(entry.id, 0.04);
      }

      const padEl = document.querySelector(`.sampler-pad[data-sample-id="${entry.id}"]`);
      if (padEl) padEl.classList.add("playing");

      const buffer = await decodeSampleEntry(entry);
      const src = apadCtx.createBufferSource();
      src.buffer = buffer;
      src.loop = !!entry.loop;

      const voiceGain = apadCtx.createGain();
      const now = apadCtx.currentTime;
      if (entry.loop) {
        voiceGain.gain.setValueAtTime(0.001, now);
        voiceGain.gain.linearRampToValueAtTime(1.0, now + 0.35);
      } else {
        voiceGain.gain.setValueAtTime(1.0, now);
      }

      src.connect(voiceGain);
      voiceGain.connect(samplerMasterGain);
      // Optional Reverb Send (Tight 0.48s Room for Tambourine vs Lush 3.8s Hall for Chimes/Cymbal)
      const targetRevNode = entry.reverbMode === "tight" ? tightRoomReverbNode : chimeReverbNode;
      if (samplerReverbOn && entry.reverb !== false && targetRevNode) {
        const sendG = apadCtx.createGain();
        sendG.gain.value = typeof entry.reverbSend === "number" ? entry.reverbSend : 0.42;
        voiceGain.connect(sendG);
        sendG.connect(targetRevNode);
      }

      const voiceObj = { src, gain: voiceGain, isLoop: !!entry.loop, endTimer: null };
      activeSampleVoices.set(entry.id, voiceObj);
      updateSamplerStatusUi();

      if (!entry.loop) {
        voiceObj.endTimer = setTimeout(() => {
          if (activeSampleVoices.get(entry.id) === voiceObj) {
            activeSampleVoices.delete(entry.id);
            const el = document.querySelector(`.sampler-pad[data-sample-id="${entry.id}"]`);
            if (el) el.classList.remove("playing");
            updateSamplerStatusUi();
          }
        }, Math.ceil(buffer.duration * 1000) + 80);
      }

      src.start(now);
      showToast(`${entry.icon} ${entry.name}${entry.loop ? " (Loop ON)" : ""}`);
    } catch (err) {
      const padEl = document.querySelector(`.sampler-pad[data-sample-id="${entry.id}"]`);
      if (padEl) padEl.classList.remove("playing");
      showToast(`⚠️ เล่นเสียงไม่ได้: ${err.message}`);
    }
  }

  function renderSamplerPads() {
    const gridEl = document.getElementById("samplerPadsGrid");
    if (!gridEl) return;
    gridEl.innerHTML = "";
    const allPads = [...PRESET_SAMPLES, ...customSamples];
    allPads.forEach((entry) => {
      const btn = document.createElement("div");
      btn.className = `sampler-pad${entry.loop ? " loop-pad" : ""}${entry.isCustom ? " is-custom" : ""}${activeSampleVoices.has(entry.id) ? " playing" : ""}`;
      btn.setAttribute("role", "button");
      btn.setAttribute("tabindex", "0");
      btn.dataset.sampleId = entry.id;
      btn.title = `${entry.name} (${entry.loop ? "แตะเพื่อเปิด/ปิด Loop" : "แตะเพื่อเล่น One-Shot"})`;

      const iconEl = document.createElement("span");
      iconEl.className = "sampler-pad-icon";
      iconEl.textContent = entry.icon || "🎵";

      const nameEl = document.createElement("span");
      nameEl.className = "sampler-pad-name";
      nameEl.textContent = entry.name || "Sample";

      const tagEl = document.createElement("span");
      tagEl.className = "sampler-pad-tag";
      tagEl.textContent = entry.loop ? "🔁 LOOP" : "▶ 1-SHOT";

      btn.appendChild(iconEl);
      btn.appendChild(nameEl);
      btn.appendChild(tagEl);

      if (entry.isCustom) {
        const tools = document.createElement("div");
        tools.className = "sampler-pad-tools";

        const loopBtn = document.createElement("button");
        loopBtn.type = "button";
        loopBtn.className = "sampler-pad-mini-act";
        loopBtn.title = "สลับโหมด 1-Shot / Loop";
        loopBtn.textContent = "🔁";
        loopBtn.onclick = async (e) => {
          e.stopPropagation();
          stopSampleVoice(entry.id, 0.1);
          entry.loop = !entry.loop;
          await saveCustomSampleToDb(entry);
          renderSamplerPads();
          showToast(`${entry.name}: ${entry.loop ? "โหมด Loop" : "โหมด One-Shot"}`);
        };

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "sampler-pad-mini-act";
        delBtn.title = "ลบเสียงนี้";
        delBtn.textContent = "✕";
        delBtn.onclick = async (e) => {
          e.stopPropagation();
          if (!confirm(`ลบเสียง "${entry.name}" ออกจาก Sample Pads?`)) return;
          stopSampleVoice(entry.id, 0.1);
          sampleBufferCache.delete(entry.id);
          await deleteCustomSampleFromDb(entry.id);
          customSamples = customSamples.filter((s) => s.id !== entry.id);
          renderSamplerPads();
          updateSamplerStatusUi();
          showToast(`🗑️ ลบ "${entry.name}" แล้ว`);
        };

        tools.appendChild(loopBtn);
        tools.appendChild(delBtn);
        btn.appendChild(tools);
      }

      btn.onclick = () => triggerSamplePad(entry);
      btn.onkeydown = (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          triggerSamplePad(entry);
        }
      };
      gridEl.appendChild(btn);
    });
    updateSamplerStatusUi();
    if (typeof fitFavoriteGridToViewport === "function") {
      requestAnimationFrame(fitFavoriteGridToViewport);
    }
  }

  // Wire Sampler Bar controls
  const samplerBar = document.getElementById("samplerPadBar");
  if (thCh && samplerBar) {
    thCh.onclick = () => {
      const willOpen = samplerBar.classList.contains("hidden");
      samplerBar.classList.toggle("hidden", !willOpen);
      thCh.classList.toggle("active", willOpen);
      if (typeof fitFavoriteGridToViewport === "function") {
        requestAnimationFrame(fitFavoriteGridToViewport);
      }
    };
  }

  const samplerVol = document.getElementById("samplerVolSlider");
  if (samplerVol) {
    samplerVol.oninput = (e) => {
      if (samplerMasterGain && apadCtx) {
        const v = (parseFloat(e.target.value) / 100) * 1.15;
        samplerMasterGain.gain.setTargetAtTime(v, apadCtx.currentTime, 0.05);
      }
    };
  }

  const samplerRevBtn = document.getElementById("btnSamplerReverb");
  if (samplerRevBtn) {
    samplerRevBtn.onclick = () => {
      samplerReverbOn = !samplerReverbOn;
      samplerRevBtn.classList.toggle("active", samplerReverbOn);
      samplerRevBtn.textContent = samplerReverbOn ? "🌌 Reverb: ON" : "🌌 Reverb: OFF";
    };
  }

  const samplerStopBtn = document.getElementById("btnSamplerStopAll");
  if (samplerStopBtn) {
    samplerStopBtn.onclick = () => {
      stopAllSamples(0.45);
      showToast("⏹ หยุดเสียง Sample ทั้งหมดแล้ว");
    };
  }

  const samplerUpBtn = document.getElementById("btnSamplerUpload");
  const samplerFileIn = document.getElementById("samplerFileInput");
  if (samplerUpBtn && samplerFileIn) {
    samplerUpBtn.onclick = () => samplerFileIn.click();
    samplerFileIn.onchange = async (e) => {
      const files = Array.from(e.target.files || []);
      if (!files.length) return;
      await ensureSamplerAudio();
      let added = 0;
      for (const file of files) {
        try {
          const arrBuf = await file.arrayBuffer();
          const decoded = await apadCtx.decodeAudioData(arrBuf.slice(0));
          const cleanName = file.name.replace(/\.[^/.]+$/, "").slice(0, 20);
          const id = `custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
          const isLong = decoded.duration >= 8;
          const record = {
            id,
            icon: isLong ? "🎧" : "🎵",
            name: cleanName || "My Sample",
            loop: isLong,
            reverb: !isLong,
            isCustom: true,
            arrayBuffer: arrBuf,
            mimeType: file.type || "audio/mpeg",
            addedAt: Date.now()
          };
          await saveCustomSampleToDb(record);
          sampleBufferCache.set(id, decoded);
          customSamples.push(record);
          added++;
        } catch (err) {
          showToast(`⚠️ โหลดไฟล์ "${file.name}" ไม่สำเร็จ`);
        }
      }
      samplerFileIn.value = "";
      if (added > 0) {
        renderSamplerPads();
        showToast(`✅ เพิ่ม ${added} เสียงลง Sample Pads แล้ว (เก็บออฟไลน์ในเครื่อง!)`);
      }
    };
  }

  // Expose module-level sample trigger for MIDI Foot Pedals (M-VAVE Chocolate Plus)
  externalSampleTrigger = async (sampleId) => {
    const allPads = [...PRESET_SAMPLES, ...customSamples];
    const entry = allPads.find((s) => s.id === sampleId);
    if (!entry) return false;
    await triggerSamplePad(entry);
    return true;
  };

  // Pre-warm Web Audio + Tambourine & Wind Chimes buffers on first user gesture so 1st foot-pedal stomp has 0ms lag
  const prewarmPedalSamples = () => {
    ensureSamplerAudio()
      .then(() => {
        const tamb = PRESET_SAMPLES.find((s) => s.id === "preset_tambourine");
        const chime = PRESET_SAMPLES.find((s) => s.id === "preset_windchimes");
        if (tamb) decodeSampleEntry(tamb).catch(() => {});
        if (chime) decodeSampleEntry(chime).catch(() => {});
      })
      .catch(() => {});
  };
  if (typeof window !== "undefined") {
    window.addEventListener("pointerdown", prewarmPedalSamples, { once: true });
    window.addEventListener("keydown", prewarmPedalSamples, { once: true });
  }

  // Render the 8 built-in preset pads immediately, then merge any saved custom samples from IndexedDB
  renderSamplerPads();
  loadCustomSamplesFromDb().then((rows) => {
    customSamples = rows.sort((a, b) => (a.addedAt || 0) - (b.addedAt || 0));
    if (customSamples.length > 0) renderSamplerPads();
  }).catch(() => {});

  updateApadUI();
}


// ============================================================================
// 🎺 SMART 4-VOICE DIATONIC SCALE HARMONIZER + UNIVERSAL VOICINGS (AE-20 SysEx)
// ============================================================================
const SHARM_SCALES = {
  major:  [0, 2, 4, 5, 7, 9, 11], // Ionian
  minor:  [0, 2, 3, 5, 7, 8, 10], // Natural minor (Aeolian)
  dorian: [0, 2, 3, 5, 7, 9, 10]  // Jazz / Funk Dorian
};
const SHARM_MODES = {
  close4:   { type: "diatonic", label: "4-Part Close",   steps: [0, -2, -4, -7] }, // Root, diatonic 3rd below, 5th below, octave below
  drop2:    { type: "diatonic", label: "Big Band Drop-2", steps: [0, -2, -4, -9] }, // Wide Big Band spread
  duet3:    { type: "diatonic", label: "Pop Duet 3rd",    steps: [0, -2, -7, null] }, // Sweet diatonic 3rd + octave
  octstack: { type: "fixed",    label: "Octave Stack",    semis: [0, -12, 12, null] },
  power5:   { type: "fixed",    label: "Power 5th+Oct",   semis: [0, -5, -12, 7] },
  quartal:  { type: "fixed",    label: "Quartal Jazz",    semis: [0, -5, -10, -12] }
};
const SHARM_KEY_NAMES = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];

const smartHarmState = {
  mode: "off",       // "off" | "close4" | "drop2" | "duet3" | "octstack" | "power5" | "quartal"
  lastActiveMode: "close4",
  keyRoot: 0,        // 0=C .. 11=B
  scale: "major",    // "major" | "minor" | "dorian"
  lastSemis: [0, null, null, null],
  savedParts: null,  // snapshot of original Scene Parts (sw, coarse) before Harmonizer turned ON
  lastSysexTs: 0
};

function snapshotScenePartsForHarm() {
  if (smartHarmState.savedParts) return;
  smartHarmState.savedParts = (S.editorState?.parts || []).slice(0, 4).map((p) => ({
    sw: p ? (p.sw ?? 0) : 0,
    coarse: p ? (p.coarse ?? 0) : 0
  }));
}

function restoreScenePartsAfterHarm() {
  if (!smartHarmState.savedParts) {
    // Fallback if toggled off without prior snapshot
    sendSmartHarmOffsets([0, null, null, null], true);
    for (let p = 1; p < 4; p++) {
      if (S.editorState.parts[p]) S.editorState.parts[p].coarse = 0;
      if (S.selectedOut && sysexEnabled) sendAe20DT1([0x01, 0x00, 0x30 + p, 0x16], [64]);
    }
    return;
  }
  for (let p = 0; p < 4; p++) {
    const orig = smartHarmState.savedParts[p] || { sw: p === 0 ? 1 : 0, coarse: 0 };
    const clamped = Math.max(-48, Math.min(48, orig.coarse));
    if (S.editorState.parts[p]) {
      S.editorState.parts[p].sw = orig.sw;
      S.editorState.parts[p].coarse = clamped;
    }
    if (S.selectedOut && sysexEnabled) {
      const base = 0x30 + p;
      sendAe20DT1([0x01, 0x00, base, 0x01], [orig.sw ? 1 : 0]);
      sendAe20DT1([0x01, 0x00, base, 0x16], [64 + clamped]);
    }
  }
  smartHarmState.savedParts = null;
  smartHarmState.lastSemis = [0, null, null, null];
}

function computeDiatonicOffset(concertMidi, keyRoot, scaleArr, stepDelta) {
  if (stepDelta === null || stepDelta === undefined) return null;
  if (stepDelta === 0) return 0;
  const rel = ((concertMidi - keyRoot) % 12 + 12) % 12;
  // Exact scale match first; if chromatic passing note, use safe parallel interval (prevents wild pitch jumps!)
  const exactDeg = scaleArr.indexOf(rel);
  if (exactDeg === -1) {
    if (stepDelta === -2) return -3;      // minor 3rd parallel
    if (stepDelta === -4) return -7;      // perfect 5th
    if (stepDelta === -7) return -12;     // octave
    if (stepDelta === -9) return -15;     // 10th below
    return Math.round((stepDelta / 7) * 12);
  }
  const targetDegRaw = exactDeg + stepDelta;
  const octShift = Math.floor(targetDegRaw / 7);
  const targetDeg = ((targetDegRaw % 7) + 7) % 7;
  const targetRel = scaleArr[targetDeg] + octShift * 12;
  const diff = targetRel - rel;
  return Math.max(-24, Math.min(24, diff));
}

function sendSmartHarmOffsets(semisArr, forceAllParts = false) {
  for (let p = 0; p < 4; p++) {
    const semi = semisArr[p];
    const prev = smartHarmState.lastSemis[p];
    const base = 0x30 + p;
    if (semi === null || semi === undefined) {
      if (forceAllParts || prev !== null) {
        if (S.editorState.parts[p]) S.editorState.parts[p].sw = 0;
        if (S.selectedOut && sysexEnabled) sendAe20DT1([0x01, 0x00, base, 0x01], [0]);
      }
    } else {
      if (forceAllParts || prev === null) {
        if (S.editorState.parts[p]) S.editorState.parts[p].sw = 1;
        if (S.selectedOut && sysexEnabled) sendAe20DT1([0x01, 0x00, base, 0x01], [1]);
      }
      if (forceAllParts || prev !== semi) {
        const clamped = Math.max(-48, Math.min(48, semi));
        if (S.editorState.parts[p]) S.editorState.parts[p].coarse = clamped;
        if (S.selectedOut && sysexEnabled) sendAe20DT1([0x01, 0x00, base, 0x16], [64 + clamped]);
      }
    }
    smartHarmState.lastSemis[p] = semi;
  }
}

function onSmartHarmonizerNote(midiNote) {
  if (smartHarmState.mode === "off") return;
  const def = SHARM_MODES[smartHarmState.mode];
  if (!def) return;
  // Fixed/Universal voicings never need live per-note SysEx updates (0ms lag, zero pitch glitches!)
  if (def.type === "fixed") {
    const lbl = document.getElementById("sharmLiveVoices");
    if (lbl) {
      const notes = def.semis
        .filter((s) => s !== null && s !== undefined)
        .map((s) => midiNumToName(Math.max(0, Math.min(127, midiNote + s))));
      lbl.textContent = notes.join(" • ");
    }
    return;
  }

  // Throttle diatonic per-note SysEx over BLE MIDI (35ms min gap) so fast runs stay smooth & glitch-free
  const nowTs = typeof performance !== "undefined" ? performance.now() : Date.now();
  if (nowTs - smartHarmState.lastSysexTs < 35) return;
  smartHarmState.lastSysexTs = nowTs;

  // Use raw MIDI note from AE-20 directly (avoids double-transpose offset bugs!)
  const concertMidi = Math.max(0, Math.min(127, midiNote));
  const scaleArr = SHARM_SCALES[smartHarmState.scale] || SHARM_SCALES.major;
  const semis = def.steps.map((st) => computeDiatonicOffset(concertMidi, smartHarmState.keyRoot, scaleArr, st));

  sendSmartHarmOffsets(semis, false);

  // Update live 4-voice chord readout
  const lbl = document.getElementById("sharmLiveVoices");
  if (lbl) {
    const notes = semis
      .filter((s) => s !== null && s !== undefined)
      .map((s) => midiNumToName(Math.max(0, Math.min(127, concertMidi + s))));
    lbl.textContent = notes.join(" • ");
  }
}

function setSmartHarmMode(modeId) {
  const prevMode = smartHarmState.mode;
  if (modeId && modeId !== "off" && SHARM_MODES[modeId]) {
    smartHarmState.lastActiveMode = modeId;
  }
  smartHarmState.mode = modeId;
  const def = SHARM_MODES[modeId];

  if (modeId === "off" || !def) {
    restoreScenePartsAfterHarm();
    updateSmartHarmUI();
    renderMixerConsole();
    showToast("🎺 Smart Harmonizer → ปิด (คืนค่าเสียงเดิมครบทุก Part)");
    return;
  }

  // Snapshot original Scene Parts on OFF -> ON transition
  if (prevMode === "off") {
    snapshotScenePartsForHarm();
  }

  if (def.type === "fixed") {
    sendSmartHarmOffsets(def.semis, true);
    showToast(`⚡ Universal Voicing → ${def.label} (นิ่ง 0ms • ใช้ได้ทุกคอร์ด!)`);
  } else {
    // Prepare all active parts immediately using root note of the chosen key
    const scaleArr = SHARM_SCALES[smartHarmState.scale] || SHARM_SCALES.major;
    const previewMidi = 60 + smartHarmState.keyRoot;
    const semis = def.steps.map((st) => computeDiatonicOffset(previewMidi, smartHarmState.keyRoot, scaleArr, st));
    sendSmartHarmOffsets(semis, true);
    showToast(`🎼 Diatonic ${def.label} → Key ${SHARM_KEY_NAMES[smartHarmState.keyRoot]} ${smartHarmState.scale}`);
  }
  updateSmartHarmUI();
  renderMixerConsole();
}

function updateSmartHarmUI() {
  const isOn = smartHarmState.mode !== "off";
  const def = SHARM_MODES[smartHarmState.mode];
  const keyName = SHARM_KEY_NAMES[smartHarmState.keyRoot] || "C";

  document.querySelectorAll(".sharm-mode-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.hmode === smartHarmState.mode);
  });
  document.querySelectorAll(".sharm-key-btn").forEach((b) => {
    b.classList.toggle("active", parseInt(b.dataset.hkey, 10) === smartHarmState.keyRoot);
  });

  const keysGrid = document.getElementById("sharmKeysGrid");
  if (keysGrid) {
    keysGrid.style.opacity = (!def || def.type === "diatonic") ? "1" : "0.42";
  }

  const lbl = document.getElementById("sharmLiveVoices");
  if (lbl) {
    if (!isOn) lbl.textContent = "OFF (Solo)";
    else if (def.type === "fixed") lbl.textContent = `${def.label} (Universal)`;
    else lbl.textContent = `${def.label} • Key ${keyName} ${smartHarmState.scale}`;
  }

  const thumbBtn = document.getElementById("btnThumbHarm");
  if (thumbBtn) {
    thumbBtn.classList.toggle("on-harm", isOn);
    if (!isOn) thumbBtn.textContent = "🎺 Harm";
    else if (def.type === "fixed") thumbBtn.textContent = `⚡ ${def.label.split(" ")[0]}`;
    else thumbBtn.textContent = `🎺 ${keyName} ${smartHarmState.scale === "minor" ? "m" : smartHarmState.scale === "dorian" ? "Dor" : "Maj"}`;
  }
  bus.dispatchEvent(new CustomEvent("pedal:status-sync"));
}

function initSmartHarmonizer() {
  const keysGrid = document.getElementById("sharmKeysGrid");
  if (keysGrid) {
    keysGrid.innerHTML = "";
    SHARM_KEY_NAMES.forEach((kn, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sharm-key-btn";
      btn.dataset.hkey = String(idx);
      btn.textContent = kn;
      btn.onclick = () => {
        smartHarmState.keyRoot = idx;
        bus.dispatchEvent(new CustomEvent("chord:root-change", { detail: { pitchClass: idx, source: "harmonizer" } }));
        if (smartHarmState.mode === "off" || SHARM_MODES[smartHarmState.mode]?.type === "fixed") {
          setSmartHarmMode("close4");
        } else {
          setSmartHarmMode(smartHarmState.mode);
        }
      };
      keysGrid.appendChild(btn);
    });
  }

  document.querySelectorAll(".sharm-mode-btn").forEach((btn) => {
    btn.onclick = () => {
      const m = btn.dataset.hmode;
      setSmartHarmMode(smartHarmState.mode === m ? "off" : m);
    };
  });

  const scaleSel = document.getElementById("sharmScaleSelect");
  if (scaleSel) {
    scaleSel.onchange = (e) => {
      smartHarmState.scale = e.target.value || "major";
      if (smartHarmState.mode !== "off" && SHARM_MODES[smartHarmState.mode]?.type === "diatonic") {
        setSmartHarmMode(smartHarmState.mode);
      } else {
        updateSmartHarmUI();
      }
    };
  }

  const offBtn = document.getElementById("btnSharmOff");
  if (offBtn) offBtn.onclick = () => setSmartHarmMode("off");

  const toggleBtn = document.getElementById("btnThumbHarm");
  const bar = document.getElementById("smartHarmonizerBar");
  if (toggleBtn && bar) {
    toggleBtn.onclick = () => {
      bar.classList.toggle("hidden");
      // Close Ambient Pad bar when opening Harmonizer on small screens so grid stays spacious
      const apBar = document.getElementById("ambientPadBar");
      if (!bar.classList.contains("hidden") && apBar && window.innerWidth <= 600) {
        apBar.classList.add("hidden");
      }
    };
  }
  updateSmartHarmUI();
}

// ============================================================================
// 🔄 NuEVI / Brecker MIDI Rotator + 🔒 Gate Hold / Freeze Chord (AE-20)
// ============================================================================
const ewiProState = {
  rotatorOn: false,
  rotVoices: 4,
  rotIdx: 0,
  rotSlots: [null, null, null, null], // held MIDI note per voice slot
  frozen: false,
  frozenNotes: []
};

function sendMidiNoteOn(note, vel = 96) {
  if (!S.selectedOut) return;
  const ch = Math.max(0, Math.min(15, (S.midiConfig.outChannel || 1) - 1));
  S.selectedOut.send([0x90 + ch, note & 0x7F, Math.max(1, Math.min(127, vel))]);
}

function sendMidiNoteOff(note) {
  if (!S.selectedOut) return;
  const ch = Math.max(0, Math.min(15, (S.midiConfig.outChannel || 1) - 1));
  S.selectedOut.send([0x80 + ch, note & 0x7F, 0]);
}

function ensurePart1PolyForEwi() {
  if (S.selectedOut && sysexEnabled) {
    // Official AE-20 SysEx: Scene Part 1 Mono/Poly (01 00 30 24) = 1 (Poly)
    sendAe20DT1([0x01, 0x00, 0x30, 0x24], [1]);
    if (S.editorState.parts[0]) S.editorState.parts[0].monoPoly = 1;
  }
}

function renderEwiProUI() {
  const rotBtn = document.getElementById("btnEwiRotator");
  if (rotBtn) {
    rotBtn.classList.toggle("active", ewiProState.rotatorOn);
    rotBtn.textContent = ewiProState.rotatorOn ? `🔄 Rotator: ON (${ewiProState.rotVoices})` : "🔄 Rotator: OFF";
  }
  for (let i = 0; i < 4; i++) {
    const el = document.getElementById(`ewiV${i}`);
    if (!el) continue;
    const enabled = i < ewiProState.rotVoices;
    const note = ewiProState.rotSlots[i];
    el.style.display = enabled ? "" : "none";
    el.textContent = `V${i + 1}:${note !== null ? midiNumToName(note) : "--"}`;
    el.classList.toggle("lit", note !== null);
    el.classList.toggle("next", ewiProState.rotatorOn && enabled && i === (ewiProState.rotIdx % ewiProState.rotVoices));
  }
  const frzBtn = document.getElementById("btnEwiFreeze");
  if (frzBtn) {
    frzBtn.classList.toggle("active", ewiProState.frozen);
    frzBtn.textContent = ewiProState.frozen
      ? `🔒 FROZEN (${ewiProState.frozenNotes.map((n) => midiNumToName(n)).join("+") || "HOLD"})`
      : "🔒 Freeze Chord";
  }
  bus.dispatchEvent(new CustomEvent("pedal:status-sync"));
}

function onEwiRotatorNote(midiNote, velocity) {
  if (!ewiProState.rotatorOn) return;
  const nVoices = ewiProState.rotVoices;
  const slot = ewiProState.rotIdx % nVoices;
  const oldNote = ewiProState.rotSlots[slot];
  if (oldNote !== null && oldNote !== midiNote) {
    sendMidiNoteOff(oldNote);
  }
  ewiProState.rotSlots[slot] = midiNote;
  ewiProState.rotIdx = (slot + 1) % nVoices;

  // Latch sustained voice on AE-20 (Poly mode + Hold 1 + Note On)
  sendControlChange(64, 127);
  sendMidiNoteOn(midiNote, Math.max(78, velocity || 96));
  renderEwiProUI();
}

function releaseAllEwiHeldNotes(silent = false) {
  ewiProState.rotSlots.forEach((n, i) => {
    if (n !== null) sendMidiNoteOff(n);
    ewiProState.rotSlots[i] = null;
  });
  ewiProState.frozenNotes.forEach((n) => sendMidiNoteOff(n));
  ewiProState.frozenNotes = [];
  ewiProState.frozen = false;
  ewiProState.rotIdx = 0;
  sendControlChange(64, 0); // Sustain / Hold 1 OFF
  if (S.selectedOut && sysexEnabled) {
    sendAe20DT1([0x00, 0x10, 0x00, 0x11], [0]); // Drone Sw OFF if used
  }
  renderEwiProUI();
  if (!silent) showToast("ปล่อยเสียงค้าง (Rotator / Freeze) ทั้งหมดแล้ว");
}

function toggleEwiFreeze() {
  if (ewiProState.frozen) {
    releaseAllEwiHeldNotes(false);
    return;
  }
  ensurePart1PolyForEwi();
  ewiProState.frozen = true;

  // Freeze currently sounding note (or active Rotator chord, or C4 fallback)
  const activeRotNotes = ewiProState.rotSlots.filter((n) => n !== null);
  if (activeRotNotes.length > 0) {
    ewiProState.frozenNotes = [...activeRotNotes];
  } else if (S.liveMidiNote > 0) {
    ewiProState.frozenNotes = [S.liveMidiNote];
  } else {
    ewiProState.frozenNotes = [];
  }

  sendControlChange(64, 127); // Hold 1 ON (freezes sounding voices on AE-20)
  ewiProState.frozenNotes.forEach((n) => sendMidiNoteOn(n, 92));
  renderEwiProUI();
  showToast(
    ewiProState.frozenNotes.length
      ? `🔒 Freeze ค้างเสียง ${ewiProState.frozenNotes.map((n) => midiNumToName(n)).join(" + ")} แล้ว — โซโล่ทับได้เลย!`
      : "🔒 Freeze Hold ON (Sustain CC#64 ค้างเสียง)"
  );
}

function initEwiProControls() {
  const rotBtn = document.getElementById("btnEwiRotator");
  const rotSel = document.getElementById("ewiRotVoicesSel");
  const frzBtn = document.getElementById("btnEwiFreeze");
  const relBtn = document.getElementById("btnEwiRelease");

  if (rotBtn) {
    rotBtn.onclick = () => {
      ewiProState.rotatorOn = !ewiProState.rotatorOn;
      if (ewiProState.rotatorOn) {
        ensurePart1PolyForEwi();
        ewiProState.rotIdx = 0;
        showToast(`🔄 เปิด MIDI Rotator (${ewiProState.rotVoices} เสียง • Part 1 → Poly) เป่าทีละโน้ตเพื่อซ้อนคอร์ด!`);
      } else {
        releaseAllEwiHeldNotes(true);
        showToast("ปิด MIDI Rotator แล้ว");
      }
      renderEwiProUI();
    };
  }
  if (rotSel) {
    rotSel.onchange = (e) => {
      ewiProState.rotVoices = Math.max(2, Math.min(4, parseInt(e.target.value, 10) || 4));
      ewiProState.rotIdx = 0;
      renderEwiProUI();
    };
  }
  if (frzBtn) frzBtn.onclick = toggleEwiFreeze;
  if (relBtn) relBtn.onclick = () => releaseAllEwiHeldNotes(false);
  renderEwiProUI();
}

function toggleSmartHarmPedal() {
  if (smartHarmState.mode !== "off") {
    setSmartHarmMode("off");
    return false;
  }
  const nextMode = smartHarmState.lastActiveMode && SHARM_MODES[smartHarmState.lastActiveMode]
    ? smartHarmState.lastActiveMode
    : "close4";
  setSmartHarmMode(nextMode);
  return true;
}

function toggleRotatorPedal() {
  const rotBtn = document.getElementById("btnEwiRotator");
  if (rotBtn && typeof rotBtn.onclick === "function") {
    rotBtn.onclick();
    return ewiProState.rotatorOn;
  }
  ewiProState.rotatorOn = !ewiProState.rotatorOn;
  return ewiProState.rotatorOn;
}

async function toggleAmbientPadPedal() {
  if (apadActiveKey) {
    stopApad();
    showToast("🎹 Ambient Pad → Fade Out");
    return false;
  }
  const keyRoot = smartHarmState?.keyRoot ?? 0;
  const keyObj = APAD_KEYS[keyRoot] || APAD_KEYS[0];
  await triggerApadKey(keyObj);
  return true;
}

function setAmbientPadVolumeNorm(norm01) {
  const pct = Math.max(0, Math.min(100, Math.round(norm01 * 100)));
  const volSl = document.getElementById("apadVolSlider");
  if (volSl) volSl.value = String(pct);
  if (apadMasterGain && apadCtx) {
    apadMasterGain.gain.setTargetAtTime((pct / 100) * 0.85, apadCtx.currentTime, 0.04);
  }
}

export { apadActiveKey, apadSwellState, ewiProState, initAmbientPadSynth, initEwiProControls, initSmartHarmonizer, onEwiRotatorNote, onSmartHarmonizerNote, setAmbientPadVolumeNorm, smartHarmState, toggleAmbientPadPedal, toggleEwiFreeze, toggleRotatorPedal, toggleSmartHarmPedal, triggerApadKey, triggerStageSampleById };
