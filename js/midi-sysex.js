// AE-20 Live Stage & Studio Suite — Module: js/midi-sysex.js
import { S, bus } from "./state.js";
import { applyChordVoicing, applySuperKnobMorph, applyTranspose, detectS1S2FromCc, getSongSections, handleTapTempo, hudState, liveSculptState, onBreathBiteSysEx, onEditorMasterFxSysEx, onEditorPartEqSysEx, renderMiniHud, renderSetlist, renderTransposeUI, resolveSceneRef, sendSculptCc, setPedalReverbThrow, stepNext, stepPrev, syncHudFromSetupSwitch, syncMiniHudScene, syncTransposeFromAe20, togglePedalComboBoostThrow, togglePedalReverbThrow, togglePedalSoloBoost, updateLiveBendDisplay, updateLiveNoteDisplay } from "./stage-setlist.js";
import { FACTORY_PRESETS, clampMidi7, fitFavoriteGridToViewport, getActiveFavPage, onEditorAssignSysEx, onEditorCommonSysEx, onEditorPartRxSysEx, onEditorPartSysEx, populateUserNumDropdown, renderAllScenes, renderEditorPartsUI, renderFavorites, renderLibrary, saveFavoritesState, saveUserSceneNames, scheduleAutoEditorSync, stepFavoriteSlot, syncU05MidiMode, userSceneNames } from "./library-editor.js";
import { MAPPING_ACTIONS, PEDAL_PROFILES, getActiveSetlist, lastTriggerTime, saveMidiConfig, showToast } from "./state.js";
import { apadActiveKey, ewiProState, onEwiRotatorNote, onSmartHarmonizerNote, setAmbientPadVolumeNorm, smartHarmState, toggleAmbientPadPedal, toggleEwiFreeze, toggleRotatorPedal, toggleSmartHarmPedal, triggerStageSampleById } from "./audio-engine.js";
// ============================================================================
// MIDI Output (AE-20 Control)
// ============================================================================
function getDefaultTransposeForScene(name) {
  const nm = (name || "").toLowerCase();
  // C (0): 80s Synth Brass / Synth Brass explicitly stays C
  if (/(80s?\s*synth\s*brass|synth\s*brass|80\s*synth)/.test(nm)) {
    return { tr: 0, key: "C" };
  }
  // Bb (-2): Trumpet & Tenor Sax
  if (/(trumpet|trp|tenor|ทรัมเป็ต|เทเนอร์)/.test(nm)) {
    return { tr: -2, key: "Bb" };
  }
  // Eb (+3): Alto Sax, Baritone (Bari) Sax & Brass Section / 4-Horn
  if (/(alto|bari|baritone|brass|4-horn|horn\s*sect|brs|บราส|อัลโต|บาริโทน)/.test(nm)) {
    return { tr: 3, key: "Eb" };
  }
  // Default: C (0)
  return { tr: 0, key: "C" };
}

let autoTransposeTimer = null;

function sendProgramChange(scene) {
  if (scene) {
    const label = scene.slotLabel || scene.uSlot || formatAe20LiveSlot(scene.msb, scene.lsb, scene.pc);
    if (typeof syncMiniHudScene === "function") {
      syncMiniHudScene(label, scene.name || "");
    }
    // Auto-apply default instrument key (Alto/Brass -> Eb, Trumpet/Tenor -> Bb, Others -> C)
    if (typeof applyTranspose === "function") {
      const autoKey = getDefaultTransposeForScene(scene.name || "");
      S.currentTranspose = autoKey.tr;
      if (typeof renderTransposeUI === "function") renderTransposeUI();
      clearTimeout(autoTransposeTimer);
      if (S.selectedOut) {
        autoTransposeTimer = setTimeout(() => {
          applyTranspose(autoKey.tr, true);
        }, 95);
      }
    }
  }
  if (!S.selectedOut || !scene) return;
  const chOffset = Math.max(0, Math.min(15, (S.midiConfig.outChannel || 1) - 1));
  S.selectedOut.send([0xB0 + chOffset, 0x00, scene.msb]);
  S.selectedOut.send([0xB0 + chOffset, 0x20, scene.lsb]);
  S.selectedOut.send([0xC0 + chOffset, scene.pc]);
  if (sysexEnabled && typeof requestAe20MasterFxLevels === "function" && !document.body.classList.contains("perform-mode")) {
    setTimeout(() => requestAe20MasterFxLevels(), 180);
  }
  if (sysexEnabled && typeof scheduleAutoEditorSync === "function") {
    scheduleAutoEditorSync();
  }
}

function sendControlChange(cc, value) {
  if (!S.selectedOut) return;
  const chOffset = Math.max(0, Math.min(15, (S.midiConfig.outChannel || 1) - 1));
  const v = Math.max(0, Math.min(127, parseInt(value, 10) || 0));
  S.selectedOut.send([0xB0 + chOffset, cc & 0x7F, v]);
}

function sendPanic() {
  if (!S.selectedOut) {
    showToast("ยังไม่ได้เชื่อมต่อ MIDI Out");
    return;
  }
  for (let ch = 0; ch < 16; ch++) {
    S.selectedOut.send([0xB0 + ch, 123, 0]); // All Notes Off
    S.selectedOut.send([0xB0 + ch, 120, 0]); // All Sound Off
  }
  showToast("ส่งคำสั่ง Panic (All Notes Off) แล้ว");
}


// ============================================================================
// MIDI Foot Controller Mapping & MIDI Learn
// ============================================================================
const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
function formatNoteName(num) {
  const octave = Math.floor(num / 12) - 1;
  return `${NOTE_NAMES[num % 12]}${octave} (${num})`;
}

function formatMappingLabel(m) {
  if (!m) return "ยังไม่กำหนด";
  const chText = S.midiConfig.omniMode ? "Any Ch" : `Ch ${m.channel}`;
  if (m.type === "cc") return `${chText} • CC #${m.number}`;
  if (m.type === "pc") return `${chText} • PC #${m.number}`;
  if (m.type === "note") return `${chText} • Note ${formatNoteName(m.number)}`;
  return "ไม่ทราบค่า";
}

