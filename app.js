// ============================================================================
// AE-20 Live Stage & Studio Suite — Offline-First PWA
// Bank U05 (U05-01 – U05-18): MSB=85 (0x55), LSB=1 (0x01), PC=72..89 (0-based)
// ============================================================================

const SCENES_U05 = [
  { uSlot: "U05-01", idx: 200, msb: 85, lsb: 1, pc: 72, name: "01 Lead Alto Sax",  s1: "Transpose +12 (+1 Octave)", s2: "เปิด/ปิด Part 2 (Matt Flute)", parts: ["[ROM] Alto Sax", "[EXP] Matt Flute"], svd: [[0x59,0x42,0x02,100,0,0,0],[0x47,0x08,0x17,25,0,0,0]] },
  { uSlot: "U05-02", idx: 201, msb: 85, lsb: 1, pc: 73, name: "02 Warm Tenor",     s1: "เปิด/ปิด Part 2 (Pad อุ่น -1 Oct)", s2: "บูสต์ Reverb (+35)", parts: ["[ROM] Tenor Sax", "[EXP] P5 Ethrl Pad (-1 Oct)"], svd: [[0x59,0x42,0x40,100,0,0,0],[0x47,0x08,0x4A,28,0,-12,0]] },
  { uSlot: "U05-03", idx: 202, msb: 85, lsb: 1, pc: 74, name: "03 Smooth Sopran",  s1: "เปิด/ปิด Part 2 (Two Flutes)", s2: "บูสต์ Chorus / Delay", parts: ["[EXP] Alto Sax Vib (+1 Oct)", "[EXP] Two Flutes"], svd: [[0x47,0x08,0x1C,95,0,12,0],[0x47,0x08,0x16,30,0,12,0]] },
  { uSlot: "U05-04", idx: 203, msb: 85, lsb: 1, pc: 75, name: "04 Bari Punch",     s1: "Transpose -12 (-1 Octave)", s2: "เปิด/ปิด Part 2 (Tenor -1 Oct)", parts: ["[ROM] Baritone Sax", "[ROM] Tenor Sax (-1 Oct)"], svd: [[0x59,0x42,0x41,100,0,0,0],[0x59,0x42,0x40,45,0,-12,0]] },
  { uSlot: "U05-05", idx: 204, msb: 85, lsb: 1, pc: 76, name: "05 Funk 4-Horn",    s1: "เปิด/ปิด P2+P4 (โซโล่ ↔ เต็มวง)", s2: "เปิด/ปิด P3 (Tenor -1 Oct)", parts: ["[ROM] Alto Sax", "[ROM] Trumpet", "[ROM] Tenor (-1)", "[ROM] Trombone (-1)"], svd: [[0x59,0x42,0x02,95,-15,0,0],[0x47,0x49,0x06,85,15,0,0],[0x59,0x42,0x40,80,-30,-12,0],[0x47,0x49,0x07,80,30,-12,0]] },
  { uSlot: "U05-06", idx: 205, msb: 85, lsb: 1, pc: 77, name: "06 Pop Latin Brs",  s1: "เปิด/ปิด P3+P4 (Trombone + Saxes)", s2: "Transpose +12 (+1 Octave)", parts: ["[ROM] Trumpet (-5c)", "[EXP] D-50 Brass (+5c)", "[ROM] Trombone", "[EXP] Full Saxes"], svd: [[0x47,0x49,0x06,95,-20,0,-5],[0x47,0x08,0x0E,95,20,0,5],[0x47,0x49,0x07,85,0,-12,0],[0x47,0x08,0x1B,65,0,0,0]] },
  { uSlot: "U05-07", idx: 206, msb: 85, lsb: 1, pc: 78, name: "07 Mellow Flugel",  s1: "เปิด/ปิด Part 2 (Soft Analog)", s2: "บูสต์ Reverb (Large Hall)", parts: ["[EXP] Winter Hrn&Hrp", "[EXP] Soft Analog (-1 Oct)"], svd: [[0x47,0x08,0x40,100,0,0,0],[0x47,0x08,0x3C,45,0,-12,0]] },
  { uSlot: "U05-08", idx: 207, msb: 85, lsb: 1, pc: 79, name: "08 Oct Brass Rif",  s1: "เปิด/ปิด P1 (Trumpet +1 Oct)", s2: "เปิด/ปิด P3 (Brass Bass -1 Oct)", parts: ["[ROM] Trumpet (+1)", "[ROM] Brass Ens", "[EXP] Brass Bs/Mod (-1)"], svd: [[0x47,0x49,0x06,85,-15,12,0],[0x59,0x42,0x1F,100,0,0,0],[0x47,0x09,0x1A,85,15,-12,0]] },
  { uSlot: "U05-09", idx: 208, msb: 85, lsb: 1, pc: 80, name: "09 EWI Fusion Ld",  s1: "เปิด/ปิด P2 (PROGnosis -1 Oct)", s2: "เปิด/ปิด Portamento (เสียงเลื้อย)", parts: ["[EXP] 70s Synchro Lead", "[EXP] PROGnosis (-1)", "[EXP] Square&Clarinet"], svd: [[0x47,0x08,0x0A,100,0,0,0],[0x47,0x08,0x25,75,0,-12,0],[0x47,0x08,0x14,40,0,0,0]] },
  { uSlot: "U05-10", idx: 209, msb: 85, lsb: 1, pc: 81, name: "10 80s City Pop",   s1: "เปิด/ปิด P3 (FM Solstice Bell)", s2: "เปิด/ปิด P4 (Sub Bass -1 Oct)", parts: ["[EXP] Juno Saw (-7c)", "[EXP] JP String (+7c)", "[EXP] FM Bell (+1)", "[EXP] Sub Bass (-1)"], svd: [[0x47,0x08,0x11,90,-25,0,-7],[0x47,0x08,0x10,90,25,0,7],[0x47,0x08,0x44,45,0,12,0],[0x47,0x09,0x13,55,0,-12,0]] },
  { uSlot: "U05-11", idx: 210, msb: 85, lsb: 1, pc: 82, name: "11 Rock Gtr Lead",  s1: "เปิด/ปิด Portamento (Slide)", s2: "Transpose +12 (+1 Octave)", parts: ["[EXP] Grindhouse Lead", "[EXP] Tonebender", "[EXP] Ladder Bass (-1)"], svd: [[0x47,0x08,0x1F,100,0,0,0],[0x47,0x08,0x28,75,0,0,0],[0x47,0x08,0x13,55,0,-12,0]] },
  { uSlot: "U05-12", idx: 211, msb: 85, lsb: 1, pc: 83, name: "12 Vocal Synth L",  s1: "เปิด/ปิด P2+P3 (Vox + Strings)", s2: "เปิด/ปิด Portamento (35)", parts: ["[EXP] Honeybee Lead", "[EXP] Wavetable Vox (+1)", "[EXP] Space String"], svd: [[0x47,0x08,0x2B,100,0,0,0],[0x47,0x08,0x56,50,0,12,0],[0x47,0x08,0x38,40,0,0,0]] },
  { uSlot: "U05-13", idx: 212, msb: 85, lsb: 1, pc: 84, name: "13 Bossa Flute",    s1: "เปิด/ปิด Part 2 (Two Flutes -1)", s2: "Transpose +12 (+1 Octave)", parts: ["[ROM] Concert Flute", "[EXP] Two Flutes (-1 Oct)"], svd: [[0x59,0x42,0x09,100,0,0,0],[0x47,0x08,0x16,42,0,-12,0]] },
  { uSlot: "U05-14", idx: 213, msb: 85, lsb: 1, pc: 85, name: "14 Full Strings",   s1: "เปิด/ปิด P3+P4 (Cello + Majestic)", s2: "เปิด/ปิด P1 (Violin สูง)", parts: ["[ROM] Violin", "[ROM] Strings Ens", "[ROM] Cello (-1)", "[EXP] Majestic (-1)"], svd: [[0x47,0x48,0x72,95,-35,0,0],[0x59,0x42,0x44,85,35,0,0],[0x59,0x42,0x2C,90,-15,-12,0],[0x47,0x08,0x3B,65,15,-12,0]] },
  { uSlot: "U05-15", idx: 214, msb: 85, lsb: 1, pc: 86, name: "15 Horn + String",  s1: "เปิด/ปิด P2+P3 (Strings คลอหลัง)", s2: "บูสต์ Reverb (+35)", parts: ["[EXP] Oboe Vibrato", "[ROM] Strings Ens", "[EXP] Arctic Strings (-1)"], svd: [[0x47,0x08,0x15,100,0,0,0],[0x59,0x42,0x44,55,-45,0,0],[0x47,0x08,0x4B,55,45,-12,0]] },
  { uSlot: "U05-16", idx: 215, msb: 85, lsb: 1, pc: 87, name: "16 World Hybrid",   s1: "เปิด/ปิด P2 (Bass Clarinet -1)", s2: "เปิด/ปิด P3 (Wind Circles)", parts: ["[EXP] Oboe Vibrato", "[ROM] Bass Clarinet (-1)", "[EXP] Wind Circles"], svd: [[0x47,0x08,0x15,100,0,0,0],[0x59,0x42,0x14,60,0,-12,0],[0x47,0x08,0x48,35,0,0,0]] },
  { uSlot: "U05-17", idx: 216, msb: 85, lsb: 1, pc: 88, name: "17 80s JUMP OBXa",  s1: "เปิด/ปิด P4 (Calm 5th คู่ 5)", s2: "Transpose -12 (-1 Octave)", parts: ["[EXP] Stadium Saw (-10c)", "[EXP] VA Juno (+10c)", "[EXP] Dynamic Analog (-1)", "[EXP] Calm 5th (+7st)"], svd: [[0x47,0x08,0x6F,100,-35,0,-10],[0x47,0x08,0x05,100,35,0,10],[0x47,0x08,0x30,75,0,-12,0],[0x47,0x08,0x67,60,0,7,0]] },
  { uSlot: "U05-18", idx: 217, msb: 85, lsb: 1, pc: 89, name: "18 Dual Rock Gtr",  s1: "เปิด/ปิด P3+P4 (Lead ↔ Power Chord)", s2: "Transpose -12 (Drop Octave)", parts: ["[EXP] Grindhouse", "[EXP] Trailblazer (+8c)", "[EXP] 5th Tooth (+7st)", "[EXP] Edgy Riff (+1 Oct)"], svd: [[0x47,0x08,0x1F,100,-15,0,0],[0x47,0x08,0x27,85,15,0,8],[0x47,0x08,0x78,90,-30,7,0],[0x47,0x08,0x77,80,30,12,0]] }
];

const DEFAULT_SETLISTS = [
  {
    id: "band-a",
    name: "วง A (Main Band)",
    songs: [
      { song: "01. เพลงเปิดวง (Alto Lead)", sceneIdx: 0, note: "" },
      { song: "02. Funk Groove (4-Horn Section)", sceneIdx: 4, note: "" },
      { song: "03. 80s City Pop Night", sceneIdx: 9, note: "" },
      { song: "04. Ballad ซึ้งๆ (Warm Tenor)", sceneIdx: 1, note: "" },
      { song: "05. Bossa Nova Acoustic", sceneIdx: 12, note: "" },
      { song: "06. Van Halen - JUMP", sceneIdx: 16, note: "" },
      { song: "07. Rock Solo Finale", sceneIdx: 17, note: "" }
    ]
  },
  {
    id: "band-b",
    name: "วง B (Jazz / Acoustic)",
    songs: [
      { song: "01. Autumn Leaves (Warm Tenor)", sceneIdx: 1, note: "Key Gm • Swing" },
      { song: "02. Blue Bossa (Bossa Flute)", sceneIdx: 12, note: "Key Cm • Bossa" },
      { song: "03. Smooth Soprano Ballad", sceneIdx: 2, note: "เปิด S2 เพิ่ม Delay" },
      { song: "04. Mellow Flugelhorn", sceneIdx: 6, note: "" },
      { song: "05. Fusion EWI Solo", sceneIdx: 8, note: "" }
    ]
  },
  {
    id: "event-party",
    name: "งานอีเวนต์ / Pop Party",
    songs: [
      { song: "01. Intro Brass Fanfare", sceneIdx: 5, note: "" },
      { song: "02. Uptown Funk (Oct Brass)", sceneIdx: 7, note: "" },
      { song: "03. City Pop Medley", sceneIdx: 9, note: "" },
      { song: "04. Romantic Strings + Horn", sceneIdx: 14, note: "" },
      { song: "05. Finale JUMP 80s", sceneIdx: 16, note: "" }
    ]
  }
];

const STORAGE_KEYS = {
  LEGACY_SETLIST: "ae20_u05_setlist",
  STUDIO_DATA: "ae20_u05_studio_v2",
  MIDI_CONFIG: "ae20_u05_midi_config_v2",
  FAVORITES: "ae20_u05_favorites_v1",
  USER_SCENES: "ae20_u05_user_scenes_v1",
  CUSTOM_PATCHES: "ae20_u05_custom_patches_v1",
  EXTRA_BTNS: "ae20_u05_extra_btns_v1"
};

const DEFAULT_MIDI_CONFIG = {
  inputId: "__ALL__",
  outChannel: 1,        // 1..16
  ccTriggerMode: "high", // "high" (val >= 64) | "any" (0..127)
  omniMode: true,
  userBankMidiMode: "official", // "official" (LSB 0..11, PC 0..49) | "linear" (LSB 0..4, PC 0..127)
  mappings: {
    prevSong: { type: "cc", channel: 1, number: 102 },
    nextSong: { type: "cc", channel: 1, number: 103 },
    panic: null,
    resendPC: null,
    chordSolo: null,
    chordMaj: null,
    chordMin: null,
    chordDom7: null
  }
};

