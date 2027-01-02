// AE-20 Live Stage & Studio Suite — Module: js/stage-setlist.js
import { S, bus } from "./state.js";
import { DEFAULT_MIDI_CONFIG, DEFAULT_SETLISTS, SCENES_U05, clampSceneIdx, clone, decorateSoundNameWithEmoji, getActiveSetlist, sanitizeExportObject, saveMidiConfig, saveStudioState, showToast } from "./state.js";
import { FACTORY_PRESETS, calcUserSceneMidi, clampMidi7, extraPerfBtns, findFactoryTone, getPresetByCatAndNo, getUserSceneName, pushFullEditorToAe20, readFullSceneFromAe20, renderAe20FingeringNote, renderAllScenes, renderEditorCommonUI, renderEditorPartsUI, renderEditorS1S2UI, renderExtraPerfButtons, renderFavorites, renderLibrary, renderMixerConsole, renderPerformMixerDock, saveFavoritesState, scheduleAutoEditorSync, syncU05MidiMode, triggerExtraPerfButton } from "./library-editor.js";
import { captureLiveAe20ToFavorite, enableAe20LiveSync, getMidiDiagnosticState, initMIDI, midiClockState, pingAe20SysEx, renderMidiSettings, resetBiteDriftAlert, sendAe20DT1, sendAe20RQ1, sendAllSoundOffCC120, sendControlChange, sendPanic, sendProgramChange, setMidiClockBpm, startMidiClockOut, stopMidiClockOut, sysexEnabled, updateOut } from "./midi-sysex.js";
// ============================================================================
// Rendering: Multiple Setlists & Stage Hero
// ============================================================================
function renderSetlistSelector() {
  const sel = document.getElementById("setlistSelect");
  sel.innerHTML = "";
  S.studioState.setlists.forEach((sl) => {
    const opt = document.createElement("option");
    opt.value = sl.id;
    opt.textContent = `${sl.name} (${sl.songs.length} เพลง)`;
    sel.appendChild(opt);
  });
  sel.value = getActiveSetlist().id;
  document.getElementById("btnDeleteSetlist").disabled = S.studioState.setlists.length <= 1;
}

function renderSetlist() {
  renderSetlistSelector();
  const activeSL = getActiveSetlist();
  const songs = activeSL.songs;

  if (S.activeSongPos >= songs.length) {
    S.activeSongPos = Math.max(0, songs.length - 1);
  }

  document.getElementById("setlistCountBadge").textContent = `${songs.length} เพลง`;

  const box = document.getElementById("setlistContainer");
  box.innerHTML = "";

  if (!songs.length) {
    box.innerHTML = `<div style="padding:20px; text-align:center; color:var(--text-muted); font-size:13.5px;">ยังไม่มีเพลงในเซ็ตนี้ — กด <strong>+ เพิ่มเพลง</strong> เพื่อเริ่มต้น</div>`;
    updateHero();
    return;
  }

  songs.forEach((item, pos) => {
    const sections = getSongSections(item);
    const sc = resolveSceneRef(sections[0].sceneRef);
    const div = document.createElement("div");
    div.className = "song-item" + (pos === S.activeSongPos ? " active" : "");

    div.innerHTML = `
      <div class="song-num">${pos + 1}</div>
      <div class="song-info">
        <div class="song-name"></div>
        <div class="song-sub"></div>
      </div>
      <div class="song-actions">
        <button class="icon-btn" data-act="edit" title="แก้ไขเพลง">✎</button>
        <button class="icon-btn" data-act="up" title="เลื่อนขึ้น">▲</button>
        <button class="icon-btn" data-act="down" title="เลื่อนลง">▼</button>
        <button class="icon-btn" data-act="del" title="ลบเพลง">✕</button>
      </div>
    `;

    div.querySelector(".song-name").textContent = item.song;
    const secTag = sections.length > 1 ? `[${sections.length} ท่อน] ` : "";
    const bpmTag = item.bpm ? ` • ${item.bpm} BPM` : "";
    div.querySelector(".song-sub").textContent = `${secTag}${sc.slotLabel} • ${sc.name}${bpmTag}`;

    div.querySelector('[data-act="edit"]').onclick = (e) => { e.stopPropagation(); openSongModal("edit", pos); };
    div.querySelector('[data-act="up"]').onclick = (e) => { e.stopPropagation(); moveSong(pos, -1); };
    div.querySelector('[data-act="down"]').onclick = (e) => { e.stopPropagation(); moveSong(pos, 1); };
    div.querySelector('[data-act="del"]').onclick = (e) => { e.stopPropagation(); deleteSong(pos); };

    div.onclick = () => selectSong(pos);
    box.appendChild(div);
  });

  // Scroll active song into view smoothly
  const activeEl = box.querySelector(".song-item.active");
  if (activeEl) {
    activeEl.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  updateHero();
}

// ============================================================================
// KeyStage-Style Song → Sections & Universal Scene Resolver
// ============================================================================
function getSongSections(songItem) {
  if (songItem && Array.isArray(songItem.sections) && songItem.sections.length > 0) {
    return songItem.sections;
  }
  const idx = clampSceneIdx(songItem ? songItem.sceneIdx : 0);
  return [{ label: "Main", sceneRef: `u05:${idx}` }];
}

function resolveSceneRef(ref) {
  if (!ref || typeof ref !== "string") {
    const sc = SCENES_U05[0];
    return { slotLabel: sc.uSlot, name: sc.name, msb: sc.msb, lsb: sc.lsb, pc: sc.pc, s1: sc.s1, s2: sc.s2, parts: sc.parts };
  }
  const parts = ref.split(":");
  if (parts[0] === "u05") {
    const sc = SCENES_U05[clampSceneIdx(parts[1])];
    return { slotLabel: sc.uSlot, name: sc.name, msb: sc.msb, lsb: sc.lsb, pc: sc.pc, s1: sc.s1, s2: sc.s2, parts: sc.parts };
  }
  if (parts[0] === "preset") {
    const p = getPresetByCatAndNo(parseInt(parts[1], 10) || 1, parseInt(parts[2], 10) || 1);
    return {
      slotLabel: p.slotLabel,
      name: p.name,
      msb: p.msb,
      lsb: p.lsb,
      pc: p.pc,
      s1: "ค่ามาตรฐาน Preset โรงงาน",
      s2: "ค่ามาตรฐาน Preset โรงงาน",
      parts: [`[PRESET] ${p.cat}`]
    };
  }
  if (parts[0] === "user") {
    const b = parseInt(parts[1], 10) || 1;
    const n = parseInt(parts[2], 10) || 1;
    const m = calcUserSceneMidi(b, n);
    return {
      slotLabel: m.slotLabel,
      name: m.defaultName,
      msb: m.msb,
      lsb: m.lsb,
      pc: m.pc,
      s1: "ตั้งค่าบนเครื่อง AE-20",
      s2: "ตั้งค่าบนเครื่อง AE-20",
      parts: [`[USER] ${m.slotLabel} • ${m.defaultName}`]
    };
  }
  const sc = SCENES_U05[0];
  return { slotLabel: sc.uSlot, name: sc.name, msb: sc.msb, lsb: sc.lsb, pc: sc.pc, s1: sc.s1, s2: sc.s2, parts: sc.parts };
}

function buildSceneOptionsHtml(selectedRef) {
  let html = '<optgroup label="★ สูตรเสียง Bank U05 (18 ช่องพร้อม S1/S2)">';
  SCENES_U05.forEach((sc, i) => {
    const val = `u05:${i}`;
    html += `<option value="${val}" ${selectedRef === val ? "selected" : ""}>${sc.uSlot} — ${sc.name}</option>`;
  });
  html += "</optgroup>";

  // Group Factory Presets by category
  const byCat = new Map();
  FACTORY_PRESETS.forEach((p) => {
    if (!byCat.has(p.cat)) byCat.set(p.cat, []);
    byCat.get(p.cat).push(p);
  });
  byCat.forEach((items, catLabel) => {
    html += `<optgroup label="Preset โรงงาน • ${catLabel}">`;
    items.forEach((p) => {
      const val = `preset:${p.catNum}:${p.no}`;
      html += `<option value="${val}" ${selectedRef === val ? "selected" : ""}>${p.slotLabel} — ${p.name}</option>`;
    });
    html += "</optgroup>";
  });

  // Non-INIT User Scenes
  const userOpts = [];
  for (let b = 1; b <= 12; b++) {
    for (let n = 1; n <= 50; n++) {
      const nm = getUserSceneName(b, n);
      if (!nm) continue;
      const val = `user:${b}:${n}`;
      const label = `U${String(b).padStart(2, "0")}-${String(n).padStart(2, "0")} — ${nm}`;
      userOpts.push(`<option value="${val}" ${selectedRef === val ? "selected" : ""}>${label}</option>`);
    }
  }
  if (userOpts.length) {
    html += `<optgroup label="User Scenes ในเครื่อง (U01–U12)">${userOpts.join("")}</optgroup>`;
  }
  return html;
}

function syncAllTapBpmLabels(text) {
  ["heroBpmLabel", "perfHeroBpmLabel", "stageStripBpmLabel"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  });
}

function pulseAllTapBpmDots(holdMs = 115) {
  ["bpmDot", "perfHeroBpmDot", "stageStripBpmDot"].forEach((id) => {
    const dot = document.getElementById(id);
    if (!dot) return;
    dot.classList.add("flash");
    setTimeout(() => dot.classList.remove("flash"), holdMs);
  });
}

function stopVisualBpm() {
  if (S.bpmTimer) {
    clearInterval(S.bpmTimer);
    S.bpmTimer = null;
  }
  ["bpmDot", "perfHeroBpmDot", "stageStripBpmDot"].forEach((id) => {
    const dot = document.getElementById(id);
    if (dot) dot.classList.remove("flash");
  });
}

function startVisualBpm(bpm) {
  stopVisualBpm();
  const cleanBpm = Math.max(40, Math.min(240, Math.round(Number(bpm) || 0)));
  if (!cleanBpm) {
    S.activeBpm = 0;
    syncAllTapBpmLabels("Tap BPM");
    return;
  }
  S.activeBpm = cleanBpm;
  setMidiClockBpm(cleanBpm);
  // Keep BLE MIDI congestion-free: only send 24-PPQN 0xF8 Clock Out when user explicitly toggles Clock Out ON
  syncAllTapBpmLabels(`${cleanBpm} BPM`);
  const intervalMs = Math.round(60000 / cleanBpm);
  const holdMs = Math.min(130, Math.round(intervalMs * 0.35));
  const pulse = () => pulseAllTapBpmDots(holdMs);
  pulse();
  S.bpmTimer = setInterval(pulse, intervalMs);
  bus.dispatchEvent(new CustomEvent("tempo:change", { detail: { bpm: cleanBpm } }));
}

function handleTapTempo() {
  const now = performance.now();
  if (S.tapTimes.length && now - S.tapTimes[S.tapTimes.length - 1] > 2200) {
    S.tapTimes = [];
  }
  S.tapTimes.push(now);
  if (S.tapTimes.length > 5) S.tapTimes.shift();

  pulseAllTapBpmDots(110);

  if (S.tapTimes.length >= 2) {
    let sum = 0;
    for (let i = 1; i < S.tapTimes.length; i++) sum += S.tapTimes[i] - S.tapTimes[i - 1];
    const avgMs = sum / (S.tapTimes.length - 1);
    const bpm = Math.round(60000 / avgMs);
    if (bpm >= 40 && bpm <= 240) {
      startVisualBpm(bpm);
      showToast(`⏱ Tap Tempo → ${bpm} BPM${S.selectedOut ? " (ซิงก์ Clock เข้า AE-20 แล้ว)" : ""}`);
    }
  } else {
    syncAllTapBpmLabels(S.activeBpm > 0 ? `Tap 1 (${S.activeBpm})` : "Tap 1...");
  }
}

function selectSong(pos, triggerMidi = true, sectionIdx = 0) {
  const songs = getActiveSetlist().songs;
  if (!songs.length) return;
  const clamped = Math.max(0, Math.min(songs.length - 1, pos));
  S.activeSongPos = clamped;
  const sections = getSongSections(songs[clamped]);
  S.activeSectionPos = Math.max(0, Math.min(sections.length - 1, sectionIdx));

  const sc = resolveSceneRef(sections[S.activeSectionPos].sceneRef);
  if (triggerMidi) {
    sendProgramChange(sc);
  }

  // Sync visual BPM indicator if song has BPM
  const songBpm = parseInt(songs[clamped].bpm, 10) || 0;
  if (songBpm >= 40 && songBpm <= 240) {
    startVisualBpm(songBpm);
  } else {
    stopVisualBpm();
    S.activeBpm = 0;
    const lbl = document.getElementById("heroBpmLabel");
    if (lbl) lbl.textContent = "Tap BPM";
  }

  renderSetlist();
}

function selectSection(secIdx, triggerMidi = true) {
  const songs = getActiveSetlist().songs;
  if (!songs.length) return;
  const sections = getSongSections(songs[S.activeSongPos]);
  S.activeSectionPos = Math.max(0, Math.min(sections.length - 1, secIdx));
  const sc = resolveSceneRef(sections[S.activeSectionPos].sceneRef);
  if (triggerMidi) {
    sendProgramChange(sc);
  }
  const secBpm = parseInt(sections[S.activeSectionPos]?.bpm || songs[S.activeSongPos]?.bpm, 10) || 0;
  if (secBpm >= 40 && secBpm <= 240) {
    startVisualBpm(secBpm);
  }
  updateHero();
}

// KeyStage-style smart NEXT / PREV: steps through sections first, then next/prev song
function stepNext() {
  const songs = getActiveSetlist().songs;
  if (!songs.length) return;
  const sections = getSongSections(songs[S.activeSongPos]);
  if (S.activeSectionPos < sections.length - 1) {
    selectSection(S.activeSectionPos + 1, true);
    showToast(`▶ ท่อนถัดไป: ${sections[S.activeSectionPos].label}`);
  } else if (S.activeSongPos < songs.length - 1) {
    selectSong(S.activeSongPos + 1, true, 0);
    showToast(`▶ เพลงถัดไป: ${songs[S.activeSongPos].song}`);
  }
}

function stepPrev() {
  const songs = getActiveSetlist().songs;
  if (!songs.length) return;
  if (S.activeSectionPos > 0) {
    const sections = getSongSections(songs[S.activeSongPos]);
    selectSection(S.activeSectionPos - 1, true);
    showToast(`◀ ท่อนก่อนหน้า: ${sections[S.activeSectionPos].label}`);
  } else if (S.activeSongPos > 0) {
    const prevSections = getSongSections(songs[S.activeSongPos - 1]);
    selectSong(S.activeSongPos - 1, true, prevSections.length - 1);
    showToast(`◀ เพลงก่อนหน้า: ${songs[S.activeSongPos].song}`);
  }
}

function updateHero() {
  const activeSL = getActiveSetlist();
  const songs = activeSL.songs;

  if (!songs.length) {
    document.getElementById("heroSlotBadge").textContent = "ไม่มีเพลง";
    document.getElementById("heroSetlistBadge").textContent = activeSL.name;
    document.getElementById("heroSongTitle").textContent = "เพิ่มเพลงในเซ็ตลิสต์";
    document.getElementById("heroSceneTitle").textContent = "กดปุ่ม + เพิ่มเพลง ทางด้านซ้าย";
    document.getElementById("heroSongNote").classList.add("hidden");
    document.getElementById("heroSectionsBar").innerHTML = "";
    document.getElementById("heroS1").textContent = "-";
    document.getElementById("heroS2").textContent = "-";
    document.getElementById("heroPartsSummary").innerHTML = "";
    return;
  }

  const item = songs[S.activeSongPos];
  const sections = getSongSections(item);
  if (S.activeSectionPos >= sections.length) S.activeSectionPos = 0;
  const curSec = sections[S.activeSectionPos];
  const sc = resolveSceneRef(curSec.sceneRef);

  document.getElementById("heroSlotBadge").textContent = sc.slotLabel;
  document.getElementById("heroSetlistBadge").textContent = `${activeSL.name} • เพลง ${S.activeSongPos + 1} / ${songs.length}`;
  document.getElementById("heroSongTitle").textContent = item.song;
  document.getElementById("heroSceneTitle").textContent = `ท่อน [${curSec.label}] • Scene: ${decorateSoundNameWithEmoji(sc.name, sc)}`;

  const noteEl = document.getElementById("heroSongNote");
  if (item.note && item.note.trim()) {
    noteEl.textContent = `หมายเหตุ: ${item.note.trim()}`;
    noteEl.classList.remove("hidden");
  } else {
    noteEl.classList.add("hidden");
  }

  // Render KeyStage-Style Section Buttons
  const secBar = document.getElementById("heroSectionsBar");
  secBar.innerHTML = "";
  sections.forEach((sec, idx) => {
    const resolved = resolveSceneRef(sec.sceneRef);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "section-btn" + (idx === S.activeSectionPos ? " active" : "");
    btn.innerHTML = `
      <span class="section-btn-label">${idx + 1}. ${sec.label}</span>
      <span class="section-btn-scene">${resolved.slotLabel} • ${resolved.name}</span>
    `;
    btn.onclick = () => selectSection(idx, true);
    secBar.appendChild(btn);
  });

  document.getElementById("heroS1").textContent = sc.s1;
  document.getElementById("heroS2").textContent = sc.s2;
  document.getElementById("heroPartsSummary").innerHTML = sc.parts
    .map((p) => `<span class="part-chip">${p}</span>`)
    .join("");

  const isFirst = S.activeSongPos <= 0 && S.activeSectionPos <= 0;
  const isLast = S.activeSongPos >= songs.length - 1 && S.activeSectionPos >= sections.length - 1;
  document.getElementById("btnPrevSong").disabled = isFirst;
  document.getElementById("btnNextSong").disabled = isLast;
}

function moveSong(pos, dir) {
  const songs = getActiveSetlist().songs;
  const target = pos + dir;
  if (target < 0 || target >= songs.length) return;
  [songs[pos], songs[target]] = [songs[target], songs[pos]];
  if (S.activeSongPos === pos) S.activeSongPos = target;
  else if (S.activeSongPos === target) S.activeSongPos = pos;
  saveStudioState();
  renderSetlist();
}

function deleteSong(pos) {
  const songs = getActiveSetlist().songs;
  if (!songs.length) return;
  songs.splice(pos, 1);
  if (S.activeSongPos >= songs.length) S.activeSongPos = Math.max(0, songs.length - 1);
  S.activeSectionPos = 0;
  saveStudioState();
  renderSetlist();
}

// ============================================================================
// Modals: Add / Edit Song (Multi-Section) & New / Rename Setlist
// ============================================================================
function populateSceneDropdown() {
  // Kept for compatibility; section rows dynamically populate all U05 + Preset + User scenes
}

function renderModalSectionsEditor() {
  const box = document.getElementById("songSectionsEditor");
  box.innerHTML = "";
  S.modalSectionsDraft.forEach((sec, idx) => {
    const row = document.createElement("div");
    row.className = "modal-section-row";
    row.innerHTML = `
      <input type="text" class="sec-label-in" value="" placeholder="ชื่อท่อน เช่น Verse / Solo" />
      <select class="sec-scene-sel">${buildSceneOptionsHtml(sec.sceneRef)}</select>
      <button type="button" class="icon-btn danger" ${S.modalSectionsDraft.length <= 1 ? "disabled" : ""} title="ลบท่อนนี้">✕</button>
    `;
    const labelIn = row.querySelector(".sec-label-in");
    const sceneSel = row.querySelector(".sec-scene-sel");
    const delBtn = row.querySelector("button");

    labelIn.value = sec.label;
    labelIn.oninput = (e) => { S.modalSectionsDraft[idx].label = e.target.value; };
    sceneSel.onchange = (e) => { S.modalSectionsDraft[idx].sceneRef = e.target.value; };
    delBtn.onclick = () => {
      if (S.modalSectionsDraft.length <= 1) return;
      S.modalSectionsDraft.splice(idx, 1);
      renderModalSectionsEditor();
    };
    box.appendChild(row);
  });
}

function openSongModal(mode, pos = -1) {
  S.songModalMode = mode;
  S.editingSongPos = pos;
  const titleEl = document.getElementById("songModalTitle");
  const nameInput = document.getElementById("songNameInput");
  const bpmInput = document.getElementById("songBpmInput");
  const noteInput = document.getElementById("songNoteInput");

  if (mode === "edit" && pos >= 0) {
    const song = getActiveSetlist().songs[pos];
    titleEl.textContent = "แก้ไขเพลง & ท่อนเพลง (Sections)";
    nameInput.value = song.song;
    bpmInput.value = song.bpm ? String(song.bpm) : "";
    noteInput.value = song.note || "";
    S.modalSectionsDraft = clone(getSongSections(song));
  } else {
    const nextNum = String(getActiveSetlist().songs.length + 1).padStart(2, "0");
    titleEl.textContent = "เพิ่มเพลงใหม่ในเซ็ตลิสต์";
    nameInput.value = `${nextNum}. `;
    bpmInput.value = "";
    noteInput.value = "";
    S.modalSectionsDraft = [{ label: "Main", sceneRef: "u05:0" }];
  }

  renderModalSectionsEditor();
  document.getElementById("songModal").classList.remove("hidden");
  setTimeout(() => nameInput.focus(), 40);
}