// ============================================================================
// M-VAVE Chocolate Plus MAX-VALUE 6-SWITCH ENGINE (A, B, C, D + E [A+B] + F [C+D]):
// • 6 Switches × Tap/Hold = 12 Instant Stage Commands per Profile!
// • Supports BOTH CubeSuite 6-Switch Custom Mode (dedicated E/F MIDI codes) AND
//   automatic Dual-Stomp detection ([A]+[B] -> E, [C]+[D] -> F) in 4-switch mode!
// • 4 Instant Stage Profiles + TRS Expression Pedal Router + On-Stage Mini Strip
// ============================================================================
const PEDAL_LABELS = ["A", "B", "C", "D", "E (A+B)", "F (C+D)"];
const PEDAL_MINI_LABELS = ["A", "B", "C", "D", "E: A+B", "F: C+D"];
const PEDAL_ROLE_HINTS = ["★ ขอบซ้าย", "กลางซ้าย", "กลางขวา", "★ ขอบขวา", "เหยียบคู่ซ้าย", "เหยียบคู่ขวา"];
const TOGGLE_ACTION_KEYS = new Set([
  "toggleSmartHarm",
  "reverbThrow",
  "soloBoost",
  "comboBoostThrow",
  "freezeChord",
  "toggleRotator",
  "toggleAmbientPad",
  "toggleTapTempoMode"
]);
const SHARM_KEY_LABELS = ["C", "Db", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
const PROFILE_ORDER = ["allrounder", "ewi_solo", "handsfree_gig", "party_show"];
let quickLearnStep = -1;     // -1 = inactive, 0..quickLearnMax-1 = wizard step
let quickLearnMax = 6;       // 4 (A..D) or 6 (A..F)
let singleSwitchLearnIdx = -1; // -1 = inactive, 0..5 = learning single switch [A]..[F]
let learningExprCc = false;
let lastPedalStompText = "";
let lastPedalStompTimer = null;
let lastExprPct = -1;
let tapTempoArmedOnD = false;
let tapTempoAutoDisarmTimer = null;
let activeHardwareGroup = 1; // 1 = CC #20-#23 (Main Live), 2 = CC #24-#27 (Group 2: Fav & Tap Tempo on [D])
const switchHoldTimers = [null, null, null, null, null, null];
const switchHoldFired = [false, false, false, false, false, false];
const switchLastDownTs = [0, 0, 0, 0, 0, 0];

bus.addEventListener("pedal:status-sync", () => {
  syncMvavePedalLeds();
});
bus.addEventListener("tempo:change", () => {
  renderPerformPedalStatusHud(false);
});

function ensurePedalConfigShape() {
  const cfg = S.midiConfig;
  if (!cfg.activePedalProfile || !PEDAL_PROFILES[cfg.activePedalProfile]) {
    cfg.activePedalProfile = "allrounder";
  }
  const prof = PEDAL_PROFILES[cfg.activePedalProfile];
  if (!Array.isArray(cfg.pedalSlots)) {
    cfg.pedalSlots = [...prof.tap];
  } else if (cfg.pedalSlots.length === 4) {
    cfg.pedalSlots.push(prof.tap[4], prof.tap[5]);
  } else if (cfg.pedalSlots.length !== 6) {
    cfg.pedalSlots = [...prof.tap];
  }

  if (!Array.isArray(cfg.pedalHoldSlots)) {
    cfg.pedalHoldSlots = [...prof.hold];
  } else if (cfg.pedalHoldSlots.length === 4) {
    cfg.pedalHoldSlots.push(prof.hold[4], prof.hold[5]);
  } else if (cfg.pedalHoldSlots.length !== 6) {
    cfg.pedalHoldSlots = [...prof.hold];
  }

  const defaultMaps = [
    { type: "pc", channel: 1, number: 0 },
    { type: "pc", channel: 1, number: 1 },
    { type: "pc", channel: 1, number: 2 },
    { type: "pc", channel: 1, number: 3 },
    { type: "cc", channel: 1, number: 24 },
    { type: "cc", channel: 1, number: 25 }
  ];
  if (!Array.isArray(cfg.pedalSwitchMaps)) {
    cfg.pedalSwitchMaps = defaultMaps;
  } else if (cfg.pedalSwitchMaps.length === 4) {
    cfg.pedalSwitchMaps.push(defaultMaps[4], defaultMaps[5]);
  } else if (cfg.pedalSwitchMaps.length !== 6) {
    cfg.pedalSwitchMaps = defaultMaps;
  }

  if (!cfg.exprPedal || typeof cfg.exprPedal !== "object") {
    cfg.exprPedal = { cc: 11, min: 0, max: 127, target: "off" };
  } else {
    if (!Number.isFinite(cfg.exprPedal.min)) cfg.exprPedal.min = 0;
    if (!Number.isFinite(cfg.exprPedal.max)) cfg.exprPedal.max = 127;
  }
  if (cfg.showStagePedalStrip === undefined) cfg.showStagePedalStrip = true;

  // Auto-migrate legacy v95-v100 [B] Wind Chimes layout -> [B] Tap = Chimes Down (↘), Hold = Chimes Up (↗)
  if (!cfg._chimeDownTapMigrated) {
    cfg._chimeDownTapMigrated = true;
    if (cfg.pedalSlots[1] === "sfxWindChimes" && cfg.pedalHoldSlots[0] === "sfxWindChimesDown") {
      cfg.pedalHoldSlots[0] = "sfxCymbalSwell";
      cfg.pedalSlots[1] = "sfxWindChimesDown";
      cfg.pedalHoldSlots[1] = "sfxWindChimes";
    } else if (cfg.pedalSlots[1] === "sfxWindChimes" && cfg.pedalHoldSlots[1] === "sfxCymbalSwell") {
      cfg.pedalSlots[1] = "sfxWindChimesDown";
      cfg.pedalHoldSlots[1] = "sfxWindChimes";
    }
    if (cfg.pedalHoldSlots[5] === "nextProfile") {
      cfg.pedalHoldSlots[5] = "toggleTapTempoMode";
    }
  }
  return cfg;
}

function scheduleTapTempoAutoDisarm(delayMs = 3800) {
  if (tapTempoAutoDisarmTimer) clearTimeout(tapTempoAutoDisarmTimer);
  tapTempoAutoDisarmTimer = setTimeout(() => {
    if (!tapTempoArmedOnD) return;
    tapTempoArmedOnD = false;
    tapTempoAutoDisarmTimer = null;
    renderOnStagePedalStrip();
    showToast(`⏱ ล็อกจังหวะ${S.activeBpm ? ` ${S.activeBpm} BPM` : ""} แล้ว • ปุ่ม [D] กลับเป็นโหมดโซโล่ปกติ`);
  }, delayMs);
}

function setTapTempoModeOnD(active, silent = false) {
  tapTempoArmedOnD = !!active;
  if (tapTempoAutoDisarmTimer) {
    clearTimeout(tapTempoAutoDisarmTimer);
    tapTempoAutoDisarmTimer = null;
  }
  if (tapTempoArmedOnD) {
    S.tapTimes = [];
    scheduleTapTempoAutoDisarm(6500);
    if (!silent) showToast("⏱ เปิดโหมด Tap Tempo ที่ปุ่ม [D]! เหยียบ [D] ตามจังหวะได้เลย (หยุดเคาะ 3.8 วิ กลับโหมดปกติเอง)");
  } else if (!silent) {
    showToast("⏱ ปิดโหมดเคาะที่ [D] • ปุ่ม [D] กลับเป็นโหมดปกติแล้ว");
  }
  renderOnStagePedalStrip();
  return tapTempoArmedOnD;
}

function toggleTapTempoModeOnD() {
  return setTapTempoModeOnD(!tapTempoArmedOnD, false);
}

function isMvaveCc2025PresetActive(cfg = S.midiConfig) {
  if (!cfg || !Array.isArray(cfg.pedalSwitchMaps) || cfg.pedalSwitchMaps.length < 6) return false;
  if (cfg.ccTriggerMode !== "high") return false;
  for (let i = 0; i < 6; i++) {
    const m = cfg.pedalSwitchMaps[i];
    if (!m || m.type !== "cc" || m.channel !== 1 || m.number !== 20 + i) return false;
  }
  return true;
}

function applyMvaveChocolatePlusPreset(silent = false) {
  const cfg = ensurePedalConfigShape();

  // Cancel any active learn wizards
  quickLearnStep = -1;
  singleSwitchLearnIdx = -1;
  learningExprCc = false;
  S.learningAction = null;

  // 1. 6-button M-VAVE mapping (A-F) -> Momentary Control Change on Channel 1 (CC #20-#25)
  cfg.pedalSwitchMaps = [
    { type: "cc", channel: 1, number: 20 },
    { type: "cc", channel: 1, number: 21 },
    { type: "cc", channel: 1, number: 22 },
    { type: "cc", channel: 1, number: 23 },
    { type: "cc", channel: 1, number: 24 },
    { type: "cc", channel: 1, number: 25 }
  ];

  // 2. Momentary trigger threshold (Value >= 64 press, < 64 release for 350ms Tap/Hold & Reverb Throw)
  cfg.ccTriggerMode = "high";

  // 3. Omni Mode ON + Official Roland AE-20 User Bank MIDI Mode (MSB 85, LSB 0-11, PC 0-49)
  cfg.omniMode = true;
  cfg.userBankMidiMode = "official";

  // 4. Active pedal profile -> Hands-Free Gig
  const prof = PEDAL_PROFILES.handsfree_gig;
  cfg.activePedalProfile = prof.id;
  cfg.pedalSlots = [...prof.tap];
  cfg.pedalHoldSlots = [...prof.hold];

  // 5. Expression Pedal -> CC #11, range 0-127, target 'morph' only if currently 'off'
  const prevTarget = cfg.exprPedal?.target;
  cfg.exprPedal = {
    ...cfg.exprPedal,
    cc: 11,
    min: 0,
    max: 127,
    target: (!prevTarget || prevTarget === "off") ? "morph" : prevTarget
  };

  // 6. Persist ONLY MIDI config (leaves setlists, favorites, custom scenes untouched) & refresh UI
  saveMidiConfig();
  if (typeof syncU05MidiMode === "function") syncU05MidiMode();
  renderMidiSettings();
  if (typeof renderSetlist === "function") renderSetlist();
  if (typeof renderLibrary === "function") renderLibrary();
  if (typeof renderFavorites === "function") renderFavorites();
  if (typeof renderAllScenes === "function") renderAllScenes();

  const badge = document.getElementById("mvavePresetActiveBadge");
  if (badge) {
    badge.classList.remove("hidden");
    badge.classList.add("just-applied");
    setTimeout(() => badge.classList.remove("just-applied"), 1800);
  }

  if (!silent) {
    showToast("⚡ โหลดพรีเซ็ต M-VAVE Chocolate Plus (CC #20–#25 • Hands-Free Gig • Exp CC #11) สำเร็จ!");
  }
  return true;
}

function getActionMeta(key) {
  return MAPPING_ACTIONS.find((a) => a.key === key) || MAPPING_ACTIONS[0];
}

function isActionLatchedOn(actKey) {
  if (actKey === "toggleSmartHarm") return !!(smartHarmState?.mode && smartHarmState.mode !== "off");
  if (actKey === "reverbThrow") return !!liveSculptState?.reverbThrowOn;
  if (actKey === "soloBoost") return !!liveSculptState?.soloBoostOn;
  if (actKey === "comboBoostThrow") return !!(liveSculptState?.soloBoostOn || liveSculptState?.reverbThrowOn);
  if (actKey === "freezeChord") return !!ewiProState?.frozen;
  if (actKey === "toggleRotator") return !!ewiProState?.rotatorOn;
  if (actKey === "toggleAmbientPad") return !!apadActiveKey;
  if (actKey === "toggleTapTempoMode") return !!tapTempoArmedOnD;
  return false;
}

function applyPedalProfile(profileId, silent = false) {
  const prof = PEDAL_PROFILES[profileId];
  if (!prof) return false;
  ensurePedalConfigShape();
  S.midiConfig.activePedalProfile = prof.id;
  S.midiConfig.pedalSlots = [...prof.tap];
  S.midiConfig.pedalHoldSlots = [...prof.hold];
  saveMidiConfig();
  renderMidiSettings();
  if (!silent) showToast(`🦶 สลับโหมดแป้นเหยียบ → ${prof.name}`);
  return true;
}

function cyclePedalProfile(delta = 1) {
  ensurePedalConfigShape();
  const idx = PROFILE_ORDER.indexOf(S.midiConfig.activePedalProfile);
  const nextId = PROFILE_ORDER[((idx + delta) % PROFILE_ORDER.length + PROFILE_ORDER.length) % PROFILE_ORDER.length];
  applyPedalProfile(nextId, false);
}

function isToggleAction(actKey) {
  return TOGGLE_ACTION_KEYS.has(actKey);
}

function getActiveLatchedEffects() {
  const active = [];
  if (tapTempoArmedOnD) {
    active.push({
      key: "toggleTapTempoMode",
      tone: "emerald",
      label: `⏱ TAP ที่ [D]${S.activeBpm ? ` (${S.activeBpm} BPM)` : ""}`,
      offFn: () => setTapTempoModeOnD(false, false)
    });
  }
  if (activeHardwareGroup === 2) {
    active.push({
      key: "hwGroup2",
      tone: "purple",
      label: `🦶 G02 • เหยียบ [D]=Tap${S.activeBpm ? ` ${S.activeBpm}` : ""}`,
      offFn: () => { activeHardwareGroup = 1; renderPerformPedalStatusHud(false); }
    });
  }
  if (smartHarmState?.mode && smartHarmState.mode !== "off") {
    const kName = SHARM_KEY_LABELS[smartHarmState.keyRoot ?? 0] || "C";
    active.push({
      key: "toggleSmartHarm",
      tone: "amber",
      label: `🎺 4-Voice (${kName})`,
      offFn: () => executeMappedAction("toggleSmartHarm")
    });
  }
  if (liveSculptState?.soloBoostOn) {
    active.push({
      key: "soloBoost",
      tone: "fire",
      label: "🔥 SOLO BOOST",
      offFn: () => executeMappedAction("soloBoost")
    });
  }
  if (liveSculptState?.reverbThrowOn) {
    active.push({
      key: "reverbThrow",
      tone: "cyan",
      label: "🌊 REV THROW",
      offFn: () => setPedalReverbThrow(false, false)
    });
  }
  if (ewiProState?.frozen) {
    active.push({
      key: "freezeChord",
      tone: "emerald",
      label: "🔒 FREEZE",
      offFn: () => executeMappedAction("freezeChord")
    });
  }
  if (ewiProState?.rotatorOn) {
    active.push({
      key: "toggleRotator",
      tone: "purple",
      label: `🔄 ROTATOR (${ewiProState.rotVoices || 4})`,
      offFn: () => executeMappedAction("toggleRotator")
    });
  }
  if (apadActiveKey) {
    active.push({
      key: "toggleAmbientPad",
      tone: "teal",
      label: `🎹 PAD (${apadActiveKey})`,
      offFn: () => executeMappedAction("toggleAmbientPad")
    });
  }
  return active;
}

function recordPedalStompFeedback(slotIdx, actionKey, pressKind = "แตะ") {
  if (!actionKey || actionKey === "none") return;
  const meta = getActionMeta(actionKey);
  const swTag = typeof slotIdx === "number" && PEDAL_MINI_LABELS[slotIdx]
    ? `[${PEDAL_MINI_LABELS[slotIdx]}${pressKind === "ค้าง" ? " ค้าง" : ""}]`
    : "[PEDAL]";
  if (isToggleAction(actionKey)) {
    const onNow = isActionLatchedOn(actionKey);
    lastPedalStompText = `🦶 ${swTag} ${meta.shortLabel} → ${onNow ? "เปิด (ON)" : "ปิด (OFF)"}`;
  } else {
    lastPedalStompText = `🦶 ${swTag} ${meta.shortLabel}`;
  }
  if (lastPedalStompTimer) clearTimeout(lastPedalStompTimer);
  const pill = document.getElementById("stageLastStompPill");
  if (pill) {
    pill.textContent = lastPedalStompText;
    pill.classList.add("just-stomped");
  }
  renderPerformPedalStatusHud(true);
  lastPedalStompTimer = setTimeout(() => {
    const p2 = document.getElementById("stageLastStompPill");
    if (p2) p2.classList.remove("just-stomped");
    document.querySelectorAll(".perf-last-stomp-chip").forEach((el) => el.classList.remove("just-stomped"));
  }, 2200);
}

function renderPerformPedalStatusHud(pulseStomp = false) {
  const activeFx = getActiveLatchedEffects();
  const cfg = ensurePedalConfigShape();

  const populateStatusBox = (box, includeIdleHint = false) => {
    if (!box) return;
    box.innerHTML = "";

    if (lastPedalStompText) {
      const stompChip = document.createElement("span");
      stompChip.className = "perf-last-stomp-chip" + (pulseStomp ? " just-stomped" : "");
      stompChip.textContent = lastPedalStompText;
      box.appendChild(stompChip);
    } else if (includeIdleHint && activeFx.length === 0) {
      const idle = document.createElement("span");
      idle.className = "perf-pedal-idle-chip";
      idle.textContent = `🦶 ${PEDAL_PROFILES[cfg.activePedalProfile]?.name.split(" (")[0] || "M-VAVE พร้อม"}`;
      box.appendChild(idle);
    }

    activeFx.forEach((fx) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = `perf-fx-active-pill tone-${fx.tone}`;
      b.setAttribute("aria-pressed", "true");
      b.setAttribute("aria-label", `${fx.label} เปิดอยู่ แตะเพื่อปิด`);
      b.title = "กำลังเปิดใช้งาน • แตะเพื่อปิดทันที";
      b.textContent = `${fx.label} • ON`;
      b.onclick = (e) => {
        e.stopPropagation();
        fx.offFn();
        syncMvavePedalLeds();
      };
      box.appendChild(b);
    });

    if (cfg.exprPedal?.target !== "off" && lastExprPct >= 0) {
      const expChip = document.createElement("span");
      expChip.className = "perf-expr-live-chip";
      expChip.textContent = `🎚️ EXP ${lastExprPct}%`;
      box.appendChild(expChip);
    }
  };

  populateStatusBox(document.getElementById("perfHeroPedalStatus"), true);
  populateStatusBox(document.getElementById("iphPedalStatusRow"), false);

  const dockPills = document.getElementById("stageActiveFxPills");
  if (dockPills) {
    dockPills.innerHTML = "";
    activeFx.forEach((fx) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = `perf-fx-active-pill tone-${fx.tone}`;
      b.setAttribute("aria-pressed", "true");
      b.setAttribute("aria-label", `${fx.label} เปิดอยู่ แตะเพื่อปิด`);
      b.textContent = `${fx.label} • ON`;
      b.onclick = () => {
        fx.offFn();
        syncMvavePedalLeds();
      };
      dockPills.appendChild(b);
    });
  }
}

function flashPedalSlotUI(slotIdxOrActionKey, activePulse = true) {
  const selector = typeof slotIdxOrActionKey === "number"
    ? `[data-pslot="${slotIdxOrActionKey}"]`
    : `[data-act="${slotIdxOrActionKey}"]`;
  document.querySelectorAll(selector).forEach((el) => {
    if (activePulse) {
      el.classList.add("stomped");
      setTimeout(() => el.classList.remove("stomped"), 220);
    }
  });
  syncMvavePedalLeds();
}

function syncMvavePedalLeds() {
  const cfg = ensurePedalConfigShape();
  document.querySelectorAll("[data-pslot]").forEach((el) => {
    const idx = parseInt(el.dataset.pslot, 10);
    const tapKey = cfg.pedalSlots[idx];
    const holdKey = cfg.pedalHoldSlots[idx];
    const tapIsToggle = isToggleAction(tapKey);
    const holdIsToggle = holdKey && holdKey !== "none" && isToggleAction(holdKey);
    const tapOn = isActionLatchedOn(tapKey);
    const holdOn = holdIsToggle && isActionLatchedOn(holdKey);
    const anyOn = tapOn || holdOn;

    el.classList.toggle("latched-on", anyOn);
    if (tapIsToggle || holdIsToggle) {
      el.setAttribute("aria-pressed", anyOn ? "true" : "false");
    } else {
      el.removeAttribute("aria-pressed");
    }

    const stateEl = el.querySelector("[data-pstate]");
    if (stateEl) {
      if (tapIsToggle) {
        stateEl.textContent = tapOn ? "ON" : "OFF";
        stateEl.className = "sp-state-pill " + (tapOn ? "is-on" : "is-off");
      } else if (holdIsToggle) {
        stateEl.textContent = holdOn ? "ค้าง:ON" : "พร้อม";
        stateEl.className = "sp-state-pill " + (holdOn ? "is-on" : "is-ready");
      } else {
        stateEl.textContent = "กดยิง";
        stateEl.className = "sp-state-pill is-shot";
      }
    }

    const holdEl = el.querySelector("[data-phold]");
    if (holdEl) {
      holdEl.classList.toggle("hold-active", !!holdOn);
    }
  });
  renderPerformPedalStatusHud(false);
}

