// AE-20 Live Stage & Studio Suite — Module: js/ai-copilot.js
import { S, bus } from "./state.js";
import { SCENES_U05, STORAGE_KEYS, clampSceneIdx, clone, loadStudioState, sanitizeExportObject, saveStudioState, showToast } from "./state.js";
import { AE20_QUICK_TONES, clampMidi7, customPatches, favGroupView, findFactoryTone, getActiveFavPage, loadFavoritesState, pushFullEditorToAe20, renderEditorCommonUI, renderEditorPartsUI, renderEditorS1S2UI, renderFavorites, renderMixerConsole, saveFavoritesState } from "./library-editor.js";
import { sendAe20DT1, sendProgramChange, sysexEnabled } from "./midi-sysex.js";
import { BITE_MODE_LABELS, BREATH_CURVE_LABELS, SNAP_STORAGE_KEY, activeChordId, applyChordVoicing, applyTranspose, breathBiteState, editorSnapA, formatTransposeBadge, hudState, renderBreathCurveSvg, renderMasterFxUI, renderSetlist, resolveSceneRef, snapshotEditorA } from "./stage-setlist.js";
// ============================================================================
// AI Assistant Chatbot (Gemini + Claude with Live AE-20 MIDI/SysEx Actions)
// ============================================================================
const AI_STORAGE_KEY = "ae20_u05_ai_config_v1";
const AI_MODELS = {
  gemini: [
    { id: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash Lite (แนะนำ • เร็วมาก / Free Tier)" },
    { id: "gemini-4-hydrogen", label: "Gemini 4 Hydrogen (สมดุล • Paid Tier)" },
    { id: "gemini-4-neon", label: "Gemini 4 Neon (ฉลาดสุด • Paid Tier)" }
  ],
  claude: [
    { id: "claude-sonnet-5-5", label: "Claude Sonnet 5.5 (แนะนำ • สมดุล)" },
    { id: "claude-haiku-5-5", label: "Claude Haiku 5.5 (เร็วมาก)" }
  ]
};

let aiConfig = loadAiConfig();
let aiHistory = []; // { role: "user"|"assistant", text: string, actions?: [], applied?: boolean }
let aiGeminiLastInteractionId = null; // Server-side stateful thread ID for Gemini Interactions API
let aiBusy = false;

function loadAiConfig() {
  try {
    const saved = JSON.parse(localStorage.getItem(AI_STORAGE_KEY) || "null");
    if (saved) {
      let model = saved.model || "gemini-3.5-flash-lite";
      // Auto-migrate legacy / deprecated Gemini & Claude models
      if (/^gemini-(1\.5|2\.0|2\.5|3\.5-flash$)/.test(model)) {
        model = "gemini-3.5-flash-lite";
      } else if (/^claude-(3|sonnet-4-20250514)/.test(model)) {
        model = "claude-sonnet-5-5";
      }
      return {
        provider: saved.provider === "claude" ? "claude" : "gemini",
        model,
        geminiKey: saved.geminiKey || "",
        claudeKey: saved.claudeKey || "",
        autoApply: saved.autoApply !== false,
        includeContext: saved.includeContext !== false
      };
    }
  } catch (_) {}
  return {
    provider: "gemini",
    model: "gemini-3.5-flash-lite",
    geminiKey: "",
    claudeKey: "",
    autoApply: true,
    includeContext: true
  };
}

function saveAiConfig() {
  localStorage.setItem(AI_STORAGE_KEY, JSON.stringify(aiConfig));
}

function serializeActiveSceneContext() {
  const ed = S.editorState || {};
  const parts = (ed.parts || []).map((pt, i) => {
    const toneObj = typeof findFactoryTone === "function" ? findFactoryTone(pt.msb, pt.lsb, pt.pc) : null;
    return {
      part: i + 1,
      sw: pt.sw ? 1 : 0,
      tone: toneObj ? toneObj.name : `${pt.msb}/${pt.lsb}/${pt.pc}`,
      msb: pt.msb,
      lsb: pt.lsb,
      pc: pt.pc,
      level: pt.level,
      pan: pt.pan,
      coarse: pt.coarse,
      fine: pt.fine,
      octave: pt.octave || 0,
      cutoff: pt.cutoff || 0,
      resonance: pt.resonance || 0,
      eqLow: pt.eqLow || 0,
      eqMid: pt.eqMid || 0,
      eqHigh: pt.eqHigh || 0,
      xfade: pt.xfade || 0,
      monoPoly: pt.monoPoly ?? 2
    };
  });
  return {
    slot: hudState.slot,
    sceneName: ed.name || hudState.name,
    volume: ed.volume ?? 100,
    transpose: S.currentTranspose || 0,
    octave: ed.octave || 0,
    fx: clone(ed.fx || {}),
    s1: clone(ed.s1 || {}),
    s2: clone(ed.s2 || {}),
    breathCurve: BREATH_CURVE_LABELS[breathBiteState?.curve ?? 5] || "M",
    biteMode: BITE_MODE_LABELS[breathBiteState?.biteMode ?? 0] || "Sax",
    biteSense: (breathBiteState?.biteSense ?? 4) + 1,
    parts
  };
}

function captureFullEditorSnapshot() {
  return {
    editorState: clone(S.editorState),
    transpose: S.currentTranspose || 0,
    breathBite: clone(breathBiteState)
  };
}

async function applyFullEditorSnapshot(snap, pushToHardware = true) {
  if (!snap || !snap.editorState) return;
  S.editorState = clone(snap.editorState);
  if (snap.breathBite && breathBiteState) {
    breathBiteState.curve = snap.breathBite.curve ?? breathBiteState.curve;
    breathBiteState.biteMode = snap.breathBite.biteMode ?? breathBiteState.biteMode;
    breathBiteState.biteSense = snap.breathBite.biteSense ?? breathBiteState.biteSense;
    if (typeof renderBreathCurveSvg === "function") renderBreathCurveSvg();
    if (S.selectedOut && sysexEnabled) {
      sendAe20DT1([0x00, 0x00, 0x00, 0x3E], [breathBiteState.curve]);
      sendAe20DT1([0x00, 0x00, 0x00, 0x41], [breathBiteState.biteMode]);
      sendAe20DT1([0x00, 0x00, 0x00, 0x42], [breathBiteState.biteSense]);
    }
  }
  renderEditorCommonUI();
  renderEditorS1S2UI();
  renderMasterFxUI();
  renderEditorPartsUI();
  if (typeof renderMixerConsole === "function") renderMixerConsole();
  if (pushToHardware && S.selectedOut && sysexEnabled) {
    await pushFullEditorToAe20();
  }
}

function computeSceneSnapshotsDiff(beforeSnap, afterSnap) {
  const diffs = [];
  if (!beforeSnap?.editorState || !afterSnap?.editorState) return diffs;
  const a = beforeSnap.editorState;
  const b = afterSnap.editorState;

  if (a.name !== b.name) diffs.push({ param: "Scene Name", before: a.name, after: b.name });
  if (a.volume !== b.volume) diffs.push({ param: "Scene Volume", before: String(a.volume), after: String(b.volume) });
  if (a.octave !== b.octave) diffs.push({ param: "Scene Octave", before: String(a.octave), after: String(b.octave) });

  ["reverb", "delay", "chorus"].forEach((fxKey) => {
    const fa = a.fx?.[fxKey], fb = b.fx?.[fxKey];
    if (!fa || !fb) return;
    const label = fxKey.charAt(0).toUpperCase() + fxKey.slice(1);
    if (fa.sw !== fb.sw) diffs.push({ param: `${label} Switch`, before: fa.sw ? "ON" : "OFF", after: fb.sw ? "ON" : "OFF" });
    if (fa.level !== fb.level) diffs.push({ param: `${label} Level`, before: String(fa.level), after: String(fb.level) });
  });

  if (a.s1?.func !== b.s1?.func) diffs.push({ param: "S1 Assign", before: `#${a.s1?.func}`, after: `#${b.s1?.func}` });
  if (a.s2?.func !== b.s2?.func) diffs.push({ param: "S2 Assign", before: `#${a.s2?.func}`, after: `#${b.s2?.func}` });

  if (beforeSnap.breathBite && afterSnap.breathBite) {
    if (beforeSnap.breathBite.curve !== afterSnap.breathBite.curve) {
      diffs.push({
        param: "Breath Curve",
        before: BREATH_CURVE_LABELS[beforeSnap.breathBite.curve] || String(beforeSnap.breathBite.curve),
        after: BREATH_CURVE_LABELS[afterSnap.breathBite.curve] || String(afterSnap.breathBite.curve)
      });
    }
    if (beforeSnap.breathBite.biteMode !== afterSnap.breathBite.biteMode) {
      diffs.push({
        param: "Bite Mode",
        before: BITE_MODE_LABELS[beforeSnap.breathBite.biteMode] || String(beforeSnap.breathBite.biteMode),
        after: BITE_MODE_LABELS[afterSnap.breathBite.biteMode] || String(afterSnap.breathBite.biteMode)
      });
    }
  }

  for (let i = 0; i < 4; i++) {
    const pa = a.parts?.[i], pb = b.parts?.[i];
    if (!pa || !pb) continue;
    const pLbl = `Part ${i + 1}`;
    if (pa.sw !== pb.sw) diffs.push({ param: `${pLbl} Switch`, before: pa.sw ? "ON" : "OFF", after: pb.sw ? "ON" : "OFF" });
    if (pa.msb !== pb.msb || pa.lsb !== pb.lsb || pa.pc !== pb.pc) {
      const ta = findFactoryTone?.(pa.msb, pa.lsb, pa.pc)?.name || `${pa.msb}/${pa.lsb}/${pa.pc}`;
      const tb = findFactoryTone?.(pb.msb, pb.lsb, pb.pc)?.name || `${pb.msb}/${pb.lsb}/${pb.pc}`;
      diffs.push({ param: `${pLbl} Tone`, before: ta, after: tb });
    }
    const fields = [
      ["level", "Level", ""],
      ["pan", "Pan", ""],
      ["coarse", "Coarse", " st"],
      ["fine", "Fine", " c"],
      ["cutoff", "Cutoff", ""],
      ["resonance", "Resonance", ""],
      ["eqLow", "EQ Low", " dB"],
      ["eqMid", "EQ Mid", " dB"],
      ["eqHigh", "EQ High", " dB"]
    ];
    fields.forEach(([k, title, unit]) => {
      if ((pa[k] ?? 0) !== (pb[k] ?? 0)) {
        const fmt = (v) => (unit && v > 0 ? `+${v}${unit}` : `${v}${unit}`);
        diffs.push({ param: `${pLbl} ${title}`, before: fmt(pa[k] ?? 0), after: fmt(pb[k] ?? 0) });
      }
    });
  }
  return diffs;
}

function mutateSnapshotWithEditAction(snap, act) {
  const ed = snap.editorState;
  if (act.name) ed.name = String(act.name).slice(0, 16);
  if (Number.isFinite(Number(act.volume))) ed.volume = clampMidi7(act.volume);
  if (Number.isFinite(Number(act.transpose))) ed.transpose = Math.max(-5, Math.min(6, Number(act.transpose)));
  if (Number.isFinite(Number(act.octave))) ed.octave = Math.max(-3, Math.min(3, Number(act.octave)));
  if (Number.isFinite(Number(act.breathCurveIdx)) && snap.breathBite) {
    snap.breathBite.curve = Math.max(0, Math.min(10, Number(act.breathCurveIdx)));
  }
  if (Number.isFinite(Number(act.biteModeIdx)) && snap.breathBite) {
    snap.breathBite.biteMode = Math.max(0, Math.min(2, Number(act.biteModeIdx)));
  }

  if (act.s1 && typeof act.s1 === "object") {
    if (Number.isFinite(Number(act.s1.func))) ed.s1.func = Math.max(0, Math.min(113, Number(act.s1.func)));
    if (act.s1.mode !== undefined) ed.s1.mode = act.s1.mode ? 1 : 0;
  }
  if (act.s2 && typeof act.s2 === "object") {
    if (Number.isFinite(Number(act.s2.func))) ed.s2.func = Math.max(0, Math.min(113, Number(act.s2.func)));
    if (act.s2.mode !== undefined) ed.s2.mode = act.s2.mode ? 1 : 0;
  }
  if (act.fx && typeof act.fx === "object") {
    ["reverb", "delay", "chorus"].forEach((k) => {
      if (act.fx[k] && typeof act.fx[k] === "object") {
        if (act.fx[k].sw !== undefined) ed.fx[k].sw = act.fx[k].sw ? 1 : 0;
        if (act.fx[k].type !== undefined) ed.fx[k].type = clampMidi7(act.fx[k].type);
        if (act.fx[k].level !== undefined) ed.fx[k].level = clampMidi7(act.fx[k].level);
      }
    });
  }
  if (Array.isArray(act.parts)) {
    act.parts.forEach((pCfg) => {
      const pIdx = (parseInt(pCfg.part, 10) || 1) - 1;
      if (pIdx < 0 || pIdx > 3) return;
      const pt = ed.parts[pIdx];
      if (pCfg.sw !== undefined) pt.sw = pCfg.sw ? 1 : 0;
      if (pCfg.msb !== undefined) pt.msb = clampMidi7(pCfg.msb);
      if (pCfg.lsb !== undefined) pt.lsb = clampMidi7(pCfg.lsb);
      if (pCfg.pc !== undefined) pt.pc = clampMidi7(pCfg.pc);
      if (pCfg.level !== undefined) pt.level = clampMidi7(pCfg.level);
      if (pCfg.pan !== undefined) pt.pan = clampMidi7(pCfg.pan);
      if (pCfg.coarse !== undefined) pt.coarse = Math.max(-48, Math.min(48, Number(pCfg.coarse) || 0));
      if (pCfg.fine !== undefined) pt.fine = Math.max(-50, Math.min(50, Number(pCfg.fine) || 0));
      if (pCfg.reverb !== undefined) pt.reverb = clampMidi7(pCfg.reverb);
      if (pCfg.chorus !== undefined) pt.chorus = clampMidi7(pCfg.chorus);
      if (pCfg.cutoff !== undefined) pt.cutoff = Math.max(-64, Math.min(63, Number(pCfg.cutoff) || 0));
      if (pCfg.resonance !== undefined) pt.resonance = Math.max(-64, Math.min(63, Number(pCfg.resonance) || 0));
      if (pCfg.eqLow !== undefined) pt.eqLow = Math.max(-15, Math.min(15, Number(pCfg.eqLow) || 0));
      if (pCfg.eqMid !== undefined) pt.eqMid = Math.max(-15, Math.min(15, Number(pCfg.eqMid) || 0));
      if (pCfg.eqHigh !== undefined) pt.eqHigh = Math.max(-15, Math.min(15, Number(pCfg.eqHigh) || 0));
    });
  }
  return snap;
}

function buildAe20SystemPrompt() {
  const u05List = SCENES_U05.map((s, i) => `u05:${i}=${s.uSlot} ${s.name}`).join(", ");
  const tonesList = AE20_QUICK_TONES.map((t) => `${t.label}(${t.msb}/${t.lsb}/${t.pc})`).join(", ");
  const samplePresets = [
    "preset:5:1=P05-01 Soprano Sax", "preset:5:4=P05-04 Alto Sax 1", "preset:5:6=P05-06 Pop Alto Sax",
    "preset:5:9=P05-09 Tenor Sax", "preset:5:11=P05-11 Baritone Sax", "preset:5:16=P05-16 Flute",
    "preset:5:23=P05-23 Clarinet", "preset:6:1=P06-01 Trumpet", "preset:6:5=P06-05 Flugel Horn",
    "preset:6:6=P06-06 Trombone", "preset:6:11=P06-11 Big Brass Band", "preset:7:1=P07-01 Violin Vib 1",
    "preset:7:4=P07-04 Cello Vib", "preset:7:6=P07-06 Strings", "preset:8:1=P08-01 Pan Flute MT",
    "preset:8:4=P08-04 Shakuhachi 1", "preset:8:26=P08-26 Erhu 1", "preset:1:1=P01-01 AE Hard Lead",
    "preset:1:4=P01-04 Saws Hard Lead", "preset:1:28=P01-28 Super Euro Synth", "preset:2:1=P02-01 Pulse Flute",
    "preset:3:5=P03-05 JUNO Strings", "preset:4:3=P04-03 80's Synth Brass"
  ].join(", ");

  const sceneContextBlock = aiConfig.includeContext !== false
    ? `\n\n[CURRENT_SCENE_CONTEXT_JSON]\n${JSON.stringify(serializeActiveSceneContext())}\n(ใช้ค่าจริงของ Scene ด้านบนเป็นฐานเวลาแต่งเสียง อธิบายเหตุผลสั้นๆ และส่งเฉพาะพารามิเตอร์ที่ปรับใน action "edit_scene")`
    : "";

  return `คุณคือผู้เชี่ยวชาญ Roland Aerophone AE-20 และ Context-Aware Sound Engineer ในแอป "AE-20 Live Stage & Studio"
ตอบเป็นภาษาไทยที่กระชับ ชัดเจน และเป็นกันเองสำหรับนักดนตรี

สถานะเครื่องตอนนี้:
- เชื่อมต่อ MIDI: ${S.selectedOut ? S.selectedOut.name : "ยังไม่เชื่อมต่อ"} (SysEx: ${sysexEnabled ? "เปิด" : "ปิด"})
- เสียงปัจจุบัน: ${hudState.slot} ${hudState.name}
- คีย์ Transpose ปัจจุบัน: ${formatTransposeBadge(S.currentTranspose)}
- คอร์ด 4-Voice ปัจจุบัน: ${activeChordId} (${S.chordVoicingDir})${sceneContextBlock}

คลังเสียง U05: ${u05List}
ตัวอย่าง Preset โรงงาน: ${samplePresets}
Quick Tones (MSB/LSB/PC): ${tonesList}

เมื่อผู้ใช้ขอให้ "เปลี่ยนเสียง", "ปรับคีย์", "แต่งเสียง/EQ/Reverb/Layer", "เปิดคอร์ด", "ใส่เสียงลงหน้า Favorite / จัดหมวด Favorite", หรือ "จัด Setlist" ให้แนบ JSON block รูปแบบนี้ไว้ท้ายคำตอบเสมอ:
\`\`\`ae20-actions
[
  {"type":"select_scene","target":"u05:1"},
  {"type":"set_transpose","semitones":3},
  {"type":"set_chord","chord":"maj","dir":"down"},
  {"type":"populate_favorites","pageName":"Favorite 1","createNewPage":false,"replaceExisting":false,"items":[{"target":"u05:0","name":"Lead Alto Sax","note":"โซโล่ป๊อป","color":"blue"},{"target":"preset:5:9","name":"Tenor Sax","note":"เพลงช้าอุ่นๆ","color":"blue"},{"target":"preset:6:1","name":"Trumpet","note":"ยิง Brass","color":"orange"}]},
  {"type":"edit_scene","name":"80s Fat Synth","volume":105,"fx":{"reverb":{"sw":1,"type":2,"level":82},"chorus":{"sw":1,"type":0,"level":60}},"parts":[{"part":1,"sw":1,"msb":71,"lsb":8,"pc":17,"level":100,"pan":39,"fine":-6,"eqLow":-2,"eqHigh":4},{"part":2,"sw":1,"msb":71,"lsb":8,"pc":16,"level":95,"pan":89,"fine":6,"eqHigh":3}],"s1":{"func":108,"mode":0},"s2":{"func":112,"mode":0}},
  {"type":"create_setlist","name":"งานแต่ง 5 เพลง","songs":[{"song":"01. เพลงเปิดตัว","sceneRef":"u05:1","bpm":88,"note":"Key C"}]}
]
\`\`\`
กฎสำคัญ:
- ใส่เฉพาะ action ที่ผู้ใช้ร้องขอจริง (ถ้าถามคำถามทั่วไปไม่ต้องใส่ block ae20-actions)
- color ของ Favorite รองรับ: "blue", "green", "orange", "purple", "red", "neutral"
- target รองรับ: "u05:0".."u05:17", "preset:1:1".."preset:12:21", "user:1:1".."user:12:50"
- transpose semitones อยู่ระหว่าง -5 ถึง 6 (C=0, Bb=-2, Eb=3, F=5)
- chord รองรับ: "solo", "maj", "min", "dom7", "min7", "maj7", "pow5"
- eqLow/eqMid/eqHigh อยู่ระหว่าง -15 ถึง 15 (dB), pan 0..127 (64=Center)
- s1/s2 func เช่น 108=Oct Up, 107=Oct Down, 112=Harmony Sw, 111=Drone Sw, 106=Unison Sw, 64=Portamento Sw`;
}

function parseAiResponseActions(rawText) {
  const regex = /```ae20-actions\s*([\s\S]*?)```/i;
  const match = rawText.match(regex);
  let actions = [];
  let cleanText = rawText;

  if (match) {
    cleanText = rawText.replace(regex, "").trim();
    try {
      const parsed = JSON.parse(match[1].trim());
      if (Array.isArray(parsed)) actions = parsed;
      else if (parsed && typeof parsed === "object") actions = [parsed];
    } catch (e) {
      console.warn("Failed to parse ae20-actions JSON:", e);
    }
  }
  return { cleanText, actions };
}

async function executeAiActions(actions) {
  const summaries = [];
  for (const act of actions) {
    if (!act || !act.type) continue;

    if (act.type === "select_scene" && act.target) {
      const sc = resolveSceneRef(act.target);
      sendProgramChange(sc);
      summaries.push(`เปลี่ยนเสียง → ${sc.slotLabel} ${sc.name}`);
    } else if (act.type === "set_transpose" && Number.isFinite(Number(act.semitones))) {
      applyTranspose(Number(act.semitones));
      summaries.push(`Transpose → ${formatTransposeBadge(S.currentTranspose)}`);
    } else if (act.type === "set_chord" && act.chord) {
      if (act.dir === "up" || act.dir === "down") {
        S.chordVoicingDir = act.dir;
        const dirSel = document.getElementById("chordVoicingDir");
        if (dirSel) dirSel.value = S.chordVoicingDir;
      }
      applyChordVoicing(act.chord);
      summaries.push(`คอร์ด 4 เสียง → ${act.chord.toUpperCase()}`);
    } else if (act.type === "populate_favorites" && Array.isArray(act.items) && act.items.length) {
      let targetPage = null;
      if (act.createNewPage) {
        const newId = "fav-ai-" + Date.now();
        targetPage = {
          id: newId,
          name: String(act.pageName || "AI Favorites"),
          slots: Array(Math.max(16, act.items.length)).fill(null)
        };
        S.favoritesState.pages.push(targetPage);
        S.favoritesState.activePageId = newId;
      } else {
        if (act.pageName) {
          const wanted = String(act.pageName).trim().toLowerCase();
          targetPage = S.favoritesState.pages.find((p) => p.name.trim().toLowerCase() === wanted);
        }
        if (!targetPage) targetPage = getActiveFavPage();
        S.favoritesState.activePageId = targetPage.id;
        if (act.replaceExisting) {
          targetPage.slots = Array(Math.max(16, act.items.length)).fill(null);
        }
      }

      const validColors = new Set(["blue", "green", "orange", "purple", "red", "neutral"]);
      let addedCount = 0;

      act.items.forEach((it) => {
        if (!it || !it.target) return;
        const resolved = resolveSceneRef(String(it.target));
        const parts = String(it.target).split(":");
        const srcType = parts[0] === "u05" ? "u05" : parts[0] === "preset" ? "preset" : parts[0] === "user" ? "user" : "custom";

        let slotIdx = targetPage.slots.findIndex((s) => s === null);
        if (slotIdx === -1) {
          targetPage.slots.push(null);
          slotIdx = targetPage.slots.length - 1;
        }

        targetPage.slots[slotIdx] = {
          sourceType: srcType,
          u05Idx: srcType === "u05" ? clampSceneIdx(parts[1]) : undefined,
          presetCat: srcType === "preset" ? (parseInt(parts[1], 10) || 1) : undefined,
          presetNo: srcType === "preset" ? (parseInt(parts[2], 10) || 1) : undefined,
          userBank: srcType === "user" ? (parseInt(parts[1], 10) || 1) : undefined,
          userNum: srcType === "user" ? (parseInt(parts[2], 10) || 1) : undefined,
          name: String(it.name || resolved.name),
          note: String(it.note || ""),
          slotLabel: resolved.slotLabel,
          msb: resolved.msb,
          lsb: resolved.lsb,
          pc: resolved.pc,
          color: validColors.has(it.color) ? it.color : "blue"
        };
        addedCount++;
      });

      saveFavoritesState();
      renderFavorites();
      summaries.push(`ใส่ ${addedCount} เสียงลง "${targetPage.name}" แล้ว`);
    } else if (act.type === "edit_scene") {
      if (!editorSnapA) snapshotEditorA(true);
      if (act.name) S.editorState.name = String(act.name).slice(0, 16);
      if (Number.isFinite(Number(act.volume))) S.editorState.volume = clampMidi7(act.volume);
      if (Number.isFinite(Number(act.transpose))) S.editorState.transpose = Math.max(-5, Math.min(6, Number(act.transpose)));
      if (Number.isFinite(Number(act.octave))) S.editorState.octave = Math.max(-3, Math.min(3, Number(act.octave)));

      if (act.s1 && typeof act.s1 === "object") {
        if (Number.isFinite(Number(act.s1.func))) S.editorState.s1.func = Math.max(0, Math.min(113, Number(act.s1.func)));
        if (act.s1.mode !== undefined) S.editorState.s1.mode = act.s1.mode ? 1 : 0;
      }
      if (act.s2 && typeof act.s2 === "object") {
        if (Number.isFinite(Number(act.s2.func))) S.editorState.s2.func = Math.max(0, Math.min(113, Number(act.s2.func)));
        if (act.s2.mode !== undefined) S.editorState.s2.mode = act.s2.mode ? 1 : 0;
      }
      if (act.fx && typeof act.fx === "object") {
        ["reverb", "delay", "chorus"].forEach((k) => {
          if (act.fx[k] && typeof act.fx[k] === "object") {
            if (act.fx[k].sw !== undefined) S.editorState.fx[k].sw = act.fx[k].sw ? 1 : 0;
            if (act.fx[k].type !== undefined) S.editorState.fx[k].type = clampMidi7(act.fx[k].type);
            if (act.fx[k].level !== undefined) S.editorState.fx[k].level = clampMidi7(act.fx[k].level);
          }
        });
      }
      if (Array.isArray(act.parts)) {
        act.parts.forEach((pCfg) => {
          const pIdx = (parseInt(pCfg.part, 10) || 1) - 1;
          if (pIdx < 0 || pIdx > 3) return;
          const pt = S.editorState.parts[pIdx];
          if (pCfg.sw !== undefined) pt.sw = pCfg.sw ? 1 : 0;
          if (pCfg.msb !== undefined) pt.msb = clampMidi7(pCfg.msb);
          if (pCfg.lsb !== undefined) pt.lsb = clampMidi7(pCfg.lsb);
          if (pCfg.pc !== undefined) pt.pc = clampMidi7(pCfg.pc);
          if (pCfg.level !== undefined) pt.level = clampMidi7(pCfg.level);
          if (pCfg.pan !== undefined) pt.pan = clampMidi7(pCfg.pan);
          if (pCfg.coarse !== undefined) pt.coarse = Math.max(-48, Math.min(48, Number(pCfg.coarse) || 0));
          if (pCfg.fine !== undefined) pt.fine = Math.max(-50, Math.min(50, Number(pCfg.fine) || 0));
          if (pCfg.reverb !== undefined) pt.reverb = clampMidi7(pCfg.reverb);
          if (pCfg.chorus !== undefined) pt.chorus = clampMidi7(pCfg.chorus);
          if (pCfg.cutoff !== undefined) pt.cutoff = Math.max(-64, Math.min(63, Number(pCfg.cutoff) || 0));
          if (pCfg.resonance !== undefined) pt.resonance = Math.max(-64, Math.min(63, Number(pCfg.resonance) || 0));
          if (pCfg.eqLow !== undefined) pt.eqLow = Math.max(-15, Math.min(15, Number(pCfg.eqLow) || 0));
          if (pCfg.eqMid !== undefined) pt.eqMid = Math.max(-15, Math.min(15, Number(pCfg.eqMid) || 0));
          if (pCfg.eqHigh !== undefined) pt.eqHigh = Math.max(-15, Math.min(15, Number(pCfg.eqHigh) || 0));
        });
      }

      renderEditorCommonUI();
      renderEditorS1S2UI();
      renderMasterFxUI();
      renderEditorPartsUI();
      if (S.selectedOut && sysexEnabled) {
        await pushFullEditorToAe20();
      }
      summaries.push(`แต่งเสียง "${S.editorState.name}" ใน Editor + ส่งเข้า AE-20`);
    } else if (act.type === "create_setlist" && act.name && Array.isArray(act.songs) && act.songs.length) {
      const newId = "ai-set-" + Date.now();
      const songs = act.songs.map((s, idx) => {
        const ref = s.sceneRef || "u05:0";
        const scIdx = ref.startsWith("u05:") ? clampSceneIdx(ref.split(":")[1]) : 0;
        return {
          song: String(s.song || `${String(idx + 1).padStart(2, "0")}. Song`),
          sceneIdx: scIdx,
          bpm: parseInt(s.bpm, 10) || 0,
          note: String(s.note || ""),
          sections: [{ label: "Main", sceneRef: ref }]
        };
      });
      S.studioState.setlists.push({ id: newId, name: String(act.name), songs });
      S.studioState.activeSetlistId = newId;
      S.activeSongPos = 0;
      S.activeSectionPos = 0;
      saveStudioState();
      renderSetlist();
      summaries.push(`สร้าง Setlist "${act.name}" (${songs.length} เพลง)`);
    }
  }
  return summaries;
}

function runOfflineAiFallback(userMessage) {
  const q = String(userMessage || "").toLowerCase();
  const actions = [];
  const tips = [];

  // Quick offline scene search across 265 built-in AE-20 scenes
  const allScenes = Array.isArray(window.AE20_FACTORY_SCENES) ? window.AE20_FACTORY_SCENES : [];
  const keywords = q.replace(/[^\w\s\u0E00-\u0E7F]/g, " ").split(/\s+/).filter((w) => w.length >= 2);

  // Detect transpose intent (e.g. "คีย์ eb", "key bb", "transpose +3")
  if (/\b(eb|e-flat|อัลโต้|alto)\b/i.test(q) && /(คีย์|key|transpose|เปลี่ยนคีย์)/i.test(q)) {
    actions.push({ type: "set_transpose", semitones: 3 });
    tips.push("ตั้ง Transpose เป็น **Eb (+3)** ให้แล้วครับ");
  } else if (/\b(bb|b-flat|เทเนอร์|tenor|trumpet)\b/i.test(q) && /(คีย์|key|transpose|เปลี่ยนคีย์)/i.test(q)) {
    actions.push({ type: "set_transpose", semitones: -2 });
    tips.push("ตั้ง Transpose เป็น **Bb (-2)** ให้แล้วครับ");
  } else if (/\b(key\s*c|คีย์\s*c)\b/i.test(q)) {
    actions.push({ type: "set_transpose", semitones: 0 });
    tips.push("ตั้ง Transpose เป็น **C (0)** ให้แล้วครับ");
  }

  // Context-aware offline sound engineering (EQ bright/warm, lush reverb)
  if (/(ใสขึ้น|สว่าง|ทึบ|พุ่ง|cut|bright)/i.test(q)) {
    const p1 = S.editorState?.parts?.[0] || { eqLow: 0, eqHigh: 0, cutoff: 0 };
    actions.push({
      type: "edit_scene",
      parts: [{ part: 1, eqLow: Math.max(-15, (p1.eqLow || 0) - 2), eqHigh: Math.min(15, (p1.eqHigh || 0) + 4), cutoff: Math.min(63, (p1.cutoff || 0) + 8) }]
    });
    tips.push("🎚️ ปรับ EQ ลด Low -2 dB, เพิ่ม High +4 dB และเปิด Cutoff +8 ให้เสียงใสพุ่งขึ้นแล้วครับ");
  } else if (/(อุ่น|นุ่ม|บาดหู|warm|smooth)/i.test(q)) {
    const p1 = S.editorState?.parts?.[0] || { eqLow: 0, eqHigh: 0, cutoff: 0 };
    const revLvl = S.editorState?.fx?.reverb?.level ?? 50;
    actions.push({
      type: "edit_scene",
      fx: { reverb: { sw: 1, level: Math.min(110, revLvl + 16) } },
      parts: [{ part: 1, eqHigh: Math.max(-15, (p1.eqHigh || 0) - 3), cutoff: Math.max(-64, (p1.cutoff || 0) - 8) }]
    });
    tips.push("🎷 ปรับลด High -3 dB, ลด Cutoff -8 และเติม Reverb ให้นุ่มอุ่นขึ้นแล้วครับ");
  }

  // Match scenes by keyword
  let matched = [];
  if (allScenes.length > 0 && keywords.length > 0) {
    matched = allScenes.filter((s) => {
      const hay = `${s.name || ""} ${s.category || ""} ${s.code || ""}`.toLowerCase();
      return keywords.some((k) => hay.includes(k));
    }).slice(0, 5);
  }

  let reply = "📡 **โหมด Offline Fallback (GitHub Pages / ไม่มีเน็ต)**\n";
  if (tips.length > 0) {
    reply += tips.join("\n") + "\n\n";
  }
  if (matched.length > 0) {
    reply += "🔎 **เสียง AE-20 ที่ตรงกับคำค้นในเครื่อง (Offline):**\n" +
      matched.map((s) => `- **${s.code || ""} ${s.name}** (${s.category || "Preset"})`).join("\n") + "\n\n";
  } else if (tips.length === 0) {
    reply += "ตอนนี้แอปกำลังทำงานแบบ Static/Offline (ไม่มี `/api/ai-chat` บนโฮสต์นี้ หรือไม่ได้ต่อเน็ต) จึงตอบด้วยโหมดออฟไลน์อัตโนมัติครับ:\n" +
      "- 🎷 ลองพิมพ์ชื่อเสียง เช่น `Sax`, `Brass`, `Flute`, `Trumpet`, `Synth` เพื่อค้นหาจาก 265 Preset ในเครื่องได้เลย\n" +
      "- 🎼 ลองพิมพ์ `เปลี่ยนคีย์ Eb` / `เปลี่ยนคีย์ Bb` / `คีย์ C` เพื่อสั่งปรับ Transpose ออฟไลน์\n" +
      "- ☁️ หากต้องการคุยกับ Gemini AI เต็มรูปแบบ ให้เปิดผ่านลิงก์ **Cloudflare Pages** หรือ **Netlify** (ที่ตั้งค่า `USER_GEMINI_API_KEY` ไว้) หรือกรอก API Key ส่วนตัวด้านซ้ายครับ";
  }

  if (actions.length > 0) {
    reply += "\n```ae20-actions\n" + JSON.stringify(actions) + "\n```";
  }
  return reply;
}

async function callAiProvider(userMessage) {
  const apiKey = aiConfig.provider === "claude" ? aiConfig.claudeKey : aiConfig.geminiKey;
  const systemPrompt = buildAe20SystemPrompt();
  const recent = aiHistory.slice(-10).filter((m) => m.role === "user" || m.role === "assistant");
  const hasLocalKey = !!(apiKey && apiKey.trim());

  // Instant Offline Fallback when browser has no network connection
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return runOfflineAiFallback(userMessage);
  }

  const callCloudAiEndpoint = async () => {
    const res = await fetch("./api/ai-chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        provider: aiConfig.provider,
        model: aiConfig.model,
        systemPrompt,
        userMessage,
        history: recent.map((m) => ({ role: m.role, text: m.text })),
        previousInteractionId: aiConfig.provider === "gemini" ? aiGeminiLastInteractionId : null
      })
    });
    let data = null;
    try { data = await res.json(); } catch (_) {}
    if (!res.ok) {
      const err = new Error(data?.error || `AI Server Error (${res.status})`);
      err.status = res.status;
      err.isStaticHost = (res.status === 404 || res.status === 405 || res.status === 501 || res.status === 503);
      throw err;
    }
    if (aiConfig.provider === "gemini" && data?.interactionId) {
      aiGeminiLastInteractionId = data.interactionId;
    }
    if (!data?.text) throw new Error("ไม่ได้รับข้อความตอบกลับจาก AI Server");
    return data.text;
  };

  // Prefer server-side ./api/ai-chat (works on both Netlify and Cloudflare Pages without exposing keys);
  // if unavailable (e.g. GitHub Pages static host or offline), gracefully fall back to BYOK or Offline Fallback.
  const isServerHost = /\.(netlify\.app|pages\.dev)$/i.test(location.hostname);
  if (!hasLocalKey || isServerHost) {
    try {
      return await callCloudAiEndpoint();
    } catch (srvErr) {
      if (!hasLocalKey) {
        if (srvErr?.isStaticHost || srvErr?.name === "TypeError" || /failed to fetch|network/i.test(String(srvErr?.message || ""))) {
          return runOfflineAiFallback(userMessage);
        }
        throw srvErr;
      }
    }
  }

  if (aiConfig.provider === "gemini") {
    // Gemini Interactions API (v1 stable, stateful multi-turn via previous_interaction_id)
    const sendGeminiInteraction = async (usePrevId) => {
      const payload = {
        model: aiConfig.model,
        system_instruction: systemPrompt,
        input: userMessage,
        generation_config: { max_output_tokens: 1800 }
      };
      if (usePrevId && aiGeminiLastInteractionId) {
        payload.previous_interaction_id = aiGeminiLastInteractionId;
      }

      const res = await fetch("https://generativelanguage.googleapis.com/v1/interactions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey.trim()
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      return { ok: res.ok, status: res.status, data };
    };

    let result = await sendGeminiInteraction(true);
    // If previous_interaction_id expired or mismatched, gracefully start a fresh interaction thread
    if (!result.ok && aiGeminiLastInteractionId && (result.status === 400 || result.status === 404)) {
      aiGeminiLastInteractionId = null;
      result = await sendGeminiInteraction(false);
    }
    if (!result.ok) {
      throw new Error(result.data?.error?.message || `Gemini Interactions API Error (${result.status})`);
    }

    const data = result.data;
    if (data?.id) aiGeminiLastInteractionId = data.id;

    // Extract text from the trailing model_output step (REST steps schema)
    let text = "";
    if (Array.isArray(data?.steps)) {
      for (let i = data.steps.length - 1; i >= 0; i--) {
        if (data.steps[i]?.type === "model_output") {
          text = (data.steps[i].content || [])
            .filter((c) => c.type === "text" && c.text)
            .map((c) => c.text)
            .join("");
          if (text) break;
        }
      }
    }
    if (!text && typeof data?.output_text === "string") {
      text = data.output_text;
    }
    if (!text) throw new Error("ไม่ได้รับข้อความตอบกลับจาก Gemini Interactions API");
    return text;
  }

  // Anthropic Claude API (direct browser access with user's BYOK key)
  const messages = recent.map((m) => ({
    role: m.role === "assistant" ? "assistant" : "user",
    content: m.text
  }));
  messages.push({ role: "user", content: userMessage });

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey.trim(),
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true"
    },
    body: JSON.stringify({
      model: aiConfig.model,
      max_tokens: 1400,
      system: systemPrompt,
      messages
    })
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error?.message || `Claude API Error (${res.status})`);
  }
  const text = (data?.content || []).map((c) => c.text || "").join("");
  if (!text) throw new Error("ไม่ได้รับข้อความตอบกลับจาก Claude");
  return text;
}