const MAPPING_ACTIONS = [
  { key: "nextSong", title: "Next Song (เพลงถัดไป)", desc: "เลื่อนไปยังเพลงถัดไปในเซ็ตลิสต์และส่ง PC เข้า AE-20 ทันที" },
  { key: "prevSong", title: "Prev Song (เพลงก่อนหน้า)", desc: "ย้อนกลับไปยังเพลงก่อนหน้าและส่ง PC เข้า AE-20 ทันที" },
  { key: "panic", title: "Panic (หยุดเสียงค้างทั้งหมด)", desc: "ส่ง All Notes Off (CC#123) ทุก Channel เพื่อหยุดเสียงค้าง" },
  { key: "resendPC", title: "Resend PC (ส่งคำสั่งเสียงซ้ำ)", desc: "ส่ง Bank Select + Program Change ของเพลงปัจจุบันซ้ำอีกครั้ง" },
  { key: "chordSolo", title: "Chord: Solo (ปิดประสาน)", desc: "ปิด Part 2–4 เหลือเสียงเมโลดี้เดี่ยว" },
  { key: "chordMaj", title: "Chord: Major (M)", desc: "เปิดประสาน 4 เสียงคอร์ด Major สดทันที" },
  { key: "chordMin", title: "Chord: minor (m)", desc: "เปิดประสาน 4 เสียงคอร์ด minor สดทันที" },
  { key: "chordDom7", title: "Chord: Dom7 (7)", desc: "เปิดประสาน 4 เสียงคอร์ด Dominant 7th สดทันที" }
];

// ============================================================================
// App State
// ============================================================================
let studioState = loadStudioState();
let midiConfig = loadMidiConfig();
let activeSongPos = 0;
let activeSectionPos = 0;

let midiAccess = null;
let selectedOut = null;
let learningAction = null;
let lastTriggerTime = {};
let midiLogs = [];
let rawSvdBuffer = null;

// Modal & Stage Performance states
let songModalMode = "add"; // "add" | "edit"
let editingSongPos = -1;
let modalSectionsDraft = [];
let setlistModalMode = "new"; // "new" | "rename"
let bpmTimer = null;
let activeBpm = 0;
let tapTimes = [];

// ============================================================================
// Persistence & Migration
// ============================================================================
function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function loadStudioState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.STUDIO_DATA);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && Array.isArray(parsed.setlists) && parsed.setlists.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn("Failed to parse studio state:", e);
  }

  // Backward compatibility: migrate legacy single setlist if present
  const initial = {
    activeSetlistId: DEFAULT_SETLISTS[0].id,
    setlists: clone(DEFAULT_SETLISTS)
  };

  try {
    const legacy = localStorage.getItem(STORAGE_KEYS.LEGACY_SETLIST);
    if (legacy) {
      const legacyArr = JSON.parse(legacy);
      if (Array.isArray(legacyArr) && legacyArr.length > 0) {
        initial.setlists[0].songs = legacyArr.map((item) => ({
          song: String(item.song || "Untitled"),
          sceneIdx: clampSceneIdx(item.sceneIdx),
          note: String(item.note || "")
        }));
      }
    }
  } catch (_) {}

  return initial;
}

function saveStudioState() {
  localStorage.setItem(STORAGE_KEYS.STUDIO_DATA, JSON.stringify(studioState));
  if (typeof scheduleCloudSyncPush === "function") scheduleCloudSyncPush();
}

function loadMidiConfig() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.MIDI_CONFIG);
    if (saved) {
      const parsed = JSON.parse(saved);
      const merged = {
        ...clone(DEFAULT_MIDI_CONFIG),
        ...parsed,
        mappings: {
          ...clone(DEFAULT_MIDI_CONFIG.mappings),
          ...(parsed.mappings || {})
        }
      };
      // Migrate old default CC#80/CC#81 (which collide with AE-20 S1/S2) to safe CC#102/CC#103
      if (
        merged.mappings.prevSong?.type === "cc" && merged.mappings.prevSong?.number === 80 &&
        merged.mappings.nextSong?.type === "cc" && merged.mappings.nextSong?.number === 81
      ) {
        merged.mappings.prevSong.number = 102;
        merged.mappings.nextSong.number = 103;
      }
      return merged;
    }
  } catch (e) {
    console.warn("Failed to parse MIDI config:", e);
  }
  return clone(DEFAULT_MIDI_CONFIG);
}

function saveMidiConfig() {
  localStorage.setItem(STORAGE_KEYS.MIDI_CONFIG, JSON.stringify(midiConfig));
}

function clampSceneIdx(idx) {
  const n = Number(idx);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(SCENES_U05.length - 1, Math.floor(n)));
}

function getActiveSetlist() {
  let sl = studioState.setlists.find((s) => s.id === studioState.activeSetlistId);
  if (!sl) {
    sl = studioState.setlists[0];
    studioState.activeSetlistId = sl.id;
  }
  return sl;
}

// ============================================================================
// Toast Helper
// ============================================================================
let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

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
      currentTranspose = autoKey.tr;
      if (typeof renderTransposeUI === "function") renderTransposeUI();
      clearTimeout(autoTransposeTimer);
      if (selectedOut) {
        autoTransposeTimer = setTimeout(() => {
          applyTranspose(autoKey.tr, true);
        }, 95);
      }
    }
  }
  if (!selectedOut || !scene) return;
  const chOffset = Math.max(0, Math.min(15, (midiConfig.outChannel || 1) - 1));
  selectedOut.send([0xB0 + chOffset, 0x00, scene.msb]);
  selectedOut.send([0xB0 + chOffset, 0x20, scene.lsb]);
  selectedOut.send([0xC0 + chOffset, scene.pc]);
  if (sysexEnabled && typeof requestAe20MasterFxLevels === "function") {
    setTimeout(() => requestAe20MasterFxLevels(), 90);
  }
  if (sysexEnabled && typeof scheduleAutoEditorSync === "function") {
    scheduleAutoEditorSync();
  }
}

function sendControlChange(cc, value) {
  if (!selectedOut) return;
  const chOffset = Math.max(0, Math.min(15, (midiConfig.outChannel || 1) - 1));
  const v = Math.max(0, Math.min(127, parseInt(value, 10) || 0));
  selectedOut.send([0xB0 + chOffset, cc & 0x7F, v]);
}

function sendPanic() {
  if (!selectedOut) {
    showToast("ยังไม่ได้เชื่อมต่อ MIDI Out");
    return;
  }
  for (let ch = 0; ch < 16; ch++) {
    selectedOut.send([0xB0 + ch, 123, 0]); // All Notes Off
    selectedOut.send([0xB0 + ch, 120, 0]); // All Sound Off
  }
  showToast("ส่งคำสั่ง Panic (All Notes Off) แล้ว");
}

// ============================================================================
// Rendering: Multiple Setlists & Stage Hero
// ============================================================================
function renderSetlistSelector() {
  const sel = document.getElementById("setlistSelect");
  sel.innerHTML = "";
  studioState.setlists.forEach((sl) => {
    const opt = document.createElement("option");
    opt.value = sl.id;
    opt.textContent = `${sl.name} (${sl.songs.length} เพลง)`;
    sel.appendChild(opt);
  });
  sel.value = getActiveSetlist().id;
  document.getElementById("btnDeleteSetlist").disabled = studioState.setlists.length <= 1;
}