function renderOnStagePedalStrip() {
  const strip = document.getElementById("stagePedalMiniStrip");
  const thumbToggle = document.getElementById("btnThumbPedal");
  if (!strip) return;
  const cfg = ensurePedalConfigShape();

  strip.classList.toggle("hidden", !cfg.showStagePedalStrip);
  if (thumbToggle) {
    thumbToggle.classList.toggle("active", !!cfg.showStagePedalStrip);
    thumbToggle.setAttribute("aria-pressed", cfg.showStagePedalStrip ? "true" : "false");
  }

  const profSel = document.getElementById("stagePedalProfileSel");
  if (profSel) {
    if (!profSel.options.length) {
      PROFILE_ORDER.forEach((pid) => {
        const o = document.createElement("option");
        o.value = pid;
        o.textContent = PEDAL_PROFILES[pid].name;
        profSel.appendChild(o);
      });
      profSel.onchange = (e) => applyPedalProfile(e.target.value, false);
    }
    profSel.value = cfg.activePedalProfile;
  }

  const armDButton = document.getElementById("btnStageArmTapOnD");
  if (armDButton) {
    armDButton.classList.toggle("active", tapTempoArmedOnD);
    armDButton.setAttribute("aria-pressed", tapTempoArmedOnD ? "true" : "false");
    armDButton.textContent = tapTempoArmedOnD ? "⏱ เหยียบ [D] เคาะเลย!" : "⏱ เคาะด้วย [D]";
    if (!armDButton.dataset.bound) {
      armDButton.dataset.bound = "1";
      armDButton.onclick = () => toggleTapTempoModeOnD();
    }
  }

  const buildMiniSwitch = (i) => {
    const isDArmedForTap = i === 3 && tapTempoArmedOnD;
    const tapMeta = isDArmedForTap ? getActionMeta("tapTempoPedal") : getActionMeta(cfg.pedalSlots[i]);
    const holdKey = isDArmedForTap ? "none" : cfg.pedalHoldSlots[i];
    const holdMeta = holdKey && holdKey !== "none" ? getActionMeta(holdKey) : null;
    const isCombo = i >= 4;
    const isEdgeAnchor = i === 0 || i === 3;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sp-mini-switch"
      + (isCombo ? " sp-mini-combo" : "")
      + (isEdgeAnchor ? " sp-edge-anchor" : "")
      + (isDArmedForTap ? " sp-tap-armed" : "");
    btn.dataset.pslot = String(i);
    btn.title = isDArmedForTap
      ? "[D] โหมดเคาะจังหวะ Tap Tempo ทำงานอยู่! เหยียบ [D] ตามจังหวะได้เลย (หยุดเคาะ 3.8 วิ จะกลับเป็นโหมดปกติ)"
      : holdMeta
        ? `[${PEDAL_LABELS[i]} • ${PEDAL_ROLE_HINTS[i]}] แตะสั้น: ${tapMeta.shortLabel} • กดค้าง: ${holdMeta.shortLabel}`
        : `[${PEDAL_LABELS[i]} • ${PEDAL_ROLE_HINTS[i]}] ${tapMeta.shortLabel}`;
    btn.innerHTML = `
      <div class="sp-sw-top">
        <span class="sp-sw-id">
          <span class="sp-mini-led" aria-hidden="true"></span>
          <span class="sp-mini-let">${PEDAL_MINI_LABELS[i]}</span>
          ${isEdgeAnchor ? `<span class="sp-edge-star" title="ปุ่มขอบตัวเครื่อง เหยียบง่ายไม่ต้องก้มมอง">★</span>` : ""}
        </span>
        <span class="sp-state-pill" data-pstate="1">${isDArmedForTap ? "TAP!" : "OFF"}</span>
      </div>
      <div class="sp-mini-tap">${isDArmedForTap ? `⏱ เคาะ BPM!${S.activeBpm ? ` (${S.activeBpm})` : ""}` : tapMeta.shortLabel}</div>
      ${isDArmedForTap
        ? `<div class="sp-mini-hold hold-active">หยุด 3.8 วิ → คืนค่าเดิม</div>`
        : holdMeta
          ? `<div class="sp-mini-hold" data-phold="1">ค้าง: ${holdMeta.shortLabel}</div>`
          : `<div class="sp-mini-hold sp-hold-empty">—</div>`}
    `;
    btn.onclick = () => {
      if (isDArmedForTap) {
        handleTapTempo();
        scheduleTapTempoAutoDisarm(3800);
        recordPedalStompFeedback(3, "tapTempoPedal", "แตะ");
        flashPedalSlotUI(3, true);
        return;
      }
      executeMappedAction(tapMeta.key);
      recordPedalStompFeedback(i, tapMeta.key, "แตะ");
      flashPedalSlotUI(i, true);
    };
    return btn;
  };

  const cellsBox = document.getElementById("stagePedalMiniCells");
  if (cellsBox) {
    cellsBox.innerHTML = "";

    // Ergonomic 2-Zone Spatial Layout (1:1 with Left Foot A-B+E and Right Foot C-D+F!)
    const leftZone = document.createElement("div");
    leftZone.className = "sp-zone sp-zone-left";
    const leftPair = document.createElement("div");
    leftPair.className = "sp-zone-pair";
    leftPair.append(buildMiniSwitch(0), buildMiniSwitch(1));
    leftZone.append(buildMiniSwitch(4), leftPair);

    const rightZone = document.createElement("div");
    rightZone.className = "sp-zone sp-zone-right";
    const rightPair = document.createElement("div");
    rightPair.className = "sp-zone-pair";
    rightPair.append(buildMiniSwitch(2), buildMiniSwitch(3));
    rightZone.append(buildMiniSwitch(5), rightPair);

    cellsBox.append(leftZone, rightZone);
  }

  syncMvavePedalLeds();

  if (typeof fitFavoriteGridToViewport === "function") {
    requestAnimationFrame(fitFavoriteGridToViewport);
  }
}

function renderMvavePedalboard() {
  const grid = document.getElementById("mvavePedalGrid");
  const wizBanner = document.getElementById("mvaveQuickLearnBanner");
  const cfg = ensurePedalConfigShape();
  renderOnStagePedalStrip();
  if (!grid) return;

  // Profile Pills
  document.querySelectorAll(".mvave-prof-pill").forEach((b) => {
    b.classList.toggle("active", b.dataset.pprof === cfg.activePedalProfile);
    if (!b.dataset.bound) {
      b.dataset.bound = "1";
      b.onclick = () => applyPedalProfile(b.dataset.pprof, false);
    }
  });

  if (wizBanner) {
    if (singleSwitchLearnIdx >= 0 && singleSwitchLearnIdx < 6) {
      wizBanner.classList.remove("hidden");
      wizBanner.textContent = `🎯 กำลังรอสัญญาณสำหรับปุ่ม [${PEDAL_LABELS[singleSwitchLearnIdx]}]: เหยียบปุ่มนี้บน M-VAVE ตอนนี้เลย!`;
    } else if (quickLearnStep >= 0 && quickLearnStep < quickLearnMax) {
      wizBanner.classList.remove("hidden");
      wizBanner.textContent = `🦶 ก้าวที่ ${quickLearnStep + 1}/${quickLearnMax}: เหยียบปุ่ม [${PEDAL_LABELS[quickLearnStep]}] บน M-VAVE ตอนนี้เลย! (สอนแค่ครั้งเดียว ใช้ได้กับทุกโหมด Profile)`;
    } else if (learningExprCc) {
      wizBanner.classList.remove("hidden");
      wizBanner.textContent = "🦶 ขยับแป้น Expression Pedal (ช่อง TRS ด้านหลัง M-VAVE) เพื่อจับคู่หมายเลข CC...";
    } else {
      wizBanner.classList.add("hidden");
    }
  }

  const buildSwitchCard = (idx, isComboEF = false) => {
    const tapKey = cfg.pedalSlots[idx];
    const holdKey = cfg.pedalHoldSlots[idx] || "none";
    const tapObj = getActionMeta(tapKey);
    const holdObj = getActionMeta(holdKey);
    const swMap = cfg.pedalSwitchMaps[idx];
    const isLearningThis = (quickLearnStep === idx) || (singleSwitchLearnIdx === idx);

    const col = document.createElement("div");
    col.className = "mvave-switch-col" + (isComboEF ? " mvave-combo-col" : "");

    const btn = document.createElement("button");
    btn.type = "button";
    const isEdgeAnchor = idx === 0 || idx === 3;
    btn.className = "mvave-footswitch"
      + (isComboEF ? " mvave-combo-switch" : "")
      + (isEdgeAnchor ? " mvave-edge-anchor" : "")
      + (isLearningThis ? " learning" : "");
    btn.dataset.pslot = String(idx);
    btn.dataset.act = tapObj.key;
    btn.title = isComboEF
      ? `ปุ่มคู่ [${PEDAL_LABELS[idx]}]: แตะเพื่อทดสอบ • รองรับทั้งเหยียบคู่ A+B / C+D อัตโนมัติ และรหัสแยก E / F จากแอป CubeSuite!`
      : "แตะเพื่อทดสอบเสียง/คำสั่ง Tap • กดค้างบนแป้นจริง (โหมด CC Momentary) เพื่อใช้คำสั่ง Hold";
    btn.innerHTML = `
      <div class="mvave-sw-toprow">
        <span style="display:inline-flex; align-items:center; gap:5px;">
          <span class="mvave-led"></span>
          <span class="mvave-letter">[${PEDAL_LABELS[idx]}]</span>
          <span class="mvave-role-tag">${PEDAL_ROLE_HINTS[idx]}</span>
        </span>
        <span style="display:inline-flex; align-items:center; gap:4px;">
          <span class="sp-state-pill" data-pstate="1">OFF</span>
          <span class="mvave-single-learn" data-swlearn="${idx}" title="สอนรหัส MIDI เฉพาะปุ่ม [${PEDAL_LABELS[idx]}]">${singleSwitchLearnIdx === idx ? "✕" : "🎯"}</span>
        </span>
      </div>
      <strong class="mvave-act-name">${tapObj.shortLabel}</strong>
      <span class="mvave-hold-sub" data-phold="1">${holdKey !== "none" ? `ค้าง: ${holdObj.shortLabel}` : "ไม่มีคำสั่งค้าง"}</span>
      <span class="mvave-midi-tag">${isLearningThis ? "รอเหยียบ..." : (isComboEF ? `${formatMappingLabel(swMap)} / เหยียบคู่` : formatMappingLabel(swMap))}</span>
    `;
    btn.onclick = (ev) => {
      const learnHit = ev.target.closest("[data-swlearn]");
      if (learnHit) {
        ev.stopPropagation();
        const targetIdx = parseInt(learnHit.dataset.swlearn, 10);
        const startSingle = async () => {
          if (!S.midiAccess) await initMIDI();
          quickLearnStep = -1;
          learningExprCc = false;
          S.learningAction = null;
          singleSwitchLearnIdx = (singleSwitchLearnIdx === targetIdx) ? -1 : targetIdx;
          renderMidiSettings();
          if (singleSwitchLearnIdx >= 0) {
            showToast(`🎯 เหยียบปุ่ม [${PEDAL_LABELS[targetIdx]}] บน M-VAVE เพื่อจับคู่ได้เลย!`);
          }
        };
        startSingle();
        return;
      }
      executeMappedAction(tapObj.key);
      recordPedalStompFeedback(idx, tapObj.key, "แตะ");
      flashPedalSlotUI(idx, true);
    };

    const makeActionSelect = (selectedKey, prefixLbl, onChange) => {
      const wrap = document.createElement("label");
      wrap.className = "mvave-sel-lbl";
      const sp = document.createElement("span");
      sp.textContent = prefixLbl;
      const sel = document.createElement("select");
      sel.className = "mvave-slot-select";
      MAPPING_ACTIONS.forEach((a) => {
        if (prefixLbl === "แตะ:" && a.key === "none") return;
        const o = document.createElement("option");
        o.value = a.key;
        o.textContent = a.shortLabel || a.title;
        if (a.key === selectedKey) o.selected = true;
        sel.appendChild(o);
      });
      sel.onchange = (e) => onChange(e.target.value);
      wrap.append(sp, sel);
      return wrap;
    };

    const tapSel = makeActionSelect(tapKey, "แตะ:", (val) => {
      cfg.pedalSlots[idx] = val;
      saveMidiConfig();
      renderMidiSettings();
    });
    const holdSel = makeActionSelect(holdKey, "ค้าง:", (val) => {
      cfg.pedalHoldSlots[idx] = val;
      saveMidiConfig();
      renderMidiSettings();
    });

    col.append(btn, tapSel, holdSel);
    return col;
  };

  // Spatial 2-Zone Chassis: Left Zone (E above A-B) | Right Zone (F above C-D)
  const comboLeft = document.getElementById("mvaveComboLeft");
  const pairLeft = document.getElementById("mvavePairLeft");
  const comboRight = document.getElementById("mvaveComboRight");
  const pairRight = document.getElementById("mvavePairRight");
  if (comboLeft && pairLeft && comboRight && pairRight) {
    comboLeft.innerHTML = "";
    pairLeft.innerHTML = "";
    comboRight.innerHTML = "";
    pairRight.innerHTML = "";
    comboLeft.appendChild(buildSwitchCard(4, true));
    pairLeft.append(buildSwitchCard(0, false), buildSwitchCard(1, false));
    comboRight.appendChild(buildSwitchCard(5, true));
    pairRight.append(buildSwitchCard(2, false), buildSwitchCard(3, false));
  } else {
    grid.innerHTML = "";
    for (let idx = 0; idx < 6; idx++) {
      grid.appendChild(buildSwitchCard(idx, idx >= 4));
    }
  }

  syncMvavePedalLeds();

  // Expression Pedal Controls
  const exprTargetSel = document.getElementById("mvaveExprTargetSel");
  const exprCcLbl = document.getElementById("mvaveExprCcBadge");
  const exprLearnBtn = document.getElementById("btnMvaveLearnExpr");
  if (exprTargetSel) {
    exprTargetSel.value = cfg.exprPedal.target || "off";
    exprTargetSel.onchange = (e) => {
      cfg.exprPedal.target = e.target.value;
      saveMidiConfig();
      showToast(`🦶 Expression Pedal → ${e.target.options[e.target.selectedIndex].text}`);
    };
  }
  if (exprCcLbl) {
    const minV = cfg.exprPedal.min ?? 0;
    const maxV = cfg.exprPedal.max ?? 127;
    exprCcLbl.textContent = `CC #${cfg.exprPedal.cc ?? 11} (${minV}–${maxV})`;
  }
  if (exprLearnBtn) exprLearnBtn.textContent = learningExprCc ? "✕ ยกเลิก" : "🎯 Learn CC";
  if (exprLearnBtn && !exprLearnBtn.dataset.bound) {
    exprLearnBtn.dataset.bound = "1";
    exprLearnBtn.onclick = async () => {
      if (!S.midiAccess) await initMIDI();
      learningExprCc = !learningExprCc;
      quickLearnStep = -1;
      singleSwitchLearnIdx = -1;
      S.learningAction = null;
      exprLearnBtn.textContent = learningExprCc ? "✕ ยกเลิก" : "🎯 Learn CC";
      renderMvavePedalboard();
    };
  }

  // 1-Click M-VAVE Chocolate Plus (CC #20-#25) Preset Button & Active Status Badge
  const presetBadge = document.getElementById("mvavePresetActiveBadge");
  if (presetBadge) {
    presetBadge.classList.toggle("hidden", !isMvaveCc2025PresetActive(cfg));
  }
  const presetBtn = document.getElementById("btnMvaveLoadCc2025Preset");
  if (presetBtn && !presetBtn.dataset.bound) {
    presetBtn.dataset.bound = "1";
    presetBtn.onclick = () => applyMvaveChocolatePlusPreset(false);
  }

  // Quick-Learn 4 switches (A-D) & 6 switches (A-F) buttons
  const syncWizBtnLabels = () => {
    const b4 = document.getElementById("btnMvaveQuickLearn4");
    const b6 = document.getElementById("btnMvaveQuickLearn6");
    if (b4) b4.textContent = (quickLearnStep >= 0 && quickLearnMax === 4) ? "✕ ยกเลิกสอน 4 ปุ่ม" : "🎯 สอนด่วน 4 ปุ่ม (A→D)";
    if (b6) b6.textContent = (quickLearnStep >= 0 && quickLearnMax === 6) ? "✕ ยกเลิกสอน 6 ปุ่ม" : "🎯 สอนครบ 6 ปุ่ม (A→F)";
  };
  syncWizBtnLabels();

  const bindWizBtn = (btnId, count) => {
    const btn = document.getElementById(btnId);
    if (!btn || btn.dataset.bound) return;
    btn.dataset.bound = "1";
    btn.onclick = async () => {
      if (!S.midiAccess) await initMIDI();
      learningExprCc = false;
      singleSwitchLearnIdx = -1;
      S.learningAction = null;
      if (quickLearnStep >= 0 && quickLearnMax === count) {
        quickLearnStep = -1;
        renderMidiSettings();
        return;
      }
      quickLearnMax = count;
      quickLearnStep = 0;
      renderMidiSettings();
      showToast(`🦶 ก้าว 1/${count}: เหยียบปุ่ม [A] บน M-VAVE Chocolate Plus ได้เลย!`);
    };
  };
  bindWizBtn("btnMvaveQuickLearn4", 4);
  bindWizBtn("btnMvaveQuickLearn6", 6);

  // Thumb bar 🦶 toggle
  const thumbPedalBtn = document.getElementById("btnThumbPedal");
  if (thumbPedalBtn && !thumbPedalBtn.dataset.bound) {
    thumbPedalBtn.dataset.bound = "1";
    thumbPedalBtn.onclick = () => {
      cfg.showStagePedalStrip = !cfg.showStagePedalStrip;
      saveMidiConfig();
      renderOnStagePedalStrip();
    };
  }
}