function renderAiMessages() {
  const box = document.getElementById("aiChatMessages");
  if (!box) return;
  box.innerHTML = "";

  if (!aiHistory.length) {
    const welcome = document.createElement("div");
    welcome.className = "ai-msg assistant";
    welcome.textContent =
      "สวัสดีครับ! ผมคือผู้ช่วย AI สำหรับ Roland AE-20\nใส่ Gemini หรือ Claude API Key ทางด้านซ้าย แล้วลองพิมพ์สั่งได้เลย เช่น:\n• \"หาเสียงแซกซ์หวานๆ แล้วเปลี่ยนเสียงให้เลย\"\n• \"แต่งเสียง Synth 80s หนาๆ + Reverb ฉ่ำ\"\n• \"เปลี่ยนคีย์เป็น Eb และเปิดคอร์ด Major\"";
    box.appendChild(welcome);
    return;
  }

  aiHistory.forEach((msg) => {
    const div = document.createElement("div");
    div.className = `ai-msg ${msg.role}`;
    div.textContent = msg.text;

    if (msg.actions && msg.actions.length > 0) {
      const wrap = document.createElement("div");
      wrap.className = "ai-actions-wrap";
      (msg.summaries || []).forEach((sum) => {
        const badge = document.createElement("span");
        badge.className = "ai-action-badge";
        badge.textContent = `✓ ${sum}`;
        wrap.appendChild(badge);
      });
      const replayBtn = document.createElement("button");
      replayBtn.type = "button";
      replayBtn.style.cssText = "padding:4px 10px; font-size:11.5px;";
      replayBtn.textContent = msg.applied ? "▶ ส่งคำสั่งซ้ำ" : "▶ ส่งคำสั่งเข้า AE-20";
      replayBtn.onclick = async () => {
        const sums = await executeAiActions(msg.actions);
        msg.applied = true;
        msg.summaries = sums;
        renderAiMessages();
        showToast("ส่งคำสั่งจาก AI เข้า AE-20 แล้ว");
      };
      wrap.appendChild(replayBtn);
      div.appendChild(wrap);
    }

    // Phase 3: Before -> After Parameter Diff Card with Apply / A/B Compare / Revert
    if (msg.sceneDiff && msg.sceneDiff.diffs && msg.sceneDiff.diffs.length > 0) {
      const card = document.createElement("div");
      card.className = "ai-diff-card";

      const head = document.createElement("div");
      head.className = "ai-diff-head";
      const title = document.createElement("strong");
      title.textContent = `🎚️ Proposed Changes (${msg.sceneDiff.diffs.length} รายการ)`;
      const statePill = document.createElement("span");
      statePill.className = "ai-diff-pill " + (msg.sceneDiff.activeSide === "after" ? "is-after" : "is-before");
      statePill.textContent = msg.sceneDiff.activeSide === "after" ? "กำลังฟัง: B (AI แต่ง)" : "กำลังฟัง: A (เสียงเดิม)";
      head.append(title, statePill);
      card.appendChild(head);

      const list = document.createElement("div");
      list.className = "ai-diff-list";
      msg.sceneDiff.diffs.forEach((d) => {
        const row = document.createElement("div");
        row.className = "ai-diff-row";
        const pEl = document.createElement("span");
        pEl.className = "ai-diff-param";
        pEl.textContent = d.param;

        const vWrap = document.createElement("span");
        vWrap.className = "ai-diff-vals";
        const bEl = document.createElement("span");
        bEl.className = "ai-val-before";
        bEl.textContent = d.before;
        const arr = document.createElement("span");
        arr.textContent = " → ";
        const aEl = document.createElement("strong");
        aEl.className = "ai-val-after";
        aEl.textContent = d.after;
        vWrap.append(bEl, arr, aEl);

        row.append(pEl, vWrap);
        list.appendChild(row);
      });
      card.appendChild(list);

      const btnBar = document.createElement("div");
      btnBar.className = "ai-diff-btns";

      const applyBtn = document.createElement("button");
      applyBtn.type = "button";
      applyBtn.className = "primary";
      applyBtn.textContent = "✅ Apply to AE-20";
      applyBtn.onclick = async () => {
        await applyFullEditorSnapshot(msg.sceneDiff.afterSnap, true);
        msg.sceneDiff.activeSide = "after";
        msg.applied = true;
        renderAiMessages();
        showToast("✅ ส่งค่าที่ AI ปรับเข้า AE-20 + อัปเดต Scene Editor แล้ว");
      };

      const abBtn = document.createElement("button");
      abBtn.type = "button";
      abBtn.textContent = msg.sceneDiff.activeSide === "after" ? "🔀 A/B: สลับฟัง A (เดิม)" : "🔀 A/B: สลับฟัง B (AI)";
      abBtn.onclick = async () => {
        const nextSide = msg.sceneDiff.activeSide === "after" ? "before" : "after";
        const snap = nextSide === "after" ? msg.sceneDiff.afterSnap : msg.sceneDiff.beforeSnap;
        await applyFullEditorSnapshot(snap, true);
        msg.sceneDiff.activeSide = nextSide;
        renderAiMessages();
        showToast(nextSide === "after" ? "🔀 กำลังฟัง B (ค่าที่ AI แต่ง)" : "🔀 กำลังฟัง A (ค่าเดิมก่อนแต่ง)");
      };

      const revertBtn = document.createElement("button");
      revertBtn.type = "button";
      revertBtn.className = "danger";
      revertBtn.textContent = "↩️ Revert (คืนค่าเดิม)";
      revertBtn.onclick = async () => {
        await applyFullEditorSnapshot(msg.sceneDiff.beforeSnap, true);
        msg.sceneDiff.activeSide = "before";
        renderAiMessages();
        showToast("↩️ คืนค่าเดิมก่อนที่ AI จะปรับเรียบร้อยแล้ว");
      };

      btnBar.append(applyBtn, abBtn, revertBtn);
      card.appendChild(btnBar);
      div.appendChild(card);
    }

    box.appendChild(div);
  });

  if (aiBusy) {
    const thinking = document.createElement("div");
    thinking.className = "ai-msg assistant";
    thinking.style.opacity = "0.7";
    thinking.textContent = `กำลังคิดคำตอบด้วย ${aiConfig.provider === "claude" ? "Claude" : "Gemini"}...`;
    box.appendChild(thinking);
  }

  box.scrollTop = box.scrollHeight;
}