function renderSetlist() {
  renderSetlistSelector();
  const activeSL = getActiveSetlist();
  const songs = activeSL.songs;

  if (activeSongPos >= songs.length) {
    activeSongPos = Math.max(0, songs.length - 1);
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
    div.className = "song-item" + (pos === activeSongPos ? " active" : "");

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

function stopVisualBpm() {
  if (bpmTimer) {
    clearInterval(bpmTimer);
    bpmTimer = null;
  }
  const dot = document.getElementById("bpmDot");
  if (dot) dot.classList.remove("flash");
}

function startVisualBpm(bpm) {
  stopVisualBpm();
  const cleanBpm = Math.max(40, Math.min(240, Math.round(Number(bpm) || 0)));
  if (!cleanBpm) {
    activeBpm = 0;
    document.getElementById("heroBpmLabel").textContent = "Tap BPM";
    return;
  }
  activeBpm = cleanBpm;
  document.getElementById("heroBpmLabel").textContent = `${cleanBpm} BPM`;
  const dot = document.getElementById("bpmDot");
  const intervalMs = Math.round(60000 / cleanBpm);
  const pulse = () => {
    if (!dot) return;
    dot.classList.add("flash");
    setTimeout(() => dot.classList.remove("flash"), Math.min(130, intervalMs * 0.35));
  };
  pulse();
  bpmTimer = setInterval(pulse, intervalMs);
}

function handleTapTempo() {
  const now = performance.now();
  if (tapTimes.length && now - tapTimes[tapTimes.length - 1] > 2000) {
    tapTimes = [];
  }
  tapTimes.push(now);
  if (tapTimes.length > 5) tapTimes.shift();

  if (tapTimes.length >= 2) {
    let sum = 0;
    for (let i = 1; i < tapTimes.length; i++) sum += tapTimes[i] - tapTimes[i - 1];
    const avgMs = sum / (tapTimes.length - 1);
    const bpm = Math.round(60000 / avgMs);
    if (bpm >= 40 && bpm <= 240) {
      startVisualBpm(bpm);
    }
  } else if (activeBpm > 0) {
    // Single tap while running stops visual flash
    stopVisualBpm();
    document.getElementById("heroBpmLabel").textContent = `${activeBpm} BPM (หยุด)`;
  }
}

function selectSong(pos, triggerMidi = true, sectionIdx = 0) {
  const songs = getActiveSetlist().songs;
  if (!songs.length) return;
  const clamped = Math.max(0, Math.min(songs.length - 1, pos));
  activeSongPos = clamped;
  const sections = getSongSections(songs[clamped]);
  activeSectionPos = Math.max(0, Math.min(sections.length - 1, sectionIdx));

  const sc = resolveSceneRef(sections[activeSectionPos].sceneRef);
  if (triggerMidi) {
    sendProgramChange(sc);
  }

  // Sync visual BPM indicator if song has BPM
  const songBpm = parseInt(songs[clamped].bpm, 10) || 0;
  if (songBpm >= 40 && songBpm <= 240) {
    startVisualBpm(songBpm);
  } else {
    stopVisualBpm();
    activeBpm = 0;
    const lbl = document.getElementById("heroBpmLabel");
    if (lbl) lbl.textContent = "Tap BPM";
  }

  renderSetlist();
}

function selectSection(secIdx, triggerMidi = true) {
  const songs = getActiveSetlist().songs;
  if (!songs.length) return;
  const sections = getSongSections(songs[activeSongPos]);
  activeSectionPos = Math.max(0, Math.min(sections.length - 1, secIdx));
  const sc = resolveSceneRef(sections[activeSectionPos].sceneRef);
  if (triggerMidi) {
    sendProgramChange(sc);
  }
  updateHero();
}

// KeyStage-style smart NEXT / PREV: steps through sections first, then next/prev song
function stepNext() {
  const songs = getActiveSetlist().songs;
  if (!songs.length) return;
  const sections = getSongSections(songs[activeSongPos]);
  if (activeSectionPos < sections.length - 1) {
    selectSection(activeSectionPos + 1, true);
    showToast(`▶ ท่อนถัดไป: ${sections[activeSectionPos].label}`);
  } else if (activeSongPos < songs.length - 1) {
    selectSong(activeSongPos + 1, true, 0);
    showToast(`▶ เพลงถัดไป: ${songs[activeSongPos].song}`);
  }
}

function stepPrev() {
  const songs = getActiveSetlist().songs;
  if (!songs.length) return;
  if (activeSectionPos > 0) {
    const sections = getSongSections(songs[activeSongPos]);
    selectSection(activeSectionPos - 1, true);
    showToast(`◀ ท่อนก่อนหน้า: ${sections[activeSectionPos].label}`);
  } else if (activeSongPos > 0) {
    const prevSections = getSongSections(songs[activeSongPos - 1]);
    selectSong(activeSongPos - 1, true, prevSections.length - 1);
    showToast(`◀ เพลงก่อนหน้า: ${songs[activeSongPos].song}`);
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

  const item = songs[activeSongPos];
  const sections = getSongSections(item);
  if (activeSectionPos >= sections.length) activeSectionPos = 0;
  const curSec = sections[activeSectionPos];
  const sc = resolveSceneRef(curSec.sceneRef);

  document.getElementById("heroSlotBadge").textContent = sc.slotLabel;
  document.getElementById("heroSetlistBadge").textContent = `${activeSL.name} • เพลง ${activeSongPos + 1} / ${songs.length}`;
  document.getElementById("heroSongTitle").textContent = item.song;
  document.getElementById("heroSceneTitle").textContent = `ท่อน [${curSec.label}] • Scene: ${sc.name}`;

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
    btn.className = "section-btn" + (idx === activeSectionPos ? " active" : "");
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

  const isFirst = activeSongPos <= 0 && activeSectionPos <= 0;
  const isLast = activeSongPos >= songs.length - 1 && activeSectionPos >= sections.length - 1;
  document.getElementById("btnPrevSong").disabled = isFirst;
  document.getElementById("btnNextSong").disabled = isLast;
}

function moveSong(pos, dir) {
  const songs = getActiveSetlist().songs;
  const target = pos + dir;
  if (target < 0 || target >= songs.length) return;
  [songs[pos], songs[target]] = [songs[target], songs[pos]];
  if (activeSongPos === pos) activeSongPos = target;
  else if (activeSongPos === target) activeSongPos = pos;
  saveStudioState();
  renderSetlist();
}

function deleteSong(pos) {
  const songs = getActiveSetlist().songs;
  if (!songs.length) return;
  songs.splice(pos, 1);
  if (activeSongPos >= songs.length) activeSongPos = Math.max(0, songs.length - 1);
  activeSectionPos = 0;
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
  modalSectionsDraft.forEach((sec, idx) => {
    const row = document.createElement("div");
    row.className = "modal-section-row";
    row.innerHTML = `
      <input type="text" class="sec-label-in" value="" placeholder="ชื่อท่อน เช่น Verse / Solo" />
      <select class="sec-scene-sel">${buildSceneOptionsHtml(sec.sceneRef)}</select>
      <button type="button" class="icon-btn danger" ${modalSectionsDraft.length <= 1 ? "disabled" : ""} title="ลบท่อนนี้">✕</button>
    `;
    const labelIn = row.querySelector(".sec-label-in");
    const sceneSel = row.querySelector(".sec-scene-sel");
    const delBtn = row.querySelector("button");

    labelIn.value = sec.label;
    labelIn.oninput = (e) => { modalSectionsDraft[idx].label = e.target.value; };
    sceneSel.onchange = (e) => { modalSectionsDraft[idx].sceneRef = e.target.value; };
    delBtn.onclick = () => {
      if (modalSectionsDraft.length <= 1) return;
      modalSectionsDraft.splice(idx, 1);
      renderModalSectionsEditor();
    };
    box.appendChild(row);
  });
}

function openSongModal(mode, pos = -1) {
  songModalMode = mode;
  editingSongPos = pos;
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
    modalSectionsDraft = clone(getSongSections(song));
  } else {
    const nextNum = String(getActiveSetlist().songs.length + 1).padStart(2, "0");
    titleEl.textContent = "เพิ่มเพลงใหม่ในเซ็ตลิสต์";
    nameInput.value = `${nextNum}. `;
    bpmInput.value = "";
    noteInput.value = "";
    modalSectionsDraft = [{ label: "Main", sceneRef: "u05:0" }];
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
  const sections = modalSectionsDraft.map((s, i) => ({
    label: (s.label || "").trim() || `ท่อน ${i + 1}`,
    sceneRef: s.sceneRef || "u05:0"
  }));

  // Keep sceneIdx synced if first section is u05 for backward compatibility
  const firstRef = sections[0].sceneRef;
  const sceneIdx = firstRef.startsWith("u05:") ? clampSceneIdx(firstRef.split(":")[1]) : 0;
  const songs = getActiveSetlist().songs;

  const songObj = { song: name, sceneIdx, bpm, note, sections };

  if (songModalMode === "edit" && editingSongPos >= 0 && songs[editingSongPos]) {
    songs[editingSongPos] = songObj;
    saveStudioState();
    closeSongModal();
    selectSong(editingSongPos, editingSongPos === activeSongPos, 0);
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
  setlistModalMode = mode;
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

  if (setlistModalMode === "rename") {
    getActiveSetlist().name = name;
    saveStudioState();
    closeSetlistModal();
    renderSetlist();
    showToast(`เปลี่ยนชื่อเป็น "${name}" แล้ว`);
  } else {
    const newId = "set-" + Date.now();
    studioState.setlists.push({
      id: newId,
      name,
      songs: [
        { song: "01. เพลงเปิดเซ็ต (Alto Lead)", sceneIdx: 0, note: "" }
      ]
    });
    studioState.activeSetlistId = newId;
    activeSongPos = 0;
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
  const payload = {
    app: "AE-20 Live Stage & Studio Suite",
    version: 3,
    exportedAt: new Date().toISOString(),
    activeSetlistId: studioState.activeSetlistId,
    setlists: studioState.setlists,
    favorites: favoritesState,
    midiConfig
  };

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
        studioState.setlists = sanitized;
        studioState.activeSetlistId = sanitized[0].id;
      } else {
        sanitized.forEach((sl, idx) => {
          const exists = studioState.setlists.some((x) => x.id === sl.id);
          if (exists) sl.id = `${sl.id}-${Date.now()}-${idx}`;
          studioState.setlists.push(sl);
        });
        studioState.activeSetlistId = sanitized[0].id;
      }

      // Optionally restore Favorites if included
      if (parsed.favorites && Array.isArray(parsed.favorites.pages) && parsed.favorites.pages.length > 0) {
        if (confirm("ไฟล์นี้มีข้อมูลหน้า Favorite เสียงด้วย ต้องการนำเข้า Favorite หรือไม่?")) {
          favoritesState = parsed.favorites;
          saveFavoritesState();
          renderFavorites();
        }
      }

      // Optionally restore MIDI mappings if included
      if (parsed.midiConfig && parsed.midiConfig.mappings) {
        if (confirm("ไฟล์นี้มีการตั้งค่าแป้นเหยียบ MIDI ด้วย ต้องการนำเข้าการตั้งค่าแป้นเหยียบหรือไม่?")) {
          midiConfig = {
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

      activeSongPos = 0;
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
      <div style="font-size:15.5px; font-weight:600; margin-bottom:6px;">${sc.name}</div>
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
// MIDI Foot Controller Mapping & MIDI Learn
// ============================================================================
const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
function formatNoteName(num) {
  const octave = Math.floor(num / 12) - 1;
  return `${NOTE_NAMES[num % 12]}${octave} (${num})`;
}

function formatMappingLabel(m) {
  if (!m) return "ยังไม่กำหนด";
  const chText = midiConfig.omniMode ? "Any Ch" : `Ch ${m.channel}`;
  if (m.type === "cc") return `${chText} • CC #${m.number}`;
  if (m.type === "pc") return `${chText} • PC #${m.number}`;
  if (m.type === "note") return `${chText} • Note ${formatNoteName(m.number)}`;
  return "ไม่ทราบค่า";
}

function renderStagePedalSummary() {
  const box = document.getElementById("stagePedalSummary");
  if (!box) return;
  const items = [
    { label: "PREV", m: midiConfig.mappings.prevSong },
    { label: "NEXT", m: midiConfig.mappings.nextSong },
    { label: "PANIC", m: midiConfig.mappings.panic }
  ];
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
  chSel.value = String(midiConfig.outChannel || 1);
  document.getElementById("ccTriggerMode").value = midiConfig.ccTriggerMode || "high";
  document.getElementById("midiOmniCheck").checked = !!midiConfig.omniMode;
  const ubModeSel = document.getElementById("userBankMidiMode");
  if (ubModeSel) ubModeSel.value = midiConfig.userBankMidiMode || "official";

  // Mapping Cards
  const list = document.getElementById("midiMappingList");
  list.innerHTML = "";

  MAPPING_ACTIONS.forEach((act) => {
    const m = midiConfig.mappings[act.key];
    const isLearning = learningAction === act.key;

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
      if (!midiAccess) {
        initMIDI().then(() => startMidiLearn(act.key));
        return;
      }
      if (learningAction === act.key) {
        learningAction = null;
        renderMidiSettings();
      } else {
        startMidiLearn(act.key);
      }
    };

    card.querySelector(`[data-clear="${act.key}"]`).onclick = () => {
      midiConfig.mappings[act.key] = null;
      saveMidiConfig();
      renderMidiSettings();
      renderStagePedalSummary();
      showToast(`ล้างการตั้งค่า ${act.title} แล้ว`);
    };

    list.appendChild(card);
  });

  renderStagePedalSummary();
}

function startMidiLearn(actionKey) {
  learningAction = actionKey;
  renderMidiSettings();
  const act = MAPPING_ACTIONS.find((a) => a.key === actionKey);
  showToast(`กำลังรอสัญญาณ MIDI Learn สำหรับ ${act ? act.title : actionKey}...`);
}

function appendMidiLog(portName, text) {
  const now = new Date();
  const timeStr = now.toTimeString().slice(0, 8);
  midiLogs.unshift({ time: timeStr, port: portName, text });
  if (midiLogs.length > 18) midiLogs.pop();

  const mon = document.getElementById("midiMonitor");
  if (!mon) return;
  mon.innerHTML = midiLogs
    .map(
      (l) => `
      <div class="midi-log-line">
        <span><span class="tag">${l.text}</span> <span style="color:#a1a1a6;">(${l.port})</span></span>
        <span class="time">${l.time}</span>
      </div>`
    )
    .join("");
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
  // (works even on Bluetooth MIDI / iPad / iPhone where port name may not contain "ae-20"!)
  const cmdRaw = status & 0xF0;
  if (cmdRaw === 0xB0 && (d1 === 2 || d1 === 11)) {
    liveBreathLevel = d2;
    liveNoteActive = d2 > 2;
  } else if (cmdRaw === 0xD0) {
    // Channel Pressure / Aftertouch (some AE-20 scenes send breath via Aftertouch)
    liveBreathLevel = d1;
    liveNoteActive = d1 > 2;
  } else if (cmdRaw === 0x90) {
    if (d2 > 0) {
      liveNoteActive = true;
      liveMidiNote = d1;
      if (liveBreathLevel < d2) liveBreathLevel = d2;
      if (typeof onSmartHarmonizerNote === "function") onSmartHarmonizerNote(d1);
      if (typeof onEwiRotatorNote === "function") onEwiRotatorNote(d1, d2);
      if (typeof updateLiveNoteDisplay === "function") updateLiveNoteDisplay(d1, true);
    } else {
      liveNoteActive = false;
      liveBreathLevel = 0;
      if (typeof updateLiveNoteDisplay === "function") updateLiveNoteDisplay(liveMidiNote, false);
    }
  } else if (cmdRaw === 0x80) {
    liveNoteActive = false;
    liveBreathLevel = 0;
    if (typeof updateLiveNoteDisplay === "function") updateLiveNoteDisplay(liveMidiNote, false);
  } else if (cmdRaw === 0xE0) {
    // Live Pitch Bend / Bite sensor (-1.0 .. +1.0)
    const raw14 = ((d2 & 0x7F) << 7) | (d1 & 0x7F);
    livePitchBendNorm = (raw14 - 8192) / 8192;
    if (typeof updateLiveBendDisplay === "function") updateLiveBendDisplay(livePitchBendNorm);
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
      if (sysexEnabled) {
        setTimeout(() => requestAe20SceneName(), 35);
        scheduleAutoEditorSync();
      }
    } else if (cmdRaw === 0xB0) {
      if (typeof detectS1S2FromCc === "function") {
        detectS1S2FromCc(d1, d2);
      }
    }
  }

  // Filter foot-controller messages by selected input port unless __ALL__
  if (midiConfig.inputId !== "__ALL__" && port.id !== midiConfig.inputId) {
    return;
  }

  const cmd = status & 0xF0;
  const ch = (status & 0x0F) + 1;

  // Ignore Real-Time / Clock / Active Sensing (0xF1+)
  if (status >= 0xF0) return;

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

  // If MIDI Learn is active, capture this message!
  if (learningAction) {
    // For CC in "high" mode, ignore release value 0 so pressing & releasing doesn't confuse
    if (msg.type === "cc" && midiConfig.ccTriggerMode === "high" && msg.value < 64) {
      return;
    }

    const actKey = learningAction;
    midiConfig.mappings[actKey] = {
      type: msg.type,
      channel: msg.channel,
      number: msg.number
    };
    learningAction = null;
    saveMidiConfig();
    renderMidiSettings();
    const act = MAPPING_ACTIONS.find((a) => a.key === actKey);
    showToast(`บันทึก ${act.title} → ${formatMappingLabel(midiConfig.mappings[actKey])}`);
    return;
  }

  // Otherwise check mapped actions
  const now = Date.now();
  for (const act of MAPPING_ACTIONS) {
    const m = midiConfig.mappings[act.key];
    if (!m) continue;
    if (m.type !== msg.type || m.number !== msg.number) continue;
    if (!midiConfig.omniMode && m.channel !== msg.channel) continue;

    // CC threshold check
    if (msg.type === "cc" && midiConfig.ccTriggerMode === "high" && msg.value < 64) {
      continue;
    }

    // 250ms debounce to prevent double-trigger from foot switches
    if (now - (lastTriggerTime[act.key] || 0) < 250) continue;
    lastTriggerTime[act.key] = now;

    executeMappedAction(act.key);
  }
}

function executeMappedAction(actionKey) {
  const songs = getActiveSetlist().songs;
  if (actionKey === "nextSong") {
    stepNext();
  } else if (actionKey === "prevSong") {
    stepPrev();
  } else if (actionKey === "panic") {
    sendPanic();
  } else if (actionKey === "resendPC") {
    if (songs[activeSongPos]) {
      const sections = getSongSections(songs[activeSongPos]);
      const sc = resolveSceneRef(sections[activeSectionPos]?.sceneRef);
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
let sysexEnabled = false;
let ae20DevId = 0x10; // Roland default Device ID (17 -> 0x10)
let liveAe20State = { msb: 85, lsb: null, pc: null, name: "", battery: null };
let scanAbortFlag = false;
let pendingNameResolver = null;

async function initMIDI(silent = false) {
  if (!navigator.requestMIDIAccess) {
    if (!silent) {
      alert("เบราว์เซอร์นี้ไม่รองรับ Web MIDI\n• บน Mac/PC: ใช้ Google Chrome หรือ Edge\n• บน iPad: ใช้ Web MIDI Browser หรือ Bluefy");
    }
    return;
  }
  try {
    try {
      midiAccess = await navigator.requestMIDIAccess({ sysex: true });
      sysexEnabled = true;
    } catch (_) {
      midiAccess = await navigator.requestMIDIAccess({ sysex: false });
      sysexEnabled = false;
    }
    refreshPorts();
    midiAccess.onstatechange = () => {
      const wasConnected = !!selectedOut;
      refreshPorts();
      if (!wasConnected && selectedOut) {
        showToast(`เชื่อมต่อ ${selectedOut.name} อัตโนมัติแล้ว`);
      }
    };
    if (!silent) {
      const sysexTag = sysexEnabled ? " (SysEx พร้อมอ่านชื่อจริง)" : " (MIDI ปกติ)";
      showToast(selectedOut ? `เชื่อมต่อ ${selectedOut.name}${sysexTag}` : `เชื่อมต่อ Web MIDI แล้ว${sysexTag}`);
    }
  } catch (err) {
    if (!silent) {
      alert("ไม่สามารถเข้าถึง MIDI ได้: " + err.message);
    }
  }
}

function refreshPorts() {
  if (!midiAccess) return;

  // MIDI Outputs — prioritize saved lastOutName, then AE-20 / Aerophone / Roland
  const outSel = document.getElementById("midiOutSelect");
  const prevOutId = outSel.value;
  outSel.innerHTML = '<option value="">-- เลือก MIDI Out --</option>';
  let aeId = "";
  let savedId = "";
  let firstId = "";

  midiAccess.outputs.forEach((out) => {
    const opt = document.createElement("option");
    opt.value = out.id;
    opt.textContent = out.name;
    outSel.appendChild(opt);
    if (!firstId) firstId = out.id;
    const name = out.name || "";
    const lower = name.toLowerCase();
    if (midiConfig.lastOutName && name === midiConfig.lastOutName) {
      savedId = out.id;
    }
    if (lower.includes("ae-20") || lower.includes("aerophone") || lower.includes("roland")) {
      aeId = out.id;
    }
  });

  if (prevOutId && midiAccess.outputs.has(prevOutId)) {
    outSel.value = prevOutId;
  } else if (savedId) {
    outSel.value = savedId;
  } else if (aeId) {
    outSel.value = aeId;
  } else if (firstId && midiAccess.outputs.size === 1) {
    outSel.value = firstId;
  }
  updateOut();

  // MIDI Inputs
  const inSel = document.getElementById("midiInSelect");
  inSel.innerHTML = '<option value="__ALL__">รับจากทุกอุปกรณ์ MIDI Input (แนะนำ)</option>';
  midiAccess.inputs.forEach((inp) => {
    const opt = document.createElement("option");
    opt.value = inp.id;
    opt.textContent = inp.name;
    inSel.appendChild(opt);
    inp.onmidimessage = (e) => handleMidiInputMessage(inp, e);
  });

  if (midiConfig.inputId !== "__ALL__" && midiAccess.inputs.has(midiConfig.inputId)) {
    inSel.value = midiConfig.inputId;
  } else {
    inSel.value = "__ALL__";
  }
}

function updateOut() {
  const id = document.getElementById("midiOutSelect").value;
  selectedOut = id && midiAccess ? midiAccess.outputs.get(id) : null;
  if (selectedOut && selectedOut.name) {
    midiConfig.lastOutName = selectedOut.name;
    saveMidiConfig();
  }
  document.getElementById("midiDot").classList.toggle("ok", !!selectedOut);
  const connBtn = document.getElementById("btnConnect");
  if (connBtn) connBtn.classList.toggle("connected", !!selectedOut);
  document.getElementById("midiText").textContent = selectedOut
    ? selectedOut.name.replace(/^Roland\s+/i, "")
    : "เชื่อมต่อ AE-20";
  const banner = document.getElementById("midiQuickBanner");
  if (banner) {
    banner.classList.toggle("hidden", !!selectedOut);
  }
  const liveBar = document.getElementById("ae20LiveBar");
  if (liveBar) {
    liveBar.classList.toggle("hidden", !selectedOut);
  }
  if (typeof renderMiniHud === "function") {
    renderMiniHud();
  }
  if (selectedOut && sysexEnabled) {
    enableAe20LiveSync();
  } else if (selectedOut) {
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
  if (!selectedOut || !sysexEnabled) return false;
  const payload = [...addr4, ...size4];
  const sum = rolandChecksum(payload);
  selectedOut.send([0xF0, 0x41, ae20DevId, 0x00, 0x00, 0x00, 0x7D, 0x11, ...payload, sum, 0xF7]);
  return true;
}

function sendAe20DT1(addr4, dataBytes) {
  if (!selectedOut || !sysexEnabled) return false;
  const payload = [...addr4, ...dataBytes];
  const sum = rolandChecksum(payload);
  selectedOut.send([0xF0, 0x41, ae20DevId, 0x00, 0x00, 0x00, 0x7D, 0x12, ...payload, sum, 0xF7]);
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
  if (!selectedOut || !sysexEnabled) return;
  sendAe20RQ1([0x01, 0x00, 0x72, 0x00], [0x00, 0x00, 0x00, 0x03]); // Reverb
  setTimeout(() => sendAe20RQ1([0x01, 0x00, 0x71, 0x00], [0x00, 0x00, 0x00, 0x03]), 35); // Delay
  setTimeout(() => sendAe20RQ1([0x01, 0x00, 0x70, 0x00], [0x00, 0x00, 0x00, 0x03]), 70); // Chorus
}

function enableAe20LiveSync() {
  if (!selectedOut || !sysexEnabled) return;
  // Turn ON Transmit Edit Data (00 10 00 07 = 1) so AE-20 pushes live changes
  sendAe20DT1([0x00, 0x10, 0x00, 0x07], [0x01]);
  setTimeout(() => requestAe20Setup(), 40);
  setTimeout(() => requestAe20SceneName(), 110);
  setTimeout(() => sendAe20RQ1([0x00, 0x00, 0x00, 0x77], [0x00, 0x00, 0x00, 0x01]), 170);
  setTimeout(() => requestAe20MasterFxLevels(), 230);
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
    if (editorState.parts[partIdx]) {
      editorState.parts[partIdx].xfLow = clampMidi7(dataBytes[0]);
      editorState.parts[partIdx].xfUp = clampMidi7(dataBytes[1]);
      editorState.parts[partIdx].xfFadeLow = clampMidi7(dataBytes[2]);
      editorState.parts[partIdx].xfFadeUp = clampMidi7(dataBytes[3]);
      editorState.parts[partIdx].xfPos = clampMidi7(dataBytes[4]);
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
  if (!selectedOut) {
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
  if (!selectedOut) {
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

  scanAbortFlag = false;
  const statusBar = document.getElementById("scanStatusBar");
  const statusText = document.getElementById("scanStatusText");
  statusBar.classList.remove("hidden");

  let updated = 0;
  for (let i = 0; i < targets.length; i++) {
    if (scanAbortFlag) break;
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
    scanAbortFlag
      ? `หยุดสแกนแล้ว (อัปเดตไป ${updated} เสียง)`
      : `สแกน ${labelDesc} สำเร็จ! อ่านชื่อจริงจากเครื่องได้ ${updated} เสียง`
  );
}

// ============================================================================
// .SVD Patcher Logic (Exact Bank U05 Binary Patcher)
// ============================================================================
function setupSvdPatcher() {
  const dropzone = document.getElementById("svdDropzone");
  const fileInput = document.getElementById("svdFileInput");

  dropzone.onclick = () => fileInput.click();
  dropzone.ondragover = (e) => { e.preventDefault(); dropzone.classList.add("dragover"); };
  dropzone.ondragleave = () => dropzone.classList.remove("dragover");
  dropzone.ondrop = (e) => {
    e.preventDefault();
    dropzone.classList.remove("dragover");
    if (e.dataTransfer.files.length) loadSvd(e.dataTransfer.files[0]);
  };
  fileInput.onchange = (e) => {
    if (e.target.files.length) loadSvd(e.target.files[0]);
  };

  function loadSvd(file) {
    const r = new FileReader();
    r.onload = (ev) => {
      rawSvdBuffer = new Uint8Array(ev.target.result);
      document.getElementById("svdFileLabel").textContent =
        `พร้อมแพตช์: ${file.name} (${rawSvdBuffer.length.toLocaleString()} bytes)`;
      document.getElementById("btnGenerateSvd").disabled = false;
    };
    r.readAsArrayBuffer(file);
  }

  document.getElementById("btnGenerateSvd").onclick = () => {
    if (!rawSvdBuffer || rawSvdBuffer.length < 2679920) {
      alert("กรุณาเลือกไฟล์ AE-20_BKUP@.SVD ขนาด 2.68 MB");
      return;
    }
    const data = new Uint8Array(rawSvdBuffer);
    const baseRec = 0x40;
    const recLen = 0xB0C;
    // Use pristine INIT SCENE record at idx 200 (U05-01) or fallback to idx 48
    const tplOff = baseRec + 200 * recLen;
    const initTemplate = data.slice(tplOff, tplOff + recLen);

    SCENES_U05.forEach((sc, i) => {
      const off = baseRec + (200 + i) * recLen;
      const rec = new Uint8Array(initTemplate);
      const padded = sc.name.padEnd(16, " ").slice(0, 16);
      for (let c = 0; c < 16; c++) rec[c] = padded.charCodeAt(c);
      for (let p = 0; p < 4; p++) {
        const poff = 0x618 + p * 0x64;
        if (p < sc.svd.length) {
          const [msb, lsb, pc, vol, pan, coarse, fine] = sc.svd[p];
          rec[poff + 1] = 1;
          rec[poff + 2] = msb;
          rec[poff + 3] = lsb;
          rec[poff + 4] = pc;
          rec[poff + 5] = vol;
          rec[poff + 6] = pan & 0xFF;
          rec[poff + 7] = 64 + coarse;
          rec[poff + 8] = 64 + fine;
        } else {
          rec[poff + 1] = 0;
          rec[poff + 5] = 0;
        }
      }
      data.set(rec, off);
    });

    const blob = new Blob([data], { type: "application/octet-stream" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "AE-20_18SCENES_U05.SVD";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    const con = document.getElementById("svdConsole");
    con.classList.remove("hidden");
    con.textContent =
      "สร้างไฟล์ AE-20_18SCENES_U05.SVD สำเร็จ!\nนำไป Restore ลงเครื่องแล้วเลือก Bank U05 (U05-01 – U05-18) ได้ทันที";
    showToast("ดาวน์โหลด AE-20_18SCENES_U05.SVD สำเร็จ");
  };
}

// ============================================================================
// PWA Service Worker & Offline Status
// ============================================================================
function initPWA() {
  const pill = document.getElementById("pwaStatusPill");

  function updateOnlineBadge() {
    if (!navigator.onLine) {
      pill.textContent = "โหมด Offline";
      pill.classList.remove("hidden");
      pill.classList.add("offline");
    } else if (pill.dataset.swReady === "1") {
      pill.textContent = "Offline Ready";
      pill.classList.remove("hidden", "offline");
    }
  }

  window.addEventListener("online", updateOnlineBadge);
  window.addEventListener("offline", updateOnlineBadge);

  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.protocol === "http:")) {
    navigator.serviceWorker
      .register("./service-worker.js")
      .then(() => {
        pill.dataset.swReady = "1";
        updateOnlineBadge();
      })
      .catch((err) => console.warn("SW registration failed:", err));
  } else {
    updateOnlineBadge();
  }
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
      if (v !== "midi" && learningAction) {
        learningAction = null;
        renderMidiSettings();
      }
      // Auto-sync Scene Editor in real time when opening Editor tab
      if (v === "editor" && selectedOut && sysexEnabled) {
        scheduleAutoEditorSync();
      }
    };
  });

  // MIDI Header Controls
  document.getElementById("btnConnect").onclick = initMIDI;
  document.getElementById("midiOutSelect").onchange = updateOut;
  document.getElementById("btnPanic").onclick = sendPanic;

  // Multiple Setlists Controls
  document.getElementById("setlistSelect").onchange = (e) => {
    studioState.activeSetlistId = e.target.value;
    activeSongPos = 0;
    saveStudioState();
    renderSetlist();
    showToast(`สลับเป็นเซ็ตลิสต์: ${getActiveSetlist().name}`);
  };

  document.getElementById("btnNewSetlist").onclick = () => openSetlistModal("new");
  document.getElementById("btnRenameSetlist").onclick = () => openSetlistModal("rename");

  document.getElementById("btnDeleteSetlist").onclick = () => {
    if (studioState.setlists.length <= 1) return;
    const active = getActiveSetlist();
    if (!confirm(`ต้องการลบเซ็ตลิสต์ "${active.name}" ใช่หรือไม่?`)) return;
    studioState.setlists = studioState.setlists.filter((s) => s.id !== active.id);
    studioState.activeSetlistId = studioState.setlists[0].id;
    activeSongPos = 0;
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
    if (getActiveSetlist().songs.length) openSongModal("edit", activeSongPos);
  };

  document.getElementById("btnResetSetlist").onclick = () => {
    if (!confirm("รีเซ็ตเซ็ตลิสต์ทั้งหมดกลับเป็นค่าเริ่มต้น?")) return;
    studioState = {
      activeSetlistId: DEFAULT_SETLISTS[0].id,
      setlists: clone(DEFAULT_SETLISTS)
    };
    activeSongPos = 0;
    saveStudioState();
    renderSetlist();
    showToast("รีเซ็ตเซ็ตลิสต์เป็นค่าเริ่มต้นแล้ว");
  };

  // Stage Hero Navigation (KeyStage-style Section → Song stepping)
  document.getElementById("btnPrevSong").onclick = stepPrev;
  document.getElementById("btnNextSong").onclick = stepNext;
  document.getElementById("btnResendPC").onclick = () => {
    const songs = getActiveSetlist().songs;
    if (!songs[activeSongPos]) return;
    const sections = getSongSections(songs[activeSongPos]);
    const sc = resolveSceneRef(sections[activeSectionPos]?.sceneRef);
    sendProgramChange(sc);
    showToast(`ส่งคำสั่ง ${sc.slotLabel} (${sc.name}) ซ้ำแล้ว`);
  };

  // Visual Tap Tempo BPM
  document.getElementById("btnTapTempo").onclick = handleTapTempo;

  // Quick Add Section button on Stage Hero
  document.getElementById("btnQuickAddSection").onclick = () => {
    const songs = getActiveSetlist().songs;
    if (!songs.length) {
      openSongModal("add");
      return;
    }
    openSongModal("edit", activeSongPos);
    const presetLabels = ["Intro", "Verse", "Chorus", "Solo", "Bridge", "Outro"];
    const nextLabel = presetLabels[modalSectionsDraft.length] || `ท่อน ${modalSectionsDraft.length + 1}`;
    modalSectionsDraft.push({ label: nextLabel, sceneRef: "u05:0" });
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
    const defaults = { 7: 100, 91: 40, 93: 20, 74: 64, 5: 0 };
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
    if (!selectedOut) { showToast("ยังไม่ได้เชื่อมต่อ AE-20"); return; }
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
    const nextLabel = presetLabels[modalSectionsDraft.length] || `ท่อน ${modalSectionsDraft.length + 1}`;
    modalSectionsDraft.push({ label: nextLabel, sceneRef: "u05:0" });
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
    midiConfig.inputId = e.target.value;
    saveMidiConfig();
  };

  document.getElementById("midiOutChannel").onchange = (e) => {
    midiConfig.outChannel = parseInt(e.target.value, 10) || 1;
    saveMidiConfig();
    showToast(`ตั้งค่า MIDI Out เป็น Channel ${midiConfig.outChannel}`);
  };

  document.getElementById("ccTriggerMode").onchange = (e) => {
    midiConfig.ccTriggerMode = e.target.value;
    saveMidiConfig();
  };

  document.getElementById("midiOmniCheck").onchange = (e) => {
    midiConfig.omniMode = e.target.checked;
    saveMidiConfig();
    renderMidiSettings();
  };

  document.getElementById("userBankMidiMode").onchange = (e) => {
    midiConfig.userBankMidiMode = e.target.value;
    saveMidiConfig();
    syncU05MidiMode();
    renderSetlist();
    renderLibrary();
    renderFavorites();
    renderAllScenes();
    showToast(
      midiConfig.userBankMidiMode === "official"
        ? "สลับเป็นโหมดมาตรฐาน AE-20 (MSB 85 • LSB 0–11 • PC 0–49)"
        : "สลับเป็นโหมด Linear 128 (U05-01 = LSB 1, PC 72)"
    );
  };

  document.getElementById("btnResetMidiMap").onclick = () => {
    if (!confirm("รีเซ็ตการตั้งค่าแป้นเหยียบ MIDI กลับเป็นค่าเริ่มต้น (Prev=CC#102, Next=CC#103)?")) return;
    learningAction = null;
    midiConfig = clone(DEFAULT_MIDI_CONFIG);
    saveMidiConfig();
    renderMidiSettings();
    showToast("รีเซ็ตการตั้งค่าแป้นเหยียบ MIDI แล้ว");
  };

  document.getElementById("btnClearMidiLog").onclick = () => {
    midiLogs = [];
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

let favoritesState = loadFavoritesState();
let favEditMode = false;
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
  localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favoritesState));
  if (typeof scheduleCloudSyncPush === "function") scheduleCloudSyncPush();
}

function getActiveFavPage() {
  let p = favoritesState.pages.find((x) => x.id === favoritesState.activePageId);
  if (!p) {
    p = favoritesState.pages[0];
    favoritesState.activePageId = p.id;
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
  const mode = midiConfig.userBankMidiMode || "official";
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
  favoritesState.pages.forEach((page) => {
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
  if (!favEditMode) return;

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
  favoritesState.pages.forEach((p) => {
    const btn = document.createElement("button");
    btn.className = "fav-page-pill" + (p.id === activePage.id ? " active" : "");
    btn.textContent = p.name;
    btn.onclick = () => {
      favoritesState.activePageId = p.id;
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
  document.getElementById("btnFavEditMode").classList.toggle("active", favEditMode);
  document.getElementById("btnFavEditMode").textContent = favEditMode ? "✓ เสร็จสิ้นการแก้ไข" : "✎ โหมดแก้ไข";
  document.getElementById("favEditBanner").classList.toggle("hidden", !favEditMode);
  const delPageBtn = document.getElementById("btnFavDeletePage");
  if (delPageBtn) delPageBtn.disabled = favoritesState.pages.length <= 1;

  // Render Pad Grid
  const grid = document.getElementById("favoriteGrid");
  grid.innerHTML = "";

  const buildFavCard = (slot, idx) => {
    const padKey = `${activePage.id}:${idx}`;
    const card = document.createElement("div");

    if (!slot) {
      card.className = "fav-pad empty" + (favEditMode ? " editing" : "");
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
    card.className = `fav-pad color-${slot.color || "blue"}${isActive ? " active" : ""}${favEditMode ? " editing" : ""}`;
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
          ${favEditMode ? `<button type="button" class="fav-pad-edit-btn" data-mv="-1" title="ย้ายซ้าย">◀</button><button type="button" class="fav-pad-edit-btn" data-mv="1" title="ย้ายขวา">▶</button>` : ""}
          <button type="button" class="fav-pad-edit-btn" data-edit="1" title="แก้ไขช่องนี้">✎</button>
        </span>
      </div>
      ${isActive ? `<div class="fav-card-vu-wrap"><div id="activeFavCardVu" class="fav-card-vu">${'<div class="fav-h-seg"></div>'.repeat(16)}</div><span id="activeFavCardPct" class="fav-card-vu-pct">0%</span></div>` : ""}
    `;

    card.querySelector(".fav-pad-slot-badge").textContent = slot.slotLabel || "SCENE";
    card.querySelector(".fav-pad-name").textContent = slot.name;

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
      if (favEditMode) {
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

    if (emptyIndices.length > 0 && favEditMode) {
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
  if (!isFitMode || favEditMode) {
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
    favEditMode = !favEditMode;
    renderFavorites();
  };

  document.getElementById("btnFavDoneEdit").onclick = () => {
    favEditMode = false;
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
      const payload = {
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
      };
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
    favoritesState.pages.push({
      id,
      name: newName.trim(),
      slots: Array(16).fill(null)
    });
    favoritesState.activePageId = id;
    saveFavoritesState();
    renderFavorites();
    showToast(`สร้างหมวด "${newName.trim()}" (16 ช่อง) แล้ว`);
  };

  document.getElementById("btnFavDeletePage").onclick = () => {
    if (favoritesState.pages.length <= 1) return;
    const page = getActiveFavPage();
    if (!confirm(`ต้องการลบหมวด "${page.name}" ใช่หรือไม่?`)) return;
    favoritesState.pages = favoritesState.pages.filter((p) => p.id !== page.id);
    favoritesState.activePageId = favoritesState.pages[0].id;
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
    favoritesState = createDefaultFavorites();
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
    if (!selectedOut) {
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
    card.querySelector(".all-scene-name").textContent = item.name;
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
  document.getElementById("btnStopScan").onclick = () => { scanAbortFlag = true; };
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

let editorState = {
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
  editorState[target] = {
    func: Math.max(0, Math.min(114, dataBytes[0x00] ?? 0)),
    outMin: clampMidi7(dataBytes[0x04] ?? 0),
    outMax: clampMidi7(dataBytes[0x05] ?? 127),
    mode: dataBytes[0x06] ? 1 : 0
  };
  renderEditorS1S2UI();
}

function onEditorPartRxSysEx(partIdx, rxS1, rxS2) {
  if (partIdx < 0 || partIdx > 3) return;
  editorState.parts[partIdx].rxS1 = rxS1 ? 1 : 0;
  editorState.parts[partIdx].rxS2 = rxS2 ? 1 : 0;
  renderEditorS1S2UI();
}

function sendAssignButtonSysEx(which) {
  const addr2 = which === "s1" ? 0x01 : 0x02;
  const st = editorState[which];
  sendAe20DT1([0x01, 0x00, addr2, 0x00], [st.func]);
  sendAe20DT1([0x01, 0x00, addr2, 0x04], [st.outMin, st.outMax, st.mode]);
}

function renderEditorS1S2UI() {
  const box = document.getElementById("editorS1S2Grid");
  if (!box) return;
  if (!editorState.s1) editorState.s1 = { func: 108, mode: 0, outMin: 0, outMax: 127 };
  if (!editorState.s2) editorState.s2 = { func: 112, mode: 0, outMin: 0, outMax: 127 };

  box.innerHTML = "";
  [
    { key: "s1", title: "ปุ่ม S1 (ปุ่มบน)", rxField: "rxS1", rxOff: 0x48 },
    { key: "s2", title: "ปุ่ม S2 (ปุ่มล่าง)", rxField: "rxS2", rxOff: 0x49 }
  ].forEach((cfg) => {
    const st = editorState[cfg.key];
    const card = document.createElement("div");
    card.className = "ed-sbtn-card";

    const rxChecksHtml = [0, 1, 2, 3].map((p) => {
      const checked = editorState.parts[p][cfg.rxField] !== 0 ? "checked" : "";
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
        editorState.parts[p][cfg.rxField] = val;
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
  editorState.name = name || "Custom Scene";
  editorState.transpose = Math.max(-5, Math.min(6, (dataBytes[0x14] ?? 64) - 64));
  editorState.octave = Math.max(-3, Math.min(3, (dataBytes[0x15] ?? 64) - 64));
  editorState.volume = clampMidi7(dataBytes[0x18] ?? 100);
  editorState.bendRange = Math.max(0, Math.min(24, dataBytes[0x1B] ?? 2));
  renderEditorCommonUI();
}

function onEditorPartSysEx(partIdx, dataBytes) {
  if (partIdx < 0 || partIdx > 3) return;
  const prev = editorState.parts[partIdx] || {};
  editorState.parts[partIdx] = {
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
  if (!selectedOut || !sysexEnabled || pendingNameResolver) return;
  const edView = document.getElementById("view-editor");
  const isPerform = document.body.classList.contains("perform-mode");
  if (!isPerform && (!edView || edView.classList.contains("hidden"))) return;
  clearTimeout(autoEditorSyncTimer);
  autoEditorSyncTimer = setTimeout(() => {
    readFullSceneFromAe20(true);
  }, 220);
}

async function readFullSceneFromAe20(silent = false) {
  if (!selectedOut) {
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
  if (!selectedOut || !sysexEnabled) {
    showToast("กรุณาเชื่อมต่อ AE-20 แบบ SysEx ก่อนส่งค่า");
    return;
  }
  sendEditorCommonName(editorState.name);
  await sleepMs(20);
  sendAe20DT1([0x01, 0x00, 0x00, 0x14], [64 + editorState.transpose]);
  sendAe20DT1([0x01, 0x00, 0x00, 0x15], [64 + editorState.octave]);
  sendAe20DT1([0x01, 0x00, 0x00, 0x18], [editorState.volume]);
  sendAe20DT1([0x01, 0x00, 0x00, 0x1B], [editorState.bendRange]);

  // Push S1 & S2 Button Assign
  await sleepMs(20);
  sendAssignButtonSysEx("s1");
  await sleepMs(20);
  sendAssignButtonSysEx("s2");

  for (let p = 0; p < 4; p++) {
    const pt = editorState.parts[p];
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
  if (editorState.fx) {
    const { chorus, delay, reverb } = editorState.fx;
    await sleepMs(20);
    sendAe20DT1([0x01, 0x00, 0x70, 0x00], [chorus.sw ? 1 : 0, chorus.type, chorus.level]);
    sendAe20DT1([0x01, 0x00, 0x71, 0x00], [delay.sw ? 1 : 0, delay.type, delay.level]);
    sendAe20DT1([0x01, 0x00, 0x72, 0x00], [reverb.sw ? 1 : 0, reverb.type, reverb.level]);
  }
  showToast(`ส่งค่า "${editorState.name}" ทั้ง 4 Part เข้า AE-20 แล้ว`);
}

function formatPanLabel(pan) {
  const diff = pan - 64;
  if (diff === 0) return "Center";
  return diff < 0 ? `L${Math.abs(diff)}` : `R${diff}`;
}

function renderEditorCommonUI() {
  document.getElementById("edSceneName").value = editorState.name;
  document.getElementById("edSceneVol").value = String(editorState.volume);
  document.getElementById("edVolVal").textContent = String(editorState.volume);
  document.getElementById("edSceneTrans").value = String(editorState.transpose);
  document.getElementById("edTransVal").textContent = (editorState.transpose > 0 ? "+" : "") + editorState.transpose;
  document.getElementById("edSceneOct").value = String(editorState.octave);
  document.getElementById("edOctVal").textContent = (editorState.octave > 0 ? "+" : "") + editorState.octave;
  document.getElementById("edSceneBend").value = String(editorState.bendRange);
  document.getElementById("edBendVal").textContent = String(editorState.bendRange);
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

  editorState.parts.forEach((pt, p) => {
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
      editorState = clone(patch.state);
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

  const cleanName = (editorState.name || "Custom Scene").replace(/[^\x20-\x7E]/g, " ").padEnd(16, " ").slice(0, 16);
  for (let c = 0; c < 16; c++) rec[c] = cleanName.charCodeAt(c);

  for (let p = 0; p < 4; p++) {
    const pt = editorState.parts[p];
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
  showToast(`ดาวน์โหลด .SVD ที่เขียน "${editorState.name}" ลง ${slotLabel} แล้ว`);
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
    editorState.name = e.target.value;
    sendEditorCommonName(editorState.name);
  };
  document.getElementById("edSceneVol").oninput = (e) => {
    editorState.volume = clampMidi7(e.target.value);
    document.getElementById("edVolVal").textContent = String(editorState.volume);
    sendAe20DT1([0x01, 0x00, 0x00, 0x18], [editorState.volume]);
  };
  document.getElementById("edSceneTrans").oninput = (e) => {
    editorState.transpose = parseInt(e.target.value, 10) || 0;
    document.getElementById("edTransVal").textContent = (editorState.transpose > 0 ? "+" : "") + editorState.transpose;
    sendAe20DT1([0x01, 0x00, 0x00, 0x14], [64 + editorState.transpose]);
  };
  document.getElementById("edSceneOct").oninput = (e) => {
    editorState.octave = parseInt(e.target.value, 10) || 0;
    document.getElementById("edOctVal").textContent = (editorState.octave > 0 ? "+" : "") + editorState.octave;
    sendAe20DT1([0x01, 0x00, 0x00, 0x15], [64 + editorState.octave]);
  };
  document.getElementById("edSceneBend").oninput = (e) => {
    editorState.bendRange = parseInt(e.target.value, 10) || 2;
    document.getElementById("edBendVal").textContent = String(editorState.bendRange);
    sendAe20DT1([0x01, 0x00, 0x00, 0x1B], [editorState.bendRange]);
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
    const name = (editorState.name || "Custom Scene").trim();

    // 1. Push full edited scene to AE-20 via SysEx (ready for MENU -> Scene Write on AE-20)
    if (selectedOut && sysexEnabled) {
      await pushFullEditorToAe20();
    }

    // 2. Register in App User Catalog + Custom Patches Bank
    userSceneNames[String(idx)] = name;
    saveUserSceneNames();
    populateUserNumDropdown();
    renderAllScenes();

    customPatches.unshift({ id: "cp-" + Date.now(), slotLabel, bank: b, num: n, state: clone(editorState) });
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
let extraBtnsEditMode = false;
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
  if (!selectedOut) {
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
      if (editorState.parts[p]) editorState.parts[p].sw = on ? 1 : 0;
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
    editToggle.textContent = extraBtnsEditMode ? "✓ เสร็จสิ้น" : "✎ ตั้งค่าปุ่ม";
    editToggle.classList.toggle("primary", extraBtnsEditMode);
  }

  extraPerfBtns.forEach((btn, idx) => {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "extra-perf-btn" + (btn.active ? " active" : "") + (extraBtnsEditMode ? " editing" : "");
    el.innerHTML = `
      <span class="extra-perf-tag">
        <span>${btn.tag || `S${idx + 3}`}</span>
        <span class="extra-perf-state">${extraBtnsEditMode ? "✎ แก้ไข" : (btn.active ? "ON" : "OFF")}</span>
      </span>
      <span class="extra-perf-label"></span>
    `;
    el.querySelector(".extra-perf-label").textContent = btn.label;

    el.onclick = () => {
      if (extraBtnsEditMode) {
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
    extraBtnsEditMode = !extraBtnsEditMode;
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
  const s1Cc = assignFuncToCc(editorState.s1 ? editorState.s1.func : 108);
  const s2Cc = assignFuncToCc(editorState.s2 ? editorState.s2.func : 112);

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
  const s1Func = editorState.s1 ? editorState.s1.func : 108;
  const s2Func = editorState.s2 ? editorState.s2.func : 112;
  const targetCode = kind === "harmony" ? 112 : 111;
  if (s1Func === targetCode) hudState.s1 = isOn;
  if (s2Func === targetCode) hudState.s2 = isOn;
  renderMiniHud();
}

function toggleHudSButton(which) {
  if (!selectedOut) {
    showToast("ยังไม่ได้เชื่อมต่อ AE-20 — กด เชื่อมต่อ MIDI ก่อน");
    return;
  }
  hudState[which] = !hudState[which];
  const on = hudState[which];
  const st = editorState[which];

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
    if (dot) dot.classList.toggle("ok", !!selectedOut);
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
  const sceneLabel = hudState.name ? `${hudState.slot && hudState.slot !== "--" ? hudState.slot + " • " : ""}${hudState.name}` : "AE-20 Stage";
  const phName = document.getElementById("perfHeroSceneName");
  if (phName && hudState.name) phName.textContent = sceneLabel;
  const phDot = document.getElementById("perfHeroDot");
  if (phDot) phDot.classList.toggle("ok", !!selectedOut);

  const iphName = document.getElementById("iphSceneName");
  if (iphName && hudState.name) iphName.textContent = hudState.name;
  const iphDot = document.getElementById("iphLiveDot");
  if (iphDot) iphDot.classList.toggle("ok", !!selectedOut);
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

let currentTranspose = 0; // -5..+6 (Roland AE-20 range: 59..70)

function formatTransposeBadge(val) {
  const keyName = TRANSPOSE_KEY_NAMES[String(val)] || "C";
  const sign = val > 0 ? `+${val}` : String(val);
  return `Key ${keyName} (${sign})`;
}

function renderTransposeUI() {
  const readout = document.getElementById("transposeReadout");
  if (readout) {
    readout.textContent = formatTransposeBadge(currentTranspose);
    readout.classList.toggle("shifted", currentTranspose !== 0);
  }
  document.querySelectorAll(".tr-key-btn").forEach((btn) => {
    const v = parseInt(btn.dataset.tr, 10);
    btn.classList.toggle("active", v === currentTranspose);
  });
  const hudKey = document.getElementById("hudKeyBadge");
  if (hudKey) {
    const keyName = TRANSPOSE_KEY_NAMES[String(currentTranspose)] || "C";
    hudKey.textContent = currentTranspose === 0 ? "Key C" : `Key ${keyName} (${currentTranspose > 0 ? "+" : ""}${currentTranspose})`;
  }
  const downBtn = document.getElementById("btnTrDown");
  const upBtn = document.getElementById("btnTrUp");
  if (downBtn) downBtn.disabled = currentTranspose <= -5;
  if (upBtn) upBtn.disabled = currentTranspose >= 6;
  const dockBadge = document.getElementById("favDockKeyBadge");
  if (dockBadge) {
    const k = TRANSPOSE_KEY_NAMES[String(currentTranspose)] || "C";
    dockBadge.textContent = `${k} (${currentTranspose > 0 ? "+" : ""}${currentTranspose})`;
  }
  const phKey = document.getElementById("perfHeroKey");
  if (phKey) {
    const k = TRANSPOSE_KEY_NAMES[String(currentTranspose)] || "C";
    phKey.textContent = currentTranspose === 0 ? "Key C" : `Key ${k} (${currentTranspose > 0 ? "+" : ""}${currentTranspose})`;
  }
  const iphKey = document.getElementById("iphKeyBadge");
  if (iphKey) {
    const k = TRANSPOSE_KEY_NAMES[String(currentTranspose)] || "C";
    iphKey.textContent = currentTranspose === 0 ? "C" : `${k}${currentTranspose > 0 ? "+" : ""}${currentTranspose}`;
    iphKey.classList.toggle("shifted", currentTranspose !== 0);
  }
  const thKey = document.getElementById("thumbKeyBadge");
  if (thKey) {
    const k = TRANSPOSE_KEY_NAMES[String(currentTranspose)] || "C";
    thKey.textContent = currentTranspose === 0 ? "C" : `${k}${currentTranspose > 0 ? "+" : ""}${currentTranspose}`;
    thKey.classList.toggle("shifted", currentTranspose !== 0);
  }
}

function syncTransposeFromAe20(val) {
  currentTranspose = Math.max(-5, Math.min(6, parseInt(val, 10) || 0));
  renderTransposeUI();
}

function applyTranspose(semitones, silent = false) {
  const clamped = Math.max(-5, Math.min(6, parseInt(semitones, 10) || 0));
  currentTranspose = clamped;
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
    editorState.transpose = clamped;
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
  document.getElementById("btnTrDown").onclick = () => applyTranspose(currentTranspose - 1);
  document.getElementById("btnTrUp").onclick = () => applyTranspose(currentTranspose + 1);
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
let chordVoicingDir = "down"; // "down" (melody on top) | "up" (root on bottom)

function applyChordVoicing(chordId) {
  const def = CHORD_VOICINGS.find((c) => c.id === chordId) || CHORD_VOICINGS[0];
  activeChordId = def.id;
  const intervals = chordVoicingDir === "up" ? def.up : def.down;

  for (let p = 0; p < 4; p++) {
    const base = 0x30 + p;
    const semi = intervals[p];
    if (semi === null) {
      // Turn off unused layer part
      sendAe20DT1([0x01, 0x00, base, 0x01], [0]);
      if (editorState.parts[p]) editorState.parts[p].sw = 0;
    } else {
      // Turn on part + set Coarse Tune (offset 0x16, 64 = 0)
      sendAe20DT1([0x01, 0x00, base, 0x01], [1]);
      sendAe20DT1([0x01, 0x00, base, 0x16], [64 + semi]);
      if (editorState.parts[p]) {
        editorState.parts[p].sw = 1;
        editorState.parts[p].coarse = semi;
      }
    }
  }

  renderEditorPartsUI();
  renderChordVoicingUI();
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
  const ivs = chordVoicingDir === "up" ? activeDef.up : activeDef.down;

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
    dirSel.value = chordVoicingDir;
    dirSel.onchange = (e) => {
      chordVoicingDir = e.target.value === "up" ? "up" : "down";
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
  if (partIdx < 0 || partIdx > 3 || !editorState.parts[partIdx]) return;
  editorState.parts[partIdx].eqLow  = Math.max(-15, Math.min(15, (dataBytes[1] ?? 64) - 64));
  editorState.parts[partIdx].eqMid  = Math.max(-15, Math.min(15, (dataBytes[2] ?? 64) - 64));
  editorState.parts[partIdx].eqHigh = Math.max(-15, Math.min(15, (dataBytes[3] ?? 64) - 64));
  renderEditorPartsUI();
}

function onEditorMasterFxSysEx(addr2, dataBytes) {
  if (!editorState.fx) {
    editorState.fx = {
      reverb: { sw: 1, type: 2, level: 64 },
      delay:  { sw: 0, type: 0, level: 40 },
      chorus: { sw: 1, type: 0, level: 48 }
    };
  }
  const key = addr2 === 0x70 ? "chorus" : addr2 === 0x71 ? "delay" : "reverb";
  editorState.fx[key] = {
    sw: dataBytes[0] ? 1 : 0,
    type: clampMidi7(dataBytes[1]),
    level: clampMidi7(dataBytes[2])
  };
  renderMasterFxUI();
}

function renderMasterFxUI() {
  if (!editorState.fx) return;
  const { reverb, delay, chorus } = editorState.fx;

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
  editorSnapA = clone(editorState);
  editorSnapB = clone(editorState);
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
    editorSnapB = clone(editorState);
    editorState = clone(editorSnapA);
    edViewingA = true;
    btn.classList.add("is-a");
    badge.textContent = "A (ต้นฉบับ)";
  } else {
    // Switch back to B
    editorState = clone(editorSnapB);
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

  const p0 = editorState.parts[0];
  const p1 = editorState.parts[1];
  const p2 = editorState.parts[2];
  const p3 = editorState.parts[3];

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

    editorState.s1 = { func: 114, mode: 0, outMin: 0, outMax: 127 }; // X-Fade Latch (เปิด/ปิด Flute P3)
    editorState.s2 = { func: 80,  mode: 1, outMin: 0, outMax: 127 }; // CC#81 Fall Momentary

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

    editorState.s1 = { func: 114, mode: 0, outMin: 0, outMax: 127 }; // X-Fade Latch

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
    editorState.name = "Tp Open/Mute";
    editorState.transpose = -2; // Bb Trumpet
    editorState.octave = 0;

    p0.sw = 1; p0.msb = 89; p0.lsb = 66; p0.pc = 31; p0._uiCat = "Solo Brass";
    p0.level = 105; p0.pan = 64; p0.coarse = 0; p0.fine = 0; p0.rxS1 = 1; p0.rxS2 = 1;
    p0.xfLow = 0; p0.xfUp = 63; p0.xfFadeLow = 0; p0.xfFadeUp = 0; p0.xfPos = 0;

    p1.sw = 1; p1.msb = 89; p1.lsb = 66; p1.pc = 35; p1._uiCat = "Solo Brass";
    p1.level = 105; p1.pan = 64; p1.coarse = 0; p1.fine = 0; p1.rxS1 = 1; p1.rxS2 = 1;
    p1.xfLow = 64; p1.xfUp = 127; p1.xfFadeLow = 0; p1.xfFadeUp = 0; p1.xfPos = 0;

    p2.sw = 0;
    p3.sw = 0;

    editorState.s1 = { func: 114, mode: 0, outMin: 0, outMax: 127 }; // X-Fade Latch
    editorState.s2 = { func: 80,  mode: 1, outMin: 0, outMax: 127 }; // CC 81 (Fall) Momentary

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
    editorState.name = "Real Brass 4Hrn";
    editorState.volume = 108;
    editorState.transpose = 0;
    editorState.octave = 0;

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
    editorState.fx.reverb = { sw: 1, type: 1, level: 38 };
    editorState.fx.delay  = { sw: 0, type: 0, level: 0 };
    editorState.fx.chorus = { sw: 0, type: 0, level: 0 };

    editorState.s1 = { func: 114, mode: 0, outMin: 0, outMax: 127 }; // X-Fade Latch (Unison คู่ 8 ON/OFF)
    editorState.s2 = { func: 112, mode: 0, outMin: 0, outMax: 127 }; // Harmony Sw Latch (เสียงประสาน ON/OFF)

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
      editorState.fx[key].sw = editorState.fx[key].sw ? 0 : 1;
      sendAe20DT1([0x01, 0x00, addr2, 0x00], [editorState.fx[key].sw]);
      renderMasterFxUI();
    };
    document.getElementById(typeId).onchange = (e) => {
      editorState.fx[key].type = clampMidi7(e.target.value);
      sendAe20DT1([0x01, 0x00, addr2, 0x01], [editorState.fx[key].type]);
    };
    document.getElementById(lvlId).oninput = (e) => {
      editorState.fx[key].level = clampMidi7(e.target.value);
      document.getElementById(valId).textContent = String(editorState.fx[key].level);
      sendAe20DT1([0x01, 0x00, addr2, 0x02], [editorState.fx[key].level]);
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
  const p0 = editorState.parts[0];
  const tone = p0 ? findFactoryTone(p0.msb, p0.lsb, p0.pc) : null;
  const cat = (p0 && p0._uiCat) || (tone && tone.cat) || "";
  const toneName = tone ? tone.name : (editorState.name || "Part 1");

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

function initStageThemeAndLock() {
  const PREFS_KEY = "ae20_u05_ui_prefs_v2";
  // Default: Dark Stage Mode + Clean Show Mode (locked = true) + iPad Fit ON + Auto iPhone Mode if screen <= 600px
  const isSmallPhone = () => window.innerWidth <= 600;
  let prefs = { dark: true, locked: true, fit: true, iphone: isSmallPhone(), iphoneManual: false };
  try {
    const saved = JSON.parse(localStorage.getItem(PREFS_KEY) || "null");
    if (saved) prefs = { ...prefs, ...saved };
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
    if (favEditMode !== isEditMode) {
      favEditMode = isEditMode;
      renderFavorites();
    }
    if (prefs.locked && extraBtnsEditMode) {
      extraBtnsEditMode = false;
      renderExtraPerfButtons();
    }
  };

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
  if (thTrDown) thTrDown.onclick = () => applyTranspose(currentTranspose - 1);
  if (thTrUp) thTrUp.onclick = () => applyTranspose(currentTranspose + 1);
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
  if (iphTrDown) iphTrDown.onclick = () => applyTranspose(currentTranspose - 1);
  if (iphTrUp) iphTrUp.onclick = () => applyTranspose(currentTranspose + 1);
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
    if (selectedOut && sysexEnabled) readFullSceneFromAe20(true);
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
        autoApply: saved.autoApply !== false
      };
    }
  } catch (_) {}
  return {
    provider: "gemini",
    model: "gemini-3.5-flash-lite",
    geminiKey: "",
    claudeKey: "",
    autoApply: true
  };
}

function saveAiConfig() {
  localStorage.setItem(AI_STORAGE_KEY, JSON.stringify(aiConfig));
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

  return `คุณคือผู้เชี่ยวชาญ Roland Aerophone AE-20 และผู้ช่วยควบคุมเสียงสดในแอป "AE-20 Live Stage & Studio"
ตอบเป็นภาษาไทยที่กระชับ ชัดเจน และเป็นกันเองสำหรับนักดนตรี

สถานะเครื่องตอนนี้:
- เชื่อมต่อ MIDI: ${selectedOut ? selectedOut.name : "ยังไม่เชื่อมต่อ"} (SysEx: ${sysexEnabled ? "เปิด" : "ปิด"})
- เสียงปัจจุบัน: ${hudState.slot} ${hudState.name}
- คีย์ Transpose ปัจจุบัน: ${formatTransposeBadge(currentTranspose)}
- คอร์ด 4-Voice ปัจจุบัน: ${activeChordId} (${chordVoicingDir})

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
      summaries.push(`Transpose → ${formatTransposeBadge(currentTranspose)}`);
    } else if (act.type === "set_chord" && act.chord) {
      if (act.dir === "up" || act.dir === "down") {
        chordVoicingDir = act.dir;
        const dirSel = document.getElementById("chordVoicingDir");
        if (dirSel) dirSel.value = chordVoicingDir;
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
        favoritesState.pages.push(targetPage);
        favoritesState.activePageId = newId;
      } else {
        if (act.pageName) {
          const wanted = String(act.pageName).trim().toLowerCase();
          targetPage = favoritesState.pages.find((p) => p.name.trim().toLowerCase() === wanted);
        }
        if (!targetPage) targetPage = getActiveFavPage();
        favoritesState.activePageId = targetPage.id;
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
      if (act.name) editorState.name = String(act.name).slice(0, 16);
      if (Number.isFinite(Number(act.volume))) editorState.volume = clampMidi7(act.volume);
      if (Number.isFinite(Number(act.transpose))) editorState.transpose = Math.max(-5, Math.min(6, Number(act.transpose)));
      if (Number.isFinite(Number(act.octave))) editorState.octave = Math.max(-3, Math.min(3, Number(act.octave)));

      if (act.s1 && typeof act.s1 === "object") {
        if (Number.isFinite(Number(act.s1.func))) editorState.s1.func = Math.max(0, Math.min(113, Number(act.s1.func)));
        if (act.s1.mode !== undefined) editorState.s1.mode = act.s1.mode ? 1 : 0;
      }
      if (act.s2 && typeof act.s2 === "object") {
        if (Number.isFinite(Number(act.s2.func))) editorState.s2.func = Math.max(0, Math.min(113, Number(act.s2.func)));
        if (act.s2.mode !== undefined) editorState.s2.mode = act.s2.mode ? 1 : 0;
      }
      if (act.fx && typeof act.fx === "object") {
        ["reverb", "delay", "chorus"].forEach((k) => {
          if (act.fx[k] && typeof act.fx[k] === "object") {
            if (act.fx[k].sw !== undefined) editorState.fx[k].sw = act.fx[k].sw ? 1 : 0;
            if (act.fx[k].type !== undefined) editorState.fx[k].type = clampMidi7(act.fx[k].type);
            if (act.fx[k].level !== undefined) editorState.fx[k].level = clampMidi7(act.fx[k].level);
          }
        });
      }
      if (Array.isArray(act.parts)) {
        act.parts.forEach((pCfg) => {
          const pIdx = (parseInt(pCfg.part, 10) || 1) - 1;
          if (pIdx < 0 || pIdx > 3) return;
          const pt = editorState.parts[pIdx];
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
      if (selectedOut && sysexEnabled) {
        await pushFullEditorToAe20();
      }
      summaries.push(`แต่งเสียง "${editorState.name}" ใน Editor + ส่งเข้า AE-20`);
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
      studioState.setlists.push({ id: newId, name: String(act.name), songs });
      studioState.activeSetlistId = newId;
      activeSongPos = 0;
      activeSectionPos = 0;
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
    reply += "\n```json\n" + JSON.stringify({ actions }) + "\n```";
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
    const rawReply = await callAiProvider(text);
    const { cleanText, actions } = parseAiResponseActions(rawReply);
    let summaries = [];
    let applied = false;

    if (actions.length > 0 && aiConfig.autoApply) {
      summaries = await executeAiActions(actions);
      applied = true;
    }

    aiHistory.push({
      role: "assistant",
      text: cleanText || "ดำเนินการเรียบร้อยครับ",
      actions,
      summaries,
      applied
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
// Favorite Page Quick Stage Control Dock (Key / Octave / S1-S2 / FX / Chord)
// ============================================================================
let favDockOctave = 0;

function applyFavDockOctave(oct) {
  const clamped = Math.max(-3, Math.min(3, parseInt(oct, 10) || 0));
  favDockOctave = clamped;
  if (selectedOut && sysexEnabled) {
    sendAe20DT1([0x01, 0x00, 0x00, 0x15], [64 + clamped]);
  } else if (!selectedOut) {
    showToast("ยังไม่ได้เชื่อมต่อ AE-20");
  } else {
    showToast("Octave Shift ต้องเปิดสิทธิ์ MIDI SysEx");
  }
  editorState.octave = clamped;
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
  if (trDown) trDown.onclick = () => applyTranspose(currentTranspose - 1);
  if (trUp) trUp.onclick = () => applyTranspose(currentTranspose + 1);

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
      editorState.fx[fxKey].sw = isOn;
      editorState.fx[fxKey].level = val;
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
// Fantom / Montage 4-Channel Vertical Mixer + Live 60fps Bouncing VU Meters
// ============================================================================
let liveBreathLevel = 0;   // 0..127 from AE-20 CC#2 / CC#11 / Note Velocity
let liveNoteActive = false;
let liveMidiNote = -1;
let livePitchBendNorm = 0; // -1..+1 from MIDI Pitch Bend (0xE0)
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

    const breathNorm = Math.min(1, Math.max(0, liveBreathLevel / 127));

    if (isFavVisible) {
      const target = Math.min(1, Math.max(0, breathNorm * ((editorState.volume || 100) / 127) * 1.08));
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
        const b = Math.min(1, Math.max(0, liveBreathLevel / 127));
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
      const mBreathNorm = Math.min(1, Math.max(0, liveBreathLevel / 127));
      const masterScale = (editorState.volume || 100) / 127;
      let maxPartNorm = 0;

      for (let p = 0; p < 4; p++) {
        const pt = editorState.parts[p];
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
        updatePerformSpectrum(favVuSmoothed, liveBreathLevel / 127);
      }
    }

    const breathSub = document.getElementById("subview-editor-breath");
    const isBreathVisible = edView && !edView.classList.contains("hidden") && breathSub && !breathSub.classList.contains("hidden");
    if (isBreathVisible && typeof updateBreathLiveDot === "function") {
      updateBreathLiveDot(liveBreathLevel);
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
    const pt = editorState.parts[p];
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
      <span class="perf-mix-title"><strong>MASTER</strong> ${editorState.name || "Scene"}</span>
      <span class="perf-mix-val" id="perfMasterVal">${editorState.volume || 100}</span>
    </div>
    <div class="perf-mix-vu" id="perfVuMaster">${'<div class="fav-h-seg"></div>'.repeat(12)}</div>
    <div class="perf-mix-slider-row">
      <input type="range" min="0" max="127" value="${editorState.volume || 100}" id="perfMasterSlider" class="perf-mix-slider" />
    </div>
  `;
  mStrip.querySelector("#perfMasterSlider").oninput = (e) => {
    const val = clampMidi7(e.target.value);
    editorState.volume = val;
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
        editorState.parts[p].sw = mixerPreSoloSw[p];
        sendAe20DT1([0x01, 0x00, 0x30 + p, 0x01], [editorState.parts[p].sw]);
      }
    }
    mixerSoloPart = -1;
    mixerPreSoloSw = null;
  } else {
    if (mixerSoloPart === -1) {
      mixerPreSoloSw = editorState.parts.map((pt) => pt.sw);
    }
    mixerSoloPart = partIdx;
    for (let p = 0; p < 4; p++) {
      editorState.parts[p].sw = p === partIdx ? 1 : 0;
      sendAe20DT1([0x01, 0x00, 0x30 + p, 0x01], [editorState.parts[p].sw]);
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
  editorState.parts.forEach((pt, p) => {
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
  const fx = editorState.fx || { reverb: { sw: 1, level: 64 }, delay: { sw: 0, level: 40 }, chorus: { sw: 1, level: 48 } };
  const master = document.createElement("div");
  master.className = "mix-strip master-strip";
  master.innerHTML = `
    <div class="mix-strip-head">
      <div class="mix-ch-tag">MASTER</div>
      <div class="mix-ch-name">${editorState.name || "Scene"}</div>
      <div class="mix-ch-sub">Out • FX Master</div>
    </div>

    <div class="mix-btn-row">
      <button type="button" class="mix-btn ${fx.reverb.sw ? "on" : ""}" data-mfxsw="reverb">REV</button>
      <button type="button" class="mix-btn ${fx.delay.sw ? "on" : ""}" data-mfxsw="delay">DLY</button>
    </div>

    <div class="mix-fader-area">
      <div class="mix-fader-col">
        <input type="range" min="0" max="127" value="${editorState.volume}" class="mix-v-fader" data-mvol="1" />
        <span class="mix-lvl-readout" data-mvollbl="1">${editorState.volume}</span>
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
    editorState.volume = clampMidi7(e.target.value);
    master.querySelector('[data-mvollbl="1"]').textContent = String(editorState.volume);
    sendAe20DT1([0x01, 0x00, 0x00, 0x18], [editorState.volume]);
    renderEditorCommonUI();
  };

  master.querySelectorAll("[data-mfxsw]").forEach((btn) => {
    btn.onclick = () => {
      const key = btn.dataset.mfxsw;
      const addr2 = key === "reverb" ? 0x72 : 0x71;
      editorState.fx[key].sw = editorState.fx[key].sw ? 0 : 1;
      sendAe20DT1([0x01, 0x00, addr2, 0x00], [editorState.fx[key].sw]);
      renderMasterFxUI();
      renderMixerConsole();
    };
  });

  const bindMasterFxSl = (sel, lblSel, key, addr2) => {
    master.querySelector(sel).oninput = (e) => {
      const val = clampMidi7(e.target.value);
      editorState.fx[key].level = val;
      editorState.fx[key].sw = val > 0 ? 1 : 0;
      master.querySelector(lblSel).textContent = String(val);
      sendAe20DT1([0x01, 0x00, addr2, 0x00], [editorState.fx[key].sw]);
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
        if (selectedOut && sysexEnabled) requestBreathBiteFromAe20(true);
      }
      if (sub === "fingering" && typeof renderAe20FingeringNote === "function") {
        renderAe20FingeringNote(liveMidiNote > 0 ? liveMidiNote : activeFingeringMidi);
      }
    };
  });
  renderMixerConsole();
  startMixerVuLoop();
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
  const concertNum = Math.max(0, Math.min(127, noteNum + (currentTranspose || 0)));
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
  const pitchPhase = liveMidiNote > 0 ? (liveMidiNote % 12) * 0.55 : 0;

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

  if (!selectedOut) return;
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
      if (editorState.parts[1]) {
        editorState.parts[1].level = p2Lvl;
        sendAe20DT1([0x01, 0x00, 0x31, 0x05], [p2Lvl]);
      }
      if (editorState.parts[2] && editorState.parts[2].sw) {
        editorState.parts[2].level = p3Lvl;
        sendAe20DT1([0x01, 0x00, 0x32, 0x05], [p3Lvl]);
      }
      editorState.fx.reverb.sw = 1;
      editorState.fx.reverb.level = revLvl;
      sendAe20DT1([0x01, 0x00, 0x72, 0x00], [1]);
      sendAe20DT1([0x01, 0x00, 0x72, 0x02], [revLvl]);
      renderMasterFxUI();
    }
  } else if (mode === "xfade") {
    const pos = Math.round(t * 127);
    if (sysexEnabled) {
      for (let p = 0; p < 4; p++) {
        editorState.parts[p].xfPos = pos;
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
      editorState.fx.reverb.sw = 1; editorState.fx.reverb.level = revLvl;
      editorState.fx.delay.sw = dlyLvl > 4 ? 1 : 0; editorState.fx.delay.level = dlyLvl;
      editorState.fx.chorus.sw = choLvl > 4 ? 1 : 0; editorState.fx.chorus.level = choLvl;
      sendAe20DT1([0x01, 0x00, 0x72, 0x00], [1]); sendAe20DT1([0x01, 0x00, 0x72, 0x02], [revLvl]);
      sendAe20DT1([0x01, 0x00, 0x71, 0x00], [editorState.fx.delay.sw]); sendAe20DT1([0x01, 0x00, 0x71, 0x02], [dlyLvl]);
      sendAe20DT1([0x01, 0x00, 0x70, 0x00], [editorState.fx.chorus.sw]); sendAe20DT1([0x01, 0x00, 0x70, 0x02], [choLvl]);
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
    if (!sp || !editorState.parts[p]) continue;
    editorState.parts[p].sw = sp.sw ? 1 : 0;
    editorState.parts[p].level = clampMidi7(sp.level);
    if (sysexEnabled) {
      sendAe20DT1([0x01, 0x00, 0x30 + p, 0x01], [editorState.parts[p].sw]);
      sendAe20DT1([0x01, 0x00, 0x30 + p, 0x05], [editorState.parts[p].level]);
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
    parts: editorState.parts.map((pt) => ({ sw: pt.sw ? 1 : 0, level: clampMidi7(pt.level) })),
    fx: {
      rev: editorState.fx.reverb.sw ? editorState.fx.reverb.level : 0,
      dly: editorState.fx.delay.sw ? editorState.fx.delay.level : 0,
      cho: editorState.fx.chorus.sw ? editorState.fx.chorus.level : 0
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
  editorState.fx.reverb.sw = rev > 0 ? 1 : 0;
  editorState.fx.reverb.level = clampMidi7(rev);
  if (revType !== null) editorState.fx.reverb.type = revType;
  editorState.fx.delay.sw = dly > 0 ? 1 : 0;
  editorState.fx.delay.level = clampMidi7(dly);
  editorState.fx.chorus.sw = cho > 0 ? 1 : 0;
  editorState.fx.chorus.level = clampMidi7(cho);

  sendControlChange(91, editorState.fx.reverb.level);
  sendControlChange(93, editorState.fx.chorus.level);
  if (sysexEnabled) {
    sendAe20DT1([0x01, 0x00, 0x72, 0x00], [editorState.fx.reverb.sw, editorState.fx.reverb.type, editorState.fx.reverb.level]);
    sendAe20DT1([0x01, 0x00, 0x71, 0x00], [editorState.fx.delay.sw, editorState.fx.delay.type, editorState.fx.delay.level]);
    sendAe20DT1([0x01, 0x00, 0x70, 0x00], [editorState.fx.chorus.sw, editorState.fx.chorus.type, editorState.fx.chorus.level]);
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

  updateBreathLiveDot(liveBreathLevel);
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
  if (!selectedOut || !sysexEnabled) {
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
// Bootstrap
// ============================================================================
syncU05MidiMode();
populateSceneDropdown();
bindEvents();
setupSvdPatcher();
renderSetlist();
renderLibrary();
initFavorites();
initAllScenesBrowser();
initSceneEditor();
initEditorExtras();
initMixerConsole();
initExtraPerfButtons();
initChordVoicing();
initMiniHud();
initTransposeControls();
initFavQuickDock();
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
let apadFilter = null;
let apadActiveVoice = null;
let apadActiveKey = null;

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

    apadMasterGain = apadCtx.createGain();
    const vol = (parseFloat(document.getElementById("apadVolSlider")?.value || "70") / 100) * 0.85;
    apadMasterGain.gain.value = vol;

    apadFilter.connect(apadMasterGain);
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
}

async function triggerApadKey(keyObj) {
  if (apadActiveKey === keyObj.name) {
    stopApad();
    return;
  }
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
  showToast(`🎹 Ambient Pad → Key ${keyObj.name} (Crossfade 2s)`);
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
      if (apadFilter && apadCtx) {
        apadFilter.frequency.setTargetAtTime(parseFloat(e.target.value), apadCtx.currentTime, 0.08);
      }
    };
  }

  // ✨ Realistic Metallic Mark Tree / Wind Chimes Synth + Lush 3.8s Stereo Hall Reverb
  let chimeReverbNode = null;
  let chimeWetGain = null;
  let chimeDryGain = null;

  async function ensureChimeReverb() {
    await ensureApadAudio();
    if (chimeReverbNode) return;
    const sr = apadCtx.sampleRate;
    const duration = 3.8; // 3.8s lush concert hall tail
    const len = Math.floor(sr * duration);
    const impulse = apadCtx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len;
        const env = Math.pow(1 - t, 2.4); // smooth exponential hall decay
        const white = (Math.random() * 2 - 1);
        lp = lp * 0.65 + white * 0.35;
        data[i] = lp * env;
      }
    }
    chimeReverbNode = apadCtx.createConvolver();
    chimeReverbNode.buffer = impulse;

    const outDest = apadCtx._masterOut || apadCtx.destination;
    chimeWetGain = apadCtx.createGain();
    chimeWetGain.gain.value = 1.25; // lush shimmering hall wash

    chimeDryGain = apadCtx.createGain();
    chimeDryGain.gain.value = 0.78;

    chimeReverbNode.connect(chimeWetGain);
    chimeWetGain.connect(outDest);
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
    { id: "preset_tambourine",      icon: "🪇", name: "Tambourine",  url: "./samples/08-tambourine.m4a",           loop: false, reverb: true  },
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
      // Optional Hall Reverb Send
      if (samplerReverbOn && entry.reverb !== false && chimeReverbNode) {
        const sendG = apadCtx.createGain();
        sendG.gain.value = 0.42;
        voiceGain.connect(sendG);
        sendG.connect(chimeReverbNode);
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

  // Render the 8 built-in preset pads immediately, then merge any saved custom samples from IndexedDB
  renderSamplerPads();
  loadCustomSamplesFromDb().then((rows) => {
    customSamples = rows.sort((a, b) => (a.addedAt || 0) - (b.addedAt || 0));
    if (customSamples.length > 0) renderSamplerPads();
  }).catch(() => {});

  updateApadUI();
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
  if (cEl) cEl.textContent = midiNumToName(Math.max(0, Math.min(127, n + (currentTranspose || 0))));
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
  return {
    favorites: localStorage.getItem(STORAGE_KEYS.FAVORITES),
    studioData: localStorage.getItem(STORAGE_KEYS.STUDIO_DATA),
    midiConfig: localStorage.getItem(STORAGE_KEYS.MIDI_CONFIG),
    userScenes: localStorage.getItem(STORAGE_KEYS.USER_SCENES),
    customPatches: localStorage.getItem(STORAGE_KEYS.CUSTOM_PATCHES),
    extraBtns: localStorage.getItem(STORAGE_KEYS.EXTRA_BTNS),
    snapshots: localStorage.getItem(SNAP_STORAGE_KEY),
    favGroupView: localStorage.getItem("ae20_u05_fav_group_view")
  };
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

      favoritesState = loadFavoritesState();
      studioState = loadStudioState();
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
  keyRoot: 0,        // 0=C .. 11=B
  scale: "major",    // "major" | "minor" | "dorian"
  lastSemis: [0, null, null, null]
};

function computeDiatonicOffset(concertMidi, keyRoot, scaleArr, stepDelta) {
  if (stepDelta === null || stepDelta === undefined) return null;
  if (stepDelta === 0) return 0;
  const rel = ((concertMidi - keyRoot) % 12 + 12) % 12;
  // Find closest scale degree (0..6)
  let bestDeg = 0;
  let bestDist = 99;
  for (let i = 0; i < 7; i++) {
    const d = Math.abs(scaleArr[i] - rel);
    const wrapD = Math.min(d, 12 - d);
    if (wrapD < bestDist) {
      bestDist = wrapD;
      bestDeg = i;
    }
  }
  const targetDegRaw = bestDeg + stepDelta;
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
        if (editorState.parts[p]) editorState.parts[p].sw = 0;
        if (selectedOut && sysexEnabled) sendAe20DT1([0x01, 0x00, base, 0x01], [0]);
      }
    } else {
      if (forceAllParts || prev === null) {
        if (editorState.parts[p]) editorState.parts[p].sw = 1;
        if (selectedOut && sysexEnabled) sendAe20DT1([0x01, 0x00, base, 0x01], [1]);
      }
      if (forceAllParts || prev !== semi) {
        const clamped = Math.max(-48, Math.min(48, semi));
        if (editorState.parts[p]) editorState.parts[p].coarse = clamped;
        if (selectedOut && sysexEnabled) sendAe20DT1([0x01, 0x00, base, 0x16], [64 + clamped]);
      }
    }
    smartHarmState.lastSemis[p] = semi;
  }
}

function onSmartHarmonizerNote(midiNote) {
  if (smartHarmState.mode === "off") return;
  const def = SHARM_MODES[smartHarmState.mode];
  if (!def) return;
  const concertMidi = Math.max(0, Math.min(127, midiNote + (currentTranspose || 0)));

  let semis;
  if (def.type === "diatonic") {
    const scaleArr = SHARM_SCALES[smartHarmState.scale] || SHARM_SCALES.major;
    semis = def.steps.map((st) => computeDiatonicOffset(concertMidi, smartHarmState.keyRoot, scaleArr, st));
  } else {
    semis = def.semis;
  }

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
  smartHarmState.mode = modeId;
  const def = SHARM_MODES[modeId];

  if (modeId === "off" || !def) {
    // Reset to Solo (Part 1 = 0, Parts 2-4 off & coarse reset to 0)
    sendSmartHarmOffsets([0, null, null, null], true);
    for (let p = 1; p < 4; p++) {
      if (editorState.parts[p]) editorState.parts[p].coarse = 0;
      if (selectedOut && sysexEnabled) sendAe20DT1([0x01, 0x00, 0x30 + p, 0x16], [64]);
    }
    updateSmartHarmUI();
    showToast("🎺 Smart Harmonizer → ปิด (Solo)");
    return;
  }

  if (def.type === "fixed") {
    sendSmartHarmOffsets(def.semis, true);
    showToast(`⚡ Universal Voicing → ${def.label} (ใช้ได้ทุกคอร์ด!)`);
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
  if (!selectedOut) return;
  const ch = Math.max(0, Math.min(15, (midiConfig.outChannel || 1) - 1));
  selectedOut.send([0x90 + ch, note & 0x7F, Math.max(1, Math.min(127, vel))]);
}

function sendMidiNoteOff(note) {
  if (!selectedOut) return;
  const ch = Math.max(0, Math.min(15, (midiConfig.outChannel || 1) - 1));
  selectedOut.send([0x80 + ch, note & 0x7F, 0]);
}

function ensurePart1PolyForEwi() {
  if (selectedOut && sysexEnabled) {
    // Official AE-20 SysEx: Scene Part 1 Mono/Poly (01 00 30 24) = 1 (Poly)
    sendAe20DT1([0x01, 0x00, 0x30, 0x24], [1]);
    if (editorState.parts[0]) editorState.parts[0].monoPoly = 1;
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
  if (selectedOut && sysexEnabled) {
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
  } else if (liveMidiNote > 0) {
    ewiProState.frozenNotes = [liveMidiNote];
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

initProWorkstationFeatures();
initSmartHarmonizer();
initEwiProControls();
initAmbientPadSynth();
initAe20FingeringVisualizer();
initCloudSync();
initFavGridAutoFitObserver();
initStageThemeAndLock();
initAiChatbot();
renderMidiSettings();
initPWA();
initMIDI(true);
