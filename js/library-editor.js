// AE-20 Live Stage & Studio Suite — Module: js/library-editor.js
import { S, bus } from "./state.js";
import { SCENES_U05, STORAGE_KEYS, clampSceneIdx, clone, decorateSoundNameWithEmoji, sanitizeExportObject, showToast } from "./state.js";
import { getDefaultTransposeForScene, liveAe20State, pendingNameResolver, scanAe20BankRealTime, sendAe20DT1, sendAe20RQ1, sendControlChange, sendProgramChange, sleepMs, sysexEnabled } from "./midi-sysex.js";
import { midiNumToName, renderBreathCurveSvg, renderMasterFxUI, renderSuperNaturalPanel, requestBreathBiteFromAe20, snapshotEditorA, updateBreathLiveDot, updatePerformSpectrum } from "./stage-setlist.js";
import { scheduleCloudSyncPush } from "./ai-copilot.js";
// ============================================================================
// Rendering: 18 Scenes Library
// ============================================================================
function renderLibrary() {
  const grid = document.getElementById("libraryGrid");
  grid.innerHTML = "";
  SCENES_U05.forEach((sc) => {
    const card = document.createElement("div");
    card.className = "scene-card";
    card.innerHTML = `
      <div class="badge-row"><strong>${sc.uSlot}</strong><span>Bank U05</span></div>
      <div style="font-size:15.5px; font-weight:600; margin-bottom:6px;">${decorateSoundNameWithEmoji(sc.name, sc)}</div>
      <div style="font-size:12px; color:var(--text-muted); margin-bottom:8px;">${sc.parts.join(" + ")}</div>
      <div style="font-size:11.5px; background:var(--surface-alt); padding:7px 9px; border-radius:7px; border:1px solid #f0f0f3;">
        <div><strong>S1:</strong> ${sc.s1}</div>
        <div><strong>S2:</strong> ${sc.s2}</div>
      </div>
    `;
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `${sc.uSlot} ${sc.name}`);
    card.onkeydown = (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        card.click();
      }
    };
    card.onclick = () => {
      document.querySelectorAll(".scene-card").forEach((c) => c.classList.remove("active-scene"));
      card.classList.add("active-scene");
      sendProgramChange(sc);
      showToast(`ส่งเสียง ${sc.uSlot} (${sc.name}) เข้า AE-20`);
    };
    grid.appendChild(card);
  });

  if (typeof renderSuperNaturalPanel === "function") {
    renderSuperNaturalPanel();
  }
  if (typeof renderMixerConsole === "function") {
    renderMixerConsole();
  }
  if (typeof fitFavoriteGridToViewport === "function") {
    requestAnimationFrame(fitFavoriteGridToViewport);
  }
}



// ============================================================================
// Favorite Sound Pads (Editable Multi-Page AE-20 Scene Favorites)
// ============================================================================
function getDefaultColorForU05(idx) {
  if (idx <= 3) return "blue";      // Sax
  if (idx <= 7) return "orange";    // Brass
  if (idx <= 11) return "purple";   // Synth / EWI / Rock
  if (idx <= 15) return "green";    // Flute / Strings / World
  return "red";                     // 80s JUMP / Dual Rock
}

function createDefaultFavorites() {
  const allRounderSlots = [
    { sourceType: "u05", u05Idx: 0, name: "Alto Sax", s1: "", s2: "", note: "", slotLabel: "U05-01", msb: 85, lsb: 4, pc: 0, color: "blue" },
    { sourceType: "u05", u05Idx: 1, name: "Tenor Sax", s1: "+ Flute", s2: "+ Harm", note: "", slotLabel: "U05-02", msb: 85, lsb: 4, pc: 1, color: "blue" },
    { sourceType: "u05", u05Idx: 3, name: "Bari Punch Sax", s1: "", s2: "", note: "", slotLabel: "U05-04", msb: 85, lsb: 4, pc: 3, color: "blue" },
    { sourceType: "u05", u05Idx: 12, name: "Bossa Flute", s1: "", s2: "", note: "", slotLabel: "U05-13", msb: 85, lsb: 4, pc: 12, color: "green" },
    { sourceType: "preset", presetCat: 5, presetNo: 29, name: "Harmonica", s1: "", s2: "Harm", note: "", slotLabel: "P05-29", msb: 85, lsb: 68, pc: 28, color: "green" },
    { sourceType: "user", userBank: 1, userNum: 31, name: "Trumpet / Mute TP", s1: "on/off Mute", s2: "Fall", note: "", slotLabel: "U01-31", msb: 85, lsb: 0, pc: 30, color: "orange" },
    { sourceType: "u05", u05Idx: 4, name: "Brass Section", s1: "Oct 8va", s2: "Harm", note: "", slotLabel: "U05-05", msb: 85, lsb: 4, pc: 4, color: "orange" },
    { sourceType: "preset", presetCat: 4, presetNo: 3, name: "80s Synth Brass", s1: "", s2: "", note: "", slotLabel: "P04-03", msb: 85, lsb: 67, pc: 2, color: "purple" },
    { sourceType: "preset", presetCat: 2, presetNo: 27, name: "Late Shift", s1: "", s2: "", note: "Synth Soft Lead", slotLabel: "P02-27", msb: 85, lsb: 65, pc: 26, color: "purple" },
    { sourceType: "user", userBank: 1, userNum: 6, name: "VA Simple Juno", s1: "", s2: "", note: "", slotLabel: "U01-06", msb: 85, lsb: 0, pc: 5, color: "purple" },
    { sourceType: "u05", u05Idx: 8, name: "EWI Fusion Lead", s1: "", s2: "", note: "", slotLabel: "U05-09", msb: 85, lsb: 4, pc: 8, color: "purple" },
    { sourceType: "preset", presetCat: 1, presetNo: 28, name: "Super Euro Synth", s1: "", s2: "", note: "พร้อมตื๊ด", slotLabel: "P01-28", msb: 85, lsb: 64, pc: 27, color: "purple" },
    { sourceType: "user", userBank: 6, userNum: 2, name: "Full Strings", s1: "", s2: "Chord", note: "", slotLabel: "U06-02", msb: 85, lsb: 5, pc: 1, color: "teal" },
    { sourceType: "user", userBank: 6, userNum: 1, name: "Bell Sine Pad", s1: "", s2: "", note: "", slotLabel: "U06-01", msb: 85, lsb: 5, pc: 0, color: "purple" },
    { sourceType: "u05", u05Idx: 10, name: "Rock Guitar Lead", s1: "", s2: "Power Chord", note: "", slotLabel: "U05-11", msb: 85, lsb: 4, pc: 10, color: "red" },
    null, null, null
  ];

  const u05Slots = SCENES_U05.map((sc, i) => ({
    sourceType: "u05",
    u05Idx: i,
    userBank: 5,
    userNum: i + 1,
    presetNum: 1,
    name: sc.name,
    s1: sc.s1,
    s2: sc.s2,
    note: "",
    slotLabel: sc.uSlot,
    msb: sc.msb,
    lsb: sc.lsb,
    pc: sc.pc,
    color: getDefaultColorForU05(i)
  }));
  u05Slots.push(null, null);

  return {
    activePageId: "fav-allrounder",
    pages: [
      { id: "fav-allrounder", name: "ชุดกันตาย All-Rounder", slots: allRounderSlots },
      { id: "fav-blank-2", name: "Favorite 2", slots: Array(16).fill(null) },
      { id: "fav-u05", name: "Bank U05 (18 สูตร)", slots: u05Slots }
    ]
  };
}

S.favoritesState = loadFavoritesState();
S.favEditMode = false;
let activeFavSlotKey = null;
let lastTriggeredFavKey = null;
let editingFavSlotIdx = -1;
let selectedFavColor = "blue";
let lastAutoFavName = "";

function loadFavoritesState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.FAVORITES);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.pages) && parsed.pages.length > 0) {
        // Migrate old default layout: move blank page to first position as "Favorite 1"
        if (parsed.pages[0]?.id === "fav-p1" && parsed.pages[0]?.name === "หน้า 1: Main (U05)") {
          const p2Idx = parsed.pages.findIndex((p) => p.id === "fav-p2");
          if (p2Idx > 0) {
            const [blankPage] = parsed.pages.splice(p2Idx, 1);
            blankPage.name = "Favorite 1";
            parsed.pages[0].name = "Bank U05 (18 สูตร)";
            parsed.pages.unshift(blankPage);
            parsed.activePageId = blankPage.id;
            localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(parsed));
          }
        }
        return parsed;
      }
    }
  } catch (e) {
    console.warn("Failed to parse favorites:", e);
  }
  return createDefaultFavorites();
}

function saveFavoritesState() {
  localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(S.favoritesState));
  if (typeof scheduleCloudSyncPush === "function") scheduleCloudSyncPush();
}

function getActiveFavPage() {
  let p = S.favoritesState.pages.find((x) => x.id === S.favoritesState.activePageId);
  if (!p) {
    p = S.favoritesState.pages[0];
    S.favoritesState.activePageId = p.id;
  }
  return p;
}

// ============================================================================
// AE-20 Complete Scene Catalog (265 Factory Presets + 600 User Scenes)
// ============================================================================
const FACTORY_PRESETS = Array.isArray(window.AE20_FACTORY_PRESETS) ? window.AE20_FACTORY_PRESETS : [];
let userSceneNames = loadUserSceneNames();
let activeAllSceneKey = null;

function loadUserSceneNames() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER_SCENES);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") return parsed;
    }
  } catch (e) {
    console.warn("Failed to parse user scene names:", e);
  }
  return { ...(window.AE20_DEFAULT_USER_SCENES || {}) };
}

function saveUserSceneNames() {
  localStorage.setItem(STORAGE_KEYS.USER_SCENES, JSON.stringify(userSceneNames));
}

function getUserSceneName(bank1to12, num1to50) {
  const idx = (bank1to12 - 1) * 50 + (num1to50 - 1);
  return userSceneNames[String(idx)] || "";
}

function extractUserSceneNamesFromSvd(arrayBuffer) {
  const data = new Uint8Array(arrayBuffer);
  if (data.length < 0x40 + 600 * 0xB0C) {
    throw new Error("ขนาดไฟล์ .SVD ไม่ถูกต้อง (ต้องเป็นไฟล์ AE-20_BKUP@.SVD ขนาด ~2.68 MB)");
  }
  const baseRec = 0x40;
  const recLen = 0xB0C;
  const extracted = {};
  let count = 0;

  for (let idx = 0; idx < 600; idx++) {
    const off = baseRec + idx * recLen;
    let name = "";
    for (let c = 0; c < 16; c++) {
      const code = data[off + c];
      if (code >= 32 && code <= 126) name += String.fromCharCode(code);
    }
    name = name.trim();
    if (name && name !== "INIT SCENE") {
      extracted[String(idx)] = name;
      count++;
    }
  }

  userSceneNames = extracted;
  saveUserSceneNames();
  populateUserNumDropdown();
  renderAllScenes();
  return count;
}

// AE-20 MIDI Bank Select calculator
function calcUserSceneMidi(bank1to12, num1to50) {
  const b = Math.max(1, Math.min(12, parseInt(bank1to12, 10) || 1));
  const n = Math.max(1, Math.min(50, parseInt(num1to50, 10) || 1));
  const idx = (b - 1) * 50 + (n - 1);
  const mode = S.midiConfig.userBankMidiMode || "official";
  const lsb = mode === "linear" ? Math.floor(idx / 128) : (b - 1);
  const pc = mode === "linear" ? (idx % 128) : (n - 1);
  const slotLabel = `U${String(b).padStart(2, "0")}-${String(n).padStart(2, "0")}`;
  const realName = getUserSceneName(b, n);
  return {
    msb: 85,
    lsb,
    pc,
    slotLabel,
    defaultName: realName || `User Scene ${slotLabel}`
  };
}

function syncU05MidiMode() {
  SCENES_U05.forEach((sc, i) => {
    const res = calcUserSceneMidi(5, i + 1);
    sc.msb = res.msb;
    sc.lsb = res.lsb;
    sc.pc = res.pc;
  });
  // Keep Favorite pads referencing u05 or user scenes synced with active mode
  S.favoritesState.pages.forEach((page) => {
    page.slots.forEach((slot) => {
      if (!slot) return;
      if (slot.sourceType === "u05") {
        const res = calcUserSceneMidi(5, (slot.u05Idx || 0) + 1);
        slot.msb = res.msb;
        slot.lsb = res.lsb;
        slot.pc = res.pc;
      } else if (slot.sourceType === "user" && slot.userBank && slot.userNum) {
        const res = calcUserSceneMidi(slot.userBank, slot.userNum);
        slot.msb = res.msb;
        slot.lsb = res.lsb;
        slot.pc = res.pc;
      }
    });
  });
}

function clampMidi7(v) {
  const n = parseInt(v, 10);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(127, n));
}

function getPresetByCatAndNo(catNum, no) {
  return FACTORY_PRESETS.find((p) => p.catNum === catNum && p.no === no) || FACTORY_PRESETS[0] || {
    catNum: 1, cat: "01: Synth Hard Lead", no: 1, slotLabel: "P01-01", msb: 85, lsb: 64, pc: 0, name: "AE Hard Lead"
  };
}

function getModalResolvedScene() {
  const sourceType = document.getElementById("favSourceType").value;

  if (sourceType === "u05") {
    const idx = clampSceneIdx(document.getElementById("favU05Select").value);
    const sc = SCENES_U05[idx];
    return {
      sourceType,
      u05Idx: idx,
      msb: sc.msb,
      lsb: sc.lsb,
      pc: sc.pc,
      slotLabel: sc.uSlot,
      defaultName: sc.name,
      defaultS1: sc.s1,
      defaultS2: sc.s2,
      defaultNote: ""
    };
  }

  if (sourceType === "user") {
    const b = parseInt(document.getElementById("favUserBank").value, 10) || 1;
    const n = parseInt(document.getElementById("favUserNum").value, 10) || 1;
    const res = calcUserSceneMidi(b, n);
    return {
      sourceType,
      userBank: b,
      userNum: n,
      ...res,
      defaultNote: ""
    };
  }

  if (sourceType === "preset") {
    const catNum = parseInt(document.getElementById("favPresetCat").value, 10) || 1;
    const no = parseInt(document.getElementById("favPresetScene").value, 10) || 1;
    const p = getPresetByCatAndNo(catNum, no);
    return {
      sourceType,
      presetCat: p.catNum,
      presetNo: p.no,
      msb: p.msb,
      lsb: p.lsb,
      pc: p.pc,
      slotLabel: p.slotLabel,
      defaultName: p.name,
      defaultNote: p.cat
    };
  }

  // Custom MSB / LSB / PC
  const msb = clampMidi7(document.getElementById("favCustomMsb").value);
  const lsb = clampMidi7(document.getElementById("favCustomLsb").value);
  const pc = clampMidi7(document.getElementById("favCustomPc").value);
  return {
    sourceType: "custom",
    msb,
    lsb,
    pc,
    slotLabel: `PC ${pc}`,
    defaultName: `Custom MIDI (${msb}/${lsb}/${pc})`,
    defaultNote: ""
  };
}

function populateUserNumDropdown() {
  const bankSel = document.getElementById("favUserBank");
  const numSel = document.getElementById("favUserNum");
  if (!bankSel || !numSel) return;
  const b = parseInt(bankSel.value, 10) || 1;
  const prevVal = numSel.value || "1";
  numSel.innerHTML = "";
  for (let n = 1; n <= 50; n++) {
    const opt = document.createElement("option");
    opt.value = String(n);
    const nm = getUserSceneName(b, n);
    opt.textContent = nm
      ? `${String(n).padStart(2, "0")} — ${nm}`
      : `${String(n).padStart(2, "0")} — (ว่าง / INIT)`;
    numSel.appendChild(opt);
  }
  numSel.value = prevVal;
}

function populatePresetSceneDropdown() {
  const catSel = document.getElementById("favPresetCat");
  const scSel = document.getElementById("favPresetScene");
  if (!catSel || !scSel) return;
  const catNum = parseInt(catSel.value, 10) || 1;
  const items = FACTORY_PRESETS.filter((p) => p.catNum === catNum);
  scSel.innerHTML = "";
  items.forEach((p) => {
    const opt = document.createElement("option");
    opt.value = String(p.no);
    opt.textContent = `${p.slotLabel} — ${p.name}`;
    scSel.appendChild(opt);
  });
}

function populateFavModalDropdowns() {
  const u05Sel = document.getElementById("favU05Select");
  u05Sel.innerHTML = "";
  SCENES_U05.forEach((sc, i) => {
    const opt = document.createElement("option");
    opt.value = String(i);
    opt.textContent = `${sc.uSlot} — ${sc.name}`;
    u05Sel.appendChild(opt);
  });

  const bankSel = document.getElementById("favUserBank");
  bankSel.innerHTML = "";
  for (let b = 1; b <= 12; b++) {
    const opt = document.createElement("option");
    opt.value = String(b);
    opt.textContent = `Bank U${String(b).padStart(2, "0")}`;
    bankSel.appendChild(opt);
  }
  populateUserNumDropdown();

  const presetCatSel = document.getElementById("favPresetCat");
  presetCatSel.innerHTML = "";
  const seenCats = new Set();
  FACTORY_PRESETS.forEach((p) => {
    if (!seenCats.has(p.catNum)) {
      seenCats.add(p.catNum);
      const opt = document.createElement("option");
      opt.value = String(p.catNum);
      opt.textContent = p.cat;
      presetCatSel.appendChild(opt);
    }
  });
  populatePresetSceneDropdown();
}

function syncFavSourceVisibility(autoUpdateName = false) {
  const type = document.getElementById("favSourceType").value;
  document.getElementById("favSrcU05").classList.toggle("hidden", type !== "u05");
  document.getElementById("favSrcUser").classList.toggle("hidden", type !== "user");
  document.getElementById("favSrcPreset").classList.toggle("hidden", type !== "preset");
  document.getElementById("favSrcCustom").classList.toggle("hidden", type !== "custom");

  const resolved = getModalResolvedScene();
  document.getElementById("favMidiPreview").textContent =
    `MIDI Preview: MSB ${resolved.msb} • LSB ${resolved.lsb} • PC ${resolved.pc} (${resolved.slotLabel})`;

  if (autoUpdateName) {
    const nameInput = document.getElementById("favSlotName");
    const s1Input = document.getElementById("favSlotS1");
    const s2Input = document.getElementById("favSlotS2");
    if (!nameInput.value.trim() || nameInput.value.trim() === lastAutoFavName) {
      nameInput.value = resolved.defaultName;
      lastAutoFavName = resolved.defaultName;
    }
    if (type === "u05") {
      if (s1Input && !s1Input.value.trim()) s1Input.value = resolved.defaultS1 || "";
      if (s2Input && !s2Input.value.trim()) s2Input.value = resolved.defaultS2 || "";
    }
  }
}

function setSelectedFavColor(color) {
  selectedFavColor = color || "blue";
  document.querySelectorAll("#favColorPicker .color-dot").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.color === selectedFavColor);
  });
}