function syncAiSettingsUI() {
  const provSel = document.getElementById("aiProviderSelect");
  const modSel = document.getElementById("aiModelSelect");
  const keyIn = document.getElementById("aiApiKeyInput");
  const hint = document.getElementById("aiKeyHint");
  const badge = document.getElementById("aiProviderBadge");
  const autoChk = document.getElementById("aiAutoApplyCheck");

  provSel.value = aiConfig.provider;
  const models = AI_MODELS[aiConfig.provider] || AI_MODELS.gemini;
  modSel.innerHTML = models.map((m) => `<option value="${m.id}">${m.label}</option>`).join("");
  if (models.some((m) => m.id === aiConfig.model)) {
    modSel.value = aiConfig.model;
  } else {
    aiConfig.model = models[0].id;
    modSel.value = aiConfig.model;
  }

  const activeKey = aiConfig.provider === "claude" ? aiConfig.claudeKey : aiConfig.geminiKey;
  keyIn.value = activeKey;
  hint.textContent = activeKey
    ? "กำลังใช้ API Key ส่วนตัวจากเครื่องนี้ (ลบออกได้หากต้องการใช้ผ่าน Netlify Server อัตโนมัติ)"
    : "☁️ พร้อมใช้งานทันทีผ่าน Netlify Server / AI Gateway (ไม่ต้องกรอก Key — หรือใส่ Key ส่วนตัวที่นี่ก็ได้)";
  badge.textContent = (aiConfig.provider === "claude" ? "Claude" : "Gemini") + (activeKey ? " (BYOK)" : " (Cloud)");
  autoChk.checked = aiConfig.autoApply;
}