function closeSongModal() {
  document.getElementById("songModal").classList.add("hidden");
}

function saveSongModal() {
  const name = document.getElementById("songNameInput").value.trim();
  if (!name) {
    showToast("กรุณากรอกชื่อเพลง");
    return;
  }
  const bpmRaw = parseInt(document.getElementById("songBpmInput").value, 10);
  const bpm = Number.isFinite(bpmRaw) && bpmRaw >= 40 && bpmRaw <= 240 ? bpmRaw : 0;
  const note = document.getElementById("songNoteInput").value.trim();
  const sections = S.modalSectionsDraft.map((s, i) => ({
    label: (s.label || "").trim() || `ท่อน ${i + 1}`,
    sceneRef: s.sceneRef || "u05:0"
  }));

  // Keep sceneIdx synced if first section is u05 for backward compatibility
  const firstRef = sections[0].sceneRef;
  const sceneIdx = firstRef.startsWith("u05:") ? clampSceneIdx(firstRef.split(":")[1]) : 0;
  const songs = getActiveSetlist().songs;

  const songObj = { song: name, sceneIdx, bpm, note, sections };

  if (S.songModalMode === "edit" && S.editingSongPos >= 0 && songs[S.editingSongPos]) {
    songs[S.editingSongPos] = songObj;
    saveStudioState();
    closeSongModal();
    selectSong(S.editingSongPos, S.editingSongPos === S.activeSongPos, 0);
    showToast("บันทึกการแก้ไขเพลงแล้ว");
  } else {
    songs.push(songObj);
    saveStudioState();
    closeSongModal();
    selectSong(songs.length - 1, true, 0);
    showToast(`เพิ่ม "${name}" (${sections.length} ท่อน) แล้ว`);
  }
}

function openSetlistModal(mode) {
  S.setlistModalMode = mode;
  const titleEl = document.getElementById("setlistModalTitle");
  const input = document.getElementById("setlistNameInput");

  if (mode === "rename") {
    titleEl.textContent = "เปลี่ยนชื่อเซ็ตลิสต์";
    input.value = getActiveSetlist().name;
  } else {
    titleEl.textContent = "สร้างเซ็ตลิสต์ใหม่";
    input.value = "";
  }

  document.getElementById("setlistModal").classList.remove("hidden");
  setTimeout(() => input.focus(), 40);
}

function closeSetlistModal() {
  document.getElementById("setlistModal").classList.add("hidden");
}

function saveSetlistModal() {
  const name = document.getElementById("setlistNameInput").value.trim();
  if (!name) {
    showToast("กรุณากรอกชื่อเซ็ตลิสต์");
    return;
  }

  if (S.setlistModalMode === "rename") {
    getActiveSetlist().name = name;
    saveStudioState();
    closeSetlistModal();
    renderSetlist();
    showToast(`เปลี่ยนชื่อเป็น "${name}" แล้ว`);
  } else {
    const newId = "set-" + Date.now();
    S.studioState.setlists.push({
      id: newId,
      name,
      songs: [
        { song: "01. เพลงเปิดเซ็ต (Alto Lead)", sceneIdx: 0, note: "" }
      ]
    });
    S.studioState.activeSetlistId = newId;
    S.activeSongPos = 0;
    saveStudioState();
    closeSetlistModal();
    renderSetlist();
    showToast(`สร้างเซ็ตลิสต์ "${name}" แล้ว`);
  }
}