function openFavSlotModal(slotIdx) {
  editingFavSlotIdx = slotIdx;
  const page = getActiveFavPage();
  const slot = page.slots[slotIdx];

  document.getElementById("favSlotModalTitle").textContent = `ตั้งค่าช่อง Favorite #${slotIdx + 1}`;
  document.getElementById("btnClearFavSlot").disabled = !slot;

  if (slot) {
    document.getElementById("favSourceType").value = slot.sourceType || "user";
    if (slot.sourceType === "u05") {
      document.getElementById("favU05Select").value = String(clampSceneIdx(slot.u05Idx));
    } else if (slot.sourceType === "user") {
      document.getElementById("favUserBank").value = String(slot.userBank || 1);
      populateUserNumDropdown();
      document.getElementById("favUserNum").value = String(slot.userNum || 1);
    } else if (slot.sourceType === "preset") {
      document.getElementById("favPresetCat").value = String(slot.presetCat || 1);
      populatePresetSceneDropdown();
      document.getElementById("favPresetScene").value = String(slot.presetNo || 1);
    } else {
      document.getElementById("favCustomMsb").value = String(slot.msb ?? 85);
      document.getElementById("favCustomLsb").value = String(slot.lsb ?? 0);
      document.getElementById("favCustomPc").value = String(slot.pc ?? 0);
    }
    document.getElementById("favSlotName").value = slot.name || "";
    document.getElementById("favSlotS1").value = slot.s1 || "";
    document.getElementById("favSlotS2").value = slot.s2 || "";
    document.getElementById("favSlotNote").value = slot.note || "";
    lastAutoFavName = "";
    setSelectedFavColor(slot.color || "blue");
  } else {
    document.getElementById("favSourceType").value = "preset";
    document.getElementById("favPresetCat").value = "5"; // Woodwinds (Sax) default
    populatePresetSceneDropdown();
    document.getElementById("favPresetScene").value = "1";
    document.getElementById("favUserBank").value = "1";
    populateUserNumDropdown();
    document.getElementById("favUserNum").value = "1";
    document.getElementById("favSlotName").value = "";
    document.getElementById("favSlotS1").value = "";
    document.getElementById("favSlotS2").value = "";
    document.getElementById("favSlotNote").value = "";
    lastAutoFavName = "";
    setSelectedFavColor("blue");
  }

  syncFavSourceVisibility(!slot);
  document.getElementById("favSlotModal").classList.remove("hidden");
}

function closeFavSlotModal() {
  document.getElementById("favSlotModal").classList.add("hidden");
  editingFavSlotIdx = -1;
}

function saveFavSlotModal() {
  if (editingFavSlotIdx < 0) return;
  const resolved = getModalResolvedScene();
  const name = document.getElementById("favSlotName").value.trim() || resolved.defaultName;
  const s1 = document.getElementById("favSlotS1").value.trim();
  const s2 = document.getElementById("favSlotS2").value.trim();
  const note = document.getElementById("favSlotNote").value.trim();

  const page = getActiveFavPage();
  page.slots[editingFavSlotIdx] = {
    sourceType: resolved.sourceType,
    u05Idx: resolved.u05Idx,
    userBank: resolved.userBank,
    userNum: resolved.userNum,
    presetCat: resolved.presetCat,
    presetNo: resolved.presetNo,
    name,
    s1,
    s2,
    note,
    slotLabel: resolved.slotLabel,
    msb: resolved.msb,
    lsb: resolved.lsb,
    pc: resolved.pc,
    color: selectedFavColor
  };

  saveFavoritesState();
  closeFavSlotModal();
  renderFavorites();
  showToast(`บันทึกช่อง #${editingFavSlotIdx + 1}: ${name}`);
}

function clearFavSlotModal() {
  if (editingFavSlotIdx < 0) return;
  const page = getActiveFavPage();
  page.slots[editingFavSlotIdx] = null;
  saveFavoritesState();
  closeFavSlotModal();
  renderFavorites();
  showToast(`ล้างช่อง #${editingFavSlotIdx + 1} แล้ว`);
}

let favDragSrcIdx = null;
let favTouchDragIdx = null;
let favTouchMoved = false;
let favTouchHoverIdx = null;

function swapFavSlots(fromIdx, toIdx) {
  if (fromIdx === null || toIdx === null || fromIdx === toIdx) return;
  const page = getActiveFavPage();
  if (fromIdx < 0 || toIdx < 0 || fromIdx >= page.slots.length || toIdx >= page.slots.length) return;
  [page.slots[fromIdx], page.slots[toIdx]] = [page.slots[toIdx], page.slots[fromIdx]];
  saveFavoritesState();
  renderFavorites();
  showToast(`สลับช่อง #${fromIdx + 1} ↔ #${toIdx + 1} แล้ว`);
}

function attachFavDragHandlers(card, idx) {
  card.dataset.favIdx = String(idx);
  if (!S.favEditMode) return;

  // Desktop HTML5 Drag & Drop
  card.draggable = true;
  card.ondragstart = (e) => {
    favDragSrcIdx = idx;
    card.classList.add("dragging");
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(idx));
  };
  card.ondragend = () => {
    favDragSrcIdx = null;
    card.classList.remove("dragging");
    document.querySelectorAll(".fav-pad.drag-over").forEach((el) => el.classList.remove("drag-over"));
  };
  card.ondragover = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (favDragSrcIdx !== null && favDragSrcIdx !== idx) {
      card.classList.add("drag-over");
    }
  };
  card.ondragleave = () => {
    card.classList.remove("drag-over");
  };
  card.ondrop = (e) => {
    e.preventDefault();
    card.classList.remove("drag-over");
    const src = favDragSrcIdx !== null ? favDragSrcIdx : parseInt(e.dataTransfer.getData("text/plain"), 10);
    if (Number.isFinite(src) && src !== idx) {
      swapFavSlots(src, idx);
    }
    favDragSrcIdx = null;
  };

  // iPad / Touch Drag & Drop
  let startX = 0;
  let startY = 0;
  card.ontouchstart = (e) => {
    if (e.target.closest("button")) return;
    if (e.touches.length !== 1) return;
    favTouchDragIdx = idx;
    favTouchMoved = false;
    favTouchHoverIdx = null;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  };
  card.ontouchmove = (e) => {
    if (favTouchDragIdx === null || e.touches.length !== 1) return;
    const t = e.touches[0];
    if (!favTouchMoved && Math.hypot(t.clientX - startX, t.clientY - startY) > 12) {
      favTouchMoved = true;
      card.classList.add("dragging");
    }
    if (!favTouchMoved) return;
    e.preventDefault();
    const targetEl = document.elementFromPoint(t.clientX, t.clientY)?.closest(".fav-pad");
    document.querySelectorAll(".fav-pad.drag-over").forEach((el) => el.classList.remove("drag-over"));
    if (targetEl && targetEl.dataset.favIdx !== undefined) {
      const hIdx = parseInt(targetEl.dataset.favIdx, 10);
      if (hIdx !== favTouchDragIdx) {
        targetEl.classList.add("drag-over");
        favTouchHoverIdx = hIdx;
      } else {
        favTouchHoverIdx = null;
      }
    } else {
      favTouchHoverIdx = null;
    }
  };
  card.ontouchend = () => {
    card.classList.remove("dragging");
    document.querySelectorAll(".fav-pad.drag-over").forEach((el) => el.classList.remove("drag-over"));
    if (favTouchMoved && favTouchDragIdx !== null && favTouchHoverIdx !== null && favTouchHoverIdx !== favTouchDragIdx) {
      const src = favTouchDragIdx;
      const dst = favTouchHoverIdx;
      favTouchDragIdx = null;
      favTouchHoverIdx = null;
      swapFavSlots(src, dst);
      return;
    }
    favTouchDragIdx = null;
    favTouchHoverIdx = null;
  };
}

const FAV_CATEGORY_DEFS = [
  { id: "sax",      order: 1, label: "🎷 Saxophone",         color: "blue" },
  { id: "brass",    order: 2, label: "🎺 Brass & Horn",      color: "orange" },
  { id: "woodwind", order: 3, label: "🪈 Flute & Woodwind",  color: "green" },
  { id: "strings",  order: 4, label: "🎻 Strings & Orch",    color: "teal" },
  { id: "synth",    order: 5, label: "🎹 Synth & Lead",      color: "purple" },
  { id: "rock",     order: 6, label: "🎸 Guitar & Rock",     color: "red" },
  { id: "other",    order: 7, label: "🎵 อื่นๆ (Other)",     color: "dark" }
];

function detectFavSlotCategory(slot) {
  if (!slot) return FAV_CATEGORY_DEFS[6];
  const nm = (slot.name || "").toLowerCase();
  const lbl = (slot.slotLabel || "").toUpperCase();

  if (/(sax|alto|tenor|sopran|bari|แซก)/.test(nm)) return FAV_CATEGORY_DEFS[0];
  if (/(brass|horn|trumpet|trp|flugel|trombone|tuba|cornet|mute|brs|ทรัมเป็ต|บราส|แตร)/.test(nm)) return FAV_CATEGORY_DEFS[1];
  if (/(flute|clarinet|oboe|bassoon|piccolo|recorder|shakuhachi|dizi|world|whistle|pipe|ฟลูต|ขลุ่ย)/.test(nm)) return FAV_CATEGORY_DEFS[2];
  if (/(string|violin|viola|cello|harp|orch|erhu|ไวโอลิน|สตริง)/.test(nm)) return FAV_CATEGORY_DEFS[3];
  if (/(guitar|gtr|rock|dist|overdrive|power chord|กีตาร์|ร็อก)/.test(nm)) return FAV_CATEGORY_DEFS[5];
  if (/(synth|lead|ewi|juno|saw|square|pad|vox|vocal|city pop|80s|jump|obxa|analog|fm |bell|organ|piano|ซินธ์|bass|เบส)/.test(nm)) return FAV_CATEGORY_DEFS[4];

  if (/^P0[12]-/.test(lbl)) return FAV_CATEGORY_DEFS[0];
  if (/^P0[34]-/.test(lbl)) return FAV_CATEGORY_DEFS[2];
  if (/^P05-/.test(lbl)) return FAV_CATEGORY_DEFS[1];
  if (/^P06-/.test(lbl)) return FAV_CATEGORY_DEFS[3];
  if (/^P07-/.test(lbl)) return FAV_CATEGORY_DEFS[2];
  if (/^P08-/.test(lbl)) return FAV_CATEGORY_DEFS[5];
  if (/^P(09|10|11|12)-/.test(lbl)) return FAV_CATEGORY_DEFS[4];

  return FAV_CATEGORY_DEFS[6];
}

let favGroupView = localStorage.getItem("ae20_u05_fav_group_view") !== "0";

function sortActiveFavPageByCategory(autoColor = true) {
  const page = getActiveFavPage();
  const filled = [];
  let emptyCount = 0;
  page.slots.forEach((slot) => {
    if (!slot) {
      emptyCount++;
    } else {
      const cat = detectFavSlotCategory(slot);
      if (autoColor) slot.color = cat.color;
      filled.push({ slot, cat });
    }
  });
  filled.sort((a, b) => {
    if (a.cat.order !== b.cat.order) return a.cat.order - b.cat.order;
    return (a.slot.name || "").localeCompare(b.slot.name || "");
  });
  page.slots = [...filled.map((x) => x.slot), ...Array(emptyCount).fill(null)];
  saveFavoritesState();
  renderFavorites();
  showToast(`เรียงเสียงใน "${page.name}" ตามหมวดหมู่เรียบร้อยแล้ว (${filled.length} เสียง)`);
}

function renderFavorites() {
  const activePage = getActiveFavPage();

  // Render Page Pills
  const pillsBox = document.getElementById("favPagePills");
  pillsBox.innerHTML = "";
  S.favoritesState.pages.forEach((p) => {
    const btn = document.createElement("button");
    btn.className = "fav-page-pill" + (p.id === activePage.id ? " active" : "");
    btn.textContent = p.name;
    btn.onclick = () => {
      S.favoritesState.activePageId = p.id;
      saveFavoritesState();
      renderFavorites();
    };
    pillsBox.appendChild(btn);
  });

  // Group View Toggle UI (Desktop + iPhone Stage Bar)
  const grpBtn = document.getElementById("btnFavGroupView");
  if (grpBtn) {
    grpBtn.classList.toggle("active", favGroupView);
    grpBtn.textContent = favGroupView ? "🗂 แยกหมวด: เปิด" : "🗂 แยกหมวด: ปิด";
  }
  const iphGrpBtn = document.getElementById("btnIphGroupToggle");
  if (iphGrpBtn) {
    iphGrpBtn.classList.toggle("active", favGroupView);
  }

  // Edit Mode UI
  document.getElementById("btnFavEditMode").classList.toggle("active", S.favEditMode);
  document.getElementById("btnFavEditMode").textContent = S.favEditMode ? "✓ เสร็จสิ้นการแก้ไข" : "✎ โหมดแก้ไข";
  document.getElementById("favEditBanner").classList.toggle("hidden", !S.favEditMode);
  const delPageBtn = document.getElementById("btnFavDeletePage");
  if (delPageBtn) delPageBtn.disabled = S.favoritesState.pages.length <= 1;

  // Render Pad Grid
  const grid = document.getElementById("favoriteGrid");
  grid.innerHTML = "";

  const buildFavCard = (slot, idx) => {
    const padKey = `${activePage.id}:${idx}`;
    const card = document.createElement("div");

    if (!slot) {
      card.className = "fav-pad empty" + (S.favEditMode ? " editing" : "");
      card.innerHTML = `
        <div style="font-size:24px; font-weight:300; line-height:1;">+</div>
        <div style="font-size:13px; font-weight:500;">ช่อง #${idx + 1} (ว่าง)</div>
        <div style="font-size:11.5px; opacity:0.8;">แตะเพื่อเลือกเสียงจาก AE-20</div>
      `;
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", `ช่องที่ ${idx + 1} ว่าง แตะเพื่อเลือกเสียง`);
      card.onkeydown = (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          card.click();
        }
      };
      card.onclick = () => {
        if (favTouchMoved) { favTouchMoved = false; return; }
        openFavSlotModal(idx);
      };
      attachFavDragHandlers(card, idx);
      return card;
    }

    const defKey = getDefaultTransposeForScene(slot.name);
    const isActive = activeFavSlotKey === padKey;
    card.className = `fav-pad color-${slot.color || "blue"}${isActive ? " active" : ""}${S.favEditMode ? " editing" : ""}`;
    card.innerHTML = `
      <div class="fav-pad-top">
        <span class="fav-pad-num">#${String(idx + 1).padStart(2, "0")}</span>
        <span style="display:inline-flex; align-items:center; gap:4px;">
          <span class="fav-key-pill key-${defKey.key.toLowerCase()}">${defKey.key}</span>
          <span class="fav-pad-slot-badge"></span>
        </span>
      </div>
      <div>
        <div class="fav-pad-name"></div>
        <div class="fav-pad-note"></div>
      </div>
      <div class="fav-pad-footer">
        <span class="fav-pad-midi">MSB:${slot.msb} LSB:${slot.lsb} PC:${slot.pc}</span>
        <span class="fav-reorder-btns">
          ${S.favEditMode ? `<button type="button" class="fav-pad-edit-btn" data-mv="-1" title="ย้ายซ้าย">◀</button><button type="button" class="fav-pad-edit-btn" data-mv="1" title="ย้ายขวา">▶</button>` : ""}
          <button type="button" class="fav-pad-edit-btn" data-edit="1" title="แก้ไขช่องนี้">✎</button>
        </span>
      </div>
      ${isActive ? `<div class="fav-card-vu-wrap"><div id="activeFavCardVu" class="fav-card-vu">${'<div class="fav-h-seg"></div>'.repeat(16)}</div><span id="activeFavCardPct" class="fav-card-vu-pct">0%</span></div>` : ""}
    `;

    card.querySelector(".fav-pad-slot-badge").textContent = slot.slotLabel || "SCENE";
    card.querySelector(".fav-pad-name").textContent = decorateSoundNameWithEmoji(slot.name, slot);

    const noteContainer = card.querySelector(".fav-pad-note");
    const s1Text = (slot.s1 || "").trim();
    const s2Text = (slot.s2 || "").trim();
    if (s1Text || s2Text) {
      noteContainer.innerHTML = "";
      const wrap = document.createElement("div");
      wrap.className = "fav-s-lines";
      if (s1Text) {
        const r1 = document.createElement("div");
        r1.className = "fav-s-row";
        r1.innerHTML = `<span class="fav-s-pill s1">S1</span><span class="fav-s-text"></span>`;
        r1.querySelector(".fav-s-text").textContent = s1Text;
        wrap.appendChild(r1);
      }
      if (s2Text) {
        const r2 = document.createElement("div");
        r2.className = "fav-s-row";
        r2.innerHTML = `<span class="fav-s-pill s2">S2</span><span class="fav-s-text"></span>`;
        r2.querySelector(".fav-s-text").textContent = s2Text;
        wrap.appendChild(r2);
      }
      noteContainer.appendChild(wrap);
    } else {
      noteContainer.textContent = slot.note || "";
    }

    card.querySelector('[data-edit="1"]').onclick = (e) => {
      e.stopPropagation();
      openFavSlotModal(idx);
    };
    const mvL = card.querySelector('[data-mv="-1"]');
    const mvR = card.querySelector('[data-mv="1"]');
    if (mvL) {
      mvL.onclick = (e) => {
        e.stopPropagation();
        if (idx <= 0) return;
        [activePage.slots[idx - 1], activePage.slots[idx]] = [activePage.slots[idx], activePage.slots[idx - 1]];
        saveFavoritesState();
        renderFavorites();
      };
    }
    if (mvR) {
      mvR.onclick = (e) => {
        e.stopPropagation();
        if (idx >= activePage.slots.length - 1) return;
        [activePage.slots[idx + 1], activePage.slots[idx]] = [activePage.slots[idx], activePage.slots[idx + 1]];
        saveFavoritesState();
        renderFavorites();
      };
    }

    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `${slot.name} (${slot.slotLabel}, Key ${defKey.key})`);
    card.onkeydown = (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        card.click();
      }
    };
    card.onclick = () => {
      if (favTouchMoved) { favTouchMoved = false; return; }
      if (S.favEditMode) {
        openFavSlotModal(idx);
        return;
      }
      activeFavSlotKey = padKey;
      lastTriggeredFavKey = padKey;
      sendProgramChange({ msb: slot.msb, lsb: slot.lsb, pc: slot.pc, slotLabel: slot.slotLabel, name: slot.name });
      renderFavorites();
      showToast(`เปลี่ยนเสียง → ${slot.slotLabel}: ${slot.name} • Key ${defKey.key}`);
    };

    if (lastTriggeredFavKey && lastTriggeredFavKey === padKey) {
      card.classList.add("just-triggered");
      setTimeout(() => {
        card.classList.remove("just-triggered");
        if (lastTriggeredFavKey === padKey) lastTriggeredFavKey = null;
      }, 340);
    }

    attachFavDragHandlers(card, idx);
    return card;
  };

  const hasFilledSlots = activePage.slots.some(Boolean);
  if (favGroupView && hasFilledSlots) {
    const groups = new Map();
    const emptyIndices = [];
    activePage.slots.forEach((slot, idx) => {
      if (!slot) {
        emptyIndices.push(idx);
      } else {
        const cat = detectFavSlotCategory(slot);
        if (!groups.has(cat.id)) groups.set(cat.id, { cat, items: [] });
        groups.get(cat.id).items.push({ slot, idx });
      }
    });

    const sortedGroups = [...groups.values()].sort((a, b) => a.cat.order - b.cat.order);
    sortedGroups.forEach(({ cat, items }) => {
      const hdr = document.createElement("div");
      hdr.className = `fav-group-header color-${cat.color}`;
      hdr.innerHTML = `<span>${cat.label}</span><span class="fav-group-count">${items.length} เสียง</span>`;
      grid.appendChild(hdr);
      items.forEach(({ slot, idx }) => grid.appendChild(buildFavCard(slot, idx)));
    });

    if (emptyIndices.length > 0 && S.favEditMode) {
      const hdr = document.createElement("div");
      hdr.className = "fav-group-header color-dark";
      hdr.innerHTML = `<span>➕ ช่องว่างพร้อมเพิ่มเสียง</span><span class="fav-group-count">${emptyIndices.length} ช่อง</span>`;
      grid.appendChild(hdr);
      emptyIndices.forEach((idx) => grid.appendChild(buildFavCard(null, idx)));
    }
  } else {
    activePage.slots.forEach((slot, idx) => {
      grid.appendChild(buildFavCard(slot, idx));
    });
  }

  if (typeof renderSuperNaturalPanel === "function") {
    renderSuperNaturalPanel();
  }
  if (typeof renderMixerConsole === "function") {
    renderMixerConsole();
  }
  if (typeof fitFavoriteGridToViewport === "function") {
    requestAnimationFrame(fitFavoriteGridToViewport);
  }
}