function renderStagePedalSummary() {
  const box = document.getElementById("stagePedalSummary");
  if (!box) return;
  const cfg = ensurePedalConfigShape();
  const items = cfg.pedalSlots.map((actKey, i) => {
    const act = getActionMeta(actKey);
    return {
      label: `[${PEDAL_LABELS[i]}] ${act.shortLabel || act.title}`,
      m: cfg.pedalSwitchMaps[i]
    };
  });
  box.innerHTML = items
    .map((x) => `<span class="pedal-chip"><strong>${x.label}:</strong> ${formatMappingLabel(x.m)}</span>`)
    .join("");
}

function renderMidiSettings() {
  // Output Channel Select
  const chSel = document.getElementById("midiOutChannel");
  if (!chSel.options.length) {
    for (let c = 1; c <= 16; c++) {
      const opt = document.createElement("option");
      opt.value = String(c);
      opt.textContent = `MIDI Channel ${c}${c === 1 ? " (ค่าเริ่มต้น AE-20)" : ""}`;
      chSel.appendChild(opt);
    }
  }
  chSel.value = String(S.midiConfig.outChannel || 1);
  document.getElementById("ccTriggerMode").value = S.midiConfig.ccTriggerMode || "high";
  document.getElementById("midiOmniCheck").checked = !!S.midiConfig.omniMode;
  const ubModeSel = document.getElementById("userBankMidiMode");
  if (ubModeSel) ubModeSel.value = S.midiConfig.userBankMidiMode || "official";

  // Mapping Cards
  const list = document.getElementById("midiMappingList");
  list.innerHTML = "";

  MAPPING_ACTIONS.forEach((act) => {
    const m = S.midiConfig.mappings[act.key];
    const isLearning = S.learningAction === act.key;

    const card = document.createElement("div");
    card.className = "mapping-card" + (isLearning ? " learning" : "");
    card.innerHTML = `
      <div class="mapping-info">
        <div class="mapping-title">${act.title}</div>
        <div class="mapping-desc">${act.desc}</div>
        <div class="mapping-value ${m ? "" : "empty"}">
          ${isLearning ? "กำลังรอสัญญาณจากแป้นเหยียบ..." : formatMappingLabel(m)}
        </div>
      </div>
      <div class="mapping-actions">
        <button class="btn-learn ${isLearning ? "learning" : "primary"}" data-learn="${act.key}">
          ${isLearning ? "ยกเลิก Learn" : "MIDI Learn"}
        </button>
        <button data-clear="${act.key}" ${m ? "" : "disabled"}>ล้าง</button>
      </div>
    `;

    card.querySelector(`[data-learn="${act.key}"]`).onclick = () => {
      if (!S.midiAccess) {
        initMIDI().then(() => startMidiLearn(act.key));
        return;
      }
      if (S.learningAction === act.key) {
        S.learningAction = null;
        renderMidiSettings();
      } else {
        startMidiLearn(act.key);
      }
    };

    card.querySelector(`[data-clear="${act.key}"]`).onclick = () => {
      S.midiConfig.mappings[act.key] = null;
      saveMidiConfig();
      renderMidiSettings();
      renderStagePedalSummary();
      showToast(`ล้างการตั้งค่า ${act.title} แล้ว`);
    };

    list.appendChild(card);
  });

  renderStagePedalSummary();
  renderMvavePedalboard();
}

function startMidiLearn(actionKey) {
  S.learningAction = actionKey;
  renderMidiSettings();
  const act = MAPPING_ACTIONS.find((a) => a.key === actionKey);
  showToast(`กำลังรอสัญญาณ MIDI Learn สำหรับ ${act ? act.title : actionKey}...`);
}

// rAF-coalesced MIDI UI render scheduler (zero synchronous DOM writes inside onmidimessage)
let midiUiRafId = 0;
let midiUiDirtyLog = false;
let midiUiDirtyNote = false;
let midiUiDirtyBend = false;

// Phase 2 Telemetry: Breath EMA, Battery Watchdog (2-min poll), Bite Sensor Drift Watchdog
let batteryPollTimer = null;
let lastWarnedBatteryTier = "normal"; // "normal" | "low" | "critical"
let idleBreathSinceTs = Date.now();
let biteDriftConsecutiveSamples = 0;
let biteDriftDismissedUntilTs = 0;

function updateBreathTelemetry(rawCc7) {
  const clamped = Math.max(0, Math.min(127, rawCc7 | 0));
  S.liveBreathLevel = clamped;
  S.liveNoteActive = clamped > 2;
  const norm = clamped / 127;
  const alpha = norm > S.breathNormEma ? 0.34 : 0.18;
  S.breathNormEma = S.breathNormEma + alpha * (norm - S.breathNormEma);
  if (S.breathNormEma < 0.002 && clamped === 0) S.breathNormEma = 0;

  if (clamped === 0) {
    if (idleBreathSinceTs === 0) idleBreathSinceTs = Date.now();
  } else {
    idleBreathSinceTs = 0;
    biteDriftConsecutiveSamples = 0;
  }

  bus.dispatchEvent(new CustomEvent("ae20:breath", {
    detail: { raw: clamped, norm, ema: S.breathNormEma }
  }));
}

function evaluateBiteSensorDrift(normBend, raw14) {
  const now = Date.now();
  if (now < biteDriftDismissedUntilTs) return;
  const isIdle = S.liveBreathLevel === 0 && !S.liveNoteActive && idleBreathSinceTs > 0 && (now - idleBreathSinceTs) >= 1500;
  if (!isIdle) {
    biteDriftConsecutiveSamples = 0;
    return;
  }
  const deadzone = S.biteDriftDeadzoneNorm || 0.075;
  if (Math.abs(normBend) > deadzone) {
    biteDriftConsecutiveSamples++;
    if (biteDriftConsecutiveSamples >= 3 && !S.biteDriftDetected) {
      S.biteDriftDetected = true;
      bus.dispatchEvent(new CustomEvent("ae20:bite-drift", {
        detail: { active: true, norm: normBend, raw14 }
      }));
    }
  } else {
    biteDriftConsecutiveSamples = 0;
  }
}

function resetBiteDriftAlert(snoozeMs = 15000) {
  S.biteDriftDetected = false;
  biteDriftConsecutiveSamples = 0;
  biteDriftDismissedUntilTs = snoozeMs > 0 ? (Date.now() + snoozeMs) : 0;
  S.livePitchBendNorm = 0;
  midiUiDirtyBend = true;
  scheduleMidiUiFlush();
  bus.dispatchEvent(new CustomEvent("ae20:bite-drift", {
    detail: { active: false, norm: 0, raw14: 8192 }
  }));
}

function startAe20BatteryWatchdog() {
  if (batteryPollTimer) clearInterval(batteryPollTimer);
  batteryPollTimer = setInterval(() => {
    if (S.selectedOut && sysexEnabled) {
      requestAe20Setup();
    }
  }, 120000); // Poll [00 10 00 00] every 2 minutes while connected
}

function flushMidiUiFrame() {
  midiUiRafId = 0;
  if (midiUiDirtyNote) {
    midiUiDirtyNote = false;
    if (typeof updateLiveNoteDisplay === "function") {
      updateLiveNoteDisplay(S.liveMidiNote, S.liveNoteActive);
    }
  }
  if (midiUiDirtyBend) {
    midiUiDirtyBend = false;
    if (typeof updateLiveBendDisplay === "function") {
      updateLiveBendDisplay(S.livePitchBendNorm);
    }
  }
  if (midiUiDirtyLog) {
    midiUiDirtyLog = false;
    const mon = document.getElementById("midiMonitor");
    if (mon) {
      mon.innerHTML = S.midiLogs
        .map(
          (l) => `
      <div class="midi-log-line">
        <span><span class="tag">${l.text}</span> <span style="color:#a1a1a6;">(${l.port})</span></span>
        <span class="time">${l.time}</span>
      </div>`
        )
        .join("");
    }
  }
}

function scheduleMidiUiFlush() {
  if (!midiUiRafId && typeof requestAnimationFrame === "function") {
    midiUiRafId = requestAnimationFrame(flushMidiUiFrame);
  }
}

function appendMidiLog(portName, text) {
  const now = new Date();
  const timeStr = now.toTimeString().slice(0, 8);
  S.midiLogs.unshift({ time: timeStr, port: portName, text });
  if (S.midiLogs.length > 18) S.midiLogs.pop();
  midiUiDirtyLog = true;
  scheduleMidiUiFlush();
}