// ============================================================================
// Export / Import Setlists (.json)
// ============================================================================
function exportBackupJson() {
  const payload = sanitizeExportObject({
    app: "AE-20 Live Stage & Studio Suite",
    version: 3,
    exportedAt: new Date().toISOString(),
    activeSetlistId: S.studioState.activeSetlistId,
    setlists: S.studioState.setlists,
    favorites: S.favoritesState,
    midiConfig: S.midiConfig
  });

  const dateStr = new Date().toISOString().slice(0, 10);
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `ae20-setlists-backup-${dateStr}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast("ส่งออกไฟล์สำรอง .json สำเร็จ");
}

function importBackupJson(file) {
  const reader = new FileReader();
  reader.onload = (ev) => {
    try {
      const parsed = JSON.parse(ev.target.result);
      let importedSetlists = [];

      if (parsed && Array.isArray(parsed.setlists)) {
        importedSetlists = parsed.setlists;
      } else if (Array.isArray(parsed)) {
        // Legacy single array of songs
        importedSetlists = [{
          id: "import-" + Date.now(),
          name: file.name.replace(/\.json$/i, "") || "Imported Setlist",
          songs: parsed
        }];
      } else {
        throw new Error("รูปแบบไฟล์ JSON ไม่ถูกต้อง");
      }

      const sanitized = importedSetlists
        .filter((sl) => sl && Array.isArray(sl.songs))
        .map((sl, idx) => ({
          id: String(sl.id || `imp-${Date.now()}-${idx}`),
          name: String(sl.name || `Imported Set ${idx + 1}`),
          songs: sl.songs.map((s) => ({
            song: String(s.song || "Untitled"),
            sceneIdx: clampSceneIdx(s.sceneIdx),
            note: String(s.note || "")
          }))
        }));

      if (!sanitized.length) {
        throw new Error("ไม่พบข้อมูลเซ็ตลิสต์ในไฟล์นี้");
      }

      const replaceAll = confirm(
        `พบ ${sanitized.length} เซ็ตลิสต์ในไฟล์\n\nกด OK = แทนที่เซ็ตลิสต์ทั้งหมดที่มีอยู่\nกด Cancel = นำเข้าแบบเพิ่มต่อท้าย (เก็บของเดิมไว้)`
      );

      if (replaceAll) {
        S.studioState.setlists = sanitized;
        S.studioState.activeSetlistId = sanitized[0].id;
      } else {
        sanitized.forEach((sl, idx) => {
          const exists = S.studioState.setlists.some((x) => x.id === sl.id);
          if (exists) sl.id = `${sl.id}-${Date.now()}-${idx}`;
          S.studioState.setlists.push(sl);
        });
        S.studioState.activeSetlistId = sanitized[0].id;
      }

      // Optionally restore Favorites if included
      if (parsed.favorites && Array.isArray(parsed.favorites.pages) && parsed.favorites.pages.length > 0) {
        if (confirm("ไฟล์นี้มีข้อมูลหน้า Favorite เสียงด้วย ต้องการนำเข้า Favorite หรือไม่?")) {
          S.favoritesState = parsed.favorites;
          saveFavoritesState();
          renderFavorites();
        }
      }

      // Optionally restore MIDI mappings if included
      if (parsed.midiConfig && parsed.midiConfig.mappings) {
        if (confirm("ไฟล์นี้มีการตั้งค่าแป้นเหยียบ MIDI ด้วย ต้องการนำเข้าการตั้งค่าแป้นเหยียบหรือไม่?")) {
          S.midiConfig = {
            ...clone(DEFAULT_MIDI_CONFIG),
            ...parsed.midiConfig,
            mappings: {
              ...clone(DEFAULT_MIDI_CONFIG.mappings),
              ...parsed.midiConfig.mappings
            }
          };
          saveMidiConfig();
          renderMidiSettings();
        }
      }

      S.activeSongPos = 0;
      saveStudioState();
      renderSetlist();
      showToast(`นำเข้า ${sanitized.length} เซ็ตลิสต์เรียบร้อย`);
    } catch (err) {
      alert("ไม่สามารถนำเข้าไฟล์ .json ได้: " + err.message);
    }
  };
  reader.readAsText(file);
}


// ============================================================================
// Event Bindings
// ============================================================================
function bindEvents() {
  // Navigation Tabs
  document.querySelectorAll(".nav-tab").forEach((btn) => {
    btn.onclick = () => {
      document.querySelectorAll(".nav-tab").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const v = btn.dataset.view;
      document.getElementById("view-stage").classList.toggle("hidden", v !== "stage");
      document.getElementById("view-library").classList.toggle("hidden", v !== "library");
      document.getElementById("view-editor").classList.toggle("hidden", v !== "editor");
      document.getElementById("view-ai").classList.toggle("hidden", v !== "ai");
      document.getElementById("view-midi").classList.toggle("hidden", v !== "midi");
      document.getElementById("view-patcher").classList.toggle("hidden", v !== "patcher");

      // Cancel active MIDI Learn if leaving MIDI tab
      if (v !== "midi" && S.learningAction) {
        S.learningAction = null;
        renderMidiSettings();
      }
      // Auto-sync Scene Editor in real time when opening Editor tab
      if (v === "editor" && S.selectedOut && sysexEnabled) {
        scheduleAutoEditorSync();
      }
    };
  });

  // MIDI Header & #view-midi Port Controls
  document.getElementById("btnConnect").onclick = () => initMIDI(false);
  document.getElementById("midiOutSelect").onchange = () => updateOut(true, "midiOutSelect");
  const outSelView = document.getElementById("midiOutSelectView");
  if (outSelView) {
    outSelView.onchange = () => updateOut(true, "midiOutSelectView");
  }
  document.getElementById("btnPanic").onclick = sendPanic;

  // Multiple Setlists Controls
  document.getElementById("setlistSelect").onchange = (e) => {
    S.studioState.activeSetlistId = e.target.value;
    S.activeSongPos = 0;
    saveStudioState();
    renderSetlist();
    showToast(`สลับเป็นเซ็ตลิสต์: ${getActiveSetlist().name}`);
  };

  document.getElementById("btnNewSetlist").onclick = () => openSetlistModal("new");
  document.getElementById("btnRenameSetlist").onclick = () => openSetlistModal("rename");

  document.getElementById("btnDeleteSetlist").onclick = () => {
    if (S.studioState.setlists.length <= 1) return;
    const active = getActiveSetlist();
    if (!confirm(`ต้องการลบเซ็ตลิสต์ "${active.name}" ใช่หรือไม่?`)) return;
    S.studioState.setlists = S.studioState.setlists.filter((s) => s.id !== active.id);
    S.studioState.activeSetlistId = S.studioState.setlists[0].id;
    S.activeSongPos = 0;
    saveStudioState();
    renderSetlist();
    showToast(`ลบเซ็ตลิสต์ "${active.name}" แล้ว`);
  };

  document.getElementById("btnExportJson").onclick = exportBackupJson;
  document.getElementById("btnImportJson").onclick = () => document.getElementById("importJsonInput").click();
  document.getElementById("importJsonInput").onchange = (e) => {
    if (e.target.files.length) {
      importBackupJson(e.target.files[0]);
      e.target.value = "";
    }
  };

  // Song CRUD
  document.getElementById("btnAddSong").onclick = () => openSongModal("add");
  document.getElementById("btnEditCurrentSong").onclick = () => {
    if (getActiveSetlist().songs.length) openSongModal("edit", S.activeSongPos);
  };

  document.getElementById("btnResetSetlist").onclick = () => {
    if (!confirm("รีเซ็ตเซ็ตลิสต์ทั้งหมดกลับเป็นค่าเริ่มต้น?")) return;
    S.studioState = {
      activeSetlistId: DEFAULT_SETLISTS[0].id,
      setlists: clone(DEFAULT_SETLISTS)
    };
    S.activeSongPos = 0;
    saveStudioState();
    renderSetlist();
    showToast("รีเซ็ตเซ็ตลิสต์เป็นค่าเริ่มต้นแล้ว");
  };

  // Stage Hero Navigation (KeyStage-style Section → Song stepping)
  document.getElementById("btnPrevSong").onclick = stepPrev;
  document.getElementById("btnNextSong").onclick = stepNext;
  document.getElementById("btnResendPC").onclick = () => {
    const songs = getActiveSetlist().songs;
    if (!songs[S.activeSongPos]) return;
    const sections = getSongSections(songs[S.activeSongPos]);
    const sc = resolveSceneRef(sections[S.activeSectionPos]?.sceneRef);
    sendProgramChange(sc);
    showToast(`ส่งคำสั่ง ${sc.slotLabel} (${sc.name}) ซ้ำแล้ว`);
  };

  // Visual Tap Tempo BPM (Stage Setlist + Perform Hero + On-Stage Pedal Strip)
  document.getElementById("btnTapTempo").onclick = handleTapTempo;
  const perfBpmBtn = document.getElementById("btnPerfHeroTapBpm");
  if (perfBpmBtn) perfBpmBtn.onclick = handleTapTempo;
  const stripBpmBtn = document.getElementById("btnStageStripTapBpm");
  if (stripBpmBtn) stripBpmBtn.onclick = handleTapTempo;

  // Quick Add Section button on Stage Hero
  document.getElementById("btnQuickAddSection").onclick = () => {
    const songs = getActiveSetlist().songs;
    if (!songs.length) {
      openSongModal("add");
      return;
    }
    openSongModal("edit", S.activeSongPos);
    const presetLabels = ["Intro", "Verse", "Chorus", "Solo", "Bridge", "Outro"];
    const nextLabel = presetLabels[S.modalSectionsDraft.length] || `ท่อน ${S.modalSectionsDraft.length + 1}`;
    S.modalSectionsDraft.push({ label: nextLabel, sceneRef: "u05:0" });
    renderModalSectionsEditor();
  };

  // Live MIDI CC Performance Sliders (Aerophone Editor × KeyStage Macros)
  document.querySelectorAll(".cc-slider").forEach((slider) => {
    slider.oninput = (e) => {
      const cc = parseInt(e.target.dataset.cc, 10);
      const val = parseInt(e.target.value, 10);
      const valEl = document.getElementById(`ccVal${cc}`);
      if (valEl) valEl.textContent = String(val);
      sendControlChange(cc, val);
    };
  });

  document.getElementById("btnResetLiveCC").onclick = () => {
    const defaults = { 7: 100, 91: 18, 93: 14, 74: 64, 5: 0 };
    document.querySelectorAll(".cc-slider").forEach((slider) => {
      const cc = parseInt(slider.dataset.cc, 10);
      const val = defaults[cc] ?? 64;
      slider.value = String(val);
      const valEl = document.getElementById(`ccVal${cc}`);
      if (valEl) valEl.textContent = String(val);
      sendControlChange(cc, val);
    });
    showToast("รีเซ็ตค่า Live CC เป็นมาตรฐานแล้ว");
  };

  // 1-Tap Quick Connect Banner & Live AE-20 Sync Bar
  document.getElementById("btnQuickConnect").onclick = () => initMIDI(false);
  document.getElementById("btnDismissBanner").onclick = () => {
    document.getElementById("midiQuickBanner").classList.add("hidden");
  };
  document.getElementById("btnReadAe20Now").onclick = () => {
    if (!S.selectedOut) { showToast("ยังไม่ได้เชื่อมต่อ AE-20"); return; }
    if (!sysexEnabled) {
      showToast("เบราว์เซอร์ไม่ได้เปิดสิทธิ์ SysEx");
      return;
    }
    enableAe20LiveSync();
    showToast("กำลังอ่านเสียงปัจจุบันจากเครื่อง AE-20...");
  };
  document.getElementById("btnCaptureToFav").onclick = captureLiveAe20ToFavorite;

  // Song Modal
  document.getElementById("btnAddModalSection").onclick = () => {
    const presetLabels = ["Intro", "Verse", "Chorus", "Solo", "Bridge", "Outro"];
    const nextLabel = presetLabels[S.modalSectionsDraft.length] || `ท่อน ${S.modalSectionsDraft.length + 1}`;
    S.modalSectionsDraft.push({ label: nextLabel, sceneRef: "u05:0" });
    renderModalSectionsEditor();
  };
  document.getElementById("btnCancelSongModal").onclick = closeSongModal;
  document.getElementById("btnSaveSongModal").onclick = saveSongModal;
  document.getElementById("songModal").onclick = (e) => {
    if (e.target.id === "songModal") closeSongModal();
  };

  // Setlist Modal
  document.getElementById("btnCancelSetlistModal").onclick = closeSetlistModal;
  document.getElementById("btnSaveSetlistModal").onclick = saveSetlistModal;
  document.getElementById("setlistModal").onclick = (e) => {
    if (e.target.id === "setlistModal") closeSetlistModal();
  };

  // MIDI Settings Controls
  document.getElementById("midiInSelect").onchange = (e) => {
    const val = e.target.value;
    S.midiConfig.inputId = val;
    if (val === "__ALL__") {
      S.midiConfig.lastInName = "";
    } else {
      const p = S.midiAccess?.inputs?.get(val);
      if (p?.name) S.midiConfig.lastInName = p.name;
    }
    saveMidiConfig();
  };

  document.getElementById("midiOutChannel").onchange = (e) => {
    S.midiConfig.outChannel = parseInt(e.target.value, 10) || 1;
    saveMidiConfig();
    showToast(`ตั้งค่า MIDI Out เป็น Channel ${S.midiConfig.outChannel}`);
  };

  document.getElementById("ccTriggerMode").onchange = (e) => {
    S.midiConfig.ccTriggerMode = e.target.value;
    saveMidiConfig();
  };

  document.getElementById("midiOmniCheck").onchange = (e) => {
    S.midiConfig.omniMode = e.target.checked;
    saveMidiConfig();
    renderMidiSettings();
  };

  document.getElementById("userBankMidiMode").onchange = (e) => {
    S.midiConfig.userBankMidiMode = e.target.value;
    saveMidiConfig();
    syncU05MidiMode();
    renderSetlist();
    renderLibrary();
    renderFavorites();
    renderAllScenes();
    showToast(
      S.midiConfig.userBankMidiMode === "official"
        ? "สลับเป็นโหมดมาตรฐาน AE-20 (MSB 85 • LSB 0–11 • PC 0–49)"
        : "สลับเป็นโหมด Linear 128 (U05-01 = LSB 1, PC 72)"
    );
  };

  document.getElementById("btnResetMidiMap").onclick = () => {
    if (!confirm("รีเซ็ตการตั้งค่าแป้นเหยียบ MIDI กลับเป็นค่าเริ่มต้น (Prev=CC#102, Next=CC#103)?")) return;
    S.learningAction = null;
    S.midiConfig = clone(DEFAULT_MIDI_CONFIG);
    saveMidiConfig();
    renderMidiSettings();
    showToast("รีเซ็ตการตั้งค่าแป้นเหยียบ MIDI แล้ว");
  };

  document.getElementById("btnClearMidiLog").onclick = () => {
    S.midiLogs = [];
    document.getElementById("midiMonitor").innerHTML =
      `<div style="color:#8e8e93;">ล้างบันทึกแล้ว — ลองเหยียบแป้นเหยียบเพื่อดูสัญญาณเข้า</div>`;
  };

  // Keyboard shortcuts (Arrow Left / Right for stage control when not typing)
  window.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (!document.getElementById("songModal").classList.contains("hidden")) return;
    if (!document.getElementById("setlistModal").classList.contains("hidden")) return;
    if (!document.getElementById("favSlotModal").classList.contains("hidden")) return;

    if (e.key === "ArrowRight" || e.key === "PageDown") {
      e.preventDefault();
      stepNext();
    } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
      e.preventDefault();
      stepPrev();
    }
  });
}


// ============================================================================
// Mini Hardware HUD (Compact Always-Visible Current Sound + S1/S2 LEDs)
// ============================================================================
let hudState = {
  slot: "U05-01",
  name: "01 Lead Alto Sax",
  battery: null,
  s1: false,
  s2: false,
  collapsed: false
};

function assignFuncToCc(funcVal) {
  if (funcVal >= 1 && funcVal <= 31) return funcVal;
  if (funcVal >= 32 && funcVal <= 94) return funcVal + 1; // skips CC 32
  if (funcVal === 112) return 28; // Harmony Sw CC#28
  return null;
}

function syncMiniHudScene(slotLabel, sceneName) {
  if (slotLabel) hudState.slot = slotLabel;
  if (sceneName) hudState.name = sceneName;
  hudState.s1 = false;
  hudState.s2 = false;
  renderMiniHud();
}

function detectS1S2FromCc(ccNum, ccVal) {
  const isOn = ccVal >= 64;
  const s1Cc = assignFuncToCc(S.editorState.s1 ? S.editorState.s1.func : 108);
  const s2Cc = assignFuncToCc(S.editorState.s2 ? S.editorState.s2.func : 112);

  let changed = false;
  if ((s1Cc !== null && ccNum === s1Cc) || ccNum === 80) {
    hudState.s1 = isOn;
    changed = true;
  }
  if ((s2Cc !== null && ccNum === s2Cc) || ccNum === 81 || ccNum === 28) {
    hudState.s2 = isOn;
    changed = true;
  }
  if (changed) renderMiniHud();
}

function syncHudFromSetupSwitch(kind, isOn) {
  const s1Func = S.editorState.s1 ? S.editorState.s1.func : 108;
  const s2Func = S.editorState.s2 ? S.editorState.s2.func : 112;
  const targetCode = kind === "harmony" ? 112 : 111;
  if (s1Func === targetCode) hudState.s1 = isOn;
  if (s2Func === targetCode) hudState.s2 = isOn;
  renderMiniHud();
}

function toggleHudSButton(which) {
  if (!S.selectedOut) {
    showToast("ยังไม่ได้เชื่อมต่อ AE-20 — กด เชื่อมต่อ MIDI ก่อน");
    return;
  }
  hudState[which] = !hudState[which];
  const on = hudState[which];
  const st = S.editorState[which];

  // Always send AE-20 default S1/S2 CC (CC#80 for S1, CC#81 for S2) as well as assigned function
  sendControlChange(which === "s1" ? 80 : 81, on ? 127 : 0);

  if (st) {
    const cc = assignFuncToCc(st.func);
    if (cc !== null) {
      sendControlChange(cc, on ? st.outMax : st.outMin);
    } else if (st.func === 112) {
      sendControlChange(28, on ? 127 : 0);
      if (sysexEnabled) sendAe20DT1([0x00, 0x10, 0x00, 0x12], [on ? 1 : 0]);
    } else if (st.func === 111) {
      if (sysexEnabled) sendAe20DT1([0x00, 0x10, 0x00, 0x11], [on ? 1 : 0]);
    } else if (st.func === 114) {
      // X-Fade toggle across all 4 Parts (Pos=0 <-> Pos=127)
      if (sysexEnabled) {
        for (let p = 0; p < 4; p++) {
          sendAe20DT1([0x01, 0x00, 0x30 + p, 0x5D], [on ? 127 : 0]);
        }
      }
    } else if (st.func === 108) {
      if (sysexEnabled) sendAe20DT1([0x01, 0x00, 0x00, 0x15], [on ? 65 : 64]);
    } else if (st.func === 107) {
      if (sysexEnabled) sendAe20DT1([0x01, 0x00, 0x00, 0x15], [on ? 63 : 64]);
    }
  }
  renderMiniHud();
  showToast(`${which.toUpperCase()}: ${on ? "ON" : "OFF"}`);
}

function renderMiniHud() {
  const box = document.getElementById("miniHudBox");
  if (box) {
    box.classList.toggle("collapsed", hudState.collapsed);
    const tog = document.getElementById("btnHudToggle");
    if (tog) tog.textContent = hudState.collapsed ? "+" : "–";
    const dot = document.getElementById("hudLiveDot");
    if (dot) dot.classList.toggle("ok", !!S.selectedOut);
    const slotEl = document.getElementById("hudSlotBadge");
    if (slotEl) slotEl.textContent = hudState.slot || "--";
    const nameEl = document.getElementById("hudSceneName");
    if (nameEl) nameEl.textContent = hudState.name || "ยังไม่เลือกเสียง";

    const batEl = document.getElementById("hudBattery");
    if (batEl) {
      if (hudState.battery !== null) {
        batEl.textContent = `🔋${hudState.battery}/4`;
        batEl.classList.remove("hidden");
      } else {
        batEl.classList.add("hidden");
      }
    }

    const s1Btn = document.getElementById("hudLedS1");
    const s2Btn = document.getElementById("hudLedS2");
    if (s1Btn) s1Btn.classList.toggle("on-s1", !!hudState.s1);
    if (s2Btn) s2Btn.classList.toggle("on-s2", !!hudState.s2);
    const s1Txt = document.getElementById("hudLedS1Text");
    const s2Txt = document.getElementById("hudLedS2Text");
    if (s1Txt) s1Txt.textContent = hudState.s1 ? "ON" : "OFF";
    if (s2Txt) s2Txt.textContent = hudState.s2 ? "ON" : "OFF";
  }

  // Sync Stage Hero S1 / S2 interactive cards
  const heroS1Card = document.getElementById("heroS1Card");
  const heroS2Card = document.getElementById("heroS2Card");
  if (heroS1Card) heroS1Card.classList.toggle("on-s1", !!hudState.s1);
  if (heroS2Card) heroS2Card.classList.toggle("on-s2", !!hudState.s2);
  const heroS1State = document.getElementById("heroS1State");
  const heroS2State = document.getElementById("heroS2State");
  if (heroS1State) heroS1State.textContent = hudState.s1 ? "ON" : "OFF";
  if (heroS2State) heroS2State.textContent = hudState.s2 ? "ON" : "OFF";

  // Sync Favorite Quick Dock S1 / S2 buttons
  const dockS1 = document.getElementById("btnDockS1");
  const dockS2 = document.getElementById("btnDockS2");
  if (dockS1) dockS1.classList.toggle("on-s1", !!hudState.s1);
  if (dockS2) dockS2.classList.toggle("on-s2", !!hudState.s2);

  // Sync Perform Hero Bar & iPhone Stage Bar (Active Scene + Live Connection Dot + S1/S2)
  const decoratedHudName = hudState.name ? decorateSoundNameWithEmoji(hudState.name) : "";
  const sceneLabel = decoratedHudName ? `${hudState.slot && hudState.slot !== "--" ? hudState.slot + " • " : ""}${decoratedHudName}` : "AE-20 Stage";
  const phName = document.getElementById("perfHeroSceneName");
  if (phName && decoratedHudName) phName.textContent = sceneLabel;
  const phDot = document.getElementById("perfHeroDot");
  if (phDot) phDot.classList.toggle("ok", !!S.selectedOut);

  const iphName = document.getElementById("iphSceneName");
  if (iphName && decoratedHudName) iphName.textContent = decoratedHudName;
  const iphDot = document.getElementById("iphLiveDot");
  if (iphDot) iphDot.classList.toggle("ok", !!S.selectedOut);
  const iphS1 = document.getElementById("btnIphS1");
  const iphS2 = document.getElementById("btnIphS2");
  if (iphS1) iphS1.classList.toggle("on-s1", !!hudState.s1);
  if (iphS2) iphS2.classList.toggle("on-s2", !!hudState.s2);

  const thS1 = document.getElementById("btnThumbS1");
  const thS2 = document.getElementById("btnThumbS2");
  if (thS1) thS1.classList.toggle("on-s1", !!hudState.s1);
  if (thS2) thS2.classList.toggle("on-s2", !!hudState.s2);
}

function initMiniHud() {
  const songs = getActiveSetlist().songs;
  if (songs.length) {
    const sc = resolveSceneRef(getSongSections(songs[0])[0].sceneRef);
    hudState.slot = sc.slotLabel;
    hudState.name = sc.name;
  }
  renderMiniHud();

  const hudTog = document.getElementById("btnHudToggle");
  if (hudTog) {
    hudTog.onclick = () => {
      hudState.collapsed = !hudState.collapsed;
      renderMiniHud();
    };
  }
  const hudS1 = document.getElementById("hudLedS1");
  const hudS2 = document.getElementById("hudLedS2");
  if (hudS1) hudS1.onclick = () => toggleHudSButton("s1");
  if (hudS2) hudS2.onclick = () => toggleHudSButton("s2");
  const heroS1Card = document.getElementById("heroS1Card");
  const heroS2Card = document.getElementById("heroS2Card");
  if (heroS1Card) heroS1Card.onclick = () => toggleHudSButton("s1");
  if (heroS2Card) heroS2Card.onclick = () => toggleHudSButton("s2");
}

// ============================================================================
// Instrument Key & Transpose Controller (C / Bb / Eb / F & -5..+6 Semitones)
// ============================================================================
const TRANSPOSE_KEY_NAMES = {
  "-5": "G",
  "-4": "Ab",
  "-3": "A",
  "-2": "Bb",
  "-1": "B",
  "0": "C",
  "1": "Db",
  "2": "D",
  "3": "Eb",
  "4": "E",
  "5": "F",
  "6": "F#"
};

S.currentTranspose = 0; // -5..+6 (Roland AE-20 range: 59..70)

function formatTransposeBadge(val) {
  const keyName = TRANSPOSE_KEY_NAMES[String(val)] || "C";
  const sign = val > 0 ? `+${val}` : String(val);
  return `Key ${keyName} (${sign})`;
}

function renderTransposeUI() {
  const readout = document.getElementById("transposeReadout");
  if (readout) {
    readout.textContent = formatTransposeBadge(S.currentTranspose);
    readout.classList.toggle("shifted", S.currentTranspose !== 0);
  }
  document.querySelectorAll(".tr-key-btn").forEach((btn) => {
    const v = parseInt(btn.dataset.tr, 10);
    btn.classList.toggle("active", v === S.currentTranspose);
  });
  const hudKey = document.getElementById("hudKeyBadge");
  if (hudKey) {
    const keyName = TRANSPOSE_KEY_NAMES[String(S.currentTranspose)] || "C";
    hudKey.textContent = S.currentTranspose === 0 ? "Key C" : `Key ${keyName} (${S.currentTranspose > 0 ? "+" : ""}${S.currentTranspose})`;
  }
  const downBtn = document.getElementById("btnTrDown");
  const upBtn = document.getElementById("btnTrUp");
  if (downBtn) downBtn.disabled = S.currentTranspose <= -5;
  if (upBtn) upBtn.disabled = S.currentTranspose >= 6;
  const dockBadge = document.getElementById("favDockKeyBadge");
  if (dockBadge) {
    const k = TRANSPOSE_KEY_NAMES[String(S.currentTranspose)] || "C";
    dockBadge.textContent = `${k} (${S.currentTranspose > 0 ? "+" : ""}${S.currentTranspose})`;
  }
  const phKey = document.getElementById("perfHeroKey");
  if (phKey) {
    const k = TRANSPOSE_KEY_NAMES[String(S.currentTranspose)] || "C";
    phKey.textContent = S.currentTranspose === 0 ? "Key C" : `Key ${k} (${S.currentTranspose > 0 ? "+" : ""}${S.currentTranspose})`;
  }
  const iphKey = document.getElementById("iphKeyBadge");
  if (iphKey) {
    const k = TRANSPOSE_KEY_NAMES[String(S.currentTranspose)] || "C";
    iphKey.textContent = S.currentTranspose === 0 ? "C" : `${k}${S.currentTranspose > 0 ? "+" : ""}${S.currentTranspose}`;
    iphKey.classList.toggle("shifted", S.currentTranspose !== 0);
  }
  const thKey = document.getElementById("thumbKeyBadge");
  if (thKey) {
    const k = TRANSPOSE_KEY_NAMES[String(S.currentTranspose)] || "C";
    thKey.textContent = S.currentTranspose === 0 ? "C" : `${k}${S.currentTranspose > 0 ? "+" : ""}${S.currentTranspose}`;
    thKey.classList.toggle("shifted", S.currentTranspose !== 0);
  }
}

function syncTransposeFromAe20(val) {
  S.currentTranspose = Math.max(-5, Math.min(6, parseInt(val, 10) || 0));
  renderTransposeUI();
}

function applyTranspose(semitones, silent = false) {
  const clamped = Math.max(-5, Math.min(6, parseInt(semitones, 10) || 0));
  S.currentTranspose = clamped;
  const byteVal = 64 + clamped;
  const mode = document.getElementById("transposeTargetMode")?.value || "both";

  if (mode === "both" || mode === "system") {
    // Ensure System Transpose Mode (00 00 00 06 = 0) & set System Transpose (00 00 00 77)
    sendAe20DT1([0x00, 0x00, 0x00, 0x06], [0x00]);
    sendAe20DT1([0x00, 0x00, 0x00, 0x77], [byteVal]);
  }
  if (mode === "both" || mode === "scene") {
    // Set Scene Transpose (01 00 00 14)
    sendAe20DT1([0x01, 0x00, 0x00, 0x14], [byteVal]);
    S.editorState.transpose = clamped;
    renderEditorCommonUI();
  }

  renderTransposeUI();
  if (!silent) showToast(`Transpose → ${formatTransposeBadge(clamped)}`);
}

function initTransposeControls() {
  renderTransposeUI();

  document.querySelectorAll(".tr-key-btn").forEach((btn) => {
    btn.onclick = () => applyTranspose(parseInt(btn.dataset.tr, 10));
  });
  document.getElementById("btnTrDown").onclick = () => applyTranspose(S.currentTranspose - 1);
  document.getElementById("btnTrUp").onclick = () => applyTranspose(S.currentTranspose + 1);
  document.getElementById("btnTrReset").onclick = () => applyTranspose(0);
}

// ============================================================================
// Live 4-Voice Chord Voicing Pad (Solo / M / m / 7 / m7 / Maj7 / 5th via SysEx)
// ============================================================================
const CHORD_VOICINGS = [
  { id: "solo", label: "Solo", sub: "ปิดประสาน", down: [0, null, null, null], up: [0, null, null, null] },
  { id: "maj",  label: "M",    sub: "Major",      down: [0, -5, -8, -12],      up: [0, 4, 7, 12] },
  { id: "min",  label: "m",    sub: "minor",      down: [0, -5, -9, -12],      up: [0, 3, 7, 12] },
  { id: "dom7", label: "7",    sub: "Dom 7th",    down: [0, -2, -5, -8],       up: [0, 4, 7, 10] },
  { id: "min7", label: "m7",   sub: "min 7th",    down: [0, -2, -5, -9],       up: [0, 3, 7, 10] },
  { id: "maj7", label: "Maj7", sub: "Major 7th",  down: [0, -1, -5, -8],       up: [0, 4, 7, 11] },
  { id: "pow5", label: "5th",  sub: "Power",      down: [0, -5, -12, null],    up: [0, 7, 12, -12] }
];

let activeChordId = "solo";
S.chordVoicingDir = "down"; // "down" (melody on top) | "up" (root on bottom)

function applyChordVoicing(chordId) {
  const def = CHORD_VOICINGS.find((c) => c.id === chordId) || CHORD_VOICINGS[0];
  activeChordId = def.id;
  const intervals = S.chordVoicingDir === "up" ? def.up : def.down;

  for (let p = 0; p < 4; p++) {
    const base = 0x30 + p;
    const semi = intervals[p];
    if (semi === null) {
      // Turn off unused layer part
      sendAe20DT1([0x01, 0x00, base, 0x01], [0]);
      if (S.editorState.parts[p]) S.editorState.parts[p].sw = 0;
    } else {
      // Turn on part + set Coarse Tune (offset 0x16, 64 = 0)
      sendAe20DT1([0x01, 0x00, base, 0x01], [1]);
      sendAe20DT1([0x01, 0x00, base, 0x16], [64 + semi]);
      if (S.editorState.parts[p]) {
        S.editorState.parts[p].sw = 1;
        S.editorState.parts[p].coarse = semi;
      }
    }
  }

  renderEditorPartsUI();
  renderChordVoicingUI();
  if (def.id !== "solo") {
    const concertPc = (((S.liveMidiNote || 60) + (S.currentTranspose || 0)) % 12 + 12) % 12;
    bus.dispatchEvent(new CustomEvent("chord:root-change", { detail: { pitchClass: concertPc, chordId: def.id, source: "chord-voicing" } }));
  }
  showToast(
    def.id === "solo"
      ? "Chord Voicing: Solo (ปิดประสาน)"
      : `Chord Voicing → ${def.label} (${def.sub})`
  );
}

function renderChordVoicingUI() {
  const grid = document.getElementById("chordVoicingGrid");
  const readout = document.getElementById("chordIntervalReadout");
  if (!grid) return;

  const activeDef = CHORD_VOICINGS.find((c) => c.id === activeChordId) || CHORD_VOICINGS[0];
  const ivs = S.chordVoicingDir === "up" ? activeDef.up : activeDef.down;

  if (readout) {
    if (activeDef.id === "solo") {
      readout.textContent = "Solo (ปิดประสาน)";
      readout.classList.remove("active");
    } else {
      const txt = ivs
        .map((v, i) => (v === null ? null : `P${i + 1}:${v > 0 ? "+" : ""}${v}`))
        .filter(Boolean)
        .join(" • ");
      readout.textContent = `${activeDef.label} (${txt})`;
      readout.classList.add("active");
    }
  }

  grid.innerHTML = "";
  CHORD_VOICINGS.forEach((c) => {
    const isAct = c.id === activeChordId;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chord-btn" + (isAct ? " active" : "") + (isAct && c.id !== "solo" ? " voiced" : "");
    btn.innerHTML = `<strong>${c.label}</strong><span>${c.sub}</span>`;
    btn.onclick = () => applyChordVoicing(c.id);
    grid.appendChild(btn);
  });

  // Sync Favorite Quick Dock Chord buttons
  document.querySelectorAll(".fav-chord-btn").forEach((b) => {
    const act = b.dataset.fchord === activeChordId;
    b.classList.toggle("active", act && activeChordId === "solo");
    b.classList.toggle("on-purple", act && activeChordId !== "solo");
  });
}

function initChordVoicing() {
  renderChordVoicingUI();
  const dirSel = document.getElementById("chordVoicingDir");
  if (dirSel) {
    dirSel.value = S.chordVoicingDir;
    dirSel.onchange = (e) => {
      S.chordVoicingDir = e.target.value === "up" ? "up" : "down";
      if (activeChordId !== "solo") {
        applyChordVoicing(activeChordId);
      } else {
        renderChordVoicingUI();
      }
    };
  }
}

// ============================================================================
// Dark Stage Mode + Stage Lock + Master FX + A/B Compare + Layer Recipes
// ============================================================================
let editorSnapA = null;
let editorSnapB = null;
let edViewingA = false;

function onEditorPartEqSysEx(partIdx, dataBytes) {
  if (partIdx < 0 || partIdx > 3 || !S.editorState.parts[partIdx]) return;
  S.editorState.parts[partIdx].eqLow  = Math.max(-15, Math.min(15, (dataBytes[1] ?? 64) - 64));
  S.editorState.parts[partIdx].eqMid  = Math.max(-15, Math.min(15, (dataBytes[2] ?? 64) - 64));
  S.editorState.parts[partIdx].eqHigh = Math.max(-15, Math.min(15, (dataBytes[3] ?? 64) - 64));
  renderEditorPartsUI();
}

function onEditorMasterFxSysEx(addr2, dataBytes) {
  if (!S.editorState.fx) {
    S.editorState.fx = {
      reverb: { sw: 1, type: 2, level: 64 },
      delay:  { sw: 0, type: 0, level: 40 },
      chorus: { sw: 1, type: 0, level: 48 }
    };
  }
  const key = addr2 === 0x70 ? "chorus" : addr2 === 0x71 ? "delay" : "reverb";
  S.editorState.fx[key] = {
    sw: dataBytes[0] ? 1 : 0,
    type: clampMidi7(dataBytes[1]),
    level: clampMidi7(dataBytes[2])
  };
  renderMasterFxUI();
}

function renderMasterFxUI() {
  if (!S.editorState.fx) return;
  const { reverb, delay, chorus } = S.editorState.fx;

  const setSw = (id, on) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.toggle("on", !!on);
    el.textContent = on ? "ON" : "OFF";
  };

  setSw("edRevSw", reverb.sw);
  document.getElementById("edRevType").value = String(Math.min(7, reverb.type));
  document.getElementById("edRevLvl").value = String(reverb.level);
  document.getElementById("edRevLvlVal").textContent = String(reverb.level);

  setSw("edDlySw", delay.sw);
  document.getElementById("edDlyType").value = String(Math.min(4, delay.type));
  document.getElementById("edDlyLvl").value = String(delay.level);
  document.getElementById("edDlyLvlVal").textContent = String(delay.level);

  setSw("edChoSw", chorus.sw);
  document.getElementById("edChoType").value = String(Math.min(4, chorus.type));
  document.getElementById("edChoLvl").value = String(chorus.level);
  document.getElementById("edChoLvlVal").textContent = String(chorus.level);

  // Sync Favorite Quick Dock FX sliders & Mini HUD FX readout
  const revTxt = reverb.sw ? String(reverb.level) : "OFF";
  const dlyTxt = delay.sw ? String(delay.level) : "OFF";
  const choTxt = chorus.sw ? String(chorus.level) : "OFF";

  const dRevVal = document.getElementById("dockRevVal");
  const dDlyVal = document.getElementById("dockDlyVal");
  const dChoVal = document.getElementById("dockChoVal");
  if (dRevVal) dRevVal.textContent = revTxt;
  if (dDlyVal) dDlyVal.textContent = dlyTxt;
  if (dChoVal) dChoVal.textContent = choTxt;

  const dRevSl = document.getElementById("dockRevSlider");
  const dDlySl = document.getElementById("dockDlySlider");
  const dChoSl = document.getElementById("dockChoSlider");
  if (dRevSl) dRevSl.value = String(reverb.sw ? reverb.level : 0);
  if (dDlySl) dDlySl.value = String(delay.sw ? delay.level : 0);
  if (dChoSl) dChoSl.value = String(chorus.sw ? chorus.level : 0);

  const hRev = document.getElementById("hudFxRev");
  const hDly = document.getElementById("hudFxDly");
  const hCho = document.getElementById("hudFxCho");
  if (hRev) hRev.textContent = revTxt;
  if (hDly) hDly.textContent = dlyTxt;
  if (hCho) hCho.textContent = choTxt;
}

function snapshotEditorA(silent = false) {
  editorSnapA = clone(S.editorState);
  editorSnapB = clone(S.editorState);
  edViewingA = false;
  const btn = document.getElementById("btnEdToggleAB");
  if (btn) {
    btn.disabled = false;
    btn.classList.remove("is-a");
  }
  const badge = document.getElementById("edAbBadge");
  if (badge) badge.textContent = "B (ปรับแต่ง)";
  if (!silent) showToast("📸 เก็บจุดเทียบ A เรียบร้อย — ลองปรับเสียงแล้วกดสลับ A/B ได้เลย");
}

function toggleEditorAB() {
  if (!editorSnapA) return;
  const btn = document.getElementById("btnEdToggleAB");
  const badge = document.getElementById("edAbBadge");

  if (!edViewingA) {
    // Save current edits as B, switch to A
    editorSnapB = clone(S.editorState);
    S.editorState = clone(editorSnapA);
    edViewingA = true;
    btn.classList.add("is-a");
    badge.textContent = "A (ต้นฉบับ)";
  } else {
    // Switch back to B
    S.editorState = clone(editorSnapB);
    edViewingA = false;
    btn.classList.remove("is-a");
    badge.textContent = "B (ปรับแต่ง)";
  }

  renderEditorCommonUI();
  renderEditorS1S2UI();
  renderMasterFxUI();
  renderEditorPartsUI();
  pushFullEditorToAe20();
}

function applyLayerRecipe(recipeId) {
  if (!editorSnapA) snapshotEditorA(true);
  if (edViewingA) {
    edViewingA = false;
    document.getElementById("btnEdToggleAB")?.classList.remove("is-a");
    const badge = document.getElementById("edAbBadge");
    if (badge) badge.textContent = "B (ปรับแต่ง)";
  }

  const p0 = S.editorState.parts[0];
  const p1 = S.editorState.parts[1];
  const p2 = S.editorState.parts[2];
  const p3 = S.editorState.parts[3];

  if (recipeId === "stereo") {
    p1.sw = 1;
    p1.msb = p0.msb; p1.lsb = p0.lsb; p1.pc = p0.pc;
    p1.level = Math.max(70, p0.level - 5);
    p0.pan = 39;  // L25
    p1.pan = 89;  // R25
    p0.fine = -6;
    p1.fine = 6;
    showToast("ใช้สูตร + Stereo Detune (±6c, Pan L25/R25)");
  } else if (recipeId === "suboct") {
    const target = p1.sw ? p2 : p1;
    target.sw = 1;
    target.msb = p0.msb; target.lsb = p0.lsb; target.pc = p0.pc;
    target.coarse = -12;
    target.level = 62;
    target.pan = 64;
    showToast("ใช้สูตร + Sub Octave (-12)");
  } else if (recipeId === "flute") {
    p1.sw = 1;
    p1.msb = 0x47; p1.lsb = 0x08; p1.pc = 0x17; // Matt Flute
    p1.level = 30;
    p1.coarse = 0;
    p1.pan = 64;
    p1.reverb = 50;
    showToast("ใช้สูตร + Breath Flute Layer ที่ Part 2");
  } else if (recipeId === "flutep3") {
    // Keep Part 1 & Part 2 as-is (always ON: X-Fade 0..127), add SuperNATURAL Flute at Part 3 (X-Fade 64..127)
    // S1 = X-Fade (Latch) brings Part 3 Flute IN/OUT | S2 = CC#81 Fall (Momentary)
    p0.rxS1 = 0; p0.rxS2 = 1; p0.xfLow = 0; p0.xfUp = 127; p0.xfFadeLow = 0; p0.xfFadeUp = 0; p0.xfPos = 0;
    p1.rxS1 = 0; p1.rxS2 = 1; p1.xfLow = 0; p1.xfUp = 127; p1.xfFadeLow = 0; p1.xfFadeUp = 0; p1.xfPos = 0;

    p2.sw = 1; p2.msb = 89; p2.lsb = 66; p2.pc = 9; p2._uiCat = "Flute"; // SuperNATURAL Flute
    p2.level = 82; p2.pan = 64; p2.coarse = 0; p2.fine = 0; p2.reverb = 38;
    p2.rxS1 = 1; p2.rxS2 = 1;
    p2.xfLow = 64; p2.xfUp = 127; p2.xfFadeLow = 0; p2.xfFadeUp = 0; p2.xfPos = 0;

    S.editorState.s1 = { func: 114, mode: 0, outMin: 0, outMax: 127 }; // X-Fade Latch (เปิด/ปิด Flute P3)
    S.editorState.s2 = { func: 80,  mode: 1, outMin: 0, outMax: 127 }; // CC#81 Fall Momentary

    renderEditorS1S2UI();
    renderEditorPartsUI();
    pushFullEditorToAe20().then(() => {
      sendAe20DT1([0x01, 0x00, 0x30, 0x59], [0, 127, 0, 0, 0]);
      sendAe20DT1([0x01, 0x00, 0x31, 0x59], [0, 127, 0, 0, 0]);
      sendAe20DT1([0x01, 0x00, 0x32, 0x59], [64, 127, 0, 0, 0]);
    });
    showToast("🪈 เพิ่ม Flute ที่ Part 3 แล้ว! กด S1 เปิด/ปิด Flute • กด S2 = Fall");
    return;
  } else if (recipeId === "pad") {
    p3.sw = 1;
    p3.msb = 0x47; p3.lsb = 0x08; p3.pc = 0x4A; // P5 Ethrl Pad
    p3.level = 32;
    p3.coarse = -12;
    p3.pan = 64;
    p3.reverb = 70;
    showToast("ใช้สูตร + Warm Pad Cushion ที่ Part 4");
  } else if (recipeId === "xfade12") {
    // Keep whatever 2 sounds are currently selected in Part 1 & Part 2, and wire S1 to X-Fade toggle between them!
    p0.sw = 1; p0.rxS1 = 1;
    p0.xfLow = 0; p0.xfUp = 63; p0.xfFadeLow = 0; p0.xfFadeUp = 0; p0.xfPos = 0;

    p1.sw = 1; p1.rxS1 = 1;
    p1.xfLow = 64; p1.xfUp = 127; p1.xfFadeLow = 0; p1.xfFadeUp = 0; p1.xfPos = 0;

    S.editorState.s1 = { func: 114, mode: 0, outMin: 0, outMax: 127 }; // X-Fade Latch

    renderEditorS1S2UI();
    renderEditorPartsUI();
    pushFullEditorToAe20().then(() => {
      sendAe20DT1([0x01, 0x00, 0x30, 0x59], [0, 63, 0, 0, 0]);
      sendAe20DT1([0x01, 0x00, 0x31, 0x59], [64, 127, 0, 0, 0]);
    });
    showToast("⇄ ตั้งค่า X-Fade สลับ Part 1 ↔ Part 2 ด้วยปุ่ม S1 เรียบร้อย!");
    return;
  } else if (recipeId === "tpmute") {
    // Part 1 = SuperNATURAL Trumpet 1 (89/66/31), Part 2 = SuperNATURAL Mute Trumpet (89/66/35)
    // S1 = X-Fade (Latch 0 <-> 127) switches Open Trumpet <-> Mute Trumpet; S2 = Fall (CC#81)
    S.editorState.name = "Tp Open/Mute";
    S.editorState.transpose = -2; // Bb Trumpet
    S.editorState.octave = 0;

    p0.sw = 1; p0.msb = 89; p0.lsb = 66; p0.pc = 31; p0._uiCat = "Solo Brass";
    p0.level = 105; p0.pan = 64; p0.coarse = 0; p0.fine = 0; p0.rxS1 = 1; p0.rxS2 = 1;
    p0.xfLow = 0; p0.xfUp = 63; p0.xfFadeLow = 0; p0.xfFadeUp = 0; p0.xfPos = 0;

    p1.sw = 1; p1.msb = 89; p1.lsb = 66; p1.pc = 35; p1._uiCat = "Solo Brass";
    p1.level = 105; p1.pan = 64; p1.coarse = 0; p1.fine = 0; p1.rxS1 = 1; p1.rxS2 = 1;
    p1.xfLow = 64; p1.xfUp = 127; p1.xfFadeLow = 0; p1.xfFadeUp = 0; p1.xfPos = 0;

    p2.sw = 0;
    p3.sw = 0;

    S.editorState.s1 = { func: 114, mode: 0, outMin: 0, outMax: 127 }; // X-Fade Latch
    S.editorState.s2 = { func: 80,  mode: 1, outMin: 0, outMax: 127 }; // CC 81 (Fall) Momentary

    renderEditorCommonUI();
    renderEditorS1S2UI();
    renderEditorPartsUI();
    pushFullEditorToAe20().then(() => {
      // Configure X-Fade Ranges: Part 1 active 0..63, Part 2 active 64..127, Position = 0 (Open Trumpet)
      sendAe20DT1([0x01, 0x00, 0x30, 0x59], [0, 63, 0, 0, 0]);
      sendAe20DT1([0x01, 0x00, 0x31, 0x59], [64, 127, 0, 0, 0]);
    });
    showToast("🎺 ตั้งค่า Trumpet ↔ Mute สำเร็จ! กด S1 สลับเสียง • กด S2 = Fall (กด เซฟลง User ใหม่ เพื่อบันทึกถาวร)");
    return;
  } else if (recipeId === "realbrass") {
    // Realistic 4-Horn SuperNATURAL Brass Section:
    // P1: Trumpet 1 (0, L18, -5c) + P2: Alto Sax 1 (0, R18, +6c) -> always ON (X-Fade 0..127)
    // P3: Trombone (-12, L30, -4c) + P4: Tenor Sax 2 (-12, R30, +5c) -> Dubbed ON when S1 (X-Fade) is toggled ON!
    // S1 = X-Fade (Latch) to Dub -1 Octave | S2 = CC#81 Fall (Momentary) | Crisp Staccato via CC#80
    S.editorState.name = "Real Brass 4Hrn";
    S.editorState.volume = 108;
    S.editorState.transpose = 0;
    S.editorState.octave = 0;

    // P1: Trumpet 1 (SuperNATURAL)
    p0.sw = 1; p0.msb = 89; p0.lsb = 66; p0.pc = 31; p0._uiCat = "Solo Brass";
    p0.level = 102; p0.pan = 46; p0.coarse = 0; p0.fine = -5;
    p0.reverb = 28; p0.chorus = 8; p0.attack = 10; p0.cutoff = 8;
    p0.eqLow = -2; p0.eqMid = 2; p0.eqHigh = 3;
    p0.rxS1 = 0; p0.rxS2 = 1;
    p0.xfLow = 0; p0.xfUp = 127; p0.xfFadeLow = 0; p0.xfFadeUp = 0; p0.xfPos = 0;

    // P2: Alto Sax 1 (SuperNATURAL)
    p1.sw = 1; p1.msb = 89; p1.lsb = 66; p1.pc = 2; p1._uiCat = "Sax";
    p1.level = 92; p1.pan = 82; p1.coarse = 0; p1.fine = 6;
    p1.reverb = 28; p1.chorus = 8; p1.attack = 10; p1.cutoff = 6;
    p1.eqLow = -1; p1.eqMid = 1; p1.eqHigh = 2;
    p1.rxS1 = 0; p1.rxS2 = 1;
    p1.xfLow = 0; p1.xfUp = 127; p1.xfFadeLow = 0; p1.xfFadeUp = 0; p1.xfPos = 0;

    // P3: Trombone (-1 Octave Dub via S1 X-Fade 64..127)
    p2.sw = 1; p2.msb = 89; p2.lsb = 66; p2.pc = 39; p2._uiCat = "Solo Brass";
    p2.level = 96; p2.pan = 34; p2.coarse = -12; p2.fine = -4;
    p2.reverb = 24; p2.chorus = 6; p2.attack = 8; p2.cutoff = 4;
    p2.eqLow = 2; p2.eqMid = 1; p2.eqHigh = 1;
    p2.rxS1 = 1; p2.rxS2 = 1;
    p2.xfLow = 64; p2.xfUp = 127; p2.xfFadeLow = 0; p2.xfFadeUp = 0; p2.xfPos = 0;

    // P4: Tenor Sax 2 (-1 Octave Dub via S1 X-Fade 64..127)
    p3.sw = 1; p3.msb = 89; p3.lsb = 66; p3.pc = 5; p3._uiCat = "Sax";
    p3.level = 90; p3.pan = 94; p3.coarse = -12; p3.fine = 5;
    p3.reverb = 24; p3.chorus = 6; p3.attack = 8; p3.cutoff = 4;
    p3.eqLow = 2; p3.eqMid = 0; p3.eqHigh = 2;
    p3.rxS1 = 1; p3.rxS2 = 1;
    p3.xfLow = 64; p3.xfUp = 127; p3.xfFadeLow = 0; p3.xfFadeUp = 0; p3.xfPos = 0;

    // Tight Studio Room Reverb so Staccato hits stay punchy & crisp
    S.editorState.fx.reverb = { sw: 1, type: 1, level: 38 };
    S.editorState.fx.delay  = { sw: 0, type: 0, level: 0 };
    S.editorState.fx.chorus = { sw: 0, type: 0, level: 0 };

    S.editorState.s1 = { func: 114, mode: 0, outMin: 0, outMax: 127 }; // X-Fade Latch (Unison คู่ 8 ON/OFF)
    S.editorState.s2 = { func: 112, mode: 0, outMin: 0, outMax: 127 }; // Harmony Sw Latch (เสียงประสาน ON/OFF)

    renderEditorCommonUI();
    renderEditorS1S2UI();
    renderMasterFxUI();
    renderEditorPartsUI();
    pushFullEditorToAe20().then(() => {
      // X-Fade ranges: P1+P2 always ON (0..127), P3+P4 (-1 Oct) ON when S1 toggled ON (64..127)
      sendAe20DT1([0x01, 0x00, 0x30, 0x59], [0, 127, 0, 0, 0]);
      sendAe20DT1([0x01, 0x00, 0x31, 0x59], [0, 127, 0, 0, 0]);
      sendAe20DT1([0x01, 0x00, 0x32, 0x59], [64, 127, 0, 0, 0]);
      sendAe20DT1([0x01, 0x00, 0x33, 0x59], [64, 127, 0, 0, 0]);
    });
    showToast("🎷 โหลด Real Brass 4-Horn แล้ว! S1 = Unison คู่ 8 (-1 Oct) • S2 = เสียงประสาน (Harmony)");
    return;
  }

  renderEditorPartsUI();
  pushFullEditorToAe20();
}

function initEditorExtras() {
  renderMasterFxUI();

  // Master FX bindings
  const bindFx = (key, addr2, swId, typeId, lvlId, valId) => {
    document.getElementById(swId).onclick = () => {
      S.editorState.fx[key].sw = S.editorState.fx[key].sw ? 0 : 1;
      sendAe20DT1([0x01, 0x00, addr2, 0x00], [S.editorState.fx[key].sw]);
      renderMasterFxUI();
    };
    document.getElementById(typeId).onchange = (e) => {
      S.editorState.fx[key].type = clampMidi7(e.target.value);
      sendAe20DT1([0x01, 0x00, addr2, 0x01], [S.editorState.fx[key].type]);
    };
    document.getElementById(lvlId).oninput = (e) => {
      S.editorState.fx[key].level = clampMidi7(e.target.value);
      document.getElementById(valId).textContent = String(S.editorState.fx[key].level);
      sendAe20DT1([0x01, 0x00, addr2, 0x02], [S.editorState.fx[key].level]);
    };
  };

  bindFx("reverb", 0x72, "edRevSw", "edRevType", "edRevLvl", "edRevLvlVal");
  bindFx("delay",  0x71, "edDlySw", "edDlyType", "edDlyLvl", "edDlyLvlVal");
  bindFx("chorus", 0x70, "edChoSw", "edChoType", "edChoLvl", "edChoLvlVal");

  // A/B Compare & One-Tap Recipes
  document.getElementById("btnEdSnapA").onclick = () => snapshotEditorA(false);
  document.getElementById("btnEdToggleAB").onclick = toggleEditorAB;
  document.querySelectorAll(".recipe-btn").forEach((btn) => {
    btn.onclick = () => applyLayerRecipe(btn.dataset.recipe);
  });

  // ★ Smart SuperNATURAL / N-Control Panel (Auto-adapts per Part 1 instrument!)
  initSuperNaturalPanel();
}

const SN_CONTROL_PROFILES = {
  sax_brass: {
    badge: "Sax / Brass",
    sliders: [
      { cc: 16, label: "เสียงลม / Noise Level", def: 64 },
      { cc: 18, label: "Growl / ความแหบคำราม", def: 0 },
      { cc: 1,  label: "Vibrato / Modulation", def: 0 }
    ],
    switches: [
      { cc: 19, name: "Bend Mode", sub: "สลับโหมด Bend / Legato" },
      { cc: 80, name: "Staccato", sub: "เป่าสั้นกระชับ" },
      { cc: 81, name: "Fall", sub: "เสียงตกท้ายโน้ต" },
      { cc: 82, name: "Subtone", sub: "เสียงซับโทน (ลมละมุน)" }
    ]
  },
  woodwind: {
    badge: "Woodwind / Flute",
    sliders: [
      { cc: 16, label: "Breath Noise / ลมเป่า", def: 64 },
      { cc: 18, label: "Growl / Overblow", def: 0 },
      { cc: 1,  label: "Vibrato / ลูกคอ", def: 0 }
    ],
    switches: [
      { cc: 19, name: "Bend Mode", sub: "โหมด Bend / ลิ้นรัว" },
      { cc: 80, name: "Staccato", sub: "เป่าสั้นกระชับ" },
      { cc: 81, name: "Fall / Accent", sub: "ตกท้ายโน้ต / เน้นหัวโน้ต" },
      { cc: 82, name: "Subtone", sub: "โหมดลมนุ่ม" }
    ]
  },
  strings: {
    badge: "Strings (Violin / Cello / Erhu)",
    sliders: [
      { cc: 16, label: "Bow Noise / เสียงคันชัก", def: 64 },
      { cc: 1,  label: "Vibrato / สั่นนิ้ว", def: 0 },
      { cc: 11, label: "Expression / ไดนามิก", def: 127 }
    ],
    switches: [
      { cc: 80, name: "Staccato", sub: "สีสั้นกระชับ" },
      { cc: 81, name: "Pizzicato", sub: "ดีดสาย (Pizz)" },
      { cc: 82, name: "Tremolo", sub: "สั่นคันชักรัว" },
      { cc: 19, name: "Bend Mode", sub: "โหมด Bend / ลื่นไหล" }
    ]
  },
  mallet: {
    badge: "Mallet / Steel Drums",
    sliders: [
      { cc: 16, label: "Mallet Hardness / ความแข็งไม้", def: 64 },
      { cc: 17, label: "Roll Speed / ความเร็วรัว", def: 64 },
      { cc: 18, label: "Mute Level / อุดหางเสียง", def: 0 }
    ],
    switches: [
      { cc: 19, name: "Bend Mode", sub: "โหมด Bend" },
      { cc: 80, name: "Mute Sw", sub: "กดหยุดหางเสียง" },
      { cc: 83, name: "Roll Sw", sub: "เปิด/ปิดการรัวไม้" },
      { cc: 2,  name: "Roll", sub: "รัวไม้ค้าง" }
    ]
  },
  plucked: {
    badge: "Guitar / Plucked",
    sliders: [
      { cc: 16, label: "Pick / Fret Noise", def: 64 },
      { cc: 18, label: "Body / Tone", def: 64 },
      { cc: 1,  label: "Vibrato", def: 0 }
    ],
    switches: [
      { cc: 19, name: "Bend / Slide", sub: "สไลด์ / ดันสาย" },
      { cc: 80, name: "Mute / Palm", sub: "อุดสาย (Palm Mute)" },
      { cc: 81, name: "Tremolo / Strum", sub: "รัวดีด / เกา" },
      { cc: 82, name: "Harmonics", sub: "เสียงฮาร์โมนิก" }
    ]
  },
  synth: {
    badge: "ZEN-Core / Synth",
    sliders: [
      { cc: 74, label: "Filter Cutoff / ความสว่าง", def: 64 },
      { cc: 71, label: "Resonance / ความพุ่ง", def: 64 },
      { cc: 1,  label: "Modulation / Vibrato", def: 0 }
    ],
    switches: [
      { cc: 65, name: "Portamento Sw", sub: "เปิด/ปิดเสียงเลื้อย" },
      { cc: 64, name: "Hold / Sustain", sub: "ค้างเสียง" },
      { cc: 28, name: "Harmony Sw", sub: "ประสานเสียง" },
      { cc: 80, name: "Alt FX / Growl", sub: "เทคนิคเสริม" }
    ]
  }
};

let snLiveCcVals = {};
let snLiveSwState = {};

function detectPart1SnProfile() {
  const p0 = S.editorState.parts[0];
  const tone = p0 ? findFactoryTone(p0.msb, p0.lsb, p0.pc) : null;
  const cat = (p0 && p0._uiCat) || (tone && tone.cat) || "";
  const toneName = tone ? tone.name : (S.editorState.name || "Part 1");

  if (["Sax", "Solo Brass", "Ensemble Brass"].includes(cat)) {
    return { key: "sax_brass", toneName, ...SN_CONTROL_PROFILES.sax_brass };
  }
  if (["Flute", "Wind", "Recorder", "Harmonica"].includes(cat)) {
    return { key: "woodwind", toneName, ...SN_CONTROL_PROFILES.woodwind };
  }
  if (["Solo Strings", "Ensemble Strings"].includes(cat)) {
    return { key: "strings", toneName, ...SN_CONTROL_PROFILES.strings };
  }
  if (["Mallet", "Percussion", "Bell", "Celesta"].includes(cat)) {
    return { key: "mallet", toneName, ...SN_CONTROL_PROFILES.mallet };
  }
  if (["Plucked/Stroke", "Ac.Guitar", "E.Guitar", "Dist.Guitar", "Ac.Bass", "E.Bass"].includes(cat)) {
    return { key: "plucked", toneName, ...SN_CONTROL_PROFILES.plucked };
  }
  if (tone && tone.engine === "SuperNATURAL") {
    return { key: "sax_brass", toneName, ...SN_CONTROL_PROFILES.sax_brass };
  }
  return { key: "synth", toneName, ...SN_CONTROL_PROFILES.synth };
}

function renderSuperNaturalPanel() {
  const slidersBox = document.getElementById("snSlidersRow");
  const switchesBox = document.getElementById("snSwitchesRow");
  const badgeEl = document.getElementById("snProfileBadge");
  if (!slidersBox || !switchesBox) return;

  const prof = detectPart1SnProfile();
  if (badgeEl) badgeEl.textContent = `${prof.toneName} • ${prof.badge}`;

  slidersBox.innerHTML = "";
  prof.sliders.forEach((s) => {
    const curVal = snLiveCcVals[s.cc] !== undefined ? snLiveCcVals[s.cc] : s.def;
    const card = document.createElement("div");
    card.className = "cc-slider-card";
    card.innerHTML = `
      <div class="cc-slider-head"><span>${s.label} (CC#${s.cc})</span><strong>${curVal}</strong></div>
      <input type="range" min="0" max="127" value="${curVal}" class="cc-slider" />
    `;
    const lbl = card.querySelector("strong");
    card.querySelector("input").oninput = (e) => {
      const v = clampMidi7(e.target.value);
      snLiveCcVals[s.cc] = v;
      lbl.textContent = String(v);
      sendControlChange(s.cc, v);
    };
    slidersBox.appendChild(card);
  });

  switchesBox.innerHTML = "";
  prof.switches.forEach((sw) => {
    const isOn = !!snLiveSwState[sw.cc];
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sn-sw-btn" + (isOn ? " active" : "");
    btn.innerHTML = `<strong>${sw.name}</strong><span>${sw.sub} (CC#${sw.cc})</span>`;
    btn.onclick = () => {
      const next = !snLiveSwState[sw.cc];
      snLiveSwState[sw.cc] = next;
      btn.classList.toggle("active", next);
      sendControlChange(sw.cc, next ? 127 : 0);
      showToast(`${sw.name}: ${next ? "ON" : "OFF"}`);
    };
    switchesBox.appendChild(btn);
  });
}