async function sendAiChatPrompt(promptText) {
  const text = (promptText || "").trim();
  if (!text || aiBusy) return;

  aiHistory.push({ role: "user", text });
  aiBusy = true;
  document.getElementById("btnAiSend").disabled = true;
  renderAiMessages();

  try {
    const beforeSnap = captureFullEditorSnapshot();
    const rawReply = await callAiProvider(text);
    const { cleanText, actions } = parseAiResponseActions(rawReply);
    let summaries = [];
    let applied = false;
    let sceneDiff = null;

    const editActs = actions.filter((a) => a && a.type === "edit_scene");
    if (editActs.length > 0) {
      const proposedSnap = clone(beforeSnap);
      editActs.forEach((act) => mutateSnapshotWithEditAction(proposedSnap, act));
      const diffs = computeSceneSnapshotsDiff(beforeSnap, proposedSnap);
      if (diffs.length > 0) {
        sceneDiff = {
          beforeSnap,
          afterSnap: proposedSnap,
          diffs,
          activeSide: aiConfig.autoApply ? "after" : "before"
        };
      }
    }

    if (actions.length > 0 && aiConfig.autoApply) {
      summaries = await executeAiActions(actions);
      applied = true;
    }

    aiHistory.push({
      role: "assistant",
      text: cleanText || "ดำเนินการเรียบร้อยครับ",
      actions,
      summaries,
      applied,
      sceneDiff
    });
  } catch (err) {
    aiHistory.push({ role: "error", text: `เกิดข้อผิดพลาด: ${err.message}` });
  } finally {
    aiBusy = false;
    document.getElementById("btnAiSend").disabled = false;
    renderAiMessages();
  }
}