function handleMidiInputMessage(port, event) {
  if (!event.data || event.data.length < 2) return;

  const [status, d1, d2 = 0] = event.data;

  // Always handle Roland AE-20 SysEx replies (even if a separate foot pedal is selected as inputId)
  if (status === 0xF0) {
    handleAe20SysEx(event.data);
    return;
  }

  // Always read live Breath (CC#2/CC#11), Aftertouch (0xD0), Note On/Off, and Pitch Bend from ANY MIDI Input port
  // State-only updates here; UI renders coalesce via requestAnimationFrame (60fps, zero DOM writes in onmidimessage)
  const cmdRaw = status & 0xF0;
  if (cmdRaw === 0xB0 && (d1 === 2 || d1 === 11)) {
    updateBreathTelemetry(d2);
  } else if (cmdRaw === 0xD0) {
    // Channel Pressure / Aftertouch (some AE-20 scenes send breath via Aftertouch)
    updateBreathTelemetry(d1);
  } else if (cmdRaw === 0x90) {
    if (d2 > 0) {
      S.liveNoteActive = true;
      S.liveMidiNote = d1;
      idleBreathSinceTs = 0;
      if (S.liveBreathLevel < d2) updateBreathTelemetry(d2);
      if (typeof onSmartHarmonizerNote === "function") onSmartHarmonizerNote(d1);
      if (typeof onEwiRotatorNote === "function") onEwiRotatorNote(d1, d2);
      bus.dispatchEvent(new CustomEvent("ae20:note-on", { detail: { note: d1, velocity: d2 } }));
      midiUiDirtyNote = true;
      scheduleMidiUiFlush();
    } else {
      S.liveNoteActive = false;
      updateBreathTelemetry(0);
      midiUiDirtyNote = true;
      scheduleMidiUiFlush();
    }
  } else if (cmdRaw === 0x80) {
    S.liveNoteActive = false;
    updateBreathTelemetry(0);
    midiUiDirtyNote = true;
    scheduleMidiUiFlush();
  } else if (cmdRaw === 0xE0) {
    // Live Pitch Bend / Bite sensor (-1.0 .. +1.0)
    const raw14 = ((d2 & 0x7F) << 7) | (d1 & 0x7F);
    S.livePitchBendNorm = (raw14 - 8192) / 8192;
    evaluateBiteSensorDrift(S.livePitchBendNorm, raw14);
    midiUiDirtyBend = true;
    scheduleMidiUiFlush();
  }

  // Track Bank Select / Program Change / S1-S2 sent by AE-20 itself when user turns the dial on the instrument
  const portLower = (port.name || "").toLowerCase();
  const isAe20Port = portLower.includes("ae-20") || portLower.includes("aerophone") || portLower.includes("roland") || portLower.includes("bluetooth");
  if (isAe20Port) {
    if (cmdRaw === 0xB0 && d1 === 0) {
      liveAe20State.msb = d2;
    } else if (cmdRaw === 0xB0 && d1 === 32) {
      liveAe20State.lsb = d2;
    } else if (cmdRaw === 0xC0) {
      liveAe20State.pc = d1;
      updateLiveAe20Bar();
      if (sysexEnabled && !document.body.classList.contains("perform-mode")) {
        setTimeout(() => requestAe20SceneName(), 60);
        scheduleAutoEditorSync();
      }
    } else if (cmdRaw === 0xB0 && d1 !== 2 && d1 !== 11) {
      if (typeof detectS1S2FromCc === "function") {
        detectS1S2FromCc(d1, d2);
      }
    }
  }

  // Filter foot-controller messages by selected input port unless __ALL__
  if (S.midiConfig.inputId !== "__ALL__" && port.id !== S.midiConfig.inputId) {
    return;
  }

  const cmd = status & 0xF0;
  const ch = (status & 0x0F) + 1;

  // Ignore Real-Time / Clock / Active Sensing (0xF1+)
  if (status >= 0xF0) return;

  const isStrictlyAe20 = /(ae-20|aerophone|roland)/i.test(port.name || "");
  const cfg = ensurePedalConfigShape();

  // Avoid flooding foot-pedal log with 200Hz AE-20 Breath CC#2 / Expression CC#11 unless MIDI view is open,
  // while NEVER blocking an external Expression Pedal using CC#11!
  const isActiveExternalExpr = !isStrictlyAe20 && cmd === 0xB0 && (learningExprCc || (cfg.exprPedal.target !== "off" && d1 === cfg.exprPedal.cc));
  if (!isActiveExternalExpr && cmd === 0xB0 && (d1 === 2 || d1 === 11) && !S.learningAction && singleSwitchLearnIdx < 0 && quickLearnStep < 0) {
    const midiViewEl = document.getElementById("view-midi");
    if (!midiViewEl || midiViewEl.classList.contains("hidden")) return;
  }

  let msg = null;
  let logText = "";

  if (cmd === 0xB0) {
    msg = { type: "cc", channel: ch, number: d1, value: d2 };
    logText = `Ch ${ch} | CC #${d1} | Val ${d2}`;
  } else if (cmd === 0xC0) {
    msg = { type: "pc", channel: ch, number: d1, value: 127 };
    logText = `Ch ${ch} | PC #${d1}`;
  } else if (cmd === 0x90 && d2 > 0) {
    msg = { type: "note", channel: ch, number: d1, value: d2 };
    logText = `Ch ${ch} | Note ${formatNoteName(d1)} | Vel ${d2}`;
  } else {
    return;
  }

  appendMidiLog(port.name || "MIDI In", logText);

  // 0. Expression Pedal CC Learn & Continuous Expression Routing (ignores AE-20 Breath CC#2)
  if (learningExprCc && msg.type === "cc" && msg.number !== 2) {
    cfg.exprPedal.cc = msg.number;
    learningExprCc = false;
    const exprLearnBtn = document.getElementById("btnMvaveLearnExpr");
    if (exprLearnBtn) exprLearnBtn.textContent = "🎯 Learn CC";
    saveMidiConfig();
    renderMvavePedalboard();
    showToast(`🦶 จับคู่ Expression Pedal → CC #${msg.number} สำเร็จ!`);
    return;
  }

  if (!isStrictlyAe20 && msg.type === "cc" && msg.number === cfg.exprPedal.cc && cfg.exprPedal.target !== "off") {
    const minV = Number.isFinite(cfg.exprPedal.min) ? cfg.exprPedal.min : 0;
    const maxV = Math.max(minV + 1, Number.isFinite(cfg.exprPedal.max) ? cfg.exprPedal.max : 127);
    const norm01 = Math.max(0, Math.min(1, (msg.value - minV) / (maxV - minV)));
    const scaledCc = Math.round(norm01 * 127);
    const pct = Math.round(norm01 * 100);
    lastExprPct = pct;
    const fill = document.getElementById("mvaveExprMeterFill");
    if (fill) fill.style.width = `${pct}%`;
    if (cfg.exprPedal.target === "morph") {
      applySuperKnobMorph(pct);
      const sl = document.getElementById("superKnobSlider");
      if (sl) sl.value = String(pct);
    } else if (cfg.exprPedal.target === "wah") {
      sendSculptCc(74, scaledCc);
    } else if (cfg.exprPedal.target === "reverb") {
      sendSculptCc(91, scaledCc);
    } else if (cfg.exprPedal.target === "padvol") {
      setAmbientPadVolumeNorm(norm01);
    }
    renderPerformPedalStatusHud(false);
    return;
  }

  // 1A. Single-Switch Individual Learn ([A]..[F])
  if (singleSwitchLearnIdx >= 0 && singleSwitchLearnIdx < 6) {
    if (msg.type === "cc" && cfg.ccTriggerMode === "high" && msg.value < 64) return;
    const learnedIdx = singleSwitchLearnIdx;
    cfg.pedalSwitchMaps[learnedIdx] = {
      type: msg.type,
      channel: msg.channel,
      number: msg.number
    };
    singleSwitchLearnIdx = -1;
    saveMidiConfig();
    renderMidiSettings();
    showToast(`✓ บันทึกปุ่ม [${PEDAL_LABELS[learnedIdx]}] → ${formatMappingLabel(cfg.pedalSwitchMaps[learnedIdx])} สำเร็จ!`);
    return;
  }

  // 1B. 4-Step or 6-Step Physical Footswitch Wizard ([A] -> [B] -> [C] -> [D] [-> E -> F])
  if (quickLearnStep >= 0 && quickLearnStep < quickLearnMax) {
    if (msg.type === "cc" && cfg.ccTriggerMode === "high" && msg.value < 64) return;
    cfg.pedalSwitchMaps[quickLearnStep] = {
      type: msg.type,
      channel: msg.channel,
      number: msg.number
    };
    if (quickLearnStep < quickLearnMax - 1) {
      quickLearnStep++;
      saveMidiConfig();
      renderMidiSettings();
      showToast(`✓ ปุ่ม [${PEDAL_LABELS[quickLearnStep - 1]}] เสร็จ! • ก้าว ${quickLearnStep + 1}/${quickLearnMax}: เหยียบปุ่ม [${PEDAL_LABELS[quickLearnStep]}] ต่อเลย`);
      return;
    }
    const doneCount = quickLearnMax;
    quickLearnStep = -1;
    saveMidiConfig();
    renderMidiSettings();
    showToast(`🎉 สอนปุ่มครบ ${doneCount} ปุ่มสำเร็จ! สลับใช้ได้ครบทั้ง 4 โหมด Profile ทันที!`);
    return;
  }

  // 2. Classic Per-Action MIDI Learn
  if (S.learningAction) {
    if (msg.type === "cc" && cfg.ccTriggerMode === "high" && msg.value < 64) return;
    const actKey = S.learningAction;
    cfg.mappings[actKey] = { type: msg.type, channel: msg.channel, number: msg.number };
    S.learningAction = null;
    saveMidiConfig();
    renderMidiSettings();
    const act = getActionMeta(actKey);
    showToast(`บันทึก ${act.title} → ${formatMappingLabel(cfg.mappings[actKey])}`);
    return;
  }

  const now = Date.now();

  // 2B. Native M-VAVE CubeSuite Group 2 Support (Max group count = 2: F [C+D] -> Group 02 -> CC #24-#27):
  // • Group 02 [A] = CC#24 (Slot E: Fav Prev), [B] = CC#25 (Slot F: Fav Next)
  // • Group 02 [C] = CC#26 (Ambient Pad / Hold: Panic)
  // • Group 02 [D] = CC#27 -> 0ms Instant Tap Tempo! (Press F -> Stomp D to tap BPM -> Press E back to Group 01!)
  if (msg.type === "cc" && isMvaveCc2025PresetActive(cfg)) {
    if (msg.number >= 20 && msg.number <= 23 && msg.value >= 64 && activeHardwareGroup !== 1) {
      activeHardwareGroup = 1;
      renderPerformPedalStatusHud(false);
    } else if (msg.number >= 24 && msg.number <= 27 && msg.value >= 64 && activeHardwareGroup !== 2) {
      activeHardwareGroup = 2;
      renderPerformPedalStatusHud(false);
    }
    if (msg.number === 27) {
      if (msg.value >= 64 && now - (lastTriggerTime.g2_tap_d || 0) >= 90) {
        lastTriggerTime.g2_tap_d = now;
        handleTapTempo();
        recordPedalStompFeedback(3, "tapTempoPedal", "แตะ");
        flashPedalSlotUI(3, true);
      }
      return;
    }
    if (msg.number === 26) {
      if (msg.value >= 64 && now - (lastTriggerTime.g2_pad_c || 0) >= 180) {
        lastTriggerTime.g2_pad_c = now;
        executeMappedAction("toggleAmbientPad");
        recordPedalStompFeedback(2, "toggleAmbientPad", "แตะ");
        flashPedalSlotUI(2, true);
      }
      return;
    }
  }

  // 3. M-VAVE 6-Switch Physical Engine (A, B, C, D + E [A+B] + F [C+D], 12 Tap/Hold Commands!)
  let handledByPedalBoard = false;
  for (let i = 0; i < 6; i++) {
    const sw = cfg.pedalSwitchMaps[i];
    if (!sw) continue;
    if (sw.type !== msg.type || sw.number !== msg.number) continue;
    if (!cfg.omniMode && sw.channel !== msg.channel) continue;

    handledByPedalBoard = true;

    // Temporary Tap-Tempo Mode Armed on Switch [D] (i === 3): 0ms instant BPM tap + 3.8s auto-return!
    if (i === 3 && tapTempoArmedOnD) {
      if (msg.type === "cc" && cfg.ccTriggerMode === "high" && msg.value < 64) {
        flashPedalSlotUI(3, false);
        break;
      }
      if (now - (lastTriggerTime.armed_tap_d || 0) >= 90) {
        lastTriggerTime.armed_tap_d = now;
        handleTapTempo();
        scheduleTapTempoAutoDisarm(3800);
        recordPedalStompFeedback(3, "tapTempoPedal", "แตะ");
        flashPedalSlotUI(3, true);
      }
      break;
    }
    const tapKey = cfg.pedalSlots[i] || "none";
    const holdKey = cfg.pedalHoldSlots[i] || "none";
    const tapMeta = getActionMeta(tapKey);
    const hasHold = holdKey && holdKey !== "none";

    // Case A: Momentary CC switch (press >= 64, release < 64)
    if (msg.type === "cc" && cfg.ccTriggerMode === "high") {
      if (msg.value >= 64) {
        switchLastDownTs[i] = now;
        // Software Dual-Stomp fallback (< 110ms): [A]+[B] -> Slot E (4), [C]+[D] -> Slot F (5)
        if ((i === 0 && now - switchLastDownTs[1] < 110) || (i === 1 && now - switchLastDownTs[0] < 110)) {
          clearTimeout(switchHoldTimers[0]);
          clearTimeout(switchHoldTimers[1]);
          switchLastDownTs[0] = 0;
          switchLastDownTs[1] = 0;
          switchHoldFired[0] = true;
          switchHoldFired[1] = true;
          executeMappedAction(cfg.pedalSlots[4]);
          recordPedalStompFeedback(4, cfg.pedalSlots[4], "แตะ");
          flashPedalSlotUI(4, true);
          break;
        }
        if ((i === 2 && now - switchLastDownTs[3] < 110) || (i === 3 && now - switchLastDownTs[2] < 110)) {
          clearTimeout(switchHoldTimers[2]);
          clearTimeout(switchHoldTimers[3]);
          switchLastDownTs[2] = 0;
          switchLastDownTs[3] = 0;
          switchHoldFired[2] = true;
          switchHoldFired[3] = true;
          executeMappedAction(cfg.pedalSlots[5]);
          recordPedalStompFeedback(5, cfg.pedalSlots[5], "แตะ");
          flashPedalSlotUI(5, true);
          break;
        }

        // Direct Momentary Reverb Throw as primary action
        if (tapKey === "reverbThrow" && !hasHold) {
          setPedalReverbThrow(true, false);
          recordPedalStompFeedback(i, "reverbThrow", "แตะ");
          flashPedalSlotUI(i, true);
          break;
        }

        // Instant-tap percussion (e.g. Tambourine / Tap BPM): fire at 0ms on press, plus optional hold timer!
        if (tapMeta.instantTap || !hasHold) {
          const debounce = tapMeta.debounceMs ?? 180;
          if (now - (lastTriggerTime[`sw_${i}`] || 0) >= debounce) {
            lastTriggerTime[`sw_${i}`] = now;
            executeMappedAction(tapKey);
            recordPedalStompFeedback(i, tapKey, "แตะ");
            flashPedalSlotUI(i, true);
          }
          if (hasHold) {
            clearTimeout(switchHoldTimers[i]);
            switchHoldFired[i] = false;
            switchHoldTimers[i] = setTimeout(() => {
              switchHoldFired[i] = true;
              if (holdKey === "reverbThrow") setPedalReverbThrow(true, false);
              else executeMappedAction(holdKey);
              recordPedalStompFeedback(i, holdKey, "ค้าง");
              flashPedalSlotUI(i, true);
            }, 440);
          }
          break;
        }

        // Tap (< 350ms) vs Hold (>= 350ms)
        clearTimeout(switchHoldTimers[i]);
        switchHoldFired[i] = false;
        switchHoldTimers[i] = setTimeout(() => {
          switchHoldFired[i] = true;
          if (holdKey === "reverbThrow") setPedalReverbThrow(true, false);
          else executeMappedAction(holdKey);
          recordPedalStompFeedback(i, holdKey, "ค้าง");
          flashPedalSlotUI(i, true);
        }, 350);
      } else {
        // Foot released (Val < 64)
        clearTimeout(switchHoldTimers[i]);
        if (tapKey === "reverbThrow" && !hasHold) {
          setPedalReverbThrow(false, false);
          recordPedalStompFeedback(i, "reverbThrow", "แตะ");
        } else if (switchHoldFired[i]) {
          switchHoldFired[i] = false;
          if (holdKey === "reverbThrow") {
            setPedalReverbThrow(false, false);
            recordPedalStompFeedback(i, "reverbThrow", "ค้าง");
          }
        } else if (!tapMeta.instantTap && hasHold) {
          executeMappedAction(tapKey);
          recordPedalStompFeedback(i, tapKey, "แตะ");
        }
        flashPedalSlotUI(i, false);
      }
      break;
    }

    // Case B: Factory PC / Note / Any-value CC switch (no separate release packet)
    const prevDown = switchLastDownTs[i];
    switchLastDownTs[i] = now;
    if ((i === 0 && now - switchLastDownTs[1] < 120) || (i === 1 && now - switchLastDownTs[0] < 120)) {
      switchLastDownTs[0] = 0;
      switchLastDownTs[1] = 0;
      executeMappedAction(cfg.pedalSlots[4]);
      recordPedalStompFeedback(4, cfg.pedalSlots[4], "แตะ");
      flashPedalSlotUI(4, true);
      break;
    }
    if ((i === 2 && now - switchLastDownTs[3] < 120) || (i === 3 && now - switchLastDownTs[2] < 120)) {
      switchLastDownTs[2] = 0;
      switchLastDownTs[3] = 0;
      executeMappedAction(cfg.pedalSlots[5]);
      recordPedalStompFeedback(5, cfg.pedalSlots[5], "แตะ");
      flashPedalSlotUI(5, true);
      break;
    }
    const debounce = tapMeta.debounceMs ?? 180;
    if (now - prevDown < debounce) break;

    // Smart PC upgrade: if [D] is Solo Boost + Hold Reverb Throw, run 2-in-1 Combo automatically in PC mode!
    const executedKey = (tapKey === "soloBoost" && holdKey === "reverbThrow") ? "comboBoostThrow" : tapKey;
    executeMappedAction(executedKey);
    recordPedalStompFeedback(i, executedKey, "แตะ");
    flashPedalSlotUI(i, true);
    break;
  }

  if (handledByPedalBoard) return;

  // 4. Secondary Explicit Per-Action Mappings (full backward compatibility)
  for (const act of MAPPING_ACTIONS) {
    if (act.key === "none") continue;
    const m = cfg.mappings[act.key];
    if (!m) continue;
    if (m.type !== msg.type || m.number !== msg.number) continue;
    if (!cfg.omniMode && m.channel !== msg.channel) continue;

    if (msg.type === "cc" && cfg.ccTriggerMode === "high" && act.momentary && act.key === "reverbThrow") {
      setPedalReverbThrow(msg.value >= 64, false);
      flashPedalSlotUI(act.key, msg.value >= 64);
      continue;
    }
    if (msg.type === "cc" && cfg.ccTriggerMode === "high" && msg.value < 64) continue;

    const debounce = act.debounceMs ?? 220;
    if (now - (lastTriggerTime[act.key] || 0) < debounce) continue;
    lastTriggerTime[act.key] = now;

    executeMappedAction(act.key);
    flashPedalSlotUI(act.key, true);
  }
}