function initSuperNaturalPanel() {
  renderSuperNaturalPanel();
  const resetBtn = document.getElementById("btnResetSnCtrl");
  if (resetBtn) {
    resetBtn.onclick = () => {
      const prof = detectPart1SnProfile();
      prof.sliders.forEach((s) => {
        snLiveCcVals[s.cc] = s.def;
        sendControlChange(s.cc, s.def);
      });
      prof.switches.forEach((sw) => {
        snLiveSwState[sw.cc] = false;
        sendControlChange(sw.cc, 0);
      });
      renderSuperNaturalPanel();
      showToast(`รีเซ็ต N Control (${prof.badge}) แล้ว`);
    };
  }
}

const WAKE_LOCK_PREF_KEY = "ae20_u05_wakelock_v1";
const wakeLockControllerState = {
  wanted: true,
  status: "off", // "on" | "armed" | "unsupported" | "off"
  sentinel: null,
  gestureArmed: false,
  initialized: false
};

function isScreenWakeLockSupported() {
  return typeof navigator !== "undefined" && !!navigator.wakeLock && typeof navigator.wakeLock.request === "function";
}

function getWakeLockDiagnosticState() {
  return {
    supported: isScreenWakeLockSupported(),
    wanted: wakeLockControllerState.wanted,
    status: wakeLockControllerState.status,
    active: !!(wakeLockControllerState.sentinel && !wakeLockControllerState.sentinel.released)
  };
}