// Dynamic Auto-Fit Engine: scales Favorite cards to fit 100% of remaining viewport height (ZERO scroll!)
// even when Harm, Pad, Mixer, and Tools Drawer are ALL open simultaneously!
function fitFavoriteGridToViewport() {
  const grid = document.getElementById("favoriteGrid");
  if (!grid) return;
  const isFitMode =
    document.body.classList.contains("fit-screen") ||
    document.body.classList.contains("perform-mode") ||
    document.body.classList.contains("iphone-mode");

  // In Edit Mode (when dragging/dropping or with empty slots), keep scrollable normal height
  if (!isFitMode || S.favEditMode) {
    grid.classList.remove("fav-autofit", "fav-compact", "fav-ultra-compact");
    grid.style.removeProperty("--fav-card-h");
    return;
  }

  const availH = grid.clientHeight;
  if (!availH || availH < 60) return;

  const cs = getComputedStyle(grid);
  const colsStr = cs.gridTemplateColumns || "";
  const cols = Math.max(1, colsStr.trim().split(/\s+/).length);
  const gapY = parseFloat(cs.rowGap || cs.gap || "6") || 6;

  // Count exact visual rows (category headers + card rows per group)
  let hdrCount = 0;
  let padRows = 0;
  let curGroupCards = 0;
  const flushGroup = () => {
    if (curGroupCards > 0) {
      padRows += Math.ceil(curGroupCards / cols);
      curGroupCards = 0;
    }
  };
  Array.from(grid.children).forEach((el) => {
    if (el.classList.contains("fav-group-header")) {
      flushGroup();
      hdrCount++;
    } else if (el.classList.contains("fav-pad")) {
      curGroupCards++;
    }
  });
  flushGroup();
  if (padRows <= 0) return;

  const totalRows = hdrCount + padRows;
  const totalGaps = Math.max(0, totalRows - 1) * gapY;

  // First estimate with normal 20px headers; shrink headers to 15px if space is tight
  let hdrH = 20;
  let rowH = Math.floor((availH - hdrCount * hdrH - totalGaps - 4) / padRows);
  if (rowH < 52 && hdrCount > 0) {
    hdrH = 15;
    rowH = Math.floor((availH - hdrCount * hdrH - totalGaps - 4) / padRows);
  }
  const clampedH = Math.max(26, Math.min(130, rowH));

  grid.classList.add("fav-autofit");
  grid.style.setProperty("--fav-card-h", `${clampedH}px`);
  grid.classList.toggle("fav-compact", clampedH < 74 && clampedH >= 48);
  grid.classList.toggle("fav-ultra-compact", clampedH < 48);
}

function initFavGridAutoFitObserver() {
  const grid = document.getElementById("favoriteGrid");
  if (!grid) return;
  if (typeof ResizeObserver === "function") {
    const ro = new ResizeObserver(() => fitFavoriteGridToViewport());
    ro.observe(grid);
  }
  window.addEventListener("resize", () => requestAnimationFrame(fitFavoriteGridToViewport));
}