function initAiChatbot() {
  syncAiSettingsUI();
  renderAiMessages();

  const ctxChip = document.getElementById("btnAiContextToggle");
  const syncCtxChip = () => {
    if (!ctxChip) return;
    const on = aiConfig.includeContext !== false;
    ctxChip.classList.toggle("active", on);
    ctxChip.textContent = on ? "🎛️ Include Current Scene Context: ON" : "🎛️ Include Current Scene Context: OFF";
  };
  syncCtxChip();
  if (ctxChip) {
    ctxChip.onclick = () => {
      aiConfig.includeContext = !(aiConfig.includeContext !== false);
      saveAiConfig();
      syncCtxChip();
      showToast(aiConfig.includeContext ? "🎛️ แนบพารามิเตอร์เสียงปัจจุบันส่งให้ AI แล้ว" : "ปิดการแนบ Context เสียงปัจจุบัน");
    };
  }

  document.getElementById("aiProviderSelect").onchange = (e) => {
    aiConfig.provider = e.target.value === "claude" ? "claude" : "gemini";
    aiConfig.model = AI_MODELS[aiConfig.provider][0].id;
    aiGeminiLastInteractionId = null;
    saveAiConfig();
    syncAiSettingsUI();
  };

  document.getElementById("aiModelSelect").onchange = (e) => {
    aiConfig.model = e.target.value;
    aiGeminiLastInteractionId = null;
    saveAiConfig();
  };

  document.getElementById("aiAutoApplyCheck").onchange = (e) => {
    aiConfig.autoApply = e.target.checked;
    saveAiConfig();
  };

  document.getElementById("btnAiSaveKey").onclick = () => {
    const val = document.getElementById("aiApiKeyInput").value.trim();
    if (aiConfig.provider === "claude") aiConfig.claudeKey = val;
    else aiConfig.geminiKey = val;
    saveAiConfig();
    showToast(`บันทึกการตั้งค่า ${aiConfig.provider === "claude" ? "Claude" : "Gemini"} API Key แล้ว`);
  };

  document.getElementById("btnAiClearChat").onclick = () => {
    aiHistory = [];
    aiGeminiLastInteractionId = null;
    renderAiMessages();
    showToast("ล้างประวัติแชตแล้ว");
  };

  document.querySelectorAll(".ai-chip").forEach((btn) => {
    btn.onclick = () => {
      const p = btn.dataset.prompt;
      document.getElementById("aiChatInput").value = "";
      sendAiChatPrompt(p);
    };
  });

  document.getElementById("aiChatForm").onsubmit = (e) => {
    e.preventDefault();
    const input = document.getElementById("aiChatInput");
    const val = input.value.trim();
    if (!val) return;
    input.value = "";
    sendAiChatPrompt(val);
  };
}