function initStageThemeAndLock() {
  const PREFS_KEY = "ae20_u05_ui_prefs_v2";
  // Default: Dark Stage Mode + Clean Show Mode (locked = true) + Wake Lock ON + iPad Fit ON + Auto iPhone Mode if screen <= 600px
  const isSmallPhone = () => window.innerWidth <= 600;
  let prefs = { dark: true, locked: true, fit: true, wakeLock: true, iphone: isSmallPhone(), iphoneManual: false };
  try {
    const saved = JSON.parse(localStorage.getItem(PREFS_KEY) || "null");
    if (saved) prefs = { ...prefs, ...saved };
    const savedWl = localStorage.getItem(WAKE_LOCK_PREF_KEY);
    if (savedWl === "0" || savedWl === "1") {
      prefs.wakeLock = savedWl === "1";
    }
    // Always open in clean Show Mode (never start in Edit Mode on initial load)
    prefs.locked = true;
    // Always auto-enable iPhone mode on <= 600px phones unless user explicitly toggled it off on this device
    if (isSmallPhone() && !prefs.iphoneManual) prefs.iphone = true;
  } catch (_) {}

  window.addEventListener("resize", () => {
    if (prefs.iphoneManual) return;
    const shouldIphone = isSmallPhone();
    if (prefs.iphone !== shouldIphone) {
      prefs.iphone = shouldIphone;
      applyPrefs();
    }
  });

  const applyPrefs = () => {
    const isEditMode = !prefs.locked;
    document.body.classList.toggle("dark-stage", !!prefs.dark);
    document.body.classList.toggle("stage-locked", !!prefs.locked);
    document.body.classList.toggle("fit-screen", !!prefs.fit);
    document.body.classList.toggle("iphone-mode", !!prefs.iphone);

    const iphBtn = document.getElementById("btnIphoneMode");
    if (iphBtn) {
      iphBtn.classList.toggle("active", !!prefs.iphone);
      iphBtn.textContent = prefs.iphone ? "📱 iPhone: เปิด" : "📱 iPhone";
    }

    const fitBtn = document.getElementById("btnFitScreen");
    if (fitBtn) {
      fitBtn.classList.toggle("active", !!prefs.fit);
      fitBtn.textContent = prefs.fit ? "📱 พอดีจอ: เปิด" : "📱 พอดีจอ";
    }

    const darkBtn = document.getElementById("btnDarkStage");
    if (darkBtn) darkBtn.textContent = prefs.dark ? "☀️ สว่าง" : "🌙 มืด";
    const perfThemeBtn = document.getElementById("btnPerformHeroTheme");
    if (perfThemeBtn) perfThemeBtn.textContent = prefs.dark ? "☀️" : "🌙";
    const iphThemeBtn = document.getElementById("btnIphThemeToggle");
    if (iphThemeBtn) iphThemeBtn.textContent = prefs.dark ? "☀️" : "🌙";

    const editBtn = document.getElementById("btnStageLock");
    if (editBtn) {
      editBtn.textContent = isEditMode ? "✓ เสร็จสิ้น (Edit)" : "✎ แก้ไข";
      editBtn.classList.toggle("locked", isEditMode);
    }

    // Sync Favorite Edit Mode & Extra Buttons Edit Mode cleanly with top ✎ แก้ไข button
    if (S.favEditMode !== isEditMode) {
      S.favEditMode = isEditMode;
      renderFavorites();
    }
    if (prefs.locked && S.extraBtnsEditMode) {
      S.extraBtnsEditMode = false;
      renderExtraPerfButtons();
    }
    syncScreenWakeLock(!!prefs.wakeLock).catch(() => {});
  };

  // Screen Wake Lock Controller (Default ON in Stage Mode, localStorage persisted, 1st-gesture + visibilitychange resilient)
  const FALLBACK_TOOLTIP = "เบราว์เซอร์นี้ไม่รองรับ Web Wake Lock (เช่น Bluefy / iOS WebView รุ่นเก่า) — กรุณาเช็กการตั้งค่า iPad: Settings → Display & Brightness → Auto-Lock → Never";

  function updateWakeLockUI(state) {
    wakeLockControllerState.status = state;
    const isPressed = wakeLockControllerState.wanted;
    const badge = document.getElementById("wakeLockBadge");
    const topBtn = document.getElementById("btnWakeLockTop");
    const midiBtn = document.getElementById("btnWakeLockMidi");
    const hintEl = document.getElementById("wakeLockFallbackHint");

    const applyClasses = (el) => {
      if (!el) return;
      el.classList.remove("wl-on", "wl-fallback", "wl-off");
      el.classList.add(state === "on" || state === "armed" ? "wl-on" : state === "unsupported" ? "wl-fallback" : "wl-off");
      el.setAttribute("aria-pressed", isPressed ? "true" : "false");
    };

    applyClasses(badge);
    applyClasses(topBtn);
    applyClasses(midiBtn);

    if (state === "on") {
      const tip = "🔒 กันจอดับ (Wake Lock) ทำงานอยู่ — หน้าจอจะไม่ดับเองระหว่างเล่นสด (แตะเพื่อปิด)";
      if (badge) { badge.textContent = "🔒 กันจอดับ: ON"; badge.title = tip; }
      if (topBtn) { topBtn.textContent = "🔒 กันจอดับ ✓"; topBtn.title = tip; }
      if (midiBtn) { midiBtn.textContent = "🔒 กันจอดับ (Wake Lock): เปิด ✓"; midiBtn.title = tip; }
      if (hintEl) hintEl.textContent = "สถานะ: เปิดค้างหน้าจอสำเร็จ (Screen Wake Lock Active • ต่ออายุอัตโนมัติเมื่อสลับกลับมาหน้าเว็บ)";
    } else if (state === "armed") {
      const tip = "🔒 กันจอดับ (Wake Lock) เปิดไว้แล้ว — จะล็อกหน้าจอไม่ให้ดับทันทีที่แตะหน้าจอครั้งแรก";
      if (badge) { badge.textContent = "🔒 กันจอดับ: พร้อม"; badge.title = tip; }
      if (topBtn) { topBtn.textContent = "🔒 กันจอดับ"; topBtn.title = tip; }
      if (midiBtn) { midiBtn.textContent = "🔒 กันจอดับ (Wake Lock): พร้อมล็อก"; midiBtn.title = tip; }
      if (hintEl) hintEl.textContent = "สถานะ: เปิดไว้แล้ว (แตะหน้าจอ 1 ครั้งเพื่อเริ่มล็อกหน้าจอตามมาตรฐานเบราว์เซอร์)";
    } else if (state === "unsupported") {
      if (badge) { badge.textContent = "🔆 กันจอดับ: ตั้งค่า iPad"; badge.title = FALLBACK_TOOLTIP; }
      if (topBtn) { topBtn.textContent = "🔆 กันจอดับ (iPad)"; topBtn.title = FALLBACK_TOOLTIP; }
      if (midiBtn) { midiBtn.textContent = "🔒 กันจอดับ (Wake Lock): เช็ก Auto-Lock"; midiBtn.title = FALLBACK_TOOLTIP; }
      if (hintEl) hintEl.textContent = "💡 เบราว์เซอร์นี้ไม่รองรับ Web Wake Lock — แนะนำเช็กตั้งค่า iPad: Settings → Display & Brightness → Auto-Lock → Never";
    } else {
      const tip = "🔓 ปิดโหมดกันจอดับอยู่ — แตะเพื่อเปิด 🔒 กันจอดับ (Wake Lock)";
      if (badge) { badge.textContent = "🔓 กันจอดับ: OFF"; badge.title = tip; }
      if (topBtn) { topBtn.textContent = "🔓 กันจอดับ"; topBtn.title = tip; }
      if (midiBtn) { midiBtn.textContent = "🔒 กันจอดับ (Wake Lock): ปิด"; midiBtn.title = tip; }
      if (hintEl) hintEl.textContent = "สถานะ: ปิดอยู่ (หน้าจอจะพักตามเวลา Auto-Lock ปกติของเครื่อง)";
    }
  }

  function armFirstGestureWakeLock() {
    if (wakeLockControllerState.gestureArmed || typeof window === "undefined") return;
    wakeLockControllerState.gestureArmed = true;
    const onFirstGesture = () => {
      wakeLockControllerState.gestureArmed = false;
      window.removeEventListener("pointerdown", onFirstGesture);
      window.removeEventListener("touchstart", onFirstGesture);
      window.removeEventListener("keydown", onFirstGesture);
      if (wakeLockControllerState.wanted) {
        syncScreenWakeLock(true).catch(() => {});
      }
    };
    window.addEventListener("pointerdown", onFirstGesture, { passive: true });
    window.addEventListener("touchstart", onFirstGesture, { passive: true });
    window.addEventListener("keydown", onFirstGesture, { passive: true });
  }

  async function syncScreenWakeLock(shouldHold) {
    wakeLockControllerState.wanted = !!shouldHold;
    if (!wakeLockControllerState.wanted) {
      if (wakeLockControllerState.sentinel) {
        const prev = wakeLockControllerState.sentinel;
        wakeLockControllerState.sentinel = null;
        try { await prev.release(); } catch (_) {}
      }
      updateWakeLockUI("off");
      return false;
    }

    if (!isScreenWakeLockSupported()) {
      updateWakeLockUI("unsupported");
      return false;
    }

    if (document.visibilityState === "hidden") {
      updateWakeLockUI("armed");
      return false;
    }

    if (wakeLockControllerState.sentinel && !wakeLockControllerState.sentinel.released) {
      updateWakeLockUI("on");
      return true;
    }

    try {
      const sentinel = await navigator.wakeLock.request("screen");
      // Guard against race if user toggled OFF while request() was awaiting
      if (!wakeLockControllerState.wanted) {
        try { await sentinel.release(); } catch (_) {}
        updateWakeLockUI("off");
        return false;
      }
      wakeLockControllerState.sentinel = sentinel;
      updateWakeLockUI("on");
      if (sentinel && typeof sentinel.addEventListener === "function") {
        sentinel.addEventListener("release", () => {
          if (wakeLockControllerState.sentinel === sentinel) {
            wakeLockControllerState.sentinel = null;
          }
          if (!wakeLockControllerState.wanted) {
            updateWakeLockUI("off");
          } else if (document.visibilityState === "visible") {
            armFirstGestureWakeLock();
            updateWakeLockUI("armed");
          }
        });
      }
      return true;
    } catch (_) {
      // Typically NotAllowedError before first user gesture -> arm 1st-gesture listener silently!
      armFirstGestureWakeLock();
      updateWakeLockUI("armed");
      return false;
    }
  }

  function toggleWakeLockPref() {
    prefs.wakeLock = !prefs.wakeLock;
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
      localStorage.setItem(WAKE_LOCK_PREF_KEY, prefs.wakeLock ? "1" : "0");
    } catch (_) {}
    syncScreenWakeLock(prefs.wakeLock)
      .then((acquired) => {
        if (!prefs.wakeLock) {
          showToast("🔓 ปิดโหมดกันจอดับ (Wake Lock: OFF)");
        } else if (!isScreenWakeLockSupported()) {
          showToast("💡 เบราว์เซอร์นี้ไม่รองรับ Wake Lock — แนะนำตั้ง Auto-Lock บน iPad เป็น Never");
        } else if (acquired) {
          showToast("🔒 เปิดโหมดกันจอดับ (Screen Wake Lock: ON)");
        } else {
          showToast("🔒 เปิดโหมดกันจอดับแล้ว (จะล็อกหน้าจออัตโนมัติ)");
        }
      })
      .catch(() => {});
  }

  ["btnWakeLockTop", "btnWakeLockMidi", "wakeLockBadge"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.onclick = toggleWakeLockPref;
  });

  if (!wakeLockControllerState.initialized) {
    wakeLockControllerState.initialized = true;
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible" && wakeLockControllerState.wanted) {
        syncScreenWakeLock(true).catch(() => {});
      }
    });
  }
  armFirstGestureWakeLock();

  applyPrefs();

  // Header View & MIDI Popover toggle
  const vpBtn = document.getElementById("btnViewPopover");
  const vpMenu = document.getElementById("viewPopoverMenu");
  if (vpBtn && vpMenu) {
    vpBtn.onclick = (e) => {
      e.stopPropagation();
      const open = !vpMenu.classList.contains("hidden");
      vpMenu.classList.toggle("hidden", open);
      vpBtn.classList.toggle("active", !open);
    };
    vpMenu.onclick = (e) => e.stopPropagation();
    document.addEventListener("click", () => {
      if (!vpMenu.classList.contains("hidden")) {
        vpMenu.classList.add("hidden");
        vpBtn.classList.remove("active");
      }
    });
  }

  const iphBtnEl = document.getElementById("btnIphoneMode");
  if (iphBtnEl) {
    iphBtnEl.onclick = () => {
      prefs.iphone = !prefs.iphone;
      prefs.iphoneManual = true;
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
      applyPrefs();
      showToast(prefs.iphone ? "📱 เปิดโหมด iPhone (3 คอลัมน์ + แถบคีย์ด่วน)" : "ปิดโหมด iPhone กลับเป็นโหมด iPad/Mac");
    };
  }

  // Unified Tools Drawer toggle (Progressive Disclosure: Hick's Law)
  const toggleToolsDrawer = () => {
    const open = document.body.classList.toggle("tools-drawer-open");
    document.body.classList.toggle("iphone-drawer-open", open);
    const iphDr = document.getElementById("btnIphDrawerToggle");
    if (iphDr) iphDr.classList.toggle("active", open);
    const thDr = document.getElementById("btnThumbTools");
    if (thDr) {
      thDr.classList.toggle("active", open);
      thDr.textContent = open ? "✕ ปิดเครื่องมือ" : "🎛️ เครื่องมือ";
    }
    if (open && typeof renderPerformMixerDock === "function") renderPerformMixerDock();
  };

  // Bottom Thumb Control Bar bindings (Fitts's Law & Thumb Zone)
  const thTrDown = document.getElementById("btnThumbTrDown");
  const thTrUp = document.getElementById("btnThumbTrUp");
  if (thTrDown) thTrDown.onclick = () => applyTranspose(S.currentTranspose - 1);
  if (thTrUp) thTrUp.onclick = () => applyTranspose(S.currentTranspose + 1);
  const thS1Btn = document.getElementById("btnThumbS1");
  const thS2Btn = document.getElementById("btnThumbS2");
  if (thS1Btn) thS1Btn.onclick = () => toggleHudSButton("s1");
  if (thS2Btn) thS2Btn.onclick = () => toggleHudSButton("s2");
  const thToolsBtn = document.getElementById("btnThumbTools");
  if (thToolsBtn) thToolsBtn.onclick = toggleToolsDrawer;

  // iPhone Pocket Stage Bar bindings
  const iphDrawerBtn = document.getElementById("btnIphDrawerToggle");
  if (iphDrawerBtn) {
    iphDrawerBtn.onclick = toggleToolsDrawer;
  }
  const iphPanicBtn = document.getElementById("btnIphPanic");
  if (iphPanicBtn) iphPanicBtn.onclick = () => document.getElementById("btnPanic")?.click();
  const iphTrDown = document.getElementById("btnIphTrDown");
  const iphTrUp = document.getElementById("btnIphTrUp");
  if (iphTrDown) iphTrDown.onclick = () => applyTranspose(S.currentTranspose - 1);
  if (iphTrUp) iphTrUp.onclick = () => applyTranspose(S.currentTranspose + 1);
  const iphS1Btn = document.getElementById("btnIphS1");
  const iphS2Btn = document.getElementById("btnIphS2");
  if (iphS1Btn) iphS1Btn.onclick = () => toggleHudSButton("s1");
  if (iphS2Btn) iphS2Btn.onclick = () => toggleHudSButton("s2");

  const iphPerfBtn = document.getElementById("btnIphPerformToggle");
  if (iphPerfBtn) {
    iphPerfBtn.onclick = () => {
      if (document.body.classList.contains("perform-mode")) {
        document.getElementById("btnPerformHeroExit")?.click();
        iphPerfBtn.textContent = "🎤";
      } else {
        document.getElementById("btnPerformMode")?.click();
        iphPerfBtn.textContent = "✕";
      }
    };
  }

  const fitBtnEl = document.getElementById("btnFitScreen");
  if (fitBtnEl) {
    fitBtnEl.onclick = () => {
      prefs.fit = !prefs.fit;
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
      applyPrefs();
      showToast(prefs.fit ? "📱 เปิดโหมดพอดีจอ iPad แนวนอน (6 คอลัมน์)" : "สลับเป็นขนาดปกติ");
    };
  }

  // Fullscreen Perform Mode (Favorite Fullscreen + Always-Running Bottom Mixer)
  const enterPerformMode = () => {
    // Ensure Favorite tab & subview are active, and Edit Mode is OFF
    if (!prefs.locked) {
      prefs.locked = true;
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
      applyPrefs();
    }
    const favTab = document.querySelector('.nav-tab[data-view="library"]');
    if (favTab) favTab.click();
    const favSubBtn = document.querySelector('.fav-subtab[data-subview="favorites"]');
    if (favSubBtn) favSubBtn.click();

    document.body.classList.add("perform-mode");
    if (typeof renderPerformMixerDock === "function") renderPerformMixerDock();
    if (S.selectedOut && sysexEnabled) readFullSceneFromAe20(true);
    try {
      if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    } catch (_) {}
    showToast("🎤 เข้าสู่โหมด Perform เต็มจอ + Live Mixer ด้านล่าง");
  };

  const exitPerformMode = () => {
    document.body.classList.remove("perform-mode");
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    } catch (_) {}
  };

  const perfBtn = document.getElementById("btnPerformMode");
  if (perfBtn) perfBtn.onclick = enterPerformMode;
  const exitPerfBtn = document.getElementById("btnExitPerform");
  if (exitPerfBtn) exitPerfBtn.onclick = exitPerformMode;
  const perfPanicBtn = document.getElementById("btnPerformPanic");
  if (perfPanicBtn) perfPanicBtn.onclick = () => document.getElementById("btnPanic")?.click();
  const perfHeroExit = document.getElementById("btnPerformHeroExit");
  if (perfHeroExit) perfHeroExit.onclick = exitPerformMode;
  const perfHeroPanic = document.getElementById("btnPerformHeroPanic");
  if (perfHeroPanic) perfHeroPanic.onclick = () => document.getElementById("btnPanic")?.click();

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.body.classList.contains("perform-mode")) {
      exitPerformMode();
    }
  });

  const toggleDarkTheme = () => {
    prefs.dark = !prefs.dark;
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    applyPrefs();
    showToast(prefs.dark ? "เปิดโหมดเวทีมืด (Dark Stage)" : "สลับเป็นโหมดสว่าง (Light Stage)");
  };

  document.getElementById("btnDarkStage").onclick = toggleDarkTheme;
  const perfThemeEl = document.getElementById("btnPerformHeroTheme");
  if (perfThemeEl) perfThemeEl.onclick = toggleDarkTheme;
  const iphThemeEl = document.getElementById("btnIphThemeToggle");
  if (iphThemeEl) iphThemeEl.onclick = toggleDarkTheme;

  document.getElementById("btnStageLock").onclick = () => {
    prefs.locked = !prefs.locked;
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    applyPrefs();
    showToast(prefs.locked ? "โหมดเล่นสด — หน้าจอโล่งพร้อมโชว์" : "✎ เปิดโหมดแก้ไขแล้ว (ปรับแต่ง / ลากวางได้)");
  };
}