function initFavorites() {
  populateFavModalDropdowns();

  // Sub-tabs (Favorite Pads | All AE-20 Scenes | 18 U05 Reference)
  document.querySelectorAll(".fav-subtab").forEach((btn) => {
    btn.onclick = () => {
      document.querySelectorAll(".fav-subtab").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const sub = btn.dataset.subview;
      document.getElementById("subview-favorites").classList.toggle("hidden", sub !== "favorites");
      document.getElementById("subview-allscenes").classList.toggle("hidden", sub !== "allscenes");
      document.getElementById("subview-u05ref").classList.toggle("hidden", sub !== "u05ref");
      document.getElementById("favControlsBar").classList.toggle("hidden", sub !== "favorites");
      if (sub === "allscenes") renderAllScenes();
    };
  });

  document.getElementById("btnFavEditMode").onclick = () => {
    S.favEditMode = !S.favEditMode;
    renderFavorites();
  };

  document.getElementById("btnFavDoneEdit").onclick = () => {
    S.favEditMode = false;
    renderFavorites();
  };

  const toggleFavGroupView = () => {
    favGroupView = !favGroupView;
    localStorage.setItem("ae20_u05_fav_group_view", favGroupView ? "1" : "0");
    renderFavorites();
    showToast(favGroupView ? "🗂 แสดงหัวข้อแยกตามหมวดหมู่" : "ตารางรวม 5×3 (พอดี 1 หน้าจอ)");
  };
  const grpBtn = document.getElementById("btnFavGroupView");
  if (grpBtn) grpBtn.onclick = toggleFavGroupView;
  const iphGrpBtnEl = document.getElementById("btnIphGroupToggle");
  if (iphGrpBtnEl) iphGrpBtnEl.onclick = toggleFavGroupView;

  const sortCatBtn = document.getElementById("btnFavSortByCategory");
  if (sortCatBtn) {
    sortCatBtn.onclick = () => sortActiveFavPageByCategory(true);
  }

  // Full App Backup / Transfer (Mac <-> iPad: Favorites + Setlists + User Scenes + Patches + MIDI)
  const expFullBtn = document.getElementById("btnExportFullBackup");
  const impFullBtn = document.getElementById("btnImportFullBackup");
  const impFullInput = document.getElementById("fullBackupFileInput");
  if (expFullBtn) {
    expFullBtn.onclick = () => {
      const payload = sanitizeExportObject({
        app: "AE-20 Live Stage & Studio",
        version: 1,
        exportedAt: new Date().toISOString(),
        data: {
          favorites: localStorage.getItem(STORAGE_KEYS.FAVORITES),
          studioData: localStorage.getItem(STORAGE_KEYS.STUDIO_DATA),
          midiConfig: localStorage.getItem(STORAGE_KEYS.MIDI_CONFIG),
          userScenes: localStorage.getItem(STORAGE_KEYS.USER_SCENES),
          customPatches: localStorage.getItem(STORAGE_KEYS.CUSTOM_PATCHES),
          extraBtns: localStorage.getItem(STORAGE_KEYS.EXTRA_BTNS),
          favGroupView: localStorage.getItem("ae20_u05_fav_group_view"),
          uiPrefs: localStorage.getItem("ae20_u05_ui_prefs_v2")
        }
      });
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const dt = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `AE20_FullBackup_${dt}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast("💾 ส่งออกไฟล์สำรอง Favorite + ข้อมูลทั้งหมดแล้ว! ส่ง AirDrop ไปเปิดบน iPad ได้เลย");
    };
  }
  const applyBackupPayload = (parsed) => {
    const d = parsed && parsed.data;
    if (!d || typeof d !== "object") return false;
    if (d.favorites) localStorage.setItem(STORAGE_KEYS.FAVORITES, d.favorites);
    if (d.studioData) localStorage.setItem(STORAGE_KEYS.STUDIO_DATA, d.studioData);
    if (d.midiConfig) localStorage.setItem(STORAGE_KEYS.MIDI_CONFIG, d.midiConfig);
    if (d.userScenes) localStorage.setItem(STORAGE_KEYS.USER_SCENES, d.userScenes);
    if (d.customPatches) localStorage.setItem(STORAGE_KEYS.CUSTOM_PATCHES, d.customPatches);
    if (d.extraBtns) localStorage.setItem(STORAGE_KEYS.EXTRA_BTNS, d.extraBtns);
    if (d.favGroupView !== null && d.favGroupView !== undefined) localStorage.setItem("ae20_u05_fav_group_view", d.favGroupView);
    if (d.uiPrefs) {
      try {
        const up = JSON.parse(d.uiPrefs);
        up.locked = true;
        localStorage.setItem("ae20_u05_ui_prefs_v2", JSON.stringify(up));
      } catch (_) {
        localStorage.setItem("ae20_u05_ui_prefs_v2", d.uiPrefs);
      }
    }
    if (parsed.exportedAt) localStorage.setItem("ae20_u05_bundled_backup_ts", parsed.exportedAt);
    return true;
  };

  if (impFullBtn && impFullInput) {
    impFullBtn.onclick = () => impFullInput.click();
    impFullInput.onchange = (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const parsed = JSON.parse(ev.target.result);
          if (!parsed || !parsed.data || typeof parsed.data !== "object") {
            alert("ไฟล์นี้ไม่ใช่ไฟล์สำรองของ AE-20 Live Stage & Studio");
            return;
          }
          if (!confirm("ต้องการนำเข้า Favorite + Setlist + การตั้งค่าทั้งหมดจากไฟล์นี้ใช่หรือไม่? (ข้อมูลเดิมในเครื่องนี้จะถูกแทนที่)")) return;
          applyBackupPayload(parsed);
          showToast("📂 นำเข้าข้อมูลสำเร็จ! กำลังรีโหลดหน้า...");
          setTimeout(() => location.reload(), 600);
        } catch (err) {
          alert("อ่านไฟล์ .json ไม่สำเร็จ: " + err.message);
        }
      };
      reader.readAsText(file);
      impFullInput.value = "";
    };
  }

  const loadBundledBtn = document.getElementById("btnLoadBundledBackup");
  if (loadBundledBtn) {
    loadBundledBtn.onclick = async () => {
      try {
        const res = await fetch("./ae20-default-backup.json?t=" + Date.now());
        if (!res.ok) throw new Error("ไม่พบไฟล์ ae20-default-backup.json ในโฟลเดอร์");
        const parsed = await res.json();
        if (!confirm("โหลด Favorite + Setlist + การตั้งค่าทั้งหมดจากไฟล์ในโฟลเดอร์ (ae20-default-backup.json) ทับข้อมูลเครื่องนี้ใช่หรือไม่?")) return;
        applyBackupPayload(parsed);
        showToast("☁️ โหลดข้อมูลจากโฟลเดอร์สำเร็จ! กำลังรีโหลดหน้า...");
        setTimeout(() => location.reload(), 500);
      } catch (err) {
        alert("ไม่สามารถโหลดไฟล์ได้: " + err.message);
      }
    };
  }

  // Auto-load bundled ./ae20-default-backup.json on fresh devices (or if Favorite 1 is still empty)
  (async () => {
    try {
      const res = await fetch("./ae20-default-backup.json");
      if (!res.ok) return;
      const parsed = await res.json();
      if (!parsed || !parsed.data) return;
      const appliedTs = localStorage.getItem("ae20_u05_bundled_backup_ts");
      if (appliedTs && parsed.exportedAt && appliedTs === parsed.exportedAt) return;

      const rawFav = localStorage.getItem(STORAGE_KEYS.FAVORITES);
      let isFreshOrEmpty = !rawFav;
      if (rawFav) {
        try {
          const favObj = JSON.parse(rawFav);
          const p0 = favObj && favObj.pages && favObj.pages[0];
          if (p0 && Array.isArray(p0.slots) && p0.slots.every((s) => !s)) {
            isFreshOrEmpty = true;
          }
        } catch (_) {}
      }

      if (isFreshOrEmpty) {
        applyBackupPayload(parsed);
        location.reload();
      }
    } catch (_) {}
  })();

  document.getElementById("btnFavAddPage").onclick = () => {
    const newName = prompt("ชื่อหมวด / หน้า Favorite ใหม่ (เช่น Sax & Horn, Synth 80s, วง C):");
    if (!newName || !newName.trim()) return;
    const id = "fav-" + Date.now();
    S.favoritesState.pages.push({
      id,
      name: newName.trim(),
      slots: Array(16).fill(null)
    });
    S.favoritesState.activePageId = id;
    saveFavoritesState();
    renderFavorites();
    showToast(`สร้างหมวด "${newName.trim()}" (16 ช่อง) แล้ว`);
  };

  document.getElementById("btnFavDeletePage").onclick = () => {
    if (S.favoritesState.pages.length <= 1) return;
    const page = getActiveFavPage();
    if (!confirm(`ต้องการลบหมวด "${page.name}" ใช่หรือไม่?`)) return;
    S.favoritesState.pages = S.favoritesState.pages.filter((p) => p.id !== page.id);
    S.favoritesState.activePageId = S.favoritesState.pages[0].id;
    saveFavoritesState();
    renderFavorites();
    showToast(`ลบหมวด "${page.name}" แล้ว`);
  };

  document.getElementById("btnFavAddSlot").onclick = () => {
    const page = getActiveFavPage();
    page.slots.push(null);
    saveFavoritesState();
    renderFavorites();
    openFavSlotModal(page.slots.length - 1);
  };

  document.getElementById("btnFavRenamePage").onclick = () => {
    const page = getActiveFavPage();
    const newName = prompt("ชื่อหน้า Favorite:", page.name);
    if (!newName || !newName.trim()) return;
    page.name = newName.trim();
    saveFavoritesState();
    renderFavorites();
    showToast(`เปลี่ยนชื่อหน้าเป็น "${page.name}"`);
  };

  document.getElementById("btnFavResetPage").onclick = () => {
    if (!confirm("รีเซ็ตหน้า Favorite ทั้งหมดกลับเป็นค่าเริ่มต้น?")) return;
    S.favoritesState = createDefaultFavorites();
    syncU05MidiMode();
    activeFavSlotKey = null;
    saveFavoritesState();
    renderFavorites();
    showToast("รีเซ็ตหน้า Favorite เป็นค่าเริ่มต้นแล้ว");
  };

  // Modal bindings
  document.getElementById("favSourceType").onchange = () => syncFavSourceVisibility(true);
  document.getElementById("favU05Select").onchange = () => syncFavSourceVisibility(true);
  document.getElementById("favUserBank").onchange = () => {
    populateUserNumDropdown();
    syncFavSourceVisibility(true);
  };
  document.getElementById("favUserNum").onchange = () => syncFavSourceVisibility(true);
  document.getElementById("favPresetCat").onchange = () => {
    populatePresetSceneDropdown();
    syncFavSourceVisibility(true);
  };
  document.getElementById("favPresetScene").onchange = () => syncFavSourceVisibility(true);
  document.getElementById("favCustomMsb").oninput = () => syncFavSourceVisibility(false);
  document.getElementById("favCustomLsb").oninput = () => syncFavSourceVisibility(false);
  document.getElementById("favCustomPc").oninput = () => syncFavSourceVisibility(false);

  document.querySelectorAll("#favColorPicker .color-dot").forEach((btn) => {
    btn.onclick = () => setSelectedFavColor(btn.dataset.color);
  });

  document.getElementById("btnFavTestMidi").onclick = () => {
    const resolved = getModalResolvedScene();
    if (!S.selectedOut) {
      showToast("ยังไม่ได้เชื่อมต่อ MIDI Out — กรุณากด เชื่อมต่อ MIDI ก่อน");
      return;
    }
    sendProgramChange({ msb: resolved.msb, lsb: resolved.lsb, pc: resolved.pc });
    showToast(`ทดสอบส่ง ${resolved.slotLabel} (MSB:${resolved.msb} LSB:${resolved.lsb} PC:${resolved.pc})`);
  };

  document.getElementById("btnSaveFavSlot").onclick = saveFavSlotModal;
  document.getElementById("btnClearFavSlot").onclick = clearFavSlotModal;
  document.getElementById("btnCancelFavSlot").onclick = closeFavSlotModal;
  document.getElementById("favSlotModal").onclick = (e) => {
    if (e.target.id === "favSlotModal") closeFavSlotModal();
  };

  renderFavorites();
}

// ============================================================================
// All AE-20 Scenes Browser (265 Official Factory Presets + User U01-U12)
// ============================================================================
function buildAllScenesList() {
  const list = [];

  // 1. Official Factory Presets (265)
  FACTORY_PRESETS.forEach((p) => {
    list.push({
      key: `preset:${p.catNum}:${p.no}`,
      kind: "preset",
      slotLabel: p.slotLabel,
      name: p.name,
      category: p.cat,
      catFilterKey: `P${p.catNum}`,
      msb: p.msb,
      lsb: p.lsb,
      pc: p.pc,
      presetCat: p.catNum,
      presetNo: p.no
    });
  });

  // 2. User Scenes (all non-INIT slots from U01-01 .. U12-50)
  for (let b = 1; b <= 12; b++) {
    for (let n = 1; n <= 50; n++) {
      const nm = getUserSceneName(b, n);
      if (!nm) continue;
      const m = calcUserSceneMidi(b, n);
      list.push({
        key: `user:${b}:${n}`,
        kind: "user",
        slotLabel: m.slotLabel,
        name: nm,
        category: `User Bank U${String(b).padStart(2, "0")}`,
        catFilterKey: `U${b}`,
        msb: m.msb,
        lsb: m.lsb,
        pc: m.pc,
        userBank: b,
        userNum: n
      });
    }
  }

  return list;
}

function populateAllScenesCatFilter() {
  const scope = document.getElementById("allScenesScope").value;
  const catSel = document.getElementById("allScenesCat");
  const prev = catSel.value;
  catSel.innerHTML = '<option value="ALL">ทุกหมวด / ทุก Bank</option>';

  if (scope === "all" || scope === "preset") {
    const seen = new Set();
    FACTORY_PRESETS.forEach((p) => {
      if (!seen.has(p.catNum)) {
        seen.add(p.catNum);
        const opt = document.createElement("option");
        opt.value = `P${p.catNum}`;
        opt.textContent = `Preset • ${p.cat}`;
        catSel.appendChild(opt);
      }
    });
  }

  if (scope === "all" || scope === "user") {
    for (let b = 1; b <= 12; b++) {
      const opt = document.createElement("option");
      opt.value = `U${b}`;
      opt.textContent = `User Bank U${String(b).padStart(2, "0")}`;
      catSel.appendChild(opt);
    }
  }

  if ([...catSel.options].some((o) => o.value === prev)) {
    catSel.value = prev;
  } else {
    catSel.value = "ALL";
  }
}

function pinSceneToFavorites(item) {
  const page = getActiveFavPage();
  let targetIdx = page.slots.findIndex((s) => s === null);
  if (targetIdx === -1) {
    page.slots.push(null);
    targetIdx = page.slots.length - 1;
  }

  const colorMap = {
    1: "purple", 2: "purple", 3: "purple", 4: "orange",
    5: "blue", 6: "orange", 7: "green", 8: "green",
    9: "neutral", 10: "red", 11: "purple", 12: "neutral"
  };

  page.slots[targetIdx] = {
    sourceType: item.kind === "preset" ? "preset" : "user",
    presetCat: item.presetCat,
    presetNo: item.presetNo,
    userBank: item.userBank,
    userNum: item.userNum,
    name: item.name,
    note: item.category,
    slotLabel: item.slotLabel,
    msb: item.msb,
    lsb: item.lsb,
    pc: item.pc,
    color: item.kind === "preset" ? (colorMap[item.presetCat] || "blue") : "green"
  };

  saveFavoritesState();
  renderFavorites();
  showToast(`วาง "${item.name}" ลงใน ${page.name} ช่อง #${targetIdx + 1} แล้ว`);
}

function renderAllScenes() {
  const grid = document.getElementById("allScenesGrid");
  if (!grid) return;

  const q = (document.getElementById("allScenesSearch").value || "").trim().toLowerCase();
  const scope = document.getElementById("allScenesScope").value;
  const catFilter = document.getElementById("allScenesCat").value;

  const all = buildAllScenesList();
  const filtered = all.filter((item) => {
    if (scope !== "all" && item.kind !== scope) return false;
    if (catFilter !== "ALL" && item.catFilterKey !== catFilter) return false;
    if (q) {
      const hay = `${item.slotLabel} ${item.name} ${item.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const userCount = Object.keys(userSceneNames).length;
  document.getElementById("allScenesCount").textContent =
    `แสดง ${filtered.length} เสียง (Preset โรงงาน ${FACTORY_PRESETS.length} + User ในเครื่อง ${userCount} เสียง)`;

  grid.innerHTML = "";
  if (!filtered.length) {
    grid.innerHTML = `<div style="grid-column:1/-1; padding:30px; text-align:center; color:var(--text-muted);">ไม่พบเสียงที่ตรงกับคำค้นหา</div>`;
    return;
  }

  const frag = document.createDocumentFragment();
  filtered.forEach((item) => {
    const card = document.createElement("div");
    card.className = "all-scene-card" + (activeAllSceneKey === item.key ? " active" : "");
    card.innerHTML = `
      <div class="all-scene-top">
        <span class="all-scene-badge ${item.kind}">${item.slotLabel}</span>
        <button type="button" class="btn-pin-fav">+ Favorite</button>
      </div>
      <div>
        <div class="all-scene-name"></div>
        <div class="all-scene-cat"></div>
      </div>
      <div class="all-scene-bottom">
        <span class="all-scene-meta">MSB:${item.msb} LSB:${item.lsb} PC:${item.pc}</span>
      </div>
    `;
    card.querySelector(".all-scene-name").textContent = decorateSoundNameWithEmoji(item.name, item);
    card.querySelector(".all-scene-cat").textContent = item.category;

    card.querySelector(".btn-pin-fav").onclick = (e) => {
      e.stopPropagation();
      pinSceneToFavorites(item);
    };

    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `${item.slotLabel} ${item.name}`);
    card.onkeydown = (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        card.click();
      }
    };
    card.onclick = () => {
      activeAllSceneKey = item.key;
      sendProgramChange({ msb: item.msb, lsb: item.lsb, pc: item.pc, slotLabel: item.slotLabel, name: item.name });
      document.querySelectorAll(".all-scene-card.active").forEach((el) => el.classList.remove("active"));
      card.classList.add("active");
      showToast(`เปลี่ยนเสียง → ${item.slotLabel}: ${item.name}`);
    };

    frag.appendChild(card);
  });

  grid.appendChild(frag);
}

function initAllScenesBrowser() {
  populateAllScenesCatFilter();

  document.getElementById("allScenesSearch").oninput = renderAllScenes;
  document.getElementById("allScenesScope").onchange = () => {
    populateAllScenesCatFilter();
    renderAllScenes();
  };
  document.getElementById("allScenesCat").onchange = renderAllScenes;

  const svdInput = document.getElementById("svdNamesInput");
  document.getElementById("btnLoadSvdNames").onclick = () => svdInput.click();
  document.getElementById("btnScanAe20Bank").onclick = scanAe20BankRealTime;
  document.getElementById("btnStopScan").onclick = () => { S.scanAbortFlag = true; };
  svdInput.onchange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const count = extractUserSceneNamesFromSvd(ev.target.result);
        showToast(`อัปเดตรายชื่อ User Scenes จากไฟล์ .SVD สำเร็จ (${count} เสียง)`);
      } catch (err) {
        alert(err.message);
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = "";
  };

  renderAllScenes();
}

// ============================================================================
// AE-20 Scene Editor (4-Part Layer Mixer, Real-Time SysEx & Save to User)
// ============================================================================
const AE20_QUICK_TONES = [
  { label: "[ROM] Alto Sax", msb: 0x59, lsb: 0x42, pc: 0x02 },
  { label: "[ROM] Tenor Sax", msb: 0x59, lsb: 0x42, pc: 0x40 },
  { label: "[ROM] Baritone Sax", msb: 0x59, lsb: 0x42, pc: 0x41 },
  { label: "[ROM] Concert Flute", msb: 0x59, lsb: 0x42, pc: 0x09 },
  { label: "[ROM] Bass Clarinet", msb: 0x59, lsb: 0x42, pc: 0x14 },
  { label: "[ROM] Brass Ens", msb: 0x59, lsb: 0x42, pc: 0x1F },
  { label: "[ROM] Cello", msb: 0x59, lsb: 0x42, pc: 0x2C },
  { label: "[ROM] Strings Ens", msb: 0x59, lsb: 0x42, pc: 0x44 },
  { label: "[ROM] Violin", msb: 0x47, lsb: 0x48, pc: 0x72 },
  { label: "[ROM] Trumpet", msb: 0x47, lsb: 0x49, pc: 0x06 },
  { label: "[ROM] Trombone", msb: 0x47, lsb: 0x49, pc: 0x07 },
  { label: "[EXP] Alto Sax Vib", msb: 0x47, lsb: 0x08, pc: 0x1C },
  { label: "[EXP] Full Saxes", msb: 0x47, lsb: 0x08, pc: 0x1B },
  { label: "[EXP] Matt Flute", msb: 0x47, lsb: 0x08, pc: 0x17 },
  { label: "[EXP] Two Flutes", msb: 0x47, lsb: 0x08, pc: 0x16 },
  { label: "[EXP] Oboe Vibrato", msb: 0x47, lsb: 0x08, pc: 0x15 },
  { label: "[EXP] D-50 Brass", msb: 0x47, lsb: 0x08, pc: 0x0E },
  { label: "[EXP] Juno Saw", msb: 0x47, lsb: 0x08, pc: 0x11 },
  { label: "[EXP] JP String Lead", msb: 0x47, lsb: 0x08, pc: 0x10 },
  { label: "[EXP] Stadium Saw", msb: 0x47, lsb: 0x08, pc: 0x6F },
  { label: "[EXP] VA Simple Juno", msb: 0x47, lsb: 0x08, pc: 0x05 },
  { label: "[EXP] 70s Synchro Lead", msb: 0x47, lsb: 0x08, pc: 0x0A },
  { label: "[EXP] Grindhouse Lead", msb: 0x47, lsb: 0x08, pc: 0x1F },
  { label: "[EXP] Tonebender", msb: 0x47, lsb: 0x08, pc: 0x28 },
  { label: "[EXP] Honeybee Lead", msb: 0x47, lsb: 0x08, pc: 0x2B },
  { label: "[EXP] P5 Ethrl Pad", msb: 0x47, lsb: 0x08, pc: 0x4A },
  { label: "[EXP] Soft Analog", msb: 0x47, lsb: 0x08, pc: 0x3C },
  { label: "[EXP] FM Solstice Bell", msb: 0x47, lsb: 0x08, pc: 0x44 },
  { label: "[EXP] Sub Bass", msb: 0x47, lsb: 0x09, pc: 0x13 }
];

function createDefaultEditorPart(on = false, msb = 0x59, lsb = 0x42, pc = 0x02) {
  return {
    mode: 0, // 0=Lead, 1=Drone
    sw: on ? 1 : 0,
    msb, lsb, pc,
    level: on ? 100 : 80,
    pan: 64,       // 0..127 (64=Center)
    reverb: 35,
    chorus: 15,
    delay: 0,
    coarse: 0,     // -48..+48 (byte = 64+val)
    fine: 0,       // -50..+50 (byte = 64+val)
    octave: 0,     // -3..+3   (byte = 64+val)
    cutoff: 0,     // -64..+63 (byte = 64+val)
    resonance: 0,  // -64..+63
    attack: 0,     // -64..+63
    decay: 0,      // -64..+63
    rxS1: 1,       // Receive S1 Button (0=Off, 1=On)
    rxS2: 1,       // Receive S2 Button (0=Off, 1=On)
    eqLow: 0,      // -15..+15 dB (SysEx 01 00 40..43 01 = 64+dB)
    eqMid: 0,      // -15..+15 dB (SysEx 01 00 40..43 02 = 64+dB)
    eqHigh: 0,     // -15..+15 dB (SysEx 01 00 40..43 03 = 64+dB)
    xfLow: 0,      // X-Fade Range Low (0..127)
    xfUp: 127,     // X-Fade Range Up (0..127)
    xfFadeLow: 0,  // X-Fade Fade Low (0..127)
    xfFadeUp: 0,   // X-Fade Fade Up (0..127)
    xfPos: 0       // X-Fade Position (0..127)
  };
}

S.editorState = {
  name: "My Custom Scene",
  volume: 100,
  transpose: 0,
  octave: 0,
  bendRange: 2,
  s1: { func: 108, mode: 0, outMin: 0, outMax: 127 }, // Oct Up (Latch)
  s2: { func: 112, mode: 0, outMin: 0, outMax: 127 }, // Harmony Sw (Latch)
  fx: {
    reverb: { sw: 1, type: 2, level: 64 },
    delay:  { sw: 0, type: 0, level: 40 },
    chorus: { sw: 1, type: 0, level: 48 }
  },
  parts: [
    createDefaultEditorPart(true, 0x59, 0x42, 0x02),  // Alto Sax
    createDefaultEditorPart(true, 0x47, 0x08, 0x17),  // Matt Flute
    createDefaultEditorPart(false, 0x47, 0x49, 0x06), // Trumpet
    createDefaultEditorPart(false, 0x47, 0x08, 0x4A)  // P5 Ethrl Pad
  ]
};

// Official Roland AE-20 [Assign2] Function Table (0..113)
const AE20_ASSIGN_FEATURED = [
  { val: 0, label: "Off (ปิด)" },
  { val: 108, label: "Oct Up (+1 Octave)" },
  { val: 107, label: "Oct Down (-1 Octave)" },
  { val: 110, label: "Transpose Up" },
  { val: 109, label: "Transpose Down" },
  { val: 112, label: "Harmony Sw (ประสานเสียง)" },
  { val: 106, label: "Unison Sw (เสียงหนา)" },
  { val: 111, label: "Drone Sw (เสียงคลอค้าง)" },
  { val: 103, label: "Reverb Sw (เปิด/ปิด Reverb)" },
  { val: 102, label: "Chorus Sw (เปิด/ปิด Chorus)" },
  { val: 104, label: "Delay Sw (เปิด/ปิด Delay)" },
  { val: 105, label: "IFX Sw (เปิด/ปิด IFX)" },
  { val: 64, label: "CC 65: Portamento Sw (เสียงเลื้อย)" },
  { val: 5, label: "CC 05: Portamento Time" },
  { val: 1, label: "CC 01: Modulation / Vibrato" },
  { val: 7, label: "CC 07: Volume (Part Level)" },
  { val: 73, label: "CC 74: Filter Cutoff" },
  { val: 70, label: "CC 71: Filter Resonance" },
  { val: 90, label: "CC 91: Reverb Send" },
  { val: 92, label: "CC 93: Chorus Send" },
  { val: 63, label: "CC 64: Hold / Sustain" },
  { val: 95, label: "Bend Down" },
  { val: 96, label: "Bend Up" },
  { val: 99, label: "Scene Up" },
  { val: 98, label: "Scene Down" },
  { val: 101, label: "Favorite Up" },
  { val: 100, label: "Favorite Down" },
  { val: 113, label: "Start / Stop (MIDI Clock)" },
  { val: 114, label: "X-Fade (สลับ Part 1 ↔ Part 2)" },
  { val: 80,  label: "CC 81: Fall (SuperNATURAL)" }
];

function buildAssignFuncOptionsHtml(selectedVal) {
  let html = '<optgroup label="★ ฟังก์ชันยอดนิยม (S1 / S2)">';
  AE20_ASSIGN_FEATURED.forEach((f) => {
    html += `<option value="${f.val}" ${selectedVal === f.val ? "selected" : ""}>${f.label}</option>`;
  });
  html += '</optgroup><optgroup label="MIDI CC ทั้งหมด (CC 01 – CC 95)">';
  for (let val = 1; val <= 94; val++) {
    const ccNum = val <= 31 ? val : val + 1; // skips CC 32 per AE-20 spec
    html += `<option value="${val}" ${selectedVal === val ? "selected" : ""}>CC ${String(ccNum).padStart(2, "0")}</option>`;
  }
  html += "</optgroup>";
  return html;
}

function onEditorAssignSysEx(which, dataBytes) {
  const target = which === "s1" ? "s1" : "s2";
  S.editorState[target] = {
    func: Math.max(0, Math.min(114, dataBytes[0x00] ?? 0)),
    outMin: clampMidi7(dataBytes[0x04] ?? 0),
    outMax: clampMidi7(dataBytes[0x05] ?? 127),
    mode: dataBytes[0x06] ? 1 : 0
  };
  renderEditorS1S2UI();
}

function onEditorPartRxSysEx(partIdx, rxS1, rxS2) {
  if (partIdx < 0 || partIdx > 3) return;
  S.editorState.parts[partIdx].rxS1 = rxS1 ? 1 : 0;
  S.editorState.parts[partIdx].rxS2 = rxS2 ? 1 : 0;
  renderEditorS1S2UI();
}

function sendAssignButtonSysEx(which) {
  const addr2 = which === "s1" ? 0x01 : 0x02;
  const st = S.editorState[which];
  sendAe20DT1([0x01, 0x00, addr2, 0x00], [st.func]);
  sendAe20DT1([0x01, 0x00, addr2, 0x04], [st.outMin, st.outMax, st.mode]);
}

function renderEditorS1S2UI() {
  const box = document.getElementById("editorS1S2Grid");
  if (!box) return;
  if (!S.editorState.s1) S.editorState.s1 = { func: 108, mode: 0, outMin: 0, outMax: 127 };
  if (!S.editorState.s2) S.editorState.s2 = { func: 112, mode: 0, outMin: 0, outMax: 127 };

  box.innerHTML = "";
  [
    { key: "s1", title: "ปุ่ม S1 (ปุ่มบน)", rxField: "rxS1", rxOff: 0x48 },
    { key: "s2", title: "ปุ่ม S2 (ปุ่มล่าง)", rxField: "rxS2", rxOff: 0x49 }
  ].forEach((cfg) => {
    const st = S.editorState[cfg.key];
    const card = document.createElement("div");
    card.className = "ed-sbtn-card";

    const rxChecksHtml = [0, 1, 2, 3].map((p) => {
      const checked = S.editorState.parts[p][cfg.rxField] !== 0 ? "checked" : "";
      return `<label><input type="checkbox" data-rxp="${p}" ${checked} /> Part ${p + 1}</label>`;
    }).join("");

    card.innerHTML = `
      <div class="ed-sbtn-head">
        <strong>${cfg.title}</strong>
        <span style="font-size:11.5px; color:var(--text-muted);">${st.mode === 0 ? "Latch (กดสลับ)" : "Momentary (กดค้าง)"}</span>
      </div>
      <div class="ed-sbtn-row">
        <div>
          <label style="display:block; font-size:11.5px; color:var(--text-muted); margin-bottom:3px;">ฟังก์ชัน (Function)</label>
          <select data-func="1" style="width:100%;">${buildAssignFuncOptionsHtml(st.func)}</select>
        </div>
        <div>
          <label style="display:block; font-size:11.5px; color:var(--text-muted); margin-bottom:3px;">โหมดกด (Mode)</label>
          <select data-mode="1" style="width:100%;">
            <option value="0" ${st.mode === 0 ? "selected" : ""}>Latch (Toggle)</option>
            <option value="1" ${st.mode === 1 ? "selected" : ""}>Momentary (ค้าง)</option>
          </select>
        </div>
      </div>
      <div class="ed-sbtn-minmax">
        <div class="cc-slider-card">
          <div class="cc-slider-head"><span>Out Min</span><strong data-minlbl="1">${st.outMin}</strong></div>
          <input type="range" min="0" max="127" value="${st.outMin}" data-min="1" class="cc-slider" />
        </div>
        <div class="cc-slider-card">
          <div class="cc-slider-head"><span>Out Max</span><strong data-maxlbl="1">${st.outMax}</strong></div>
          <input type="range" min="0" max="127" value="${st.outMax}" data-max="1" class="cc-slider" />
        </div>
      </div>
      <div class="ed-sbtn-rx">
        <span style="color:var(--text-muted); font-weight:600;">ให้มีผลกับ:</span>
        ${rxChecksHtml}
      </div>
    `;

    card.querySelector('[data-func="1"]').onchange = (e) => {
      st.func = parseInt(e.target.value, 10) || 0;
      sendAssignButtonSysEx(cfg.key);
    };
    card.querySelector('[data-mode="1"]').onchange = (e) => {
      st.mode = parseInt(e.target.value, 10) ? 1 : 0;
      sendAssignButtonSysEx(cfg.key);
      renderEditorS1S2UI();
    };
    card.querySelector('[data-min="1"]').oninput = (e) => {
      st.outMin = clampMidi7(e.target.value);
      card.querySelector('[data-minlbl="1"]').textContent = String(st.outMin);
      sendAssignButtonSysEx(cfg.key);
    };
    card.querySelector('[data-max="1"]').oninput = (e) => {
      st.outMax = clampMidi7(e.target.value);
      card.querySelector('[data-maxlbl="1"]').textContent = String(st.outMax);
      sendAssignButtonSysEx(cfg.key);
    };
    card.querySelectorAll("[data-rxp]").forEach((chk) => {
      chk.onchange = (e) => {
        const p = parseInt(e.target.dataset.rxp, 10);
        const val = e.target.checked ? 1 : 0;
        S.editorState.parts[p][cfg.rxField] = val;
        sendAe20DT1([0x01, 0x00, 0x30 + p, cfg.rxOff], [val]);
      };
    });

    box.appendChild(card);
  });
}

let customPatches = loadCustomPatches();
let saveModalSvdBuffer = null;

function loadCustomPatches() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CUSTOM_PATCHES);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (_) {}
  return [];
}

function saveCustomPatches() {
  localStorage.setItem(STORAGE_KEYS.CUSTOM_PATCHES, JSON.stringify(customPatches));
}

function onEditorCommonSysEx(name, dataBytes) {
  S.editorState.name = name || "Custom Scene";
  S.editorState.transpose = Math.max(-5, Math.min(6, (dataBytes[0x14] ?? 64) - 64));
  S.editorState.octave = Math.max(-3, Math.min(3, (dataBytes[0x15] ?? 64) - 64));
  S.editorState.volume = clampMidi7(dataBytes[0x18] ?? 100);
  S.editorState.bendRange = Math.max(0, Math.min(24, dataBytes[0x1B] ?? 2));
  renderEditorCommonUI();
}

function onEditorPartSysEx(partIdx, dataBytes) {
  if (partIdx < 0 || partIdx > 3) return;
  const prev = S.editorState.parts[partIdx] || {};
  S.editorState.parts[partIdx] = {
    ...prev,
    mode: dataBytes[0x00] ? 1 : 0,
    sw: dataBytes[0x01] ? 1 : 0,
    msb: clampMidi7(dataBytes[0x02]),
    lsb: clampMidi7(dataBytes[0x03]),
    pc: clampMidi7(dataBytes[0x04]),
    level: clampMidi7(dataBytes[0x05]),
    pan: clampMidi7(dataBytes[0x06]),
    reverb: clampMidi7(dataBytes[0x07]),
    chorus: clampMidi7(dataBytes[0x08]),
    delay: clampMidi7(dataBytes[0x09]),
    coarse: Math.max(-48, Math.min(48, (dataBytes[0x16] ?? 64) - 64)),
    fine: Math.max(-50, Math.min(50, (dataBytes[0x17] ?? 64) - 64)),
    octave: Math.max(-3, Math.min(3, (dataBytes[0x18] ?? 64) - 64)),
    cutoff: Math.max(-64, Math.min(63, (dataBytes[0x1B] ?? 64) - 64)),
    resonance: Math.max(-64, Math.min(63, (dataBytes[0x1C] ?? 64) - 64)),
    attack: Math.max(-64, Math.min(63, (dataBytes[0x1D] ?? 64) - 64)),
    decay: Math.max(-64, Math.min(63, (dataBytes[0x1E] ?? 64) - 64)),
    monoPoly: dataBytes.length > 0x24 ? Math.min(2, dataBytes[0x24]) : (prev.monoPoly ?? 2)
  };
  renderEditorPartsUI();
}

let autoEditorSyncTimer = null;
function scheduleAutoEditorSync() {
  if (!S.selectedOut || !sysexEnabled || pendingNameResolver) return;
  const edView = document.getElementById("view-editor");
  // Skip full-scene SysEx dump during live Perform Mode so BLE MIDI stays 100% glitch-free
  if (document.body.classList.contains("perform-mode")) return;
  if (!edView || edView.classList.contains("hidden")) return;
  clearTimeout(autoEditorSyncTimer);
  autoEditorSyncTimer = setTimeout(() => {
    readFullSceneFromAe20(true);
  }, 220);
}

async function readFullSceneFromAe20(silent = false) {
  if (!S.selectedOut) {
    if (!silent) showToast("กรุณาเชื่อมต่อ AE-20 ก่อน");
    return;
  }
  if (!sysexEnabled) {
    if (!silent) alert("เบราว์เซอร์ไม่ได้เปิดสิทธิ์ MIDI SysEx จึงไม่สามารถอ่านพารามิเตอร์จากเครื่องได้");
    return;
  }
  if (!silent) showToast("กำลังดึงค่า Scene Common + S1/S2 + ทั้ง 4 Part จาก AE-20...");
  // Request Scene Common (28 bytes: 0x00..0x1B)
  sendAe20RQ1([0x01, 0x00, 0x00, 0x00], [0x00, 0x00, 0x00, 0x1C]);
  // Request S1 & S2 Assign2 (8 bytes each: 0x00..0x07)
  await sleepMs(50);
  sendAe20RQ1([0x01, 0x00, 0x01, 0x00], [0x00, 0x00, 0x00, 0x08]);
  await sleepMs(50);
  sendAe20RQ1([0x01, 0x00, 0x02, 0x00], [0x00, 0x00, 0x00, 0x08]);
  // Request Scene Part 1..4 (39 bytes: 0x00..0x26 incl. Mono/Poly at 0x24) + Rx S1/S2 + X-Fade + 3-Band Part EQ
  for (let p = 0; p < 4; p++) {
    await sleepMs(50);
    sendAe20RQ1([0x01, 0x00, 0x30 + p, 0x00], [0x00, 0x00, 0x00, 0x27]);
    await sleepMs(35);
    sendAe20RQ1([0x01, 0x00, 0x30 + p, 0x48], [0x00, 0x00, 0x00, 0x02]);
    await sleepMs(35);
    sendAe20RQ1([0x01, 0x00, 0x30 + p, 0x59], [0x00, 0x00, 0x00, 0x05]);
    await sleepMs(35);
    sendAe20RQ1([0x01, 0x00, 0x40 + p, 0x00], [0x00, 0x00, 0x00, 0x04]);
  }
  // Request Master FX (Chorus 70, Delay 71, Reverb 72 — 3 bytes each)
  for (const fxAddr of [0x70, 0x71, 0x72]) {
    await sleepMs(40);
    sendAe20RQ1([0x01, 0x00, fxAddr, 0x00], [0x00, 0x00, 0x00, 0x03]);
  }
  // Auto-capture Snapshot A for A/B Compare after replies settle
  setTimeout(() => {
    if (typeof snapshotEditorA === "function") snapshotEditorA(true);
  }, 350);
}

function sendEditorCommonName(name) {
  const clean = (name || "Custom Scene").replace(/[^\x20-\x7E]/g, " ").padEnd(16, " ").slice(0, 16);
  const bytes = [];
  for (let i = 0; i < 16; i++) bytes.push(clean.charCodeAt(i));
  sendAe20DT1([0x01, 0x00, 0x00, 0x00], bytes);
}

async function pushFullEditorToAe20() {
  if (!S.selectedOut || !sysexEnabled) {
    showToast("กรุณาเชื่อมต่อ AE-20 แบบ SysEx ก่อนส่งค่า");
    return;
  }
  sendEditorCommonName(S.editorState.name);
  await sleepMs(20);
  sendAe20DT1([0x01, 0x00, 0x00, 0x14], [64 + S.editorState.transpose]);
  sendAe20DT1([0x01, 0x00, 0x00, 0x15], [64 + S.editorState.octave]);
  sendAe20DT1([0x01, 0x00, 0x00, 0x18], [S.editorState.volume]);
  sendAe20DT1([0x01, 0x00, 0x00, 0x1B], [S.editorState.bendRange]);

  // Push S1 & S2 Button Assign
  await sleepMs(20);
  sendAssignButtonSysEx("s1");
  await sleepMs(20);
  sendAssignButtonSysEx("s2");

  for (let p = 0; p < 4; p++) {
    const pt = S.editorState.parts[p];
    const base = 0x30 + p;
    await sleepMs(25);
    sendAe20DT1([0x01, 0x00, base, 0x00], [pt.mode, pt.sw, pt.msb, pt.lsb, pt.pc, pt.level, pt.pan, pt.reverb, pt.chorus, pt.delay]);
    await sleepMs(20);
    sendAe20DT1([0x01, 0x00, base, 0x16], [64 + pt.coarse, 64 + pt.fine, 64 + pt.octave]);
    sendAe20DT1([0x01, 0x00, base, 0x1B], [64 + pt.cutoff, 64 + pt.resonance, 64 + pt.attack, 64 + pt.decay]);
    sendAe20DT1([0x01, 0x00, base, 0x24], [pt.monoPoly ?? 2]);
    sendAe20DT1([0x01, 0x00, base, 0x48], [pt.rxS1 !== 0 ? 1 : 0, pt.rxS2 !== 0 ? 1 : 0]);
    sendAe20DT1([0x01, 0x00, base, 0x59], [pt.xfLow ?? 0, pt.xfUp ?? 127, pt.xfFadeLow ?? 0, pt.xfFadeUp ?? 0, pt.xfPos ?? 0]);
    sendAe20DT1([0x01, 0x00, 0x40 + p, 0x01], [64 + (pt.eqLow || 0), 64 + (pt.eqMid || 0), 64 + (pt.eqHigh || 0)]);
  }
  if (S.editorState.fx) {
    const { chorus, delay, reverb } = S.editorState.fx;
    await sleepMs(20);
    sendAe20DT1([0x01, 0x00, 0x70, 0x00], [chorus.sw ? 1 : 0, chorus.type, chorus.level]);
    sendAe20DT1([0x01, 0x00, 0x71, 0x00], [delay.sw ? 1 : 0, delay.type, delay.level]);
    sendAe20DT1([0x01, 0x00, 0x72, 0x00], [reverb.sw ? 1 : 0, reverb.type, reverb.level]);
  }
  showToast(`ส่งค่า "${S.editorState.name}" ทั้ง 4 Part เข้า AE-20 แล้ว`);
}

function formatPanLabel(pan) {
  const diff = pan - 64;
  if (diff === 0) return "Center";
  return diff < 0 ? `L${Math.abs(diff)}` : `R${diff}`;
}

function renderEditorCommonUI() {
  document.getElementById("edSceneName").value = S.editorState.name;
  document.getElementById("edSceneVol").value = String(S.editorState.volume);
  document.getElementById("edVolVal").textContent = String(S.editorState.volume);
  document.getElementById("edSceneTrans").value = String(S.editorState.transpose);
  document.getElementById("edTransVal").textContent = (S.editorState.transpose > 0 ? "+" : "") + S.editorState.transpose;
  document.getElementById("edSceneOct").value = String(S.editorState.octave);
  document.getElementById("edOctVal").textContent = (S.editorState.octave > 0 ? "+" : "") + S.editorState.octave;
  document.getElementById("edSceneBend").value = String(S.editorState.bendRange);
  document.getElementById("edBendVal").textContent = String(S.editorState.bendRange);
}

const FACTORY_TONES = Array.isArray(window.AE20_FACTORY_TONES) ? window.AE20_FACTORY_TONES : [];
const FACTORY_TONE_CATS = [...new Set(FACTORY_TONES.map((t) => t.cat))].sort((a, b) => a.localeCompare(b));

function findFactoryTone(msb, lsb, pc) {
  return FACTORY_TONES.find((t) => t.msb === msb && t.lsb === lsb && t.pc === pc) || null;
}

function renderEditorPartsUI() {
  const grid = document.getElementById("editorPartsGrid");
  if (!grid) return;
  grid.innerHTML = "";

  S.editorState.parts.forEach((pt, p) => {
    const base = 0x30 + p;
    const card = document.createElement("div");
    card.className = `ed-part-card ${pt.sw ? "part-on" : "part-off"}`;

    const matched = findFactoryTone(pt.msb, pt.lsb, pt.pc);
    const activeCat = pt._uiCat || (matched ? matched.cat : (FACTORY_TONE_CATS[0] || "Sax"));
    const catTones = FACTORY_TONES.filter((t) => t.cat === activeCat);

    const catOptions = FACTORY_TONE_CATS.map((c) => {
      const cnt = FACTORY_TONES.filter((t) => t.cat === c).length;
      return `<option value="${c}" ${c === activeCat ? "selected" : ""}>${c} (${cnt})</option>`;
    }).join("");

    const matchedInCat = catTones.findIndex((t) => t.msb === pt.msb && t.lsb === pt.lsb && t.pc === pt.pc);
    const toneOptions =
      (matchedInCat === -1 ? `<option value="-1" selected>เสียงจากเครื่อง / EXP (${pt.msb}/${pt.lsb}/${pt.pc})</option>` : "") +
      catTones.map((t, ti) => {
        const tag = t.engine === "SuperNATURAL" ? " ★" : "";
        return `<option value="${ti}" ${ti === matchedInCat ? "selected" : ""}>${t.name}${tag}</option>`;
      }).join("");

    card.innerHTML = `
      <div class="ed-part-head">
        <div class="ed-part-title">
          <span>เสียงที่ ${p + 1} (Part ${p + 1})</span>
          <button type="button" class="ed-switch-btn ${pt.sw ? "on" : ""}" data-sw="1">${pt.sw ? "เปิด" : "ปิด"}</button>
        </div>
        <div class="ed-part-head-right">
          <div class="ed-monopoly-seg" title="Part Mono / Poly / Tone (SysEx 01 00 3x 24)">
            <button type="button" class="ed-mp-btn ${(pt.monoPoly ?? 2) === 0 ? "active" : ""}" data-mp="0">Mono</button>
            <button type="button" class="ed-mp-btn ${(pt.monoPoly ?? 2) === 1 ? "active" : ""}" data-mp="1">Poly</button>
            <button type="button" class="ed-mp-btn ${(pt.monoPoly ?? 2) === 2 ? "active" : ""}" data-mp="2">Tone</button>
          </div>
          <select data-mode="1" style="min-height:32px; padding:4px 8px; font-size:12px;">
            <option value="0" ${pt.mode === 0 ? "selected" : ""}>เป่าปกติ (Lead)</option>
            <option value="1" ${pt.mode === 1 ? "selected" : ""}>เสียงคลอ (Drone)</option>
          </select>
        </div>
      </div>

      <div class="ed-tone-simple-row">
        <div>
          <label>หมวดเครื่องดนตรี</label>
          <select data-tcat="1">${catOptions}</select>
        </div>
        <div>
          <label>เลือกเสียงในเครื่อง AE-20 (★ = SuperNATURAL)</label>
          <select data-ttone="1">${toneOptions}</select>
        </div>
      </div>

      <details class="ed-adv-midi">
        <summary>⚙ รหัส MIDI ขั้นสูง (MSB:${pt.msb} • LSB:${pt.lsb} • PC:${pt.pc})</summary>
        <div class="ed-adv-midi-grid">
          <div><label>MSB</label><input type="number" min="0" max="127" value="${pt.msb}" data-tmsb="1" /></div>
          <div><label>LSB</label><input type="number" min="0" max="127" value="${pt.lsb}" data-tlsb="1" /></div>
          <div><label>PC</label><input type="number" min="0" max="127" value="${pt.pc}" data-tpc="1" /></div>
        </div>
      </details>

      <div class="ed-sliders-grid">
        <div class="cc-slider-card">
          <div class="cc-slider-head"><span>Level</span><strong data-lbl="level">${pt.level}</strong></div>
          <input type="range" min="0" max="127" value="${pt.level}" data-field="level" data-off="5" class="cc-slider" />
        </div>
        <div class="cc-slider-card">
          <div class="cc-slider-head"><span>Pan</span><strong data-lbl="pan">${formatPanLabel(pt.pan)}</strong></div>
          <input type="range" min="0" max="127" value="${pt.pan}" data-field="pan" data-off="6" class="cc-slider" />
        </div>
        <div class="cc-slider-card">
          <div class="cc-slider-head"><span>Coarse (-48..+48)</span><strong data-lbl="coarse">${pt.coarse > 0 ? "+" : ""}${pt.coarse}</strong></div>
          <input type="range" min="-48" max="48" value="${pt.coarse}" data-field="coarse" data-off="22" data-signed="1" class="cc-slider" />
        </div>
        <div class="cc-slider-card">
          <div class="cc-slider-head"><span>Fine (-50..+50)</span><strong data-lbl="fine">${pt.fine > 0 ? "+" : ""}${pt.fine}</strong></div>
          <input type="range" min="-50" max="50" value="${pt.fine}" data-field="fine" data-off="23" data-signed="1" class="cc-slider" />
        </div>
        <div class="cc-slider-card">
          <div class="cc-slider-head"><span>Reverb Send</span><strong data-lbl="reverb">${pt.reverb}</strong></div>
          <input type="range" min="0" max="127" value="${pt.reverb}" data-field="reverb" data-off="7" class="cc-slider" />
        </div>
        <div class="cc-slider-card">
          <div class="cc-slider-head"><span>Chorus Send</span><strong data-lbl="chorus">${pt.chorus}</strong></div>
          <input type="range" min="0" max="127" value="${pt.chorus}" data-field="chorus" data-off="8" class="cc-slider" />
        </div>
        <div class="cc-slider-card">
          <div class="cc-slider-head"><span>Cutoff</span><strong data-lbl="cutoff">${pt.cutoff > 0 ? "+" : ""}${pt.cutoff}</strong></div>
          <input type="range" min="-64" max="63" value="${pt.cutoff}" data-field="cutoff" data-off="27" data-signed="1" class="cc-slider" />
        </div>
        <div class="cc-slider-card">
          <div class="cc-slider-head"><span>Resonance</span><strong data-lbl="resonance">${pt.resonance > 0 ? "+" : ""}${pt.resonance}</strong></div>
          <input type="range" min="-64" max="63" value="${pt.resonance}" data-field="resonance" data-off="28" data-signed="1" class="cc-slider" />
        </div>
        <div class="cc-slider-card">
          <div class="cc-slider-head"><span>Attack</span><strong data-lbl="attack">${pt.attack > 0 ? "+" : ""}${pt.attack}</strong></div>
          <input type="range" min="-64" max="63" value="${pt.attack}" data-field="attack" data-off="29" data-signed="1" class="cc-slider" />
        </div>
        <div class="cc-slider-card">
          <div class="cc-slider-head"><span>Decay</span><strong data-lbl="decay">${pt.decay > 0 ? "+" : ""}${pt.decay}</strong></div>
          <input type="range" min="-64" max="63" value="${pt.decay}" data-field="decay" data-off="30" data-signed="1" class="cc-slider" />
        </div>
      </div>

      <!-- 3-Band Part EQ (SysEx 01 00 40..43 01..03) -->
      <div class="ed-eq-strip">
        <div class="ed-eq-title">3-Band Part EQ (dB)</div>
        <div class="ed-eq-grid">
          <div class="cc-slider-card">
            <div class="cc-slider-head"><span>Low</span><strong data-eqlbl="eqLow">${(pt.eqLow || 0) > 0 ? "+" : ""}${pt.eqLow || 0}dB</strong></div>
            <input type="range" min="-15" max="15" value="${pt.eqLow || 0}" data-eq="eqLow" data-eqoff="1" class="cc-slider" />
          </div>
          <div class="cc-slider-card">
            <div class="cc-slider-head"><span>Mid</span><strong data-eqlbl="eqMid">${(pt.eqMid || 0) > 0 ? "+" : ""}${pt.eqMid || 0}dB</strong></div>
            <input type="range" min="-15" max="15" value="${pt.eqMid || 0}" data-eq="eqMid" data-eqoff="2" class="cc-slider" />
          </div>
          <div class="cc-slider-card">
            <div class="cc-slider-head"><span>High</span><strong data-eqlbl="eqHigh">${(pt.eqHigh || 0) > 0 ? "+" : ""}${pt.eqHigh || 0}dB</strong></div>
            <input type="range" min="-15" max="15" value="${pt.eqHigh || 0}" data-eq="eqHigh" data-eqoff="3" class="cc-slider" />
          </div>
        </div>
      </div>

      <!-- X-Fade Range (SysEx 01 00 30..33 59..5D) -->
      <div class="ed-eq-strip">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:6px;">
          <span class="ed-eq-title" style="margin-bottom:0;">X-Fade Range (สลับเสียงด้วย S1 / X-Fade)</span>
          <div style="display:flex; gap:4px;">
            <button type="button" class="icon-btn" data-xfpre="full" style="font-size:10.5px; padding:2px 7px;">0–127</button>
            <button type="button" class="icon-btn" data-xfpre="low" style="font-size:10.5px; padding:2px 7px;">0–63</button>
            <button type="button" class="icon-btn" data-xfpre="high" style="font-size:10.5px; padding:2px 7px;">64–127</button>
          </div>
        </div>
        <div class="ed-sliders-grid">
          <div class="cc-slider-card">
            <div class="cc-slider-head"><span>Range Low</span><strong data-xflbl="xfLow">${pt.xfLow ?? 0}</strong></div>
            <input type="range" min="0" max="127" value="${pt.xfLow ?? 0}" data-xf="xfLow" data-xfoff="89" class="cc-slider" />
          </div>
          <div class="cc-slider-card">
            <div class="cc-slider-head"><span>Range Up</span><strong data-xflbl="xfUp">${pt.xfUp ?? 127}</strong></div>
            <input type="range" min="0" max="127" value="${pt.xfUp ?? 127}" data-xf="xfUp" data-xfoff="90" class="cc-slider" />
          </div>
        </div>
      </div>
    `;

    // Part Switch
    card.querySelector('[data-sw="1"]').onclick = () => {
      pt.sw = pt.sw ? 0 : 1;
      sendAe20DT1([0x01, 0x00, base, 0x01], [pt.sw]);
      renderEditorPartsUI();
    };

    // Part Mode
    card.querySelector('[data-mode="1"]').onchange = (e) => {
      pt.mode = parseInt(e.target.value, 10) ? 1 : 0;
      sendAe20DT1([0x01, 0x00, base, 0x00], [pt.mode]);
    };

    // Part Mono / Poly / Tone (SysEx 01 00 30..33 24: 0=Mono, 1=Poly, 2=Tone)
    card.querySelectorAll("[data-mp]").forEach((btn) => {
      btn.onclick = () => {
        const val = parseInt(btn.dataset.mp, 10);
        pt.monoPoly = isNaN(val) ? 2 : val;
        sendAe20DT1([0x01, 0x00, base, 0x24], [pt.monoPoly]);
        card.querySelectorAll("[data-mp]").forEach((b) => b.classList.toggle("active", b === btn));
      };
    });

    // Category + Tone Simple Picker + Advanced MSB/LSB/PC inputs
    const pushTone = () => {
      sendAe20DT1([0x01, 0x00, base, 0x02], [pt.msb, pt.lsb, pt.pc]);
    };
    card.querySelector('[data-tcat="1"]').onchange = (e) => {
      pt._uiCat = e.target.value;
      const firstInCat = FACTORY_TONES.find((t) => t.cat === pt._uiCat);
      if (firstInCat) {
        pt.msb = firstInCat.msb;
        pt.lsb = firstInCat.lsb;
        pt.pc = firstInCat.pc;
        pushTone();
      }
      renderEditorPartsUI();
    };
    card.querySelector('[data-ttone="1"]').onchange = (e) => {
      const idx = parseInt(e.target.value, 10);
      if (idx >= 0 && catTones[idx]) {
        const t = catTones[idx];
        pt._uiCat = t.cat;
        pt.msb = t.msb;
        pt.lsb = t.lsb;
        pt.pc = t.pc;
        pushTone();
        renderEditorPartsUI();
      }
    };
    card.querySelector('[data-tmsb="1"]').onchange = (e) => { pt.msb = clampMidi7(e.target.value); pt._uiCat = ""; pushTone(); };
    card.querySelector('[data-tlsb="1"]').onchange = (e) => { pt.lsb = clampMidi7(e.target.value); pt._uiCat = ""; pushTone(); };
    card.querySelector('[data-tpc="1"]').onchange = (e) => { pt.pc = clampMidi7(e.target.value); pt._uiCat = ""; pushTone(); };

    // All Part Parameter Sliders -> Instant Real-Time SysEx DT1
    card.querySelectorAll("input[data-field]").forEach((sl) => {
      sl.oninput = (e) => {
        const field = e.target.dataset.field;
        const off = parseInt(e.target.dataset.off, 10);
        const isSigned = e.target.dataset.signed === "1";
        const val = parseInt(e.target.value, 10);
        pt[field] = val;

        const lbl = card.querySelector(`[data-lbl="${field}"]`);
        if (lbl) {
          lbl.textContent = field === "pan" ? formatPanLabel(val) : (isSigned && val > 0 ? `+${val}` : String(val));
        }
        sendAe20DT1([0x01, 0x00, base, off], [isSigned ? (64 + val) : val]);
      };
    });

    // 3-Band Part EQ Sliders -> Instant Real-Time SysEx DT1 (01 00 40..43 01..03)
    card.querySelectorAll("input[data-eq]").forEach((sl) => {
      sl.oninput = (e) => {
        const field = e.target.dataset.eq;
        const eqOff = parseInt(e.target.dataset.eqoff, 10);
        const val = parseInt(e.target.value, 10);
        pt[field] = val;
        const lbl = card.querySelector(`[data-eqlbl="${field}"]`);
        if (lbl) lbl.textContent = `${val > 0 ? "+" : ""}${val}dB`;
        sendAe20DT1([0x01, 0x00, 0x40 + p, eqOff], [64 + val]);
      };
    });

    // X-Fade Range Sliders & Quick Presets -> Real-Time SysEx DT1 (01 00 30..33 59..5D)
    card.querySelectorAll("input[data-xf]").forEach((sl) => {
      sl.oninput = (e) => {
        const field = e.target.dataset.xf;
        const xfOff = parseInt(e.target.dataset.xfoff, 10);
        const val = clampMidi7(e.target.value);
        pt[field] = val;
        const lbl = card.querySelector(`[data-xflbl="${field}"]`);
        if (lbl) lbl.textContent = String(val);
        sendAe20DT1([0x01, 0x00, base, xfOff], [val]);
      };
    });
    card.querySelectorAll("[data-xfpre]").forEach((btn) => {
      btn.onclick = () => {
        const mode = btn.dataset.xfpre;
        pt.xfLow = mode === "high" ? 64 : 0;
        pt.xfUp = mode === "low" ? 63 : 127;
        pt.xfFadeLow = 0;
        pt.xfFadeUp = 0;
        sendAe20DT1([0x01, 0x00, base, 0x59], [pt.xfLow, pt.xfUp, 0, 0, pt.xfPos ?? 0]);
        renderEditorPartsUI();
      };
    });

    grid.appendChild(card);
  });

  if (typeof renderSuperNaturalPanel === "function") {
    renderSuperNaturalPanel();
  }
  if (typeof renderMixerConsole === "function") {
    renderMixerConsole();
  }
  if (typeof fitFavoriteGridToViewport === "function") {
    requestAnimationFrame(fitFavoriteGridToViewport);
  }
}


function renderSavedPatches() {
  const box = document.getElementById("edSavedPatches");
  document.getElementById("edSavedCount").textContent = `${customPatches.length} สูตร`;
  if (!customPatches.length) {
    box.innerHTML = `<div style="color:var(--text-muted); font-size:13px;">ยังไม่มีสูตรที่บันทึกไว้ — ปรับเสียงด้านบนแล้วกด <strong>💾 เซฟลง User ใหม่</strong> ได้เลย</div>`;
    return;
  }
  box.innerHTML = "";
  customPatches.forEach((patch, idx) => {
    const card = document.createElement("div");
    card.className = "ed-saved-card";
    const activeParts = patch.state.parts.filter((p) => p.sw).length;
    card.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
        <strong style="font-size:14px;"></strong>
        <button type="button" class="icon-btn danger" data-del="1" title="ลบสูตรนี้">✕</button>
      </div>
      <div style="font-size:12px; color:var(--text-muted);">${patch.slotLabel} • ${activeParts} Parts เปิดอยู่</div>
    `;
    card.querySelector("strong").textContent = patch.state.name;
    card.querySelector('[data-del="1"]').onclick = (e) => {
      e.stopPropagation();
      customPatches.splice(idx, 1);
      saveCustomPatches();
      renderSavedPatches();
    };
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `โหลดแพตช์ ${patch.name || "ที่บันทึกไว้"}`);
    card.onkeydown = (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        card.click();
      }
    };
    card.onclick = () => {
      S.editorState = clone(patch.state);
      renderEditorCommonUI();
      renderEditorS1S2UI();
      renderEditorPartsUI();
      pushFullEditorToAe20();
    };
    box.appendChild(card);
  });
}

function openSaveUserSceneModal() {
  const bSel = document.getElementById("saveUserBank");
  const nSel = document.getElementById("saveUserNum");
  if (!bSel.options.length) {
    for (let b = 1; b <= 12; b++) {
      const o = document.createElement("option");
      o.value = String(b);
      o.textContent = `Bank U${String(b).padStart(2, "0")}`;
      bSel.appendChild(o);
    }
    bSel.value = "5";
  }
  // Auto-select current User Scene slot if AE-20 is currently on a User Bank (U01-01..U12-50) for easy overwrite
  let defaultNum = nSel.value || "19";
  if (liveAe20State.msb === 85 && liveAe20State.lsb !== null && liveAe20State.lsb >= 0 && liveAe20State.lsb <= 11 && liveAe20State.pc !== null) {
    bSel.value = String(liveAe20State.lsb + 1);
    defaultNum = String(liveAe20State.pc + 1);
  }
  const fillNums = (overrideNum) => {
    const b = parseInt(bSel.value, 10) || 5;
    const prev = overrideNum || nSel.value || "19";
    nSel.innerHTML = "";
    for (let n = 1; n <= 50; n++) {
      const o = document.createElement("option");
      o.value = String(n);
      const nm = getUserSceneName(b, n);
      o.textContent = nm ? `${String(n).padStart(2, "0")} — ${nm}` : `${String(n).padStart(2, "0")} — (ว่าง / INIT)`;
      nSel.appendChild(o);
    }
    nSel.value = prev;
    updateSaveSlotHints();
  };
  const updateSaveSlotHints = () => {
    const lbl = `U${String(bSel.value).padStart(2, "0")}-${String(nSel.value).padStart(2, "0")}`;
    document.getElementById("saveTargetSlotHint").textContent = lbl;
    document.getElementById("saveTargetSlotHint2").textContent = lbl;
  };
  bSel.onchange = () => fillNums();
  nSel.onchange = updateSaveSlotHints;
  fillNums(defaultNum);

  document.getElementById("saveUserSceneModal").classList.remove("hidden");
}

function exportEditedSceneToSvd() {
  if (!saveModalSvdBuffer || saveModalSvdBuffer.length < 2679920) {
    alert("กรุณาเลือกไฟล์ AE-20_BKUP@.SVD ขนาด 2.68 MB ก่อน");
    return;
  }
  const b = parseInt(document.getElementById("saveUserBank").value, 10) || 5;
  const n = parseInt(document.getElementById("saveUserNum").value, 10) || 19;
  const idx = (b - 1) * 50 + (n - 1);
  const slotLabel = `U${String(b).padStart(2, "0")}-${String(n).padStart(2, "0")}`;

  const data = new Uint8Array(saveModalSvdBuffer);
  const baseRec = 0x40;
  const recLen = 0xB0C;
  const tplOff = baseRec + 599 * recLen; // pristine INIT SCENE at U12-50
  const rec = new Uint8Array(data.slice(tplOff, tplOff + recLen));

  const cleanName = (S.editorState.name || "Custom Scene").replace(/[^\x20-\x7E]/g, " ").padEnd(16, " ").slice(0, 16);
  for (let c = 0; c < 16; c++) rec[c] = cleanName.charCodeAt(c);

  for (let p = 0; p < 4; p++) {
    const pt = S.editorState.parts[p];
    const poff = 0x618 + p * 0x64;
    rec[poff + 0] = pt.mode ? 1 : 0;
    rec[poff + 1] = pt.sw ? 1 : 0;
    rec[poff + 2] = pt.msb;
    rec[poff + 3] = pt.lsb;
    rec[poff + 4] = pt.pc;
    rec[poff + 5] = pt.level;
    rec[poff + 6] = (pt.pan - 64) & 0xFF;
    rec[poff + 7] = 64 + pt.coarse;
    rec[poff + 8] = 64 + pt.fine;
  }

  data.set(rec, baseRec + idx * recLen);

  const blob = new Blob([data], { type: "application/octet-stream" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `AE-20_BKUP_${slotLabel}.SVD`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast(`ดาวน์โหลด .SVD ที่เขียน "${S.editorState.name}" ลง ${slotLabel} แล้ว`);
}

function initSceneEditor() {
  renderEditorCommonUI();
  renderEditorS1S2UI();
  renderEditorPartsUI();
  renderSavedPatches();

  document.getElementById("btnEdReadFromAe20").onclick = () => readFullSceneFromAe20(false);
  document.getElementById("btnEdPushAll").onclick = pushFullEditorToAe20;
  document.getElementById("btnEdSaveToUser").onclick = openSaveUserSceneModal;

  document.getElementById("edSceneName").oninput = (e) => {
    S.editorState.name = e.target.value;
    sendEditorCommonName(S.editorState.name);
  };
  document.getElementById("edSceneVol").oninput = (e) => {
    S.editorState.volume = clampMidi7(e.target.value);
    document.getElementById("edVolVal").textContent = String(S.editorState.volume);
    sendAe20DT1([0x01, 0x00, 0x00, 0x18], [S.editorState.volume]);
  };
  document.getElementById("edSceneTrans").oninput = (e) => {
    S.editorState.transpose = parseInt(e.target.value, 10) || 0;
    document.getElementById("edTransVal").textContent = (S.editorState.transpose > 0 ? "+" : "") + S.editorState.transpose;
    sendAe20DT1([0x01, 0x00, 0x00, 0x14], [64 + S.editorState.transpose]);
  };
  document.getElementById("edSceneOct").oninput = (e) => {
    S.editorState.octave = parseInt(e.target.value, 10) || 0;
    document.getElementById("edOctVal").textContent = (S.editorState.octave > 0 ? "+" : "") + S.editorState.octave;
    sendAe20DT1([0x01, 0x00, 0x00, 0x15], [64 + S.editorState.octave]);
  };
  document.getElementById("edSceneBend").oninput = (e) => {
    S.editorState.bendRange = parseInt(e.target.value, 10) || 2;
    document.getElementById("edBendVal").textContent = String(S.editorState.bendRange);
    sendAe20DT1([0x01, 0x00, 0x00, 0x1B], [S.editorState.bendRange]);
  };

  // Save User Modal bindings
  document.getElementById("btnCancelSaveUser").onclick = () => {
    document.getElementById("saveUserSceneModal").classList.add("hidden");
  };
  document.getElementById("saveUserSceneModal").onclick = (e) => {
    if (e.target.id === "saveUserSceneModal") document.getElementById("saveUserSceneModal").classList.add("hidden");
  };

  document.getElementById("btnPickSvdForSave").onclick = () => document.getElementById("saveSvdFileInput").click();
  document.getElementById("saveSvdFileInput").onchange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const r = new FileReader();
    r.onload = (ev) => {
      saveModalSvdBuffer = new Uint8Array(ev.target.result);
      document.getElementById("btnExportSingleSvd").disabled = false;
      showToast(`พร้อมเขียนลงไฟล์ ${file.name}`);
    };
    r.readAsArrayBuffer(file);
  };
  document.getElementById("btnExportSingleSvd").onclick = exportEditedSceneToSvd;

  document.getElementById("btnConfirmSaveUser").onclick = async () => {
    const b = parseInt(document.getElementById("saveUserBank").value, 10) || 5;
    const n = parseInt(document.getElementById("saveUserNum").value, 10) || 19;
    const idx = (b - 1) * 50 + (n - 1);
    const slotLabel = `U${String(b).padStart(2, "0")}-${String(n).padStart(2, "0")}`;
    const name = (S.editorState.name || "Custom Scene").trim();

    // 1. Push full edited scene to AE-20 via SysEx (ready for MENU -> Scene Write on AE-20)
    if (S.selectedOut && sysexEnabled) {
      await pushFullEditorToAe20();
    }

    // 2. Register in App User Catalog + Custom Patches Bank
    userSceneNames[String(idx)] = name;
    saveUserSceneNames();
    populateUserNumDropdown();
    renderAllScenes();

    customPatches.unshift({ id: "cp-" + Date.now(), slotLabel, bank: b, num: n, state: clone(S.editorState) });
    saveCustomPatches();
    renderSavedPatches();

    // 3. Optionally pin to active Favorite page
    if (document.getElementById("saveAlsoPinFav").checked) {
      const m = calcUserSceneMidi(b, n);
      pinSceneToFavorites({
        kind: "user",
        slotLabel,
        name,
        category: `User Bank U${String(b).padStart(2, "0")}`,
        msb: m.msb,
        lsb: m.lsb,
        pc: m.pc,
        userBank: b,
        userNum: n
      });
    }

    document.getElementById("saveUserSceneModal").classList.add("hidden");
    showToast(`บันทึก "${name}" (${slotLabel}) แล้ว — กด MENU → Scene Write บน AE-20 เพื่อเซฟถาวร`);
  };
}

// ============================================================================
// On-Screen Virtual Performance Buttons (S3–S8+ & Live Part Toggles)
// ============================================================================
const DEFAULT_EXTRA_BTNS = [
  { id: "eb-s3", tag: "S3", label: "Harmony", action: "harmony", active: false },
  { id: "eb-s4", tag: "S4", label: "Drone", action: "drone", active: false },
  { id: "eb-s5", tag: "S5", label: "Oct +1", action: "oct_up", active: false },
  { id: "eb-s6", tag: "S6", label: "Portamento", action: "cc_65", active: false },
  { id: "eb-s7", tag: "S7", label: "Reverb Boost", action: "cc_91", active: false },
  { id: "eb-s8", tag: "S8", label: "Hold / Sustain", action: "cc_64", active: false },
  { id: "eb-p2", tag: "P2", label: "Part 2 Layer", action: "part_sw_1", active: true },
  { id: "eb-p3", tag: "P3", label: "Part 3 Layer", action: "part_sw_2", active: true }
];

let extraPerfBtns = loadExtraPerfBtns();
S.extraBtnsEditMode = false;
let editingExtraBtnIdx = -1;

function loadExtraPerfBtns() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.EXTRA_BTNS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (_) {}
  return clone(DEFAULT_EXTRA_BTNS);
}

function saveExtraPerfBtns() {
  localStorage.setItem(STORAGE_KEYS.EXTRA_BTNS, JSON.stringify(extraPerfBtns));
}

function triggerExtraPerfButton(btn) {
  if (!S.selectedOut) {
    showToast("ยังไม่ได้เชื่อมต่อ AE-20 — กด เชื่อมต่อ MIDI ก่อน");
    return;
  }

  const needsSysEx =
    btn.action === "drone" ||
    btn.action === "oct_up" ||
    btn.action === "oct_down" ||
    btn.action.startsWith("part_sw_");

  if (needsSysEx && !sysexEnabled) {
    showToast("ปุ่มนี้ต้องใช้สิทธิ์ MIDI SysEx (กด เชื่อมต่อ MIDI แล้วเลือก Allow SysEx)");
    return;
  }

  btn.active = !btn.active;
  const on = btn.active;

  switch (btn.action) {
    case "harmony":
      sendControlChange(28, on ? 127 : 0);
      if (sysexEnabled) sendAe20DT1([0x00, 0x10, 0x00, 0x12], [on ? 1 : 0]);
      break;
    case "drone":
      sendAe20DT1([0x00, 0x10, 0x00, 0x11], [on ? 1 : 0]);
      break;
    case "oct_up":
      sendAe20DT1([0x01, 0x00, 0x00, 0x15], [on ? 65 : 64]);
      break;
    case "oct_down":
      sendAe20DT1([0x01, 0x00, 0x00, 0x15], [on ? 63 : 64]);
      break;
    case "part_sw_0":
    case "part_sw_1":
    case "part_sw_2":
    case "part_sw_3": {
      const p = parseInt(btn.action.slice(-1), 10);
      sendAe20DT1([0x01, 0x00, 0x30 + p, 0x01], [on ? 1 : 0]);
      if (S.editorState.parts[p]) S.editorState.parts[p].sw = on ? 1 : 0;
      renderEditorPartsUI();
      break;
    }
    case "cc_65":
      // Send both Portamento Switch (CC#65) and audible Portamento Time (CC#5)
      sendControlChange(5, on ? 45 : 0);
      sendControlChange(65, on ? 127 : 0);
      break;
    case "cc_64":
      sendControlChange(64, on ? 127 : 0);
      break;
    case "cc_91":
      sendControlChange(91, on ? 95 : 35);
      break;
    case "cc_93":
      sendControlChange(93, on ? 85 : 15);
      break;
    case "cc_custom": {
      const cc = clampMidi7(btn.ccNum ?? 91);
      const val = on ? clampMidi7(btn.ccOn ?? 127) : clampMidi7(btn.ccOff ?? 0);
      sendControlChange(cc, val);
      break;
    }
  }

  renderExtraPerfButtons();
  showToast(`${btn.label}: ${on ? "ON" : "OFF"}`);
}

function renderExtraPerfButtons() {
  const grid = document.getElementById("extraPerfBtnsGrid");
  if (!grid) return;
  grid.innerHTML = "";

  const editToggle = document.getElementById("btnEditExtraBtns");
  if (editToggle) {
    editToggle.textContent = S.extraBtnsEditMode ? "✓ เสร็จสิ้น" : "✎ ตั้งค่าปุ่ม";
    editToggle.classList.toggle("primary", S.extraBtnsEditMode);
  }

  extraPerfBtns.forEach((btn, idx) => {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "extra-perf-btn" + (btn.active ? " active" : "") + (S.extraBtnsEditMode ? " editing" : "");
    el.innerHTML = `
      <span class="extra-perf-tag">
        <span>${btn.tag || `S${idx + 3}`}</span>
        <span class="extra-perf-state">${S.extraBtnsEditMode ? "✎ แก้ไข" : (btn.active ? "ON" : "OFF")}</span>
      </span>
      <span class="extra-perf-label"></span>
    `;
    el.querySelector(".extra-perf-label").textContent = btn.label;

    el.onclick = () => {
      if (S.extraBtnsEditMode) {
        openExtraBtnModal(idx);
      } else {
        triggerExtraPerfButton(btn);
      }
    };
    grid.appendChild(el);
  });

  // Sync Favorite Quick Dock FX buttons
  document.querySelectorAll("[data-dock-act]").forEach((el) => {
    const act = el.dataset.dockAct;
    const match = extraPerfBtns.find((b) => b.action === act);
    el.classList.toggle("on-blue", !!(match && match.active));
  });
}

function openExtraBtnModal(idx) {
  editingExtraBtnIdx = idx;
  const isNew = idx < 0;
  const btn = isNew
    ? { tag: `S${extraPerfBtns.length + 3}`, label: "", action: "harmony", ccNum: 91, ccOff: 0, ccOn: 127 }
    : extraPerfBtns[idx];

  document.getElementById("extraBtnModalTitle").textContent = isNew ? "เพิ่มปุ่มเสริมบนจอ" : `แก้ไขปุ่ม ${btn.tag || ""}`;
  document.getElementById("extraBtnLabel").value = btn.label || "";
  document.getElementById("extraBtnAction").value = btn.action || "harmony";
  document.getElementById("extraBtnCcNum").value = String(btn.ccNum ?? 91);
  document.getElementById("extraBtnCcOff").value = String(btn.ccOff ?? 0);
  document.getElementById("extraBtnCcOn").value = String(btn.ccOn ?? 127);
  document.getElementById("extraBtnCustomCcRow").classList.toggle("hidden", btn.action !== "cc_custom");
  document.getElementById("btnDeleteExtraBtn").classList.toggle("hidden", isNew || extraPerfBtns.length <= 1);

  document.getElementById("extraBtnModal").classList.remove("hidden");
}

function closeExtraBtnModal() {
  document.getElementById("extraBtnModal").classList.add("hidden");
  editingExtraBtnIdx = -1;
}

function initExtraPerfButtons() {
  renderExtraPerfButtons();

  document.getElementById("btnEditExtraBtns").onclick = () => {
    S.extraBtnsEditMode = !S.extraBtnsEditMode;
    renderExtraPerfButtons();
  };
  document.getElementById("btnAddExtraBtn").onclick = () => openExtraBtnModal(-1);

  document.getElementById("extraBtnAction").onchange = (e) => {
    document.getElementById("extraBtnCustomCcRow").classList.toggle("hidden", e.target.value !== "cc_custom");
  };

  document.getElementById("btnCancelExtraBtn").onclick = closeExtraBtnModal;
  document.getElementById("extraBtnModal").onclick = (e) => {
    if (e.target.id === "extraBtnModal") closeExtraBtnModal();
  };

  document.getElementById("btnDeleteExtraBtn").onclick = () => {
    if (editingExtraBtnIdx < 0 || extraPerfBtns.length <= 1) return;
    extraPerfBtns.splice(editingExtraBtnIdx, 1);
    saveExtraPerfBtns();
    closeExtraBtnModal();
    renderExtraPerfButtons();
    showToast("ลบปุ่มเสริมแล้ว");
  };

  document.getElementById("btnSaveExtraBtn").onclick = () => {
    const action = document.getElementById("extraBtnAction").value;
    const actionText = document.getElementById("extraBtnAction").selectedOptions[0]?.textContent.split(" (")[0] || "Button";
    const label = document.getElementById("extraBtnLabel").value.trim() || actionText;
    const ccNum = clampMidi7(document.getElementById("extraBtnCcNum").value);
    const ccOff = clampMidi7(document.getElementById("extraBtnCcOff").value);
    const ccOn = clampMidi7(document.getElementById("extraBtnCcOn").value);

    if (editingExtraBtnIdx < 0) {
      extraPerfBtns.push({
        id: "eb-" + Date.now(),
        tag: `S${extraPerfBtns.length + 3}`,
        label,
        action,
        ccNum,
        ccOff,
        ccOn,
        active: false
      });
    } else {
      extraPerfBtns[editingExtraBtnIdx] = {
        ...extraPerfBtns[editingExtraBtnIdx],
        label,
        action,
        ccNum,
        ccOff,
        ccOn
      };
    }

    saveExtraPerfBtns();
    closeExtraBtnModal();
    renderExtraPerfButtons();
    showToast(`บันทึกปุ่ม "${label}" แล้ว`);
  };
}


// ============================================================================
// Fantom / Montage 4-Channel Vertical Mixer + Live 60fps Bouncing VU Meters
// ============================================================================
S.liveBreathLevel = 0;   // 0..127 from AE-20 CC#2 / CC#11 / Note Velocity
S.liveNoteActive = false;
S.liveMidiNote = -1;
S.livePitchBendNorm = 0; // -1..+1 from MIDI Pitch Bend (0xE0)
let mixerSoloPart = -1;    // -1 = none, 0..3 = soloed part
let mixerPreSoloSw = null;
let vuSmoothed = [0, 0, 0, 0, 0]; // P1..P4 + Master (0..1)

function buildVuSegmentsHtml(id) {
  let segs = "";
  for (let i = 0; i < 16; i++) segs += '<div class="vu-seg"></div>';
  return `<div class="vu-meter" id="${id}">${segs}</div>`;
}

function updateVuElement(el, norm0to1) {
  if (!el) return;
  const litCount = Math.round(Math.max(0, Math.min(1, norm0to1)) * 16);
  const children = el.children;
  for (let i = 0; i < children.length; i++) {
    const seg = children[i];
    if (i < litCount) {
      seg.className = i >= 14 ? "vu-seg lit-red" : i >= 11 ? "vu-seg lit-amber" : "vu-seg lit-green";
    } else {
      seg.className = "vu-seg";
    }
  }
}

let favVuSmoothed = 0;

function initFavHorizontalVu() {
  const box = document.getElementById("favHorizontalVu");
  if (!box || box.children.length) return;
  let html = "";
  for (let i = 0; i < 24; i++) html += '<div class="fav-h-seg"></div>';
  box.innerHTML = html;
}

function startMixerVuLoop() {
  initFavHorizontalVu();
  const tick = () => {
    const edView = document.getElementById("view-editor");
    const mixView = document.getElementById("subview-editor-mixer");
    const isMixerVisible = edView && !edView.classList.contains("hidden") && mixView && !mixView.classList.contains("hidden");

    const libView = document.getElementById("view-library");
    const favSub = document.getElementById("subview-favorites");
    const isFavVisible = libView && !libView.classList.contains("hidden") && favSub && !favSub.classList.contains("hidden");

    const breathNorm = Math.min(1, Math.max(0, S.liveBreathLevel / 127));

    if (isFavVisible) {
      const target = Math.min(1, Math.max(0, breathNorm * ((S.editorState.volume || 100) / 127) * 1.08));
      const rate = target > favVuSmoothed ? 0.45 : 0.15;
      favVuSmoothed += (target - favVuSmoothed) * rate;
      if (favVuSmoothed < 0.005) favVuSmoothed = 0;

      const box = document.getElementById("activeFavCardVu");
      if (box) {
        const segs = box.children;
        const total = segs.length || 16;
        const lit = Math.round(favVuSmoothed * total);
        for (let i = 0; i < total; i++) {
          if (i < lit) {
            segs[i].className = i >= 14 ? "fav-h-seg lit-red" : i >= 11 ? "fav-h-seg lit-amber" : i >= 5 ? "fav-h-seg lit-green" : "fav-h-seg lit-cyan";
          } else {
            segs[i].className = "fav-h-seg";
          }
        }
      }
      const pctEl = document.getElementById("activeFavCardPct");
      if (pctEl) pctEl.textContent = `${Math.round(favVuSmoothed * 100)}%`;

      // Dynamic VU-reactive Inner Gradient + Breath/VU Pulsing Rim Glow ("ไฟแว๊บๆ")
      const favContainer = document.getElementById("subview-favorites");
      if (favContainer) {
        const v = favVuSmoothed;
        const b = Math.min(1, Math.max(0, S.liveBreathLevel / 127));
        const pulse = Math.max(v, b);
        const isDark = document.body.classList.contains("dark-stage");
        if (pulse < 0.015) {
          if (favContainer.dataset.vuBg !== "idle") {
            favContainer.dataset.vuBg = "idle";
            favContainer.style.background = "";
            favContainer.style.borderColor = "";
            favContainer.style.boxShadow = "";
          }
        } else {
          const stepKey = `${isDark ? "d" : "l"}-${Math.round(v * 50)}-${Math.round(b * 50)}`;
          if (favContainer.dataset.vuBg !== stepKey) {
            favContainer.dataset.vuBg = stepKey;

            // 1) Vivid-yet-clean Inner Background Gradient (follows VU Meter)
            if (pulse >= 0.015) {
              const lvl = Math.max(v, b * 0.85);
              let c1, c2;
              const alpha = isDark ? (0.10 + lvl * 0.22) : (0.09 + lvl * 0.18);
              if (lvl < 0.35) {
                c1 = `rgba(0, 122, 255, ${alpha.toFixed(3)})`;
                c2 = `rgba(50, 215, 255, ${(alpha * 0.88).toFixed(3)})`;
              } else if (lvl < 0.68) {
                c1 = `rgba(16, 185, 129, ${alpha.toFixed(3)})`;
                c2 = `rgba(6, 182, 212, ${(alpha * 0.92).toFixed(3)})`;
              } else if (lvl < 0.88) {
                c1 = `rgba(255, 159, 10, ${alpha.toFixed(3)})`;
                c2 = `rgba(255, 94, 58, ${(alpha * 0.92).toFixed(3)})`;
              } else {
                c1 = `rgba(255, 45, 85, ${(alpha * 1.05).toFixed(3)})`;
                c2 = `rgba(175, 82, 222, ${(alpha * 0.95).toFixed(3)})`;
              }
              const angle = Math.round(125 + lvl * 45);
              favContainer.style.background = `linear-gradient(${angle}deg, ${c1} 0%, ${c2} 100%)`;
            }

            // 2) Pulsing Outer Frame Border + Inset & Outer Halo Glow (follows Breath & VU)
            let bcRgb;
            if (pulse < 0.35) bcRgb = "0, 199, 255";       // Soft: Electric Cyan
            else if (pulse < 0.65) bcRgb = "48, 209, 88";  // Medium: Neon Emerald
            else if (pulse < 0.85) bcRgb = "255, 159, 10"; // Strong: Vivid Amber
            else bcRgb = "255, 45, 85";                    // Peak: Hot Magenta/Red

            const borderAlpha = Math.min(0.95, 0.32 + pulse * 0.63);
            const haloAlpha = Math.min(0.58, 0.14 + pulse * 0.44);
            const haloBlur = Math.round(14 + pulse * 24);
            const insetBlur = Math.round(12 + pulse * 20);
            const ringSpread = Math.round(1 + pulse * 2.5);
            favContainer.style.borderColor = `rgba(${bcRgb}, ${borderAlpha.toFixed(3)})`;
            favContainer.style.boxShadow = `0 0 0 ${ringSpread}px rgba(${bcRgb}, ${(borderAlpha * 0.45).toFixed(3)}), 0 0 ${haloBlur}px rgba(${bcRgb}, ${haloAlpha.toFixed(3)}), inset 0 0 ${insetBlur}px rgba(${bcRgb}, ${(haloAlpha * 0.45).toFixed(3)})`;
          }
        }
      }
    }

    const isPerformActive = document.body.classList.contains("perform-mode") && isFavVisible;
    if (isMixerVisible || isPerformActive) {
      const mBreathNorm = Math.min(1, Math.max(0, S.liveBreathLevel / 127));
      const masterScale = (S.editorState.volume || 100) / 127;
      let maxPartNorm = 0;

      for (let p = 0; p < 4; p++) {
        const pt = S.editorState.parts[p];
        const isAudible = pt && pt.sw && (mixerSoloPart === -1 || mixerSoloPart === p);
        const flutter = mBreathNorm > 0.02 ? (Math.sin(performance.now() * 0.018 + p * 1.7) * 0.035) : 0;
        const target = isAudible ? Math.min(1, Math.max(0, mBreathNorm * (pt.level / 127) + flutter)) : 0;
        const rate = target > vuSmoothed[p] ? 0.42 : 0.16;
        vuSmoothed[p] += (target - vuSmoothed[p]) * rate;
        if (vuSmoothed[p] < 0.005) vuSmoothed[p] = 0;
        if (vuSmoothed[p] > maxPartNorm) maxPartNorm = vuSmoothed[p];
        if (isMixerVisible) updateVuElement(document.getElementById(`vuMeter${p}`), vuSmoothed[p]);
        if (isPerformActive) updatePerformVuBar(document.getElementById(`perfVu${p}`), vuSmoothed[p]);
      }

      const masterTarget = Math.min(1, maxPartNorm * masterScale * 1.08);
      const mRate = masterTarget > vuSmoothed[4] ? 0.42 : 0.14;
      vuSmoothed[4] += (masterTarget - vuSmoothed[4]) * mRate;
      if (vuSmoothed[4] < 0.005) vuSmoothed[4] = 0;
      if (isMixerVisible) updateVuElement(document.getElementById("vuMeterMaster"), vuSmoothed[4]);
      if (isPerformActive) {
        updatePerformVuBar(document.getElementById("perfVuMaster"), vuSmoothed[4]);
        updatePerformSpectrum(favVuSmoothed, S.liveBreathLevel / 127);
      }
    }

    const breathSub = document.getElementById("subview-editor-breath");
    const isBreathVisible = edView && !edView.classList.contains("hidden") && breathSub && !breathSub.classList.contains("hidden");
    if (isBreathVisible && typeof updateBreathLiveDot === "function") {
      updateBreathLiveDot(S.liveBreathLevel);
    }

    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function updatePerformVuBar(el, norm0to1) {
  if (!el) return;
  const segs = el.children;
  const total = segs.length || 12;
  const lit = Math.round(Math.max(0, Math.min(1, norm0to1)) * total);
  for (let i = 0; i < total; i++) {
    if (i < lit) {
      segs[i].className = i >= 10 ? "fav-h-seg lit-red" : i >= 8 ? "fav-h-seg lit-amber" : i >= 4 ? "fav-h-seg lit-green" : "fav-h-seg lit-cyan";
    } else {
      segs[i].className = "fav-h-seg";
    }
  }
}

function renderPerformMixerDock() {
  const dock = document.getElementById("performMixerDock");
  if (!dock) return;
  dock.innerHTML = "";

  for (let p = 0; p < 4; p++) {
    const pt = S.editorState.parts[p];
    const base = 0x30 + p;
    const toneInfo = findFactoryTone(pt.msb, pt.lsb, pt.pc);
    const toneName = toneInfo ? toneInfo.name : `Part ${p + 1}`;
    const isMuted = !pt.sw;
    const isSolo = mixerSoloPart === p;

    const strip = document.createElement("div");
    strip.className = `perf-mix-strip ${isMuted ? "muted" : ""}`;
    strip.innerHTML = `
      <div class="perf-mix-head">
        <span class="perf-mix-title"><strong>P${p + 1}</strong> ${toneName}</span>
        <div class="perf-mix-btns">
          <button type="button" class="perf-ms-btn ${isMuted ? "is-mute" : ""}" data-pmute="${p}" title="Mute Part ${p + 1}">M</button>
          <button type="button" class="perf-ms-btn ${isSolo ? "is-solo" : ""}" data-psolo="${p}" title="Solo Part ${p + 1}">S</button>
        </div>
      </div>
      <div class="perf-mix-vu" id="perfVu${p}">${'<div class="fav-h-seg"></div>'.repeat(12)}</div>
      <div class="perf-mix-slider-row">
        <input type="range" min="0" max="127" value="${pt.level}" data-plevel="${p}" class="perf-mix-slider" />
        <span class="perf-mix-val" data-pval="${p}">${pt.level}</span>
      </div>
    `;

    strip.querySelector(`[data-pmute="${p}"]`).onclick = () => {
      if (mixerSoloPart !== -1) toggleMixerSolo(mixerSoloPart);
      pt.sw = pt.sw ? 0 : 1;
      sendAe20DT1([0x01, 0x00, base, 0x01], [pt.sw]);
      renderEditorPartsUI();
      renderMixerConsole();
      renderPerformMixerDock();
    };
    strip.querySelector(`[data-psolo="${p}"]`).onclick = () => {
      toggleMixerSolo(p);
      renderPerformMixerDock();
    };
    strip.querySelector(`[data-plevel="${p}"]`).oninput = (e) => {
      const val = clampMidi7(e.target.value);
      pt.level = val;
      strip.querySelector(`[data-pval="${p}"]`).textContent = String(val);
      sendAe20DT1([0x01, 0x00, base, 0x05], [val]);
    };

    dock.appendChild(strip);
  }

  // Master Strip
  const mStrip = document.createElement("div");
  mStrip.className = "perf-mix-strip master";
  mStrip.innerHTML = `
    <div class="perf-mix-head">
      <span class="perf-mix-title"><strong>MASTER</strong> ${S.editorState.name || "Scene"}</span>
      <span class="perf-mix-val" id="perfMasterVal">${S.editorState.volume || 100}</span>
    </div>
    <div class="perf-mix-vu" id="perfVuMaster">${'<div class="fav-h-seg"></div>'.repeat(12)}</div>
    <div class="perf-mix-slider-row">
      <input type="range" min="0" max="127" value="${S.editorState.volume || 100}" id="perfMasterSlider" class="perf-mix-slider" />
    </div>
  `;
  mStrip.querySelector("#perfMasterSlider").oninput = (e) => {
    const val = clampMidi7(e.target.value);
    S.editorState.volume = val;
    const lbl = document.getElementById("perfMasterVal");
    if (lbl) lbl.textContent = String(val);
    sendAe20DT1([0x01, 0x00, 0x00, 0x18], [val]);
    renderEditorCommonUI();
  };
  dock.appendChild(mStrip);
}

function toggleMixerSolo(partIdx) {
  if (mixerSoloPart === partIdx) {
    // Un-solo: restore previous part switches
    if (Array.isArray(mixerPreSoloSw)) {
      for (let p = 0; p < 4; p++) {
        S.editorState.parts[p].sw = mixerPreSoloSw[p];
        sendAe20DT1([0x01, 0x00, 0x30 + p, 0x01], [S.editorState.parts[p].sw]);
      }
    }
    mixerSoloPart = -1;
    mixerPreSoloSw = null;
  } else {
    if (mixerSoloPart === -1) {
      mixerPreSoloSw = S.editorState.parts.map((pt) => pt.sw);
    }
    mixerSoloPart = partIdx;
    for (let p = 0; p < 4; p++) {
      S.editorState.parts[p].sw = p === partIdx ? 1 : 0;
      sendAe20DT1([0x01, 0x00, 0x30 + p, 0x01], [S.editorState.parts[p].sw]);
    }
  }
  renderEditorPartsUI();
}

function renderMixerConsole() {
  if (document.body.classList.contains("perform-mode") && typeof renderPerformMixerDock === "function") {
    renderPerformMixerDock();
  }
  const grid = document.getElementById("mixerConsoleGrid");
  if (!grid) return;
  grid.innerHTML = "";

  // 4 Part Channel Strips
  S.editorState.parts.forEach((pt, p) => {
    const base = 0x30 + p;
    const tone = findFactoryTone(pt.msb, pt.lsb, pt.pc);
    const toneName = tone ? tone.name : `Tone ${pt.msb}/${pt.lsb}/${pt.pc}`;
    const isSolo = mixerSoloPart === p;

    const strip = document.createElement("div");
    strip.className = `mix-strip ${pt.sw ? "strip-on" : "strip-off"}`;
    strip.innerHTML = `
      <div class="mix-strip-head">
        <div class="mix-ch-tag">PART ${p + 1}</div>
        <div class="mix-ch-name" title="${toneName}">${toneName}</div>
        <div class="mix-ch-sub">${pt.mode ? "Drone" : "Lead"} • ${pt.coarse > 0 ? "+" : ""}${pt.coarse}st</div>
      </div>

      <div class="mix-btn-row">
        <button type="button" class="mix-btn ${pt.sw ? "on" : ""}" data-msw="1">${pt.sw ? "ON" : "MUTE"}</button>
        <button type="button" class="mix-btn ${isSolo ? "solo-on" : ""}" data-msolo="1">SOLO</button>
      </div>

      <div class="mix-fader-area">
        <div class="mix-fader-col">
          <input type="range" min="0" max="127" value="${pt.level}" class="mix-v-fader" data-mlvl="1" />
          <span class="mix-lvl-readout" data-mlvllbl="1">${pt.level}</span>
        </div>
        ${buildVuSegmentsHtml(`vuMeter${p}`)}
      </div>

      <div class="mix-mini-ctrl">
        <div class="mix-mini-label"><span>Pan</span><strong data-mpanlbl="1">${formatPanLabel(pt.pan)}</strong></div>
        <input type="range" min="0" max="127" value="${pt.pan}" data-mpan="1" />
      </div>

      <div class="mix-mini-ctrl">
        <div class="mix-mini-label"><span>Reverb</span><strong data-mrevlbl="1">${pt.reverb}</strong></div>
        <input type="range" min="0" max="127" value="${pt.reverb}" data-mrev="1" />
      </div>

      <div class="mix-oct-row">
        <button type="button" class="mix-oct-btn ${pt.coarse === -12 ? "active" : ""}" data-moct="-12">-12</button>
        <button type="button" class="mix-oct-btn ${pt.coarse === 0 ? "active" : ""}" data-moct="0">0</button>
        <button type="button" class="mix-oct-btn ${pt.coarse === 12 ? "active" : ""}" data-moct="12">+12</button>
      </div>
    `;

    strip.querySelector('[data-msw="1"]').onclick = () => {
      mixerSoloPart = -1;
      mixerPreSoloSw = null;
      pt.sw = pt.sw ? 0 : 1;
      sendAe20DT1([0x01, 0x00, base, 0x01], [pt.sw]);
      renderEditorPartsUI();
    };

    strip.querySelector('[data-msolo="1"]').onclick = () => toggleMixerSolo(p);

    strip.querySelector('[data-mlvl="1"]').oninput = (e) => {
      pt.level = clampMidi7(e.target.value);
      strip.querySelector('[data-mlvllbl="1"]').textContent = String(pt.level);
      sendAe20DT1([0x01, 0x00, base, 0x05], [pt.level]);
    };

    strip.querySelector('[data-mpan="1"]').oninput = (e) => {
      pt.pan = clampMidi7(e.target.value);
      strip.querySelector('[data-mpanlbl="1"]').textContent = formatPanLabel(pt.pan);
      sendAe20DT1([0x01, 0x00, base, 0x06], [pt.pan]);
    };

    strip.querySelector('[data-mrev="1"]').oninput = (e) => {
      pt.reverb = clampMidi7(e.target.value);
      strip.querySelector('[data-mrevlbl="1"]').textContent = String(pt.reverb);
      sendAe20DT1([0x01, 0x00, base, 0x07], [pt.reverb]);
    };

    strip.querySelectorAll("[data-moct]").forEach((btn) => {
      btn.onclick = () => {
        pt.coarse = parseInt(btn.dataset.moct, 10) || 0;
        sendAe20DT1([0x01, 0x00, base, 0x16], [64 + pt.coarse]);
        renderEditorPartsUI();
      };
    });

    grid.appendChild(strip);
  });

  // 5th Strip: MASTER CHANNEL
  const fx = S.editorState.fx || { reverb: { sw: 1, level: 64 }, delay: { sw: 0, level: 40 }, chorus: { sw: 1, level: 48 } };
  const master = document.createElement("div");
  master.className = "mix-strip master-strip";
  master.innerHTML = `
    <div class="mix-strip-head">
      <div class="mix-ch-tag">MASTER</div>
      <div class="mix-ch-name">${S.editorState.name || "Scene"}</div>
      <div class="mix-ch-sub">Out • FX Master</div>
    </div>

    <div class="mix-btn-row">
      <button type="button" class="mix-btn ${fx.reverb.sw ? "on" : ""}" data-mfxsw="reverb">REV</button>
      <button type="button" class="mix-btn ${fx.delay.sw ? "on" : ""}" data-mfxsw="delay">DLY</button>
    </div>

    <div class="mix-fader-area">
      <div class="mix-fader-col">
        <input type="range" min="0" max="127" value="${S.editorState.volume}" class="mix-v-fader" data-mvol="1" />
        <span class="mix-lvl-readout" data-mvollbl="1">${S.editorState.volume}</span>
      </div>
      ${buildVuSegmentsHtml("vuMeterMaster")}
    </div>

    <div class="mix-mini-ctrl">
      <div class="mix-mini-label"><span>M.Reverb</span><strong data-mmrevlbl="1">${fx.reverb.level}</strong></div>
      <input type="range" min="0" max="127" value="${fx.reverb.level}" data-mmrev="1" />
    </div>

    <div class="mix-mini-ctrl">
      <div class="mix-mini-label"><span>M.Delay</span><strong data-mmdlylbl="1">${fx.delay.level}</strong></div>
      <input type="range" min="0" max="127" value="${fx.delay.level}" data-mmdly="1" />
    </div>

    <div class="mix-mini-ctrl">
      <div class="mix-mini-label"><span>M.Chorus</span><strong data-mmcholbl="1">${fx.chorus.level}</strong></div>
      <input type="range" min="0" max="127" value="${fx.chorus.level}" data-mmcho="1" />
    </div>
  `;

  master.querySelector('[data-mvol="1"]').oninput = (e) => {
    S.editorState.volume = clampMidi7(e.target.value);
    master.querySelector('[data-mvollbl="1"]').textContent = String(S.editorState.volume);
    sendAe20DT1([0x01, 0x00, 0x00, 0x18], [S.editorState.volume]);
    renderEditorCommonUI();
  };

  master.querySelectorAll("[data-mfxsw]").forEach((btn) => {
    btn.onclick = () => {
      const key = btn.dataset.mfxsw;
      const addr2 = key === "reverb" ? 0x72 : 0x71;
      S.editorState.fx[key].sw = S.editorState.fx[key].sw ? 0 : 1;
      sendAe20DT1([0x01, 0x00, addr2, 0x00], [S.editorState.fx[key].sw]);
      renderMasterFxUI();
      renderMixerConsole();
    };
  });

  const bindMasterFxSl = (sel, lblSel, key, addr2) => {
    master.querySelector(sel).oninput = (e) => {
      const val = clampMidi7(e.target.value);
      S.editorState.fx[key].level = val;
      S.editorState.fx[key].sw = val > 0 ? 1 : 0;
      master.querySelector(lblSel).textContent = String(val);
      sendAe20DT1([0x01, 0x00, addr2, 0x00], [S.editorState.fx[key].sw]);
      sendAe20DT1([0x01, 0x00, addr2, 0x02], [val]);
      renderMasterFxUI();
    };
  };
  bindMasterFxSl('[data-mmrev="1"]', '[data-mmrevlbl="1"]', "reverb", 0x72);
  bindMasterFxSl('[data-mmdly="1"]', '[data-mmdlylbl="1"]', "delay",  0x71);
  bindMasterFxSl('[data-mmcho="1"]', '[data-mmcholbl="1"]', "chorus", 0x70);

  grid.appendChild(master);
}

function initMixerConsole() {
  document.querySelectorAll(".ed-subtab").forEach((btn) => {
    btn.onclick = () => {
      document.querySelectorAll(".ed-subtab").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const sub = btn.dataset.edsub;
      document.getElementById("subview-editor-mixer").classList.toggle("hidden", sub !== "mixer");
      document.getElementById("subview-editor-detail").classList.toggle("hidden", sub !== "detail");
      const breathEl = document.getElementById("subview-editor-breath");
      if (breathEl) breathEl.classList.toggle("hidden", sub !== "breath");
      const fgEl = document.getElementById("subview-editor-fingering");
      if (fgEl) fgEl.classList.toggle("hidden", sub !== "fingering");
      if (sub === "mixer") renderMixerConsole();
      if (sub === "breath" && typeof requestBreathBiteFromAe20 === "function") {
        renderBreathCurveSvg();
        if (S.selectedOut && sysexEnabled) requestBreathBiteFromAe20(true);
      }
      if (sub === "fingering" && typeof renderAe20FingeringNote === "function") {
        renderAe20FingeringNote(S.liveMidiNote > 0 ? S.liveMidiNote : activeFingeringMidi);
      }
    };
  });
  renderMixerConsole();
  startMixerVuLoop();
}


// ============================================================================
// 🎷 LIVE AE-20 FINGERING VISUALIZER + ALTISSIMO GUIDE
// ============================================================================
const AE20_FINGERING_MAP = {
  // Low Register (Bb3..C#4)
  58: { keys: ["L1","L2","L3","R1","R2","R3","lowC","lowBb"], tip: "Low Bb: ปิดหมด + Low C + Low Bb ก้อยซ้าย" },
  59: { keys: ["L1","L2","L3","R1","R2","R3","lowC","lowB"],  tip: "Low B: ปิดหมด + Low C + Low B ก้อยซ้าย" },
  60: { keys: ["L1","L2","L3","R1","R2","R3","lowC"],         tip: "Low C: ปิด 6 นิ้ว + Low C ก้อยขวา" },
  61: { keys: ["L1","L2","L3","R1","R2","R3","lowC","lowCs"], tip: "Low C#: ปิด 6 นิ้ว + Low C + Low C# ก้อยซ้าย" },
  // Mid Register (D4..C#5)
  62: { keys: ["L1","L2","L3","R1","R2","R3"],                 tip: "Mid D: ปิดครบทั้ง 6 นิ้ว (L1-L3, R1-R3)" },
  63: { keys: ["L1","L2","L3","R1","R2","R3","lowEb"],         tip: "Mid Eb: ปิด 6 นิ้ว + Eb ก้อยขวา" },
  64: { keys: ["L1","L2","L3","R1","R2"],                      tip: "Mid E: L1-L3 + R1-R2" },
  65: { keys: ["L1","L2","L3","R1"],                           tip: "Mid F: L1-L3 + R1" },
  66: { keys: ["L1","L2","L3","R2"],                           tip: "Mid F#: L1-L3 + R2" },
  67: { keys: ["L1","L2","L3"],                                tip: "Mid G: ปิดมือซ้าย 3 นิ้ว (L1-L3)" },
  68: { keys: ["L1","L2","L3","gsharp"],                       tip: "Mid G#/Ab: L1-L3 + ก้อยซ้าย G#" },
  69: { keys: ["L1","L2"],                                     tip: "Mid A: L1 + L2" },
  70: { keys: ["L1","bis"],                                    tip: "Mid Bb: L1 + Bis (หรือ L1 + Ta ข้างขวา)" },
  71: { keys: ["L1"],                                          tip: "Mid B: นิ้วชี้ซ้าย L1 นิ้วเดียว" },
  72: { keys: ["L2"],                                          tip: "Mid C: นิ้วกลางซ้าย L2 นิ้วเดียว" },
  73: { keys: [],                                              tip: "Mid C#/Db: ปล่อยทุกนิ้ว (Open)" },
  // High Register (D5..F6)
  74: { keys: ["oct1","L1","L2","L3","R1","R2","R3"],          tip: "High D: OCT + ปิด 6 นิ้ว" },
  75: { keys: ["oct1","L1","L2","L3","R1","R2","R3","lowEb"],  tip: "High Eb: OCT + 6 นิ้ว + Eb ก้อยขวา" },
  76: { keys: ["oct1","L1","L2","L3","R1","R2"],               tip: "High E: OCT + L1-L3 + R1-R2" },
  77: { keys: ["oct1","L1","L2","L3","R1"],                    tip: "High F: OCT + L1-L3 + R1" },
  78: { keys: ["oct1","L1","L2","L3","R2"],                    tip: "High F#: OCT + L1-L3 + R2" },
  79: { keys: ["oct1","L1","L2","L3"],                         tip: "High G: OCT + L1-L3" },
  80: { keys: ["oct1","L1","L2","L3","gsharp"],                tip: "High G#: OCT + L1-L3 + G#" },
  81: { keys: ["oct1","L1","L2"],                              tip: "High A: OCT + L1 + L2" },
  82: { keys: ["oct1","L1","bis"],                             tip: "High Bb: OCT + L1 + Bis (หรือ L1 + Ta)" },
  83: { keys: ["oct1","L1"],                                   tip: "High B: OCT + L1" },
  84: { keys: ["oct1","L2"],                                   tip: "High C: OCT + L2" },
  85: { keys: ["oct1"],                                        tip: "High C#: กด OCT นิ้วโป้งซ้ายอย่างเดียว" },
  86: { keys: ["oct1","palmD"],                                tip: "Palm D: OCT + ปุ่มข้างซ้าย C1 (Palm D)" },
  87: { keys: ["oct1","palmD","palmEb"],                       tip: "Palm Eb: OCT + C1 + C2 (Palm Eb)" },
  88: { keys: ["oct1","palmD","palmEb","sideE"],               tip: "Palm E: OCT + C1 + C2 + C3 (Side E)" },
  89: { keys: ["oct1","palmD","palmEb","sideE","palmF"],       tip: "Palm F: OCT + C1 + C2 + C3 + C4 (หรือ Front X + L2)" },
  // Altissimo Guide (F#6..A6 — AE-20 Octave +2 / Front X)
  90: { keys: ["oct1","frontF","L2","R1"],                     tip: "★ Altissimo F#6: OCT + Front X + L2 + R1 (หรือใช้ OCT +2 + F#)" },
  91: { keys: ["oct2","L1","L2","L3"],                         tip: "★ Altissimo G6: กดปุ่ม Octave +2 + นิ้ว G (L1-L3) ออกชัวร์ 100% บน AE-20!" },
  92: { keys: ["oct2","L1","L2","L3","gsharp"],                tip: "★ Altissimo G#6: Octave +2 + L1-L3 + G#" },
  93: { keys: ["oct2","L1","L2"],                              tip: "★ Altissimo A6: Octave +2 + L1 + L2" }
};
let activeFingeringMidi = 72;

function renderAe20FingeringNote(midiNum) {
  let n = parseInt(midiNum, 10);
  if (isNaN(n)) n = 72;
  // Fold extreme octaves into visual range if played via live MIDI
  let octShiftHint = "";
  while (n < 58) { n += 12; octShiftHint = " (กด Octave −1)"; }
  while (n > 93) { n -= 12; octShiftHint = " (กด Octave +2)"; }
  activeFingeringMidi = n;

  const entry = AE20_FINGERING_MAP[n] || { keys: [], tip: "นิ้วมาตรฐาน AE-20" };
  document.querySelectorAll("#ae20FingeringSvg .fg-key").forEach((el) => el.classList.remove("pressed"));
  entry.keys.forEach((k) => {
    const el = document.getElementById(`fgk-${k}`);
    if (el) el.classList.add("pressed");
  });

  const pEl = document.getElementById("fgReadoutPlayed");
  const cEl = document.getElementById("fgReadoutConcert");
  const tipEl = document.getElementById("fgKeyTip");
  if (pEl) pEl.textContent = midiNumToName(n);
  if (cEl) cEl.textContent = midiNumToName(Math.max(0, Math.min(127, n + (S.currentTranspose || 0))));
  if (tipEl) tipEl.textContent = entry.tip + octShiftHint;

  document.querySelectorAll(".fg-note-btn").forEach((b) => {
    b.classList.toggle("active", parseInt(b.dataset.fgm, 10) === n);
  });
}

function initAe20FingeringVisualizer() {
  const fillGrid = (elId, startMidi, endMidi) => {
    const box = document.getElementById(elId);
    if (!box) return;
    box.innerHTML = "";
    for (let m = startMidi; m <= endMidi; m++) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "fg-note-btn";
      btn.dataset.fgm = String(m);
      btn.textContent = midiNumToName(m);
      btn.onclick = () => renderAe20FingeringNote(m);
      box.appendChild(btn);
    }
  };
  fillGrid("fgGridLow", 58, 61);
  fillGrid("fgGridMid", 62, 73);
  fillGrid("fgGridHigh", 74, 89);
  fillGrid("fgGridAlt", 90, 93);
  renderAe20FingeringNote(72);
}


function stepFavoriteSlot(delta = 1) {
  const page = getActiveFavPage();
  if (!page || !Array.isArray(page.slots)) return false;
  const filled = [];
  page.slots.forEach((slot, idx) => {
    if (slot) filled.push({ slot, idx, padKey: `${page.id}:${idx}` });
  });
  if (!filled.length) return false;

  let curPos = filled.findIndex((x) => x.padKey === activeFavSlotKey);
  if (curPos === -1) curPos = delta >= 0 ? -1 : 0;
  const nextPos = ((curPos + delta) % filled.length + filled.length) % filled.length;
  const chosen = filled[nextPos];
  const defKey = getDefaultTransposeForScene(chosen.slot.name);

  activeFavSlotKey = chosen.padKey;
  lastTriggeredFavKey = chosen.padKey;
  sendProgramChange({
    msb: chosen.slot.msb,
    lsb: chosen.slot.lsb,
    pc: chosen.slot.pc,
    slotLabel: chosen.slot.slotLabel,
    name: chosen.slot.name
  });
  renderFavorites();
  showToast(`🦶 Favorite #${chosen.idx + 1} → ${chosen.slot.name} (Key ${defKey.key})`);
  return true;
}

export { AE20_QUICK_TONES, FACTORY_PRESETS, calcUserSceneMidi, clampMidi7, customPatches, extraPerfBtns, favGroupView, findFactoryTone, fitFavoriteGridToViewport, getActiveFavPage, getPresetByCatAndNo, getUserSceneName, initAe20FingeringVisualizer, initAllScenesBrowser, initExtraPerfButtons, initFavGridAutoFitObserver, initFavorites, initMixerConsole, initSceneEditor, loadFavoritesState, onEditorAssignSysEx, onEditorCommonSysEx, onEditorPartRxSysEx, onEditorPartSysEx, populateUserNumDropdown, pushFullEditorToAe20, readFullSceneFromAe20, renderAe20FingeringNote, renderAllScenes, renderEditorCommonUI, renderEditorPartsUI, renderEditorS1S2UI, renderExtraPerfButtons, renderFavorites, renderLibrary, renderMixerConsole, renderPerformMixerDock, saveFavoritesState, saveUserSceneNames, scheduleAutoEditorSync, stepFavoriteSlot, syncU05MidiMode, triggerExtraPerfButton, userSceneNames };