// ============================================================================
// ☁️ AUTOMATIC CLOUD SYNC (Mac <-> iPad <-> iPhone via Netlify Blobs /api/cloud-sync)
// ============================================================================
const CLOUD_PROFILE_KEY = "ae20_u05_cloud_profile";
const CLOUD_TS_KEY = "ae20_u05_cloud_ts";
let cloudPushTimer = null;
let cloudSyncBusy = false;

function getCloudProfile() {
  return (localStorage.getItem(CLOUD_PROFILE_KEY) || "weiserng-ae20").trim() || "weiserng-ae20";
}

function setCloudStatus(text, isOk = true) {
  const b = document.getElementById("cloudSyncStatusBadge");
  if (b) {
    b.textContent = text;
    b.style.color = isOk ? "var(--success)" : "var(--warning)";
  }
}

function collectCloudPayload() {
  return sanitizeExportObject({
    favorites: localStorage.getItem(STORAGE_KEYS.FAVORITES),
    studioData: localStorage.getItem(STORAGE_KEYS.STUDIO_DATA),
    midiConfig: localStorage.getItem(STORAGE_KEYS.MIDI_CONFIG),
    userScenes: localStorage.getItem(STORAGE_KEYS.USER_SCENES),
    customPatches: localStorage.getItem(STORAGE_KEYS.CUSTOM_PATCHES),
    extraBtns: localStorage.getItem(STORAGE_KEYS.EXTRA_BTNS),
    snapshots: localStorage.getItem(SNAP_STORAGE_KEY),
    favGroupView: localStorage.getItem("ae20_u05_fav_group_view")
  });
}