// ============================================================================
// Favorite Page Quick Stage Control Dock (Key / Octave / S1-S2 / FX / Chord)
// ============================================================================
let favDockOctave = 0;

function applyFavDockOctave(oct) {
  const clamped = Math.max(-3, Math.min(3, parseInt(oct, 10) || 0));
  favDockOctave = clamped;
  if (S.selectedOut && sysexEnabled) {
    sendAe20DT1([0x01, 0x00, 0x00, 0x15], [64 + clamped]);
  } else if (!S.selectedOut) {
    showToast("ยังไม่ได้เชื่อมต่อ AE-20");
  } else {
    showToast("Octave Shift ต้องเปิดสิทธิ์ MIDI SysEx");
  }
  S.editorState.octave = clamped;
  renderEditorCommonUI();
  document.querySelectorAll(".fav-oct-btn").forEach((b) => {
    const v = parseInt(b.dataset.oct, 10);
    b.classList.toggle("active", v === clamped && clamped === 0);
    b.classList.toggle("on-blue", v === clamped && clamped !== 0);
  });
  showToast(`Octave Shift → ${clamped > 0 ? "+" : ""}${clamped}`);
}

function initFavQuickDock() {
  const trDown = document.getElementById("btnDockTrDown");
  const trUp = document.getElementById("btnDockTrUp");
  if (trDown) trDown.onclick = () => applyTranspose(S.currentTranspose - 1);
  if (trUp) trUp.onclick = () => applyTranspose(S.currentTranspose + 1);

  document.querySelectorAll(".fav-oct-btn").forEach((b) => {
    b.onclick = () => applyFavDockOctave(parseInt(b.dataset.oct, 10));
  });

  const s1Btn = document.getElementById("btnDockS1");
  const s2Btn = document.getElementById("btnDockS2");
  if (s1Btn) s1Btn.onclick = () => toggleHudSButton("s1");
  if (s2Btn) s2Btn.onclick = () => toggleHudSButton("s2");

  document.querySelectorAll("[data-dock-act]").forEach((el) => {
    el.onclick = () => {
      const act = el.dataset.dockAct;
      let match = extraPerfBtns.find((b) => b.action === act);
      if (!match) {
        match = { id: "dock-" + act, tag: "", label: el.textContent, action: act, active: false };
        extraPerfBtns.push(match);
      }
      triggerExtraPerfButton(match);
    };
  });

  document.querySelectorAll(".fav-chord-btn").forEach((b) => {
    b.onclick = () => applyChordVoicing(b.dataset.fchord);
  });

  // Favorite Quick Dock FX Sliders (Reverb / Delay / Chorus)
  const bindDockFxSlider = (sliderId, fxKey, addr2, ccFallback) => {
    const sl = document.getElementById(sliderId);
    if (!sl) return;
    sl.oninput = (e) => {
      const val = clampMidi7(e.target.value);
      const isOn = val > 0 ? 1 : 0;
      S.editorState.fx[fxKey].sw = isOn;
      S.editorState.fx[fxKey].level = val;
      if (sysexEnabled) {
        sendAe20DT1([0x01, 0x00, addr2, 0x00], [isOn]);
        sendAe20DT1([0x01, 0x00, addr2, 0x02], [val]);
      }
      if (ccFallback !== null) {
        sendControlChange(ccFallback, val);
      }
      renderMasterFxUI();
    };
  };

  bindDockFxSlider("dockRevSlider", "reverb", 0x72, 91);
  bindDockFxSlider("dockDlySlider", "delay",  0x71, null);
  bindDockFxSlider("dockChoSlider", "chorus", 0x70, 93);
}


// ============================================================================
// PRO WORKSTATION FEATURES (#1 Super Knob, #2 4 Snapshots, #3 Breath & Bite,
// #4 Live Note/Pitch, #5 1-Tap FX Presets, #6 Stage Clock & Set Timer)
// ============================================================================
const NOTE_NAMES_FLAT = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
function midiNumToName(num) {
  if (num < 0 || num > 127) return "--";
  const oct = Math.floor(num / 12) - 1;
  return `${NOTE_NAMES_FLAT[num % 12]}${oct}`;
}

function updateLiveNoteDisplay(noteNum, isOn) {
  const playedEl = document.getElementById("liveNotePlayed");
  const concertEl = document.getElementById("liveNoteConcert");
  const phNote = document.getElementById("perfHeroNote");
  if (!playedEl || !concertEl) return;
  if (noteNum < 0) {
    playedEl.textContent = "--";
    concertEl.textContent = "--";
    if (phNote) { phNote.textContent = "--"; phNote.classList.remove("sounding"); }
    return;
  }
  const concertNum = Math.max(0, Math.min(127, noteNum + (S.currentTranspose || 0)));
  const pName = midiNumToName(noteNum);
  const cName = midiNumToName(concertNum);
  playedEl.textContent = pName;
  concertEl.textContent = cName;
  playedEl.classList.toggle("sounding", !!isOn);
  concertEl.classList.toggle("sounding", !!isOn);
  if (phNote) {
    phNote.textContent = pName === cName ? pName : `${pName} → ${cName}`;
    phNote.classList.toggle("sounding", !!isOn);
  }
  const iphNote = document.getElementById("iphLiveNote");
  if (iphNote) {
    iphNote.textContent = pName === cName ? pName : `${pName}→${cName}`;
    iphNote.classList.toggle("sounding", !!isOn);
  }
  if (isOn && typeof renderAe20FingeringNote === "function") {
    const fgEl = document.getElementById("subview-editor-fingering");
    if (fgEl && !fgEl.classList.contains("hidden")) {
      renderAe20FingeringNote(noteNum);
    }
  }
}

// Live 28-Bar Symmetrical Spectrum Visualizer for Perform Mode
function initPerformSpectrum() {
  const box = document.getElementById("performSpectrum");
  if (!box || box.children.length) return;
  let html = "";
  for (let i = 0; i < 28; i++) html += '<div class="perf-spec-bar"></div>';
  box.innerHTML = html;
}

function updatePerformSpectrum(vuNorm, breathNorm) {
  const box = document.getElementById("performSpectrum");
  if (!box) return;
  if (!box.children.length) initPerformSpectrum();
  const bars = box.children;
  const n = bars.length;
  const mid = (n - 1) / 2;
  const now = performance.now() * 0.009;
  const energy = Math.max(vuNorm, breathNorm * 0.9);
  const pitchPhase = S.liveMidiNote > 0 ? (S.liveMidiNote % 12) * 0.55 : 0;

  for (let i = 0; i < n; i++) {
    const dist = Math.abs(i - mid) / mid; // 0 at center, 1 at edges
    const envelope = Math.pow(1 - dist * 0.78, 1.45);
    const wave = 0.62 + 0.38 * Math.sin(now + i * 0.65 + pitchPhase) * Math.cos(now * 0.7 - i * 0.32);
    const hPct = energy < 0.012
      ? 10 + 4 * Math.sin(now * 0.35 + i * 0.4)
      : Math.min(100, Math.max(12, energy * envelope * wave * 125));
    const bar = bars[i];
    bar.style.height = `${hPct.toFixed(1)}%`;
    if (energy < 0.012) {
      bar.style.background = "rgba(90, 200, 250, 0.25)";
      bar.style.boxShadow = "none";
    } else if (hPct > 82) {
      bar.style.background = "linear-gradient(180deg, #ff2d55, #ff9f0a)";
      bar.style.boxShadow = "0 0 8px rgba(255, 45, 85, 0.75)";
    } else if (hPct > 55) {
      bar.style.background = "linear-gradient(180deg, #ff9f0a, #30d158)";
      bar.style.boxShadow = "0 0 6px rgba(48, 209, 88, 0.55)";
    } else {
      bar.style.background = "linear-gradient(180deg, #30d158, #00c7ff)";
      bar.style.boxShadow = "0 0 5px rgba(0, 199, 255, 0.45)";
    }
  }
}

function updateLiveBendDisplay(norm) {
  const pct = Math.max(-100, Math.min(100, Math.round(norm * 100)));
  const applyBar = (fillEl) => {
    if (!fillEl) return;
    if (pct >= 0) {
      fillEl.style.left = "50%";
      fillEl.style.width = `${pct / 2}%`;
    } else {
      fillEl.style.left = `${50 + pct / 2}%`;
      fillEl.style.width = `${Math.abs(pct) / 2}%`;
    }
  };
  applyBar(document.getElementById("liveBendFill"));
  applyBar(document.getElementById("edBiteLiveFill"));
  const lbl = document.getElementById("edBiteLiveVal");
  if (lbl) lbl.textContent = `${pct > 0 ? "+" : ""}${pct}%`;
}

// #1 Super Knob / Morph Slider (MONTAGE Style)
let morphThrottleTimer = null;
function applySuperKnobMorph(pct) {
  const t = Math.max(0, Math.min(1, pct / 100));
  const mode = document.getElementById("superKnobMode")?.value || "lush";
  const valLbl = document.getElementById("superKnobVal");
  if (valLbl) valLbl.textContent = `${Math.round(pct)}%`;

  if (!S.selectedOut) return;
  if (morphThrottleTimer) return;
  morphThrottleTimer = setTimeout(() => { morphThrottleTimer = null; }, 35);

  if (mode === "lush") {
    // Morph: Mix Part 2/3 up + open Cutoff (64..98) + boost Reverb (35..95)
    const p2Lvl = Math.round(20 + t * 90);
    const p3Lvl = Math.round(t * 85);
    const cutoff = Math.round(64 + t * 34);
    const revLvl = Math.round(35 + t * 60);
    sendControlChange(74, cutoff);
    sendControlChange(91, revLvl);
    if (sysexEnabled) {
      if (S.editorState.parts[1]) {
        S.editorState.parts[1].level = p2Lvl;
        sendAe20DT1([0x01, 0x00, 0x31, 0x05], [p2Lvl]);
      }
      if (S.editorState.parts[2] && S.editorState.parts[2].sw) {
        S.editorState.parts[2].level = p3Lvl;
        sendAe20DT1([0x01, 0x00, 0x32, 0x05], [p3Lvl]);
      }
      S.editorState.fx.reverb.sw = 1;
      S.editorState.fx.reverb.level = revLvl;
      sendAe20DT1([0x01, 0x00, 0x72, 0x00], [1]);
      sendAe20DT1([0x01, 0x00, 0x72, 0x02], [revLvl]);
      renderMasterFxUI();
    }
  } else if (mode === "xfade") {
    const pos = Math.round(t * 127);
    if (sysexEnabled) {
      for (let p = 0; p < 4; p++) {
        S.editorState.parts[p].xfPos = pos;
        sendAe20DT1([0x01, 0x00, 0x30 + p, 0x5D], [pos]);
      }
    }
  } else if (mode === "space") {
    const revLvl = Math.round(32 + t * 84);
    const dlyLvl = Math.round(t * 88);
    const choLvl = Math.round(18 + t * 70);
    sendControlChange(91, revLvl);
    sendControlChange(93, choLvl);
    if (sysexEnabled) {
      S.editorState.fx.reverb.sw = 1; S.editorState.fx.reverb.level = revLvl;
      S.editorState.fx.delay.sw = dlyLvl > 4 ? 1 : 0; S.editorState.fx.delay.level = dlyLvl;
      S.editorState.fx.chorus.sw = choLvl > 4 ? 1 : 0; S.editorState.fx.chorus.level = choLvl;
      sendAe20DT1([0x01, 0x00, 0x72, 0x00], [1]); sendAe20DT1([0x01, 0x00, 0x72, 0x02], [revLvl]);
      sendAe20DT1([0x01, 0x00, 0x71, 0x00], [S.editorState.fx.delay.sw]); sendAe20DT1([0x01, 0x00, 0x71, 0x02], [dlyLvl]);
      sendAe20DT1([0x01, 0x00, 0x70, 0x00], [S.editorState.fx.chorus.sw]); sendAe20DT1([0x01, 0x00, 0x70, 0x02], [choLvl]);
      renderMasterFxUI();
    }
  }
}

// #2 4 Seamless Scene Snapshots (MONTAGE / FANTOM Style)
const SNAP_STORAGE_KEY = "ae20_u05_scene_snapshots_v1";
const DEFAULT_SNAPS = [
  { name: "1:Dry",   parts: [{ sw: 1, level: 105 }, { sw: 0, level: 0 },  { sw: 0, level: 0 },  { sw: 0, level: 0 }],  fx: { rev: 22, dly: 0,  cho: 0 } },
  { name: "2:Layer", parts: [{ sw: 1, level: 100 }, { sw: 1, level: 78 }, { sw: 0, level: 0 },  { sw: 0, level: 0 }],  fx: { rev: 56, dly: 0,  cho: 38 } },
  { name: "3:Wide",  parts: [{ sw: 1, level: 96 },  { sw: 1, level: 82 }, { sw: 1, level: 74 }, { sw: 0, level: 0 }],  fx: { rev: 82, dly: 46, cho: 64 } },
  { name: "4:Solo",  parts: [{ sw: 1, level: 118 }, { sw: 1, level: 68 }, { sw: 0, level: 0 },  { sw: 0, level: 0 }],  fx: { rev: 72, dly: 58, cho: 32 } }
];
let sceneSnapshots = (() => {
  try {
    const raw = localStorage.getItem(SNAP_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length === 4) return parsed;
    }
  } catch (_) {}
  return clone(DEFAULT_SNAPS);
})();
let activeSnapIdx = -1;

function recallSceneSnapshot(idx) {
  const snap = sceneSnapshots[idx];
  if (!snap) return;
  activeSnapIdx = idx;
  document.querySelectorAll(".pro-snap-btn").forEach((b) => {
    b.classList.toggle("active", parseInt(b.dataset.snap, 10) === idx);
  });

  for (let p = 0; p < 4; p++) {
    const sp = snap.parts[p];
    if (!sp || !S.editorState.parts[p]) continue;
    S.editorState.parts[p].sw = sp.sw ? 1 : 0;
    S.editorState.parts[p].level = clampMidi7(sp.level);
    if (sysexEnabled) {
      sendAe20DT1([0x01, 0x00, 0x30 + p, 0x01], [S.editorState.parts[p].sw]);
      sendAe20DT1([0x01, 0x00, 0x30 + p, 0x05], [S.editorState.parts[p].level]);
    }
  }
  applyFxPresetValues(snap.fx.rev, snap.fx.dly, snap.fx.cho, null, true);
  renderEditorPartsUI();
  renderMixerConsole();
  showToast(`📸 Snapshot ${snap.name} (Seamless ไม่ตัดหางเสียง)`);
}

function saveCurrentToActiveSnapshot() {
  const idx = activeSnapIdx >= 0 ? activeSnapIdx : 0;
  sceneSnapshots[idx] = {
    name: DEFAULT_SNAPS[idx].name,
    parts: S.editorState.parts.map((pt) => ({ sw: pt.sw ? 1 : 0, level: clampMidi7(pt.level) })),
    fx: {
      rev: S.editorState.fx.reverb.sw ? S.editorState.fx.reverb.level : 0,
      dly: S.editorState.fx.delay.sw ? S.editorState.fx.delay.level : 0,
      cho: S.editorState.fx.chorus.sw ? S.editorState.fx.chorus.level : 0
    }
  };
  localStorage.setItem(SNAP_STORAGE_KEY, JSON.stringify(sceneSnapshots));
  showToast(`💾 บันทึกค่า Mixer/FX ปัจจุบันลงปุ่ม ${sceneSnapshots[idx].name} แล้ว`);
}

// #5 1-Tap FX Presets (Nord Stage 4 Style)
const FX_PRESETS = {
  dry:   { label: "Dry",   rev: 16, revType: 0, dly: 0,  cho: 0 },
  club:  { label: "Club",  rev: 48, revType: 1, dly: 22, cho: 28 },
  hall:  { label: "Hall",  rev: 82, revType: 2, dly: 44, cho: 46 },
  space: { label: "Space", rev: 112, revType: 3, dly: 88, cho: 74 }
};