function executeMappedAction(actionKey) {
  if (!actionKey || actionKey === "none") return;
  const songs = getActiveSetlist().songs;
  if (actionKey === "sfxTambourine") {
    triggerStageSampleById("preset_tambourine");
  } else if (actionKey === "sfxWindChimes") {
    triggerStageSampleById("preset_windchimes");
  } else if (actionKey === "sfxWindChimesDown") {
    triggerStageSampleById("preset_windchimes_down");
  } else if (actionKey === "sfxCymbalSwell") {
    triggerStageSampleById("preset_cymbal");
  } else if (actionKey === "sfxAirhorn") {
    triggerStageSampleById("preset_airhorn");
  } else if (actionKey === "sfxRimshot") {
    triggerStageSampleById("preset_rimshot");
  } else if (actionKey === "sfxDrumRoll") {
    triggerStageSampleById("preset_drumroll");
  } else if (actionKey === "sfxApplause") {
    triggerStageSampleById("preset_applause");
  } else if (actionKey === "sfxCheer") {
    triggerStageSampleById("preset_cheer");
  } else if (actionKey === "toggleSmartHarm") {
    toggleSmartHarmPedal();
  } else if (actionKey === "freezeChord") {
    toggleEwiFreeze();
  } else if (actionKey === "toggleRotator") {
    toggleRotatorPedal();
  } else if (actionKey === "toggleAmbientPad") {
    toggleAmbientPadPedal();
  } else if (actionKey === "reverbThrow") {
    togglePedalReverbThrow();
  } else if (actionKey === "soloBoost") {
    togglePedalSoloBoost();
  } else if (actionKey === "comboBoostThrow") {
    togglePedalComboBoostThrow();
  } else if (actionKey === "favPrev") {
    stepFavoriteSlot(-1);
  } else if (actionKey === "favNext") {
    stepFavoriteSlot(1);
  } else if (actionKey === "nextProfile") {
    cyclePedalProfile(1);
  } else if (actionKey === "prevProfile") {
    cyclePedalProfile(-1);
  } else if (actionKey === "tapTempoPedal") {
    handleTapTempo();
  } else if (actionKey === "toggleTapTempoMode") {
    toggleTapTempoModeOnD();
  } else if (actionKey === "nextSong") {
    stepNext();
  } else if (actionKey === "prevSong") {
    stepPrev();
  } else if (actionKey === "panic") {
    sendPanic();
  } else if (actionKey === "resendPC") {
    if (songs[S.activeSongPos]) {
      const sections = getSongSections(songs[S.activeSongPos]);
      const sc = resolveSceneRef(sections[S.activeSectionPos]?.sceneRef);
      sendProgramChange(sc);
      showToast(`ส่งคำสั่ง ${sc.slotLabel} ซ้ำแล้ว`);
    }
  } else if (actionKey === "chordSolo") {
    applyChordVoicing("solo");
  } else if (actionKey === "chordMaj") {
    applyChordVoicing("maj");
  } else if (actionKey === "chordMin") {
    applyChordVoicing("min");
  } else if (actionKey === "chordDom7") {
    applyChordVoicing("dom7");
  }
}

// ============================================================================
// Web MIDI Setup + Auto-Reconnect + Real-Time Roland AE-20 SysEx Engine
// ============================================================================
const FOOT_CTRL_PORT_RE = /chocolate|footctrl|m-vave|sinco/i;
const AE20_OUTPUT_PORT_RE = /ae-20|aerophone/i;
const boundMidiInputs = new Map(); // Map<MIDIInput, Function> — guarantees 1 onmidimessage per input
let manualOutOverrideId = null;    // Preserves manual #view-midi / header MIDI Out override while connected
let lastFootCtrlConnected = false;

let sysexEnabled = false;
let ae20DevId = 0x10; // Roland default Device ID (17 -> 0x10)
let liveAe20State = { msb: 85, lsb: null, pc: null, name: "", battery: null };
S.scanAbortFlag = false;
let pendingNameResolver = null;

function isMidiPortConnected(port) {
  return !!port && port.state !== "disconnected";
}

function detachMidiInputListener(inp) {
  if (!inp) return;
  const prevFn = boundMidiInputs.get(inp);
  try { inp.onmidimessage = null; } catch (_) {}
  if (prevFn && typeof inp.removeEventListener === "function") {
    try { inp.removeEventListener("midimessage", prevFn); } catch (_) {}
  }
  boundMidiInputs.delete(inp);
}

function detachAllMidiInputListeners() {
  Array.from(boundMidiInputs.keys()).forEach((inp) => detachMidiInputListener(inp));
}

function bindSingleMidiInputListener(inp) {
  const existing = boundMidiInputs.get(inp);
  if (existing && inp.onmidimessage === existing) return;
  if (existing || inp.onmidimessage) {
    detachMidiInputListener(inp);
  }
  const handler = (e) => handleMidiInputMessage(inp, e);
  inp.onmidimessage = handler;
  boundMidiInputs.set(inp, handler);
}

async function initMIDI(silent = false) {
  if (!navigator.requestMIDIAccess) {
    if (!silent) {
      alert("เบราว์เซอร์นี้ไม่รองรับ Web MIDI\n• บน Mac/PC: ใช้ Google Chrome หรือ Edge\n• บน iPad: ใช้ Web MIDI Browser หรือ Bluefy");
    }
    return;
  }
  try {
    const prevAccess = S.midiAccess;
    let nextAccess = null;
    try {
      nextAccess = await navigator.requestMIDIAccess({ sysex: true });
      sysexEnabled = true;
    } catch (_) {
      nextAccess = await navigator.requestMIDIAccess({ sysex: false });
      sysexEnabled = false;
    }
    if (prevAccess && prevAccess !== nextAccess) {
      try { prevAccess.onstatechange = null; } catch (_) {}
      detachAllMidiInputListeners();
    }
    S.midiAccess = nextAccess;
    refreshPorts();
    S.midiAccess.onstatechange = () => {
      const wasOutConnected = !!(S.selectedOut && isMidiPortConnected(S.selectedOut));
      const wasFootConnected = lastFootCtrlConnected;
      refreshPorts();
      if (!wasOutConnected && S.selectedOut) {
        showToast(`เชื่อมต่อ ${S.selectedOut.name} อัตโนมัติแล้ว`);
      } else if (!wasFootConnected && lastFootCtrlConnected) {
        showToast("🦶 เชื่อมต่อแป้นเหยียบ FootCtrl ✓ อัตโนมัติแล้ว");
      }
    };
    if (!silent) {
      const sysexTag = sysexEnabled ? " (SysEx พร้อมอ่านชื่อจริง)" : " (MIDI ปกติ)";
      showToast(S.selectedOut ? `เชื่อมต่อ ${S.selectedOut.name}${sysexTag}` : `เชื่อมต่อ Web MIDI แล้ว${sysexTag}`);
    }
  } catch (err) {
    if (!silent) {
      alert("ไม่สามารถเข้าถึง MIDI ได้: " + err.message);
    }
  }
}

function refreshPorts() {
  if (!S.midiAccess) return;

  // 1. MIDI Outputs — Auto-attach /ae-20|aerophone/i when unbound or previous output disconnected,
  // while preserving active manual selection in #view-midi / header popover!
  const outSel = document.getElementById("midiOutSelect");
  const outSelView = document.getElementById("midiOutSelectView");
  const connectedOutputs = new Map();
  if (outSel) outSel.innerHTML = '<option value="">-- เลือก MIDI Out --</option>';
  if (outSelView) outSelView.innerHTML = '<option value="">-- เลือก MIDI Out --</option>';

  let ae20Id = "";
  let rolandId = "";
  let savedId = "";
  let firstNonPedalId = "";
  let nonPedalCount = 0;

  S.midiAccess.outputs.forEach((out) => {
    if (!isMidiPortConnected(out)) return;
    connectedOutputs.set(out.id, out);
    if (outSel) {
      const opt = document.createElement("option");
      opt.value = out.id;
      opt.textContent = out.name;
      outSel.appendChild(opt);
    }
    if (outSelView) {
      const opt2 = document.createElement("option");
      opt2.value = out.id;
      opt2.textContent = out.name;
      outSelView.appendChild(opt2);
    }

    const name = out.name || "";
    const isFootPedalOut = FOOT_CTRL_PORT_RE.test(name);
    if (!isFootPedalOut) {
      nonPedalCount++;
      if (!firstNonPedalId) firstNonPedalId = out.id;
    }
    if (S.midiConfig.lastOutName && name === S.midiConfig.lastOutName && !isFootPedalOut) {
      savedId = out.id;
    }
    if (!ae20Id && AE20_OUTPUT_PORT_RE.test(name)) {
      ae20Id = out.id;
    }
    if (!rolandId && /roland/i.test(name)) {
      rolandId = out.id;
    }
  });

  // Clear manual override if that specific manually chosen port disconnected
  if (manualOutOverrideId && !connectedOutputs.has(manualOutOverrideId)) {
    manualOutOverrideId = null;
  }

  const currentBoundId = (S.selectedOut && connectedOutputs.has(S.selectedOut.id)) ? S.selectedOut.id : "";
  let chosenOutId = "";
  if (manualOutOverrideId !== null) {
    chosenOutId = manualOutOverrideId;
  } else if (currentBoundId) {
    chosenOutId = currentBoundId;
  } else if (ae20Id) {
    chosenOutId = ae20Id;
  } else if (savedId) {
    chosenOutId = savedId;
  } else if (rolandId) {
    chosenOutId = rolandId;
  } else if (firstNonPedalId && nonPedalCount === 1) {
    chosenOutId = firstNonPedalId;
  }

  if (outSel) outSel.value = chosenOutId;
  if (outSelView) outSelView.value = chosenOutId;
  updateOut(false);

  // 2. MIDI Inputs — Cleanly detach disconnected/stale listeners, bind 1 handler per connected port,
  // auto-attach /chocolate|footctrl|m-vave|sinco/i, and update compact FootCtrl ✓ badge!
  const connectedInputs = new Map();
  S.midiAccess.inputs.forEach((inp) => {
    if (isMidiPortConnected(inp)) {
      connectedInputs.set(inp.id, inp);
    }
  });

  // Remove handlers from any previously bound input that disconnected or disappeared
  Array.from(boundMidiInputs.keys()).forEach((oldInp) => {
    if (!isMidiPortConnected(oldInp) || connectedInputs.get(oldInp.id) !== oldInp) {
      detachMidiInputListener(oldInp);
    }
  });

  const inSel = document.getElementById("midiInSelect");
  if (inSel) {
    inSel.innerHTML = '<option value="__ALL__">รับจากทุกอุปกรณ์ MIDI Input (แนะนำ)</option>';
  }
  const matchedFootInputs = [];
  let reconnectedSavedInId = "";

  connectedInputs.forEach((inp) => {
    if (inSel) {
      const opt = document.createElement("option");
      opt.value = inp.id;
      opt.textContent = inp.name;
      inSel.appendChild(opt);
    }
    bindSingleMidiInputListener(inp);

    const name = inp.name || "";
    if (FOOT_CTRL_PORT_RE.test(name)) {
      matchedFootInputs.push(inp);
    }
    if (S.midiConfig.lastInName && name === S.midiConfig.lastInName && !reconnectedSavedInId) {
      reconnectedSavedInId = inp.id;
    }
  });

  let nextInId = S.midiConfig.inputId || "__ALL__";
  if (nextInId !== "__ALL__") {
    if (connectedInputs.has(nextInId)) {
      // Keep active manual selection
    } else if (reconnectedSavedInId) {
      // Re-attach same named device if BLE/Bluefy assigned a new port ID on reconnect
      nextInId = reconnectedSavedInId;
      S.midiConfig.inputId = nextInId;
      saveMidiConfig();
    } else if (matchedFootInputs.length > 0) {
      // Previous manual port disconnected -> auto-attach detected FootCtrl input
      nextInId = matchedFootInputs[0].id;
      S.midiConfig.inputId = nextInId;
      saveMidiConfig();
    } else {
      // Fallback to __ALL__ so inputs never stay muted on a disconnected ID
      nextInId = "__ALL__";
      S.midiConfig.inputId = "__ALL__";
      saveMidiConfig();
    }
  }
  if (inSel) inSel.value = nextInId;

  // Compact FootCtrl ✓ Connected Badge in MIDI Status Bar
  const hasFootCtrl = matchedFootInputs.length > 0;
  lastFootCtrlConnected = hasFootCtrl;
  const footBadge = document.getElementById("footCtrlStatusBadge");
  if (footBadge) {
    footBadge.classList.toggle("hidden", !hasFootCtrl);
    footBadge.textContent = "FootCtrl ✓";
    footBadge.title = hasFootCtrl
      ? `แป้นเหยียบเชื่อมต่อพร้อมใช้งาน: ${matchedFootInputs.map((p) => p.name).join(", ")}`
      : "ยังไม่ได้เชื่อมต่อแป้นเหยียบไร้สาย";
  }
}

function updateOut(isManual = false, sourceSelectId = "midiOutSelect") {
  const srcEl = document.getElementById(sourceSelectId) || document.getElementById("midiOutSelect");
  const id = srcEl ? srcEl.value : "";
  const outSel = document.getElementById("midiOutSelect");
  const outSelView = document.getElementById("midiOutSelectView");
  if (outSel && outSel.value !== id) outSel.value = id;
  if (outSelView && outSelView.value !== id) outSelView.value = id;

  if (isManual === true) {
    manualOutOverrideId = id;
  }

  const candidate = id && S.midiAccess ? S.midiAccess.outputs.get(id) : null;
  S.selectedOut = isMidiPortConnected(candidate) ? candidate : null;
  if (S.selectedOut && S.selectedOut.name && (isManual === true || !FOOT_CTRL_PORT_RE.test(S.selectedOut.name))) {
    S.midiConfig.lastOutName = S.selectedOut.name;
    saveMidiConfig();
  }
  document.getElementById("midiDot").classList.toggle("ok", !!S.selectedOut);
  const connBtn = document.getElementById("btnConnect");
  if (connBtn) connBtn.classList.toggle("connected", !!S.selectedOut);
  document.getElementById("midiText").textContent = S.selectedOut
    ? S.selectedOut.name.replace(/^Roland\s+/i, "")
    : "เชื่อมต่อ AE-20";
  const banner = document.getElementById("midiQuickBanner");
  if (banner) {
    banner.classList.toggle("hidden", !!S.selectedOut);
  }
  const liveBar = document.getElementById("ae20LiveBar");
  if (liveBar) {
    liveBar.classList.toggle("hidden", !S.selectedOut);
  }
  if (typeof renderMiniHud === "function") {
    renderMiniHud();
  }
  if (S.selectedOut && sysexEnabled) {
    enableAe20LiveSync();
  } else if (S.selectedOut) {
    document.getElementById("liveAe20Name").textContent = "เชื่อมต่อแล้ว (เบราว์เซอร์ไม่ได้เปิดสิทธิ์ SysEx)";
  }
}