function scheduleCloudSyncPush() {
  if (!/\.(netlify\.app|pages\.dev)$/i.test(location.hostname)) return;
  clearTimeout(cloudPushTimer);
  cloudPushTimer = setTimeout(() => pushCloudSync(true), 1500);
}

async function pushCloudSync(silent = true) {
  if (cloudSyncBusy) return;
  cloudSyncBusy = true;
  setCloudStatus("กำลังบันทึก...", true);
  try {
    const updatedAt = Date.now();
    const res = await fetch("./api/cloud-sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        profile: getCloudProfile(),
        updatedAt,
        device: navigator.platform || "web",
        data: collectCloudPayload()
      })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    localStorage.setItem(CLOUD_TS_KEY, String(updatedAt));
    setCloudStatus("ซิงก์แล้ว ✓", true);
    if (!silent) showToast("☁️ อัปโหลด Favorite & Setlist ขึ้น Cloud แล้ว");
  } catch (_) {
    setCloudStatus("ออฟไลน์", false);
  } finally {
    cloudSyncBusy = false;
  }
}

async function pullCloudSync(silent = true) {
  if (cloudSyncBusy) return;
  cloudSyncBusy = true;
  try {
    const profile = encodeURIComponent(getCloudProfile());
    const res = await fetch(`./api/cloud-sync?profile=${profile}&t=${Date.now()}`);
    if (!res.ok) return;
    const json = await res.json();
    const localTs = parseInt(localStorage.getItem(CLOUD_TS_KEY) || "0", 10);

    if (!json.exists) {
      // First time ever: seed cloud with this device's data
      cloudSyncBusy = false;
      await pushCloudSync(true);
      return;
    }

    if (json.updatedAt && json.updatedAt > localTs && json.data) {
      const d = json.data;
      if (d.favorites) localStorage.setItem(STORAGE_KEYS.FAVORITES, d.favorites);
      if (d.studioData) localStorage.setItem(STORAGE_KEYS.STUDIO_DATA, d.studioData);
      if (d.midiConfig) localStorage.setItem(STORAGE_KEYS.MIDI_CONFIG, d.midiConfig);
      if (d.userScenes) localStorage.setItem(STORAGE_KEYS.USER_SCENES, d.userScenes);
      if (d.customPatches) localStorage.setItem(STORAGE_KEYS.CUSTOM_PATCHES, d.customPatches);
      if (d.extraBtns) localStorage.setItem(STORAGE_KEYS.EXTRA_BTNS, d.extraBtns);
      if (d.snapshots) localStorage.setItem(SNAP_STORAGE_KEY, d.snapshots);
      if (d.favGroupView !== null && d.favGroupView !== undefined) localStorage.setItem("ae20_u05_fav_group_view", d.favGroupView);
      localStorage.setItem(CLOUD_TS_KEY, String(json.updatedAt));

      S.favoritesState = loadFavoritesState();
      S.studioState = loadStudioState();
      renderFavorites();
      renderSetlist();
      setCloudStatus("อัปเดตล่าสุด ✓", true);
      showToast("☁️ ซิงก์ Favorite & Setlist ล่าสุดจาก Cloud แล้ว!");
    } else {
      setCloudStatus("ตรงกันแล้ว ✓", true);
      if (!silent) showToast("☁️ ข้อมูลเครื่องนี้ตรงกับ Cloud ล่าสุดแล้ว");
    }
  } catch (_) {
    setCloudStatus("ออฟไลน์", false);
  } finally {
    cloudSyncBusy = false;
  }
}

function initCloudSync() {
  const inp = document.getElementById("cloudSyncProfileInput");
  const btn = document.getElementById("btnCloudSyncNow");
  if (inp) {
    inp.value = getCloudProfile();
    inp.onchange = () => {
      const clean = inp.value.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "") || "weiserng-ae20";
      inp.value = clean;
      localStorage.setItem(CLOUD_PROFILE_KEY, clean);
      localStorage.setItem(CLOUD_TS_KEY, "0");
      pullCloudSync(false);
    };
  }
  if (btn) {
    btn.onclick = async () => {
      await pushCloudSync(false);
    };
  }
  if (/\.(netlify\.app|pages\.dev)$/i.test(location.hostname)) {
    setTimeout(() => pullCloudSync(true), 1200);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") pullCloudSync(true);
    });
  }
}


export { applyFullEditorSnapshot, captureFullEditorSnapshot, computeSceneSnapshotsDiff, initAiChatbot, initCloudSync, mutateSnapshotWithEditAction, scheduleCloudSyncPush, sendAiChatPrompt, serializeActiveSceneContext };
bus.addEventListener("cloud:push", () => scheduleCloudSyncPush());