function applyFxPresetValues(rev, dly, cho, revType = null, silent = false) {
  S.editorState.fx.reverb.sw = rev > 0 ? 1 : 0;
  S.editorState.fx.reverb.level = clampMidi7(rev);
  if (revType !== null) S.editorState.fx.reverb.type = revType;
  S.editorState.fx.delay.sw = dly > 0 ? 1 : 0;
  S.editorState.fx.delay.level = clampMidi7(dly);
  S.editorState.fx.chorus.sw = cho > 0 ? 1 : 0;
  S.editorState.fx.chorus.level = clampMidi7(cho);

  sendControlChange(91, S.editorState.fx.reverb.level);
  sendControlChange(93, S.editorState.fx.chorus.level);
  if (sysexEnabled) {
    sendAe20DT1([0x01, 0x00, 0x72, 0x00], [S.editorState.fx.reverb.sw, S.editorState.fx.reverb.type, S.editorState.fx.reverb.level]);
    sendAe20DT1([0x01, 0x00, 0x71, 0x00], [S.editorState.fx.delay.sw, S.editorState.fx.delay.type, S.editorState.fx.delay.level]);
    sendAe20DT1([0x01, 0x00, 0x70, 0x00], [S.editorState.fx.chorus.sw, S.editorState.fx.chorus.type, S.editorState.fx.chorus.level]);
  }
  renderMasterFxUI();
  if (!silent) showToast(`⚡ FX Preset → Rev:${rev} Dly:${dly} Cho:${cho}`);
}

// #3 Breath & Bite Curve Visualizer (Aerophone Pro Editor Style)
const BREATH_CURVE_LABELS = ["L5", "L4", "L3", "L2", "L1", "M", "H1", "H2", "H3", "H4", "H5"];
const BREATH_CURVE_GAMMAS = [0.42, 0.52, 0.62, 0.74, 0.86, 1.0, 1.18, 1.38, 1.62, 1.92, 2.30];
const BITE_MODE_LABELS = ["Sax", "E-Wind", "Off"];
const breathBiteState = { curve: 5, biteMode: 0, biteSense: 4 };

function breathCurveOut(inNorm, curveIdx) {
  const g = BREATH_CURVE_GAMMAS[Math.max(0, Math.min(10, curveIdx))] || 1.0;
  return Math.pow(Math.max(0, Math.min(1, inNorm)), g);
}

function renderBreathCurveSvg() {
  const pathEl = document.getElementById("breathCurvePath");
  if (!pathEl) return;
  const x0 = 36, x1 = 302, y0 = 174, y1 = 20;
  let d = "";
  for (let i = 0; i <= 32; i++) {
    const t = i / 32;
    const out = breathCurveOut(t, breathBiteState.curve);
    const x = x0 + t * (x1 - x0);
    const y = y0 - out * (y0 - y1);
    d += (i === 0 ? `M ${x.toFixed(1)} ${y.toFixed(1)}` : ` L ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  pathEl.setAttribute("d", d);

  const lbl = BREATH_CURVE_LABELS[breathBiteState.curve] || "M";
  const hint = breathBiteState.curve < 4 ? "เป่าเบาก็ดัง (เหมาะกับ Ballad / เล่นนุ่ม)" : breathBiteState.curve > 6 ? "ต้องเป่าแน่น (เหมาะกับ Brass / คุมไดนามิกกว้าง)" : "สมดุลมาตรฐาน (เป่าได้ทุกแนว)";
  const badge = document.getElementById("breathCurveBadge");
  if (badge) badge.textContent = `${lbl}`;
  const valEl = document.getElementById("edBreathCurveVal");
  if (valEl) valEl.textContent = `${lbl} (${breathBiteState.curve - 5 > 0 ? "+" : ""}${breathBiteState.curve - 5})`;
  const hintEl = document.getElementById("breathCurveHint");
  if (hintEl) hintEl.textContent = hint;
  const sl = document.getElementById("edBreathCurve");
  if (sl) sl.value = String(breathBiteState.curve);

  const bmVal = document.getElementById("edBiteModeVal");
  if (bmVal) bmVal.textContent = BITE_MODE_LABELS[breathBiteState.biteMode] || "Sax";
  document.querySelectorAll(".bite-mode-btn").forEach((b) => {
    b.classList.toggle("active", parseInt(b.dataset.bitemode, 10) === breathBiteState.biteMode);
  });
  const bsSl = document.getElementById("edBiteSense");
  if (bsSl) bsSl.value = String(breathBiteState.biteSense);
  const bsVal = document.getElementById("edBiteSenseVal");
  if (bsVal) bsVal.textContent = String(breathBiteState.biteSense + 1);

  updateBreathLiveDot(S.liveBreathLevel);
}

function updateBreathLiveDot(cc2) {
  const dot = document.getElementById("breathLiveDot");
  const halo = document.getElementById("breathLiveHalo");
  const valEl = document.getElementById("breathLiveVal");
  if (valEl) valEl.textContent = String(cc2 || 0);
  if (!dot || !halo) return;
  const t = Math.max(0, Math.min(1, (cc2 || 0) / 127));
  const out = breathCurveOut(t, breathBiteState.curve);
  const x = 36 + t * (302 - 36);
  const y = 174 - out * (174 - 20);
  dot.setAttribute("cx", x.toFixed(1));
  dot.setAttribute("cy", y.toFixed(1));
  halo.setAttribute("cx", x.toFixed(1));
  halo.setAttribute("cy", y.toFixed(1));
  halo.setAttribute("r", (9 + t * 10).toFixed(1));
}

function requestBreathBiteFromAe20(silent = false) {
  if (!S.selectedOut || !sysexEnabled) {
    if (!silent) showToast("กรุณาเชื่อมต่อ AE-20 ก่อน");
    return;
  }
  sendAe20RQ1([0x00, 0x00, 0x00, 0x3E], [0x00, 0x00, 0x00, 0x05]);
  if (!silent) showToast("กำลังอ่านค่า Breath Curve & Bite จาก AE-20...");
}

function onBreathBiteSysEx(startAddr3, dataBytes) {
  for (let i = 0; i < dataBytes.length; i++) {
    const off = startAddr3 + i;
    if (off === 0x3E) breathBiteState.curve = Math.max(0, Math.min(10, dataBytes[i]));
    else if (off === 0x41) breathBiteState.biteMode = Math.max(0, Math.min(2, dataBytes[i]));
    else if (off === 0x42) breathBiteState.biteSense = Math.max(0, Math.min(9, dataBytes[i]));
  }
  renderBreathCurveSvg();
}

// #6 Stage Clock & Set Countdown Timer (Camelot / MainStage Style)
const TIMER_PRESETS_MIN = [45, 60, 30, 15];
let timerPresetIdx = 0;
let timerRemainSec = 45 * 60;
let timerRunning = false;

function renderStageClockAndTimer() {
  const now = new Date();
  const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  const clk = document.getElementById("stageClockTime");
  if (clk) clk.textContent = hhmm;
  const phClk = document.getElementById("perfHeroClock");
  if (phClk) phClk.textContent = hhmm;
  const btn = document.getElementById("btnStageTimer");
  if (btn) {
    const m = Math.floor(timerRemainSec / 60);
    const s = timerRemainSec % 60;
    btn.textContent = `${timerRunning ? "⏸" : "⏱"} ${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    btn.classList.toggle("running", timerRunning);
    btn.classList.toggle("warn", timerRemainSec > 0 && timerRemainSec <= 300);
    btn.classList.toggle("done", timerRemainSec === 0);
  }
}

function initProWorkstationFeatures() {
  // #1 Super Knob
  const morphSl = document.getElementById("superKnobSlider");
  if (morphSl) {
    morphSl.oninput = (e) => applySuperKnobMorph(parseInt(e.target.value, 10) || 0);
  }

  // #2 4 Snapshots
  document.querySelectorAll(".pro-snap-btn").forEach((btn) => {
    btn.onclick = () => recallSceneSnapshot(parseInt(btn.dataset.snap, 10));
  });
  const saveSnapBtn = document.getElementById("btnSaveActiveSnap");
  if (saveSnapBtn) saveSnapBtn.onclick = saveCurrentToActiveSnapshot;

  // #5 1-Tap FX Presets
  document.querySelectorAll(".pro-fx-btn").forEach((btn) => {
    btn.onclick = () => {
      const p = FX_PRESETS[btn.dataset.fxp];
      if (!p) return;
      document.querySelectorAll(".pro-fx-btn").forEach((b) => b.classList.toggle("active", b === btn));
      applyFxPresetValues(p.rev, p.dly, p.cho, p.revType, false);
    };
  });

  // #3 Breath & Bite controls
  const readBB = document.getElementById("btnReadBreathBite");
  if (readBB) readBB.onclick = () => requestBreathBiteFromAe20(false);

  const bcSl = document.getElementById("edBreathCurve");
  if (bcSl) {
    bcSl.oninput = (e) => {
      breathBiteState.curve = Math.max(0, Math.min(10, parseInt(e.target.value, 10) || 5));
      renderBreathCurveSvg();
      sendAe20DT1([0x00, 0x00, 0x00, 0x3E], [breathBiteState.curve]);
    };
  }
  document.querySelectorAll("[data-bcurve]").forEach((btn) => {
    btn.onclick = () => {
      breathBiteState.curve = parseInt(btn.dataset.bcurve, 10) || 5;
      renderBreathCurveSvg();
      sendAe20DT1([0x00, 0x00, 0x00, 0x3E], [breathBiteState.curve]);
      showToast(`Breath Curve → ${BREATH_CURVE_LABELS[breathBiteState.curve]}`);
    };
  });
  document.querySelectorAll(".bite-mode-btn").forEach((btn) => {
    btn.onclick = () => {
      breathBiteState.biteMode = parseInt(btn.dataset.bitemode, 10) || 0;
      renderBreathCurveSvg();
      sendAe20DT1([0x00, 0x00, 0x00, 0x41], [breathBiteState.biteMode]);
      showToast(`Bite Control Mode → ${BITE_MODE_LABELS[breathBiteState.biteMode]}`);
    };
  });
  const bsSl = document.getElementById("edBiteSense");
  if (bsSl) {
    bsSl.oninput = (e) => {
      breathBiteState.biteSense = Math.max(0, Math.min(9, parseInt(e.target.value, 10) || 4));
      renderBreathCurveSvg();
      sendAe20DT1([0x00, 0x00, 0x00, 0x42], [breathBiteState.biteSense]);
    };
  }
  renderBreathCurveSvg();

  // #6 Stage Clock & Set Timer
  const timerBtn = document.getElementById("btnStageTimer");
  const cycleBtn = document.getElementById("btnStageTimerCycle");
  if (timerBtn) {
    timerBtn.onclick = () => {
      if (timerRemainSec === 0) timerRemainSec = TIMER_PRESETS_MIN[timerPresetIdx] * 60;
      timerRunning = !timerRunning;
      initPerformSpectrum();
  renderStageClockAndTimer();
    };
  }
  if (cycleBtn) {
    cycleBtn.onclick = () => {
      timerRunning = false;
      timerPresetIdx = (timerPresetIdx + 1) % TIMER_PRESETS_MIN.length;
      timerRemainSec = TIMER_PRESETS_MIN[timerPresetIdx] * 60;
      initPerformSpectrum();
  renderStageClockAndTimer();
      showToast(`ตั้งเวลาเบรก → ${TIMER_PRESETS_MIN[timerPresetIdx]} นาที`);
    };
  }
  initPerformSpectrum();
  renderStageClockAndTimer();
  setInterval(() => {
    if (timerRunning && timerRemainSec > 0) timerRemainSec--;
    initPerformSpectrum();
  renderStageClockAndTimer();
  }, 1000);
}


// ============================================================================
// 🩺 PRE-GIG SELF-TEST DIAGNOSTIC MODAL (MIDI / SysEx Ping / SW / IndexedDB)
// ============================================================================
async function runPreGigSelfTest() {
  const listEl = document.getElementById("selfTestResults");
  const summaryEl = document.getElementById("selfTestSummary");
  if (!listEl) return;

  const renderRow = (id, title, badge, statusClass, detail) => {
    let row = document.getElementById(`st-row-${id}`);
    if (!row) {
      row = document.createElement("div");
      row.id = `st-row-${id}`;
      row.className = "st-row";
      listEl.appendChild(row);
    }
    row.innerHTML = "";
    const left = document.createElement("div");
    left.className = "st-row-left";
    const t = document.createElement("div");
    t.className = "st-row-title";
    t.textContent = title;
    const d = document.createElement("div");
    d.className = "st-row-detail";
    d.textContent = detail;
    left.appendChild(t);
    left.appendChild(d);

    const b = document.createElement("span");
    b.className = `st-badge st-${statusClass}`;
    b.textContent = badge;

    row.appendChild(left);
    row.appendChild(b);
  };

  listEl.innerHTML = "";
  if (summaryEl) summaryEl.textContent = "กำลังตรวจสอบระบบก่อนขึ้นเวที...";

  const statuses = [];

  // 1. Web MIDI API + SysEx Permission + Connected Port
  const midi = getMidiDiagnosticState();
  if (!midi.supported) {
    statuses.push("fail");
    renderRow("midi", "1. Web MIDI & SysEx Permission", "FAIL", "fail", "เบราว์เซอร์ไม่รองรับ Web MIDI (ใช้ Chrome/Edge บน Mac หรือ Bluefy / Web MIDI Browser บน iPad)");
  } else if (!midi.connected) {
    statuses.push("warn");
    renderRow("midi", "1. Web MIDI & SysEx Permission", "WARN", "warn", `รองรับ Web MIDI แต่ยังไม่พบพอร์ต AE-20 (SysEx: ${midi.sysexEnabled ? "อนุญาตแล้ว" : "ยังไม่เปิด"})`);
  } else if (!midi.sysexEnabled) {
    statuses.push("warn");
    renderRow("midi", "1. Web MIDI & SysEx Permission", "WARN", "warn", `เชื่อมต่อพอร์ต "${midi.portName}" แล้ว แต่ยังไม่ได้รับสิทธิ์ SysEx`);
  } else {
    statuses.push("pass");
    renderRow("midi", "1. Web MIDI & SysEx Permission", "PASS", "pass", `เชื่อมต่อ "${midi.portName}" • SysEx พร้อมใช้งาน (${midi.outputs.length} Out / ${midi.inputs.length} In)`);
  }

  // 2. Live SysEx Ping ([00 10 00 00]) + Latency + Battery
  renderRow("ping", "2. Live AE-20 SysEx Ping & Battery", "TESTING...", "warn", "กำลังส่ง RQ1 [00 10 00 00] ไปยัง AE-20...");
  const ping = await pingAe20SysEx(1500);
  if (ping.ok) {
    const batLabels = ["กำลังจะหมด!", "ต่ำ (1 ขีด)", "กลาง (2 ขีด)", "ดี (3 ขีด)", "เต็ม (4 ขีด)"];
    const batStr = (ping.battery !== null && ping.battery !== undefined)
      ? (batLabels[ping.battery] || `ระดับ ${ping.battery}`)
      : "ไม่รายงานค่า (ต่อสาย USB)";
    statuses.push("pass");
    renderRow("ping", "2. Live AE-20 SysEx Ping & Battery", "PASS", "pass", `ตอบกลับใน ${ping.latencyMs} ms • แบตเตอรี่ AE-20: ${batStr}`);
  } else {
    statuses.push(midi.connected ? "fail" : "warn");
    renderRow("ping", "2. Live AE-20 SysEx Ping & Battery", midi.connected ? "FAIL" : "SKIP", midi.connected ? "fail" : "warn", ping.reason);
  }

  // 3. Service Worker & Offline Cache Readiness
  let swStatus = "warn";
  let swDetail = "เบราว์เซอร์ไม่รองรับ Service Worker";
  if ("serviceWorker" in navigator) {
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      const cacheKeys = ("caches" in window) ? await caches.keys() : [];
      const activeCache = cacheKeys.find((k) => k.startsWith("ae20-studio-"));
      let itemCount = 0;
      if (activeCache) {
        const c = await caches.open(activeCache);
        itemCount = (await c.keys()).length;
      }
      if (reg && navigator.serviceWorker.controller && activeCache) {
        swStatus = "pass";
        swDetail = `Offline Ready • แคช ${activeCache} (${itemCount} ไฟล์)`;
      } else if (reg) {
        swStatus = "warn";
        swDetail = `ลงทะเบียน Service Worker แล้ว (${activeCache || "รอรีเฟรช 1 ครั้งเพื่อเปิดโหมดออฟไลน์"})`;
      } else {
        swStatus = "warn";
        swDetail = "ยังไม่พบ Service Worker (หากเปิดผ่าน file:// จะไม่แคชออฟไลน์)";
      }
    } catch (e) {
      swStatus = "warn";
      swDetail = `ตรวจแคชไม่ได้: ${e.message}`;
    }
  }
  statuses.push(swStatus);
  renderRow("sw", "3. Service Worker & Offline Cache", swStatus.toUpperCase(), swStatus, swDetail);

  // 4. IndexedDB Stage Sampler Storage
  let idbStatus = "warn";
  let idbDetail = "เบราว์เซอร์ไม่รองรับ IndexedDB";
  if (window.indexedDB) {
    try {
      const customCount = await new Promise((resolve, reject) => {
        const req = indexedDB.open("ae20_stage_sampler_db", 1);
        req.onupgradeneeded = (ev) => {
          const db = ev.target.result;
          if (!db.objectStoreNames.contains("custom_samples")) {
            db.createObjectStore("custom_samples", { keyPath: "id" });
          }
        };
        req.onsuccess = () => {
          const db = req.result;
          const tx = db.transaction("custom_samples", "readonly");
          const cReq = tx.objectStore("custom_samples").count();
          cReq.onsuccess = () => { db.close(); resolve(cReq.result || 0); };
          cReq.onerror = () => { db.close(); reject(cReq.error); };
        };
        req.onerror = () => reject(req.error);
      });
      const presetCount = window.AE20_PRESET_SAMPLES_B64 ? Object.keys(window.AE20_PRESET_SAMPLES_B64).length : 0;
      idbStatus = "pass";
      idbDetail = `พร้อมใช้งานออฟไลน์ • ${presetCount} Preset ในตัว + ${customCount} ไฟล์ Custom ใน IndexedDB`;
    } catch (e) {
      idbStatus = "fail";
      idbDetail = `เปิด IndexedDB ไม่สำเร็จ: ${e.message}`;
    }
  }
  statuses.push(idbStatus);
  renderRow("idb", "4. IndexedDB & Stage Samples", idbStatus.toUpperCase(), idbStatus, idbDetail);

  if (summaryEl) {
    if (statuses.includes("fail")) {
      summaryEl.textContent = "⚠️ พบจุดที่ต้องตรวจสอบก่อนขึ้นเวที";
    } else if (statuses.includes("warn")) {
      summaryEl.textContent = "🟡 ระบบพร้อมบางส่วน (ต่อ AE-20 แล้วกดทดสอบซ้ำเพื่อเช็ก SysEx Ping)";
    } else {
      summaryEl.textContent = "✅ ผ่านทุกข้อ! พร้อมขึ้นเวที 100%";
    }
  }
}

function initStageWatchdogsUI() {
  const renderBatPill = (el, battery, tier) => {
    if (!el) return;
    if (battery === null || battery === undefined) {
      el.classList.add("hidden");
      return;
    }
    el.classList.remove("hidden", "bat-normal", "bat-low", "bat-critical");
    el.classList.add(`bat-${tier}`);
    const label = tier === "critical" ? `🪫 ${battery}/4 ต่ำ!` : `🔋 ${battery}/4`;
    el.textContent = label;
  };

  bus.addEventListener("ae20:battery", (ev) => {
    const { battery, tier } = ev.detail || {};
    renderBatPill(document.getElementById("ae20BatteryPill"), battery, tier || "normal");
    renderBatPill(document.getElementById("perfHeroBatteryPill"), battery, tier || "normal");
  });

  const driftBadges = () => [
    document.getElementById("biteDriftBadge"),
    document.getElementById("stageBiteDriftBadge")
  ].filter(Boolean);

  bus.addEventListener("ae20:bite-drift", (ev) => {
    const active = !!ev.detail?.active;
    const pct = Math.round(Math.abs(ev.detail?.norm || 0) * 100);
    driftBadges().forEach((el) => {
      el.classList.toggle("hidden", !active);
      if (active) {
        el.textContent = `⚠️ Bite Drift (${pct}%) • แตะเพื่อรีเซ็ต`;
      }
    });
  });

  driftBadges().forEach((el) => {
    el.onclick = () => {
      resetBiteDriftAlert(20000);
      showToast("✅ ซ่อนเตือน Bite Drift แล้ว (แนะนำปล่อยปากแล้วตั้ง Bite Center บน AE-20 หากเสียงเพี้ยน)");
    };
  });
}

function initPreGigSelfTest() {
  initStageWatchdogsUI();
  const modal = document.getElementById("preGigSelfTestModal");
  const openBtns = [
    document.getElementById("btnPreGigSelfTest"),
    document.getElementById("btnStageSelfTest")
  ].filter(Boolean);
  const closeBtn = document.getElementById("btnCloseSelfTest");
  const rerunBtn = document.getElementById("btnSelfTestRerun");
  const reconBtn = document.getElementById("btnSelfTestReconnect");
  const cc120Btn = document.getElementById("btnSelfTestCC120");

  const openModal = () => {
    if (!modal) return;
    modal.classList.remove("hidden");
    const vpMenu = document.getElementById("viewPopoverMenu");
    if (vpMenu) vpMenu.classList.add("hidden");
    runPreGigSelfTest();
  };

  openBtns.forEach((b) => { b.onclick = openModal; });
  if (closeBtn && modal) closeBtn.onclick = () => modal.classList.add("hidden");
  if (modal) {
    modal.onclick = (e) => { if (e.target === modal) modal.classList.add("hidden"); };
  }
  if (rerunBtn) rerunBtn.onclick = () => runPreGigSelfTest();
  if (reconBtn) {
    reconBtn.onclick = async () => {
      await initMIDI(false);
      setTimeout(() => runPreGigSelfTest(), 250);
    };
  }
  if (cc120Btn) {
    cc120Btn.onclick = () => {
      sendAllSoundOffCC120();
      showToast("🔇 ส่ง All Sound Off (CC#120) ครบทั้ง 16 Ch แล้ว");
    };
  }
}

// ============================================================================
// Phase 4: Precision MIDI Clock Out UI + Fast Live Sound Sculptor
// ============================================================================
const SCULPT_XY_PRESETS = {
  tone_space:   { label: "Tone × Space", xCc: 74, xName: "Cutoff",    yCc: 91, yName: "Reverb",    xDef: 64, yDef: 18 },
  filter_bite:  { label: "Filter Bite",  xCc: 74, xName: "Cutoff",    yCc: 71, yName: "Resonance", xDef: 64, yDef: 64 },
  articulation: { label: "Articulation", xCc: 73, xName: "Attack",    yCc: 72, yName: "Release",   xDef: 64, yDef: 64 },
  vibrato:      { label: "Vibrato",      xCc: 77, xName: "Vib Depth", yCc: 76, yName: "Vib Rate",  xDef: 64, yDef: 64 }
};

const STAGE_FIX_MACROS = {
  cut:  { label: "Cut Mix",       ccs: [[74, 82], [73, 52], [91, 14]] },
  warm: { label: "Warm / Smooth", ccs: [[74, 48], [72, 76], [93, 35]] },
  dry:  { label: "Dry Stage",     ccs: [[91, 0],  [93, 0],  [94, 0]] },
  solo: { label: "Big Solo",      ccs: [[91, 86], [65, 127], [5, 38]] },
  flat: { label: "Flat Reset",    ccs: [[71, 64], [72, 64], [73, 64], [74, 64], [75, 64], [76, 64], [77, 64], [78, 64], [65, 0], [5, 0], [91, 18], [93, 14], [94, 0]] }
};

const liveSculptState = {
  presetKey: "tone_space",
  springBack: false,
  xVal: 64,
  yVal: 18,
  ccMemory: { 5: 0, 11: 100, 65: 0, 68: 0, 71: 64, 72: 64, 73: 64, 74: 64, 76: 64, 77: 64, 91: 18, 93: 14, 94: 0 },
  soloBoostOn: false,
  reverbThrowOn: false,
  comboLatchOn: false,
  preBoostExpr: 100,
  preThrowRev: 18,
  preThrowDly: 0,
  preThrowSysRevSw: 1,
  preThrowSysRevLvl: 18,
  activeMacro: null
};

function sendSculptCc(ccNum, val) {
  const v = Math.max(0, Math.min(127, Math.round(val)));
  liveSculptState.ccMemory[ccNum] = v;
  sendControlChange(ccNum, v);
  // Sync visible Live CC slider in view-stage if present
  const sl = document.querySelector(`.cc-slider[data-cc="${ccNum}"]`);
  if (sl) sl.value = String(v);
  const lbl = document.getElementById(`ccVal${ccNum}`);
  if (lbl) lbl.textContent = String(v);
}

function applyStageFixMacro(macroId) {
  const m = STAGE_FIX_MACROS[macroId];
  if (!m) return;
  m.ccs.forEach(([cc, val]) => sendSculptCc(cc, val));
  liveSculptState.activeMacro = macroId === "flat" ? null : macroId;

  const p = SCULPT_XY_PRESETS[liveSculptState.presetKey];
  if (p) {
    liveSculptState.xVal = liveSculptState.ccMemory[p.xCc] ?? p.xDef;
    liveSculptState.yVal = liveSculptState.ccMemory[p.yCc] ?? p.yDef;
  }
  document.querySelectorAll(".stage-fix-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.sfix === liveSculptState.activeMacro);
  });
  updateSculptXyVisual();
  showToast(`⚡ Stage Fix → ${m.label}`);
}