// --- Roland AE-20 SysEx Helpers (Model ID: 00 00 00 7D) ---
function rolandChecksum(bytes) {
  let sum = 0;
  for (let i = 0; i < bytes.length; i++) sum += bytes[i];
  return (128 - (sum % 128)) & 0x7F;
}

function sendAe20RQ1(addr4, size4) {
  if (!S.selectedOut || !sysexEnabled) return false;
  const payload = [...addr4, ...size4];
  const sum = rolandChecksum(payload);
  S.selectedOut.send([0xF0, 0x41, ae20DevId, 0x00, 0x00, 0x00, 0x7D, 0x11, ...payload, sum, 0xF7]);
  return true;
}

function sendAe20DT1(addr4, dataBytes) {
  if (!S.selectedOut || !sysexEnabled) return false;
  const payload = [...addr4, ...dataBytes];
  const sum = rolandChecksum(payload);
  S.selectedOut.send([0xF0, 0x41, ae20DevId, 0x00, 0x00, 0x00, 0x7D, 0x12, ...payload, sum, 0xF7]);
  return true;
}

function requestAe20Setup() {
  // [Setup] 00 10 00 00, size 8 bytes: MSB, LSB, PC, Fav, res, res, Battery, TxEdit
  sendAe20RQ1([0x00, 0x10, 0x00, 0x00], [0x00, 0x00, 0x00, 0x08]);
}

function requestAe20SceneName() {
  // [Temporary Scene Common] 01 00 00 00, size 16 bytes: NAME 1..16
  sendAe20RQ1([0x01, 0x00, 0x00, 0x00], [0x00, 0x00, 0x00, 0x10]);
}

function requestAe20MasterFxLevels() {
  if (!S.selectedOut || !sysexEnabled) return;
  sendAe20RQ1([0x01, 0x00, 0x72, 0x00], [0x00, 0x00, 0x00, 0x03]); // Reverb
  setTimeout(() => sendAe20RQ1([0x01, 0x00, 0x71, 0x00], [0x00, 0x00, 0x00, 0x03]), 35); // Delay
  setTimeout(() => sendAe20RQ1([0x01, 0x00, 0x70, 0x00], [0x00, 0x00, 0x00, 0x03]), 70); // Chorus
}

function enableAe20LiveSync() {
  if (!S.selectedOut || !sysexEnabled) return;
  // Turn ON Transmit Edit Data (00 10 00 07 = 1) so AE-20 pushes live changes
  sendAe20DT1([0x00, 0x10, 0x00, 0x07], [0x01]);
  setTimeout(() => requestAe20Setup(), 40);
  setTimeout(() => requestAe20SceneName(), 110);
  setTimeout(() => sendAe20RQ1([0x00, 0x00, 0x00, 0x77], [0x00, 0x00, 0x00, 0x01]), 170);
  setTimeout(() => requestAe20MasterFxLevels(), 230);
  startAe20BatteryWatchdog();
}

function formatAe20LiveSlot(msb, lsb, pc) {
  if (msb === 85 && lsb !== null && pc !== null) {
    if (lsb >= 0 && lsb <= 11) {
      return `U${String(lsb + 1).padStart(2, "0")}-${String(pc + 1).padStart(2, "0")}`;
    }
    if (lsb >= 64 && lsb <= 75) {
      return `P${String(lsb - 63).padStart(2, "0")}-${String(pc + 1).padStart(2, "0")}`;
    }
  }
  return pc !== null ? `PC ${pc}` : "--";
}

function updateLiveAe20Bar() {
  const slotEl = document.getElementById("liveAe20Slot");
  const nameEl = document.getElementById("liveAe20Name");
  const midiEl = document.getElementById("liveAe20Midi");
  const batEl = document.getElementById("liveAe20Battery");
  if (!slotEl || !nameEl) return;

  const slotLabel = formatAe20LiveSlot(liveAe20State.msb, liveAe20State.lsb, liveAe20State.pc);
  slotEl.textContent = slotLabel;
  nameEl.textContent = liveAe20State.name || "แตะ 'อ่านเสียงปัจจุบัน' เพื่อซิงก์จากเครื่อง";
  midiEl.textContent =
    liveAe20State.lsb !== null && liveAe20State.pc !== null
      ? `(MSB:${liveAe20State.msb} LSB:${liveAe20State.lsb} PC:${liveAe20State.pc})`
      : "";

  if (liveAe20State.battery !== null && batEl) {
    batEl.textContent = `🔋 ${liveAe20State.battery}/4`;
    batEl.classList.remove("hidden");
  }
  if (liveAe20State.battery !== null && liveAe20State.battery !== undefined) {
    const b = liveAe20State.battery;
    const tier = b <= 0 ? "critical" : b <= 2 ? "low" : "normal";
    if (tier === "critical" && lastWarnedBatteryTier !== "critical") {
      lastWarnedBatteryTier = "critical";
      showToast("🔴 แบตเตอรี่ AE-20 ต่ำวิกฤต! เตรียมเปลี่ยนถ่าน AA Ni-MH หรือต่อไฟ USB");
    } else if (tier === "low" && lastWarnedBatteryTier === "normal") {
      lastWarnedBatteryTier = "low";
      showToast(`🟡 แบตเตอรี่ AE-20 เริ่มต่ำ (${b}/4 ขีด)`);
    } else if (tier === "normal") {
      lastWarnedBatteryTier = "normal";
    }
    bus.dispatchEvent(new CustomEvent("ae20:battery", { detail: { battery: b, tier } }));
  }
  if (typeof renderMiniHud === "function") {
    if (liveAe20State.name) hudState.name = liveAe20State.name;
    if (slotLabel && slotLabel !== "--") hudState.slot = slotLabel;
    hudState.battery = liveAe20State.battery;
    renderMiniHud();
  }
}

function handleAe20SysEx(bytes) {
  // Check Roland AE-30/AE-20 DT1 header: F0 41 dev 00 00 00 7D 12 aa bb cc dd ... sum F7
  if (bytes.length < 14) return;
  if (
    bytes[0] !== 0xF0 ||
    bytes[1] !== 0x41 ||
    bytes[3] !== 0x00 ||
    bytes[4] !== 0x00 ||
    bytes[5] !== 0x00 ||
    bytes[6] !== 0x7D ||
    bytes[7] !== 0x12
  ) {
    return;
  }

  ae20DevId = bytes[2];
  const a0 = bytes[8], a1 = bytes[9], a2 = bytes[10], a3 = bytes[11];
  const dataBytes = bytes.slice(12, bytes.length - 2); // strip checksum & F7

  // 0. [System Common] 00 00 00 77 -> System Transpose (59..70 = -5..+6)
  if (a0 === 0x00 && a1 === 0x00 && a2 === 0x00 && a3 === 0x77 && dataBytes.length >= 1) {
    if (typeof syncTransposeFromAe20 === "function") {
      syncTransposeFromAe20(dataBytes[0] - 64);
    }
    return;
  }

  // 0b. [System Common] 00 00 00 3E..42 -> Breath Curve (3E), Bite Control Mode (41), Bite Sense (42)
  if (a0 === 0x00 && a1 === 0x00 && a2 === 0x00 && a3 >= 0x3E && a3 <= 0x42 && dataBytes.length >= 1) {
    if (typeof onBreathBiteSysEx === "function") {
      onBreathBiteSysEx(a3, dataBytes);
    }
    return;
  }

  // 1. [Setup] 00 10 00 xx
  if (a0 === 0x00 && a1 === 0x10 && a2 === 0x00) {
    let sceneChanged = false;
    for (let i = 0; i < dataBytes.length; i++) {
      const offset = a3 + i;
      const val = dataBytes[i];
      if (offset === 0x00) { liveAe20State.msb = val; sceneChanged = true; }
      else if (offset === 0x01) { liveAe20State.lsb = val; sceneChanged = true; }
      else if (offset === 0x02) { liveAe20State.pc = val; sceneChanged = true; }
      else if (offset === 0x06) { liveAe20State.battery = val; }
      else if (offset === 0x11 && typeof syncHudFromSetupSwitch === "function") { syncHudFromSetupSwitch("drone", !!val); }
      else if (offset === 0x12 && typeof syncHudFromSetupSwitch === "function") { syncHudFromSetupSwitch("harmony", !!val); }
    }
    updateLiveAe20Bar();
    bus.dispatchEvent(new CustomEvent("ae20:setup", { detail: { ...liveAe20State } }));
    if (sceneChanged && !pendingNameResolver) {
      setTimeout(() => requestAe20SceneName(), 35);
      scheduleAutoEditorSync();
    }
    return;
  }

  // 2. [Temporary Scene Common] 01 00 00 00 -> 16 ASCII bytes Scene Name
  if (a0 === 0x01 && a1 === 0x00 && a2 === 0x00 && a3 === 0x00 && dataBytes.length >= 16) {
    let nm = "";
    for (let i = 0; i < 16; i++) {
      const code = dataBytes[i];
      if (code >= 32 && code <= 126) nm += String.fromCharCode(code);
    }
    nm = nm.trim();
    liveAe20State.name = nm || "(ไม่มีชื่อ)";
    updateLiveAe20Bar();

    // Also auto-update userSceneNames if currently on a User Bank (LSB 0..11)
    if (liveAe20State.msb === 85 && liveAe20State.lsb >= 0 && liveAe20State.lsb <= 11 && liveAe20State.pc !== null) {
      const idx = liveAe20State.lsb * 50 + liveAe20State.pc;
      if (nm && nm !== "INIT SCENE") {
        userSceneNames[String(idx)] = nm;
        saveUserSceneNames();
      }
    }

    if (pendingNameResolver) {
      const fn = pendingNameResolver;
      pendingNameResolver = null;
      fn(nm);
    }

    // If full Scene Common (28+ bytes) arrived, sync Scene Editor Common fields
    if (dataBytes.length >= 28 && typeof onEditorCommonSysEx === "function") {
      onEditorCommonSysEx(nm, dataBytes);
    }
    return;
  }

  // 3. [S1 / S2 Button Assign] 01 00 01 00 (S1) or 01 00 02 00 (S2)
  if (a0 === 0x01 && a1 === 0x00 && (a2 === 0x01 || a2 === 0x02) && a3 === 0x00 && dataBytes.length >= 7) {
    if (typeof onEditorAssignSysEx === "function") {
      onEditorAssignSysEx(a2 === 0x01 ? "s1" : "s2", dataBytes);
    }
    return;
  }

  // 4. [Scene Part 1..4] 01 00 30..33 00 -> Sync 4-Part Layer Editor
  if (a0 === 0x01 && a1 === 0x00 && a2 >= 0x30 && a2 <= 0x33 && a3 === 0x00 && dataBytes.length >= 31) {
    const partIdx = a2 - 0x30;
    if (typeof onEditorPartSysEx === "function") {
      onEditorPartSysEx(partIdx, dataBytes);
    }
    return;
  }

  // 5. [Scene Part 1..4 Rx S1/S2] 01 00 30..33 48 (2 bytes: Rx S1, Rx S2)
  if (a0 === 0x01 && a1 === 0x00 && a2 >= 0x30 && a2 <= 0x33 && a3 === 0x48 && dataBytes.length >= 2) {
    const partIdx = a2 - 0x30;
    if (typeof onEditorPartRxSysEx === "function") {
      onEditorPartRxSysEx(partIdx, dataBytes[0], dataBytes[1]);
    }
    return;
  }

  // 5b. [Scene Part 1..4 X-Fade] 01 00 30..33 59 (5 bytes: Low, Up, FadeLow, FadeUp, Pos)
  if (a0 === 0x01 && a1 === 0x00 && a2 >= 0x30 && a2 <= 0x33 && a3 === 0x59 && dataBytes.length >= 5) {
    const partIdx = a2 - 0x30;
    if (S.editorState.parts[partIdx]) {
      S.editorState.parts[partIdx].xfLow = clampMidi7(dataBytes[0]);
      S.editorState.parts[partIdx].xfUp = clampMidi7(dataBytes[1]);
      S.editorState.parts[partIdx].xfFadeLow = clampMidi7(dataBytes[2]);
      S.editorState.parts[partIdx].xfFadeUp = clampMidi7(dataBytes[3]);
      S.editorState.parts[partIdx].xfPos = clampMidi7(dataBytes[4]);
      renderEditorPartsUI();
    }
    return;
  }

  // 6. [Part EQ 1..4] 01 00 40..43 00 (4 bytes: Input, Low, Mid, High; 64 = 0 dB)
  if (a0 === 0x01 && a1 === 0x00 && a2 >= 0x40 && a2 <= 0x43 && a3 === 0x00 && dataBytes.length >= 4) {
    const partIdx = a2 - 0x40;
    if (typeof onEditorPartEqSysEx === "function") {
      onEditorPartEqSysEx(partIdx, dataBytes);
    }
    return;
  }

  // 7. [Master FX] 01 00 70 (Chorus), 71 (Delay), 72 (Reverb) — 3 bytes: Sw, Type, Level
  if (a0 === 0x01 && a1 === 0x00 && a2 >= 0x70 && a2 <= 0x72 && a3 === 0x00 && dataBytes.length >= 3) {
    if (typeof onEditorMasterFxSysEx === "function") {
      onEditorMasterFxSysEx(a2, dataBytes);
    }
  }
}

function captureLiveAe20ToFavorite() {
  if (!S.selectedOut) {
    showToast("ยังไม่ได้เชื่อมต่อ AE-20");
    return;
  }
  if (liveAe20State.lsb === null || liveAe20State.pc === null) {
    requestAe20Setup();
    setTimeout(() => requestAe20SceneName(), 60);
    showToast("กำลังอ่านข้อมูลเสียงจาก AE-20 กรุณากดอีกครั้งใน 1 วินาที");
    return;
  }

  const slotLabel = formatAe20LiveSlot(liveAe20State.msb, liveAe20State.lsb, liveAe20State.pc);
  const name = liveAe20State.name || slotLabel;
  const isPreset = liveAe20State.msb === 85 && liveAe20State.lsb >= 64 && liveAe20State.lsb <= 75;
  const isUser = liveAe20State.msb === 85 && liveAe20State.lsb >= 0 && liveAe20State.lsb <= 11;

  const page = getActiveFavPage();
  let targetIdx = page.slots.findIndex((s) => s === null);
  if (targetIdx === -1) {
    page.slots.push(null);
    targetIdx = page.slots.length - 1;
  }

  page.slots[targetIdx] = {
    sourceType: isPreset ? "preset" : isUser ? "user" : "custom",
    presetCat: isPreset ? (liveAe20State.lsb - 63) : undefined,
    presetNo: isPreset ? (liveAe20State.pc + 1) : undefined,
    userBank: isUser ? (liveAe20State.lsb + 1) : undefined,
    userNum: isUser ? (liveAe20State.pc + 1) : undefined,
    name,
    note: `Captured Live (${slotLabel})`,
    slotLabel,
    msb: liveAe20State.msb,
    lsb: liveAe20State.lsb,
    pc: liveAe20State.pc,
    color: isPreset ? "blue" : "green"
  };

  saveFavoritesState();
  renderFavorites();
  showToast(`★ บันทึก "${name}" (${slotLabel}) ลง ${page.name} ช่อง #${targetIdx + 1} แล้ว`);
}