function updateSculptXyVisual() {
  const dot = document.getElementById("sculptXyPuck");
  const readout = document.getElementById("sculptXyReadout");
  const p = SCULPT_XY_PRESETS[liveSculptState.presetKey] || SCULPT_XY_PRESETS.tone_space;
  const xPct = (liveSculptState.xVal / 127) * 100;
  const yPct = (1 - liveSculptState.yVal / 127) * 100;
  if (dot) {
    dot.style.left = `${xPct.toFixed(1)}%`;
    dot.style.top = `${yPct.toFixed(1)}%`;
  }
  if (readout) {
    readout.textContent = `X (${p.xName} CC#${p.xCc}): ${liveSculptState.xVal} • Y (${p.yName} CC#${p.yCc}): ${liveSculptState.yVal}`;
  }
}

function initMidiClockOutUI() {
  const toggleBtn = document.getElementById("btnClockOutToggle");
  const led = document.getElementById("clockOutBeatLed");
  const targetSel = document.getElementById("clockOutTargetSel");
  const transportChk = document.getElementById("clockOutTransportChk");

  const syncBtnUi = () => {
    if (!toggleBtn) return;
    toggleBtn.classList.toggle("active", midiClockState.enabled);
    toggleBtn.textContent = midiClockState.enabled ? `⏱ Clock Out: ON (${midiClockState.bpm})` : "⏱ Clock Out";
  };

  if (toggleBtn) {
    toggleBtn.onclick = () => {
      if (midiClockState.enabled) {
        stopMidiClockOut();
        showToast("⏹ ปิดส่งสัญญาณ MIDI Clock Out (0xF8) แล้ว");
      } else {
        const bpm = S.activeBpm >= 40 ? S.activeBpm : 120;
        startMidiClockOut(bpm);
        showToast(`⏱ เริ่มส่ง MIDI Clock Out (0xF8 • 24 PPQN @ ${bpm} BPM)`);
      }
      syncBtnUi();
    };
  }
  if (targetSel) {
    targetSel.onchange = (e) => {
      midiClockState.targetMode = e.target.value === "all" ? "all" : "selected";
    };
  }
  if (transportChk) {
    transportChk.onchange = (e) => {
      midiClockState.sendTransport = !!e.target.checked;
    };
  }

  bus.addEventListener("clock:state", syncBtnUi);
  bus.addEventListener("clock:beat", () => {
    if (!led) return;
    led.classList.add("beat-on");
    setTimeout(() => led.classList.remove("beat-on"), 95);
  });
  syncBtnUi();
}

function initLiveSoundSculptor() {
  initMidiClockOutUI();

  const toggleDrawerBtn = document.getElementById("btnToggleLiveSculpt");
  const drawer = document.getElementById("liveSculptDrawer");
  if (toggleDrawerBtn && drawer) {
    toggleDrawerBtn.onclick = () => {
      const willOpen = drawer.classList.contains("hidden");
      drawer.classList.toggle("hidden", !willOpen);
      toggleDrawerBtn.classList.toggle("active", willOpen);
      updateSculptXyVisual();
    };
  }

  // Preset pills
  document.querySelectorAll(".sculpt-preset-pill").forEach((btn) => {
    btn.onclick = () => {
      const k = btn.dataset.xypreset;
      if (!SCULPT_XY_PRESETS[k]) return;
      liveSculptState.presetKey = k;
      const p = SCULPT_XY_PRESETS[k];
      liveSculptState.xVal = liveSculptState.ccMemory[p.xCc] ?? p.xDef;
      liveSculptState.yVal = liveSculptState.ccMemory[p.yCc] ?? p.yDef;
      document.querySelectorAll(".sculpt-preset-pill").forEach((b) => b.classList.toggle("active", b.dataset.xypreset === k));
      updateSculptXyVisual();
    };
  });

  // Hold vs Spring-Back toggle
  const springBtn = document.getElementById("btnSculptSpringMode");
  if (springBtn) {
    springBtn.onclick = () => {
      liveSculptState.springBack = !liveSculptState.springBack;
      springBtn.classList.toggle("active", liveSculptState.springBack);
      springBtn.textContent = liveSculptState.springBack ? "🧲 Mode: Spring-Back" : "📌 Mode: Hold";
    };
  }

  // X-Y Touch Surface with setPointerCapture + rAF BLE MIDI throttling + double-tap reset
  const surface = document.getElementById("sculptXySurface");
  let xyDragging = false;
  let xyRafId = 0;
  let springRafId = 0;
  let lastSentX = -1;
  let lastSentY = -1;
  let lastTapTs = 0;
  let preTouchX = 64;
  let preTouchY = 64;

  const flushXyCc = () => {
    xyRafId = 0;
    const p = SCULPT_XY_PRESETS[liveSculptState.presetKey] || SCULPT_XY_PRESETS.tone_space;
    if (liveSculptState.xVal !== lastSentX) {
      lastSentX = liveSculptState.xVal;
      sendSculptCc(p.xCc, liveSculptState.xVal);
    }
    if (liveSculptState.yVal !== lastSentY) {
      lastSentY = liveSculptState.yVal;
      sendSculptCc(p.yCc, liveSculptState.yVal);
    }
    updateSculptXyVisual();
  };

  const scheduleXyFlush = () => {
    if (!xyRafId && typeof requestAnimationFrame === "function") {
      xyRafId = requestAnimationFrame(flushXyCc);
    }
  };

  const updateFromPointer = (ev) => {
    if (!surface) return;
    const rect = surface.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (ev.clientY - rect.top) / rect.height));
    liveSculptState.xVal = Math.round(nx * 127);
    liveSculptState.yVal = Math.round((1 - ny) * 127);
    scheduleXyFlush();
  };

  const startSpringBack = (targetX, targetY) => {
    if (springRafId && typeof cancelAnimationFrame === "function") cancelAnimationFrame(springRafId);
    const step = () => {
      const dx = targetX - liveSculptState.xVal;
      const dy = targetY - liveSculptState.yVal;
      if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) {
        liveSculptState.xVal = targetX;
        liveSculptState.yVal = targetY;
        flushXyCc();
        springRafId = 0;
        return;
      }
      liveSculptState.xVal = Math.round(liveSculptState.xVal + dx * 0.28);
      liveSculptState.yVal = Math.round(liveSculptState.yVal + dy * 0.28);
      flushXyCc();
      springRafId = requestAnimationFrame(step);
    };
    springRafId = requestAnimationFrame(step);
  };

  if (surface) {
    surface.addEventListener("pointerdown", (ev) => {
      ev.preventDefault();
      if (springRafId && typeof cancelAnimationFrame === "function") {
        cancelAnimationFrame(springRafId);
        springRafId = 0;
      }
      const now = performance.now();
      if (now - lastTapTs < 280) {
        // Double-tap -> instant reset to center (64, 64)
        liveSculptState.xVal = 64;
        liveSculptState.yVal = 64;
        flushXyCc();
        lastTapTs = 0;
        return;
      }
      lastTapTs = now;
      preTouchX = 64;
      preTouchY = SCULPT_XY_PRESETS[liveSculptState.presetKey]?.yDef ?? 64;
      xyDragging = true;
      try { surface.setPointerCapture(ev.pointerId); } catch (_) {}
      updateFromPointer(ev);
    });
    surface.addEventListener("pointermove", (ev) => {
      if (!xyDragging) return;
      ev.preventDefault();
      updateFromPointer(ev);
    });
    const endDrag = (ev) => {
      if (!xyDragging) return;
      xyDragging = false;
      try { surface.releasePointerCapture(ev.pointerId); } catch (_) {}
      if (liveSculptState.springBack) {
        startSpringBack(preTouchX, preTouchY);
      }
    };
    surface.addEventListener("pointerup", endDrag);
    surface.addEventListener("pointercancel", endDrag);
  }

  // Stage Fix 1-Tap Macro Buttons
  document.querySelectorAll(".stage-fix-btn").forEach((btn) => {
    btn.onclick = () => applyStageFixMacro(btn.dataset.sfix);
  });

  // Momentary Live FX Strip (Press-and-Hold)
  const bindMomentary = (id, onPress, onRelease) => {
    const el = document.getElementById(id);
    if (!el) return;
    let held = false;
    const down = (ev) => {
      ev.preventDefault();
      if (held) return;
      held = true;
      el.classList.add("held");
      try { if (ev.pointerId !== undefined) el.setPointerCapture(ev.pointerId); } catch (_) {}
      onPress();
    };
    const up = (ev) => {
      if (!held) return;
      held = false;
      el.classList.remove("held");
      try { if (ev && ev.pointerId !== undefined) el.releasePointerCapture(ev.pointerId); } catch (_) {}
      onRelease();
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("lostpointercapture", up);
  };

  bindMomentary(
    "btnMomRevThrow",
    () => setPedalReverbThrow(true, true),
    () => setPedalReverbThrow(false, true)
  );
  bindMomentary(
    "btnMomPorta",
    () => sendSculptCc(65, 127),
    () => sendSculptCc(65, 0)
  );
  bindMomentary(
    "btnMomLegato",
    () => sendSculptCc(68, 127),
    () => sendSculptCc(68, 0)
  );

  // Latching Solo Boost
  const boostBtn = document.getElementById("btnMomSoloBoost");
  if (boostBtn) {
    boostBtn.onclick = () => {
      liveSculptState.soloBoostOn = !liveSculptState.soloBoostOn;
      if (liveSculptState.soloBoostOn) {
        liveSculptState.preBoostExpr = liveSculptState.ccMemory[11] ?? 100;
        sendSculptCc(11, 127);
        showToast("🔥 Solo Boost: ON (CC#11 = 127)");
      } else {
        sendSculptCc(11, liveSculptState.preBoostExpr);
        showToast(`Solo Boost: OFF (คืนค่า CC#11 = ${liveSculptState.preBoostExpr})`);
      }
      boostBtn.classList.toggle("solo-boost-on", liveSculptState.soloBoostOn);
      boostBtn.textContent = liveSculptState.soloBoostOn ? "🔥 Solo Boost: ON" : "🔥 Solo Boost";
      bus.dispatchEvent(new CustomEvent("pedal:status-sync"));
    };
  }

  updateSculptXyVisual();
}

function setPedalReverbThrow(active, silent = false) {
  const revBtn = document.getElementById("btnMomRevThrow");
  if (active) {
    if (!liveSculptState.reverbThrowOn) {
      liveSculptState.preThrowRev = liveSculptState.ccMemory[91] ?? 18;
      liveSculptState.preThrowDly = liveSculptState.ccMemory[94] ?? 0;
      liveSculptState.preThrowSysRevSw = S.editorState?.fx?.reverb?.sw ?? 1;
      liveSculptState.preThrowSysRevLvl = S.editorState?.fx?.reverb?.level ?? liveSculptState.preThrowRev;
    }
    liveSculptState.reverbThrowOn = true;
    // Dramatic Hall Throw: CC#91 -> 127 + Delay Throw CC#94 -> 72 + AE-20 Master Reverb SysEx -> 127
    sendSculptCc(91, 127);
    sendSculptCc(94, 72);
    if (S.editorState?.fx?.reverb) {
      S.editorState.fx.reverb.sw = 1;
      S.editorState.fx.reverb.level = 127;
    }
    if (sysexEnabled) {
      sendAe20DT1([0x01, 0x00, 0x72, 0x00], [1]);
      sendAe20DT1([0x01, 0x00, 0x72, 0x02], [127]);
    }
    if (revBtn) revBtn.classList.add("held");
    if (typeof renderMasterFxUI === "function") renderMasterFxUI();
    if (!silent) showToast("🌊 Reverb Throw: ON (Hall 127 + Delay 72!)");
  } else {
    if (liveSculptState.reverbThrowOn) {
      liveSculptState.reverbThrowOn = false;
      const restoreRev = liveSculptState.preThrowRev ?? 18;
      const restoreDly = liveSculptState.preThrowDly ?? 0;
      sendSculptCc(91, restoreRev);
      sendSculptCc(94, restoreDly);
      if (S.editorState?.fx?.reverb) {
        S.editorState.fx.reverb.sw = liveSculptState.preThrowSysRevSw ?? 1;
        S.editorState.fx.reverb.level = liveSculptState.preThrowSysRevLvl ?? restoreRev;
      }
      if (sysexEnabled) {
        sendAe20DT1([0x01, 0x00, 0x72, 0x00], [liveSculptState.preThrowSysRevSw ?? 1]);
        sendAe20DT1([0x01, 0x00, 0x72, 0x02], [liveSculptState.preThrowSysRevLvl ?? restoreRev]);
      }
      if (typeof renderMasterFxUI === "function") renderMasterFxUI();
      if (!silent) showToast(`🌊 Reverb Throw: OFF (คืนค่า Reverb ${restoreRev})`);
    }
    if (revBtn) revBtn.classList.remove("held");
  }
  bus.dispatchEvent(new CustomEvent("pedal:status-sync"));
  return liveSculptState.reverbThrowOn;
}

function togglePedalReverbThrow() {
  return setPedalReverbThrow(!liveSculptState.reverbThrowOn, false);
}

function setPedalSoloBoost(active, silent = false) {
  const boostBtn = document.getElementById("btnMomSoloBoost");
  if (active) {
    if (!liveSculptState.soloBoostOn) {
      liveSculptState.preBoostExpr = liveSculptState.ccMemory[11] ?? 100;
    }
    liveSculptState.soloBoostOn = true;
    sendSculptCc(11, 127);
    if (!silent) showToast("🔥 Solo Boost: ON (CC#11 = 127)");
  } else {
    if (liveSculptState.soloBoostOn) {
      liveSculptState.soloBoostOn = false;
      sendSculptCc(11, liveSculptState.preBoostExpr);
      if (!silent) showToast(`🔥 Solo Boost: OFF (คืนค่า CC#11 = ${liveSculptState.preBoostExpr})`);
    }
  }
  if (boostBtn) {
    boostBtn.classList.toggle("solo-boost-on", liveSculptState.soloBoostOn);
    boostBtn.textContent = liveSculptState.soloBoostOn ? "🔥 Solo Boost: ON" : "🔥 Solo Boost";
  }
  bus.dispatchEvent(new CustomEvent("pedal:status-sync"));
  return liveSculptState.soloBoostOn;
}

function togglePedalSoloBoost() {
  return setPedalSoloBoost(!liveSculptState.soloBoostOn, false);
}

function togglePedalComboBoostThrow() {
  const next = !(liveSculptState.soloBoostOn && liveSculptState.reverbThrowOn);
  setPedalSoloBoost(next, true);
  setPedalReverbThrow(next, true);
  showToast(next ? "🔥🌊 Solo Boost + Reverb Throw: ON!" : "🔥🌊 Solo Boost + Reverb Throw: OFF (คืนค่าปกติ)");
  return next;
}

export { BITE_MODE_LABELS, BREATH_CURVE_LABELS, CHORD_VOICINGS, SCULPT_XY_PRESETS, STAGE_FIX_MACROS, SNAP_STORAGE_KEY, activeChordId, applyChordVoicing, applyStageFixMacro, applySuperKnobMorph, applyTranspose, bindEvents, breathBiteState, detectS1S2FromCc, editorSnapA, formatTransposeBadge, getSongSections, getWakeLockDiagnosticState, handleTapTempo, hudState, initChordVoicing, initEditorExtras, initFavQuickDock, initLiveSoundSculptor, initMidiClockOutUI, initMiniHud, initPreGigSelfTest, initProWorkstationFeatures, initStageThemeAndLock, initTransposeControls, liveSculptState, midiNumToName, onBreathBiteSysEx, onEditorMasterFxSysEx, onEditorPartEqSysEx, populateSceneDropdown, renderBreathCurveSvg, renderMasterFxUI, renderMiniHud, renderSetlist, renderSuperNaturalPanel, renderTransposeUI, requestBreathBiteFromAe20, resolveSceneRef, runPreGigSelfTest, sendSculptCc, setPedalReverbThrow, setPedalSoloBoost, snapshotEditorA, stepNext, stepPrev, syncHudFromSetupSwitch, syncMiniHudScene, syncTransposeFromAe20, togglePedalComboBoostThrow, togglePedalReverbThrow, togglePedalSoloBoost, updateBreathLiveDot, updateLiveBendDisplay, updateLiveNoteDisplay, updatePerformSpectrum };