function sleepMs(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function waitForAe20SceneName(timeoutMs = 320) {
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      pendingNameResolver = null;
      resolve(null);
    }, timeoutMs);
    pendingNameResolver = (nm) => {
      clearTimeout(timer);
      resolve(nm);
    };
    requestAe20SceneName();
  });
}

// Real-Time Hardware Bank Scanner via SysEx
async function scanAe20BankRealTime() {
  if (!S.selectedOut) {
    showToast("กรุณาเชื่อมต่อ AE-20 ก่อนสแกน");
    return;
  }
  if (!sysexEnabled) {
    alert("เบราว์เซอร์นี้ไม่ได้เปิดสิทธิ์ MIDI SysEx จึงไม่สามารถสแกนอ่านชื่อจากเครื่องได้\n(แนะนำให้ใช้ Google Chrome บน Mac/PC หรือโหลดรายชื่อจากไฟล์ .SVD แทน)");
    return;
  }

  const catFilter = document.getElementById("allScenesCat").value;
  let targets = [];
  let labelDesc = "";

  if (catFilter.startsWith("U")) {
    const bank = parseInt(catFilter.slice(1), 10);
    labelDesc = `User Bank U${String(bank).padStart(2, "0")} (50 ช่อง)`;
    for (let n = 1; n <= 50; n++) {
      targets.push({ kind: "user", bank, num: n, msb: 85, lsb: bank - 1, pc: n - 1, slotLabel: `U${String(bank).padStart(2, "0")}-${String(n).padStart(2, "0")}` });
    }
  } else if (catFilter.startsWith("P")) {
    const catNum = parseInt(catFilter.slice(1), 10);
    const items = FACTORY_PRESETS.filter((p) => p.catNum === catNum);
    labelDesc = `Preset หมวด P${String(catNum).padStart(2, "0")} (${items.length} ช่อง)`;
    items.forEach((p) => {
      targets.push({ kind: "preset", presetRef: p, msb: p.msb, lsb: p.lsb, pc: p.pc, slotLabel: p.slotLabel });
    });
  } else {
    // Ask which User Bank to scan (1..12) so it's fast (~3-4 seconds per bank!)
    const bankInput = prompt("ระบุหมายเลข User Bank ที่ต้องการสแกนชื่อจริงจาก AE-20 (1–12)\nหรือเลือกหมวด Preset จากช่องกรองก่อนกดสแกน:", "5");
    if (!bankInput) return;
    const bank = Math.max(1, Math.min(12, parseInt(bankInput, 10) || 1));
    labelDesc = `User Bank U${String(bank).padStart(2, "0")} (50 ช่อง)`;
    for (let n = 1; n <= 50; n++) {
      targets.push({ kind: "user", bank, num: n, msb: 85, lsb: bank - 1, pc: n - 1, slotLabel: `U${String(bank).padStart(2, "0")}-${String(n).padStart(2, "0")}` });
    }
  }

  S.scanAbortFlag = false;
  const statusBar = document.getElementById("scanStatusBar");
  const statusText = document.getElementById("scanStatusText");
  statusBar.classList.remove("hidden");

  let updated = 0;
  for (let i = 0; i < targets.length; i++) {
    if (S.scanAbortFlag) break;
    const t = targets[i];
    statusText.textContent = `กำลังสแกน ${labelDesc} — ${t.slotLabel} (${i + 1}/${targets.length})...`;

    sendProgramChange({ msb: t.msb, lsb: t.lsb, pc: t.pc });
    await sleepMs(45);
    const realName = await waitForAe20SceneName(320);

    if (realName !== null) {
      if (t.kind === "user") {
        const idx = (t.bank - 1) * 50 + (t.num - 1);
        if (realName && realName !== "INIT SCENE") {
          userSceneNames[String(idx)] = realName;
          updated++;
        } else {
          delete userSceneNames[String(idx)];
        }
      } else if (t.kind === "preset" && t.presetRef && realName) {
        t.presetRef.name = realName;
        updated++;
      }
    }
  }

  statusBar.classList.add("hidden");
  saveUserSceneNames();
  populateUserNumDropdown();
  renderAllScenes();
  showToast(
    S.scanAbortFlag
      ? `หยุดสแกนแล้ว (อัปเดตไป ${updated} เสียง)`
      : `สแกน ${labelDesc} สำเร็จ! อ่านชื่อจริงจากเครื่องได้ ${updated} เสียง`
  );
}


function getMidiDiagnosticState() {
  const outputs = S.midiAccess
    ? Array.from(S.midiAccess.outputs.values()).filter(isMidiPortConnected).map((o) => o.name)
    : [];
  const inputs = S.midiAccess
    ? Array.from(S.midiAccess.inputs.values()).filter(isMidiPortConnected).map((i) => i.name)
    : [];
  return {
    supported: !!navigator.requestMIDIAccess,
    connected: !!S.selectedOut,
    footCtrlConnected: !!lastFootCtrlConnected,
    boundInputListenerCount: boundMidiInputs.size,
    sysexEnabled: !!sysexEnabled,
    portName: S.selectedOut ? S.selectedOut.name : "",
    outputs,
    inputs,
    battery: liveAe20State.battery,
    liveState: { ...liveAe20State }
  };
}

function pingAe20SysEx(timeoutMs = 1500) {
  return new Promise((resolve) => {
    if (!S.selectedOut) {
      return resolve({ ok: false, reason: "ยังไม่ได้เชื่อมต่อพอร์ต MIDI ของ AE-20" });
    }
    if (!sysexEnabled) {
      return resolve({ ok: false, reason: "ยังไม่ได้รับสิทธิ์ SysEx (กรุณาเชื่อมต่อใหม่และกดอนุญาต SysEx)" });
    }
    const t0 = performance.now();
    let done = false;
    const onSetup = (ev) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      const latencyMs = Math.max(1, Math.round(performance.now() - t0));
      resolve({ ok: true, latencyMs, battery: ev.detail?.battery ?? liveAe20State.battery, state: ev.detail || { ...liveAe20State } });
    };
    const timer = setTimeout(() => {
      if (done) return;
      done = true;
      bus.removeEventListener("ae20:setup", onSetup);
      resolve({ ok: false, reason: `ไม่พบสัญญาณตอบกลับจาก AE-20 ภายใน ${timeoutMs} ms (เช็กสาย USB / BLE MIDI)` });
    }, timeoutMs);
    bus.addEventListener("ae20:setup", onSetup, { once: true });
    sendAe20RQ1([0x00, 0x10, 0x00, 0x00], [0x00, 0x00, 0x00, 0x08]);
  });
}

function sendAllSoundOffCC120() {
  if (S.selectedOut) {
    for (let ch = 0; ch < 16; ch++) {
      S.selectedOut.send([0xB0 + ch, 120, 0]); // All Sound Off (CC#120)
      S.selectedOut.send([0xB0 + ch, 123, 0]); // All Notes Off (CC#123)
      S.selectedOut.send([0xB0 + ch, 64, 0]);  // Sustain Off
    }
    appendMidiLog("TX", "All Sound Off (CC#120) + All Notes Off (Ch 1-16)");
  }
  sendPanic();
}

// Console / Automated Test Simulation Helpers for Phase 2 Telemetry
if (typeof window !== "undefined") {
  window.__AE20_TEST = {
    mockBreath(ccVal = 0) {
      updateBreathTelemetry(ccVal);
      return { raw: S.liveBreathLevel, ema: S.breathNormEma };
    },
    mockPitchBend(raw14 = 8192, forceIdle = false) {
      if (forceIdle) {
        S.liveBreathLevel = 0;
        S.liveNoteActive = false;
        idleBreathSinceTs = Date.now() - 2000;
        biteDriftDismissedUntilTs = 0;
      }
      S.livePitchBendNorm = (raw14 - 8192) / 8192;
      evaluateBiteSensorDrift(S.livePitchBendNorm, raw14);
      midiUiDirtyBend = true;
      scheduleMidiUiFlush();
      return { norm: S.livePitchBendNorm, drift: S.biteDriftDetected };
    },
    mockBattery(level = 4) {
      const payload = [0x55, 0x00, 0x00, 0x00, 0x00, 0x00, Math.max(0, Math.min(4, level | 0)), 0x01];
      const addr = [0x00, 0x10, 0x00, 0x00];
      const sum = rolandChecksum([...addr, ...payload]);
      handleAe20SysEx(new Uint8Array([0xF0, 0x41, ae20DevId, 0x00, 0x00, 0x00, 0x7D, 0x12, ...addr, ...payload, sum, 0xF7]));
      return { battery: liveAe20State.battery };
    },
    resetBiteDrift: () => resetBiteDriftAlert(0)
  };
}

// ============================================================================
// Phase 4: Precision Drift-Compensated MIDI Clock Out (0xF8, 24 PPQN)
// ============================================================================
const midiClockState = {
  enabled: false,
  bpm: 120,
  targetMode: "selected", // "selected" (AE-20 out) | "all" (broadcast all MIDI outputs)
  sendTransport: false,   // optional 0xFA Start / 0xFC Stop
  timerId: null,
  nextTickTime: 0,
  tickCount: 0,
  sentTimestamps: []      // rolling window of last 96 tick timestamps for diagnostics/tests
};

function getMidiClockTargets() {
  if (midiClockState.targetMode === "all" && S.midiAccess) {
    return Array.from(S.midiAccess.outputs.values());
  }
  return S.selectedOut ? [S.selectedOut] : [];
}

function sendClockByteToTargets(byteVal, timestampMs) {
  const targets = getMidiClockTargets();
  for (const out of targets) {
    try {
      if (typeof timestampMs === "number") out.send([byteVal], timestampMs);
      else out.send([byteVal]);
    } catch (_) {
      try { out.send([byteVal]); } catch (__) {}
    }
  }
}

function midiClockLookaheadStep() {
  if (!midiClockState.enabled) return;
  const now = performance.now();
  const LOOKAHEAD_MS = 45;
  const tickIntervalMs = 60000 / (Math.max(40, Math.min(240, midiClockState.bpm)) * 24);

  // Guard against background tab suspension (>250ms behind): snap cleanly without burst
  if (now - midiClockState.nextTickTime > 250) {
    midiClockState.nextTickTime = now;
  }

  while (midiClockState.nextTickTime <= now + LOOKAHEAD_MS) {
    const t = midiClockState.nextTickTime;
    sendClockByteToTargets(0xF8, t);
    midiClockState.sentTimestamps.push(t);
    if (midiClockState.sentTimestamps.length > 96) midiClockState.sentTimestamps.shift();

    if (midiClockState.tickCount % 24 === 0) {
      const delayMs = Math.max(0, t - now);
      setTimeout(() => {
        if (midiClockState.enabled) {
          bus.dispatchEvent(new CustomEvent("clock:beat", { detail: { bpm: midiClockState.bpm, tick: midiClockState.tickCount } }));
        }
      }, delayMs);
    }
    midiClockState.tickCount++;
    midiClockState.nextTickTime += tickIntervalMs;
  }
}

function startMidiClockOut(bpm) {
  if (Number.isFinite(Number(bpm)) && Number(bpm) >= 40 && Number(bpm) <= 240) {
    midiClockState.bpm = Math.round(Number(bpm));
  } else if (S.activeBpm >= 40 && S.activeBpm <= 240) {
    midiClockState.bpm = S.activeBpm;
  }
  if (midiClockState.timerId) clearInterval(midiClockState.timerId);
  midiClockState.enabled = true;
  midiClockState.tickCount = 0;
  midiClockState.sentTimestamps = [];
  midiClockState.nextTickTime = performance.now();
  if (midiClockState.sendTransport) {
    sendClockByteToTargets(0xFA); // MIDI Start (only when explicitly enabled)
  }
  midiClockLookaheadStep();
  midiClockState.timerId = setInterval(midiClockLookaheadStep, 15);
  bus.dispatchEvent(new CustomEvent("clock:state", { detail: { enabled: true, bpm: midiClockState.bpm } }));
}

function stopMidiClockOut() {
  if (midiClockState.timerId) {
    clearInterval(midiClockState.timerId);
    midiClockState.timerId = null;
  }
  const wasEnabled = midiClockState.enabled;
  midiClockState.enabled = false;
  if (wasEnabled && midiClockState.sendTransport) {
    sendClockByteToTargets(0xFC); // MIDI Stop (only when explicitly enabled)
  }
  bus.dispatchEvent(new CustomEvent("clock:state", { detail: { enabled: false, bpm: midiClockState.bpm } }));
}

function setMidiClockBpm(bpm) {
  const clean = Math.max(40, Math.min(240, Math.round(Number(bpm) || 120)));
  midiClockState.bpm = clean;
  if (midiClockState.enabled) {
    bus.dispatchEvent(new CustomEvent("clock:state", { detail: { enabled: true, bpm: clean } }));
  }
}

export { applyMvaveChocolatePlusPreset, applyPedalProfile, captureLiveAe20ToFavorite, cyclePedalProfile, enableAe20LiveSync, executeMappedAction, getDefaultTransposeForScene, getMidiDiagnosticState, handleAe20SysEx, handleMidiInputMessage, initMIDI, isMvaveCc2025PresetActive, liveAe20State, midiClockState, pendingNameResolver, pingAe20SysEx, refreshPorts, renderMidiSettings, renderOnStagePedalStrip, resetBiteDriftAlert, rolandChecksum, scanAe20BankRealTime, sendAe20DT1, sendAe20RQ1, sendAllSoundOffCC120, sendControlChange, sendPanic, sendProgramChange, setMidiClockBpm, setTapTempoModeOnD, sleepMs, startAe20BatteryWatchdog, startMidiClockOut, stopMidiClockOut, sysexEnabled, toggleTapTempoModeOnD, updateBreathTelemetry, updateOut };
