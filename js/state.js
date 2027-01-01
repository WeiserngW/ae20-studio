// AE-20 Live Stage & Studio Suite — Shared State, Event Bus & Persistence
export const bus = new EventTarget();
export const S = {
  studioState: null, midiConfig: null, activeSongPos: 0, activeSectionPos: 0,
  midiAccess: null, selectedOut: null, learningAction: null, midiLogs: [], rawSvdBuffer: null,
  songModalMode: 'add', editingSongPos: -1, modalSectionsDraft: [], setlistModalMode: 'new',
  bpmTimer: null, activeBpm: 0, tapTimes: [], scanAbortFlag: false,
  favoritesState: null, favEditMode: false, editorState: null, extraBtnsEditMode: false,
  currentTranspose: 0, chordVoicingDir: 'down',
  liveBreathLevel: 0, breathNormEma: 0, liveNoteActive: false, liveMidiNote: 60, livePitchBendNorm: 0,
  biteDriftDetected: false, biteDriftDeadzoneNorm: 0.075
};
if (typeof window !== 'undefined') { window.__AE20_STATE = S; window.__AE20_BUS = bus; }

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

const PEDAL_PROFILES = {
  allrounder: {
    id: "allrounder",
    name: "🎷 All-Rounder (ตัวหลักขึ้นเวที)",
    tap:  ["sfxTambourine", "sfxWindChimesDown", "toggleSmartHarm", "soloBoost", "favPrev", "favNext"],
    hold: ["sfxCymbalSwell", "sfxWindChimes", "freezeChord", "reverbThrow", "toggleAmbientPad", "toggleTapTempoMode"]
  },
  ewi_solo: {
    id: "ewi_solo",
    name: "🚀 EWI Virtuoso (โซโล่เทพ Brecker)",
    tap:  ["freezeChord", "toggleRotator", "toggleSmartHarm", "soloBoost", "toggleAmbientPad", "favNext"],
    hold: ["sfxWindChimesDown", "sfxWindChimes", "favPrev", "reverbThrow", "prevProfile", "toggleTapTempoMode"]
  },
  handsfree_gig: {
    id: "handsfree_gig",
    name: "📋 Hands-Free Gig (เลื่อนเสียง/เพลง)",
    tap:  ["favPrev", "favNext", "toggleSmartHarm", "comboBoostThrow", "prevSong", "nextSong"],
    hold: ["sfxTambourine", "sfxWindChimesDown", "freezeChord", "tapTempoPedal", "prevProfile", "toggleTapTempoMode"]
  },
  party_show: {
    id: "party_show",
    name: "🎉 Party & Showman (เอนเตอร์เทน)",
    tap:  ["sfxTambourine", "sfxWindChimesDown", "sfxAirhorn", "sfxRimshot", "favPrev", "favNext"],
    hold: ["sfxDrumRoll", "sfxWindChimes", "sfxCheer", "sfxApplause", "panic", "toggleTapTempoMode"]
  }
};

const DEFAULT_MIDI_CONFIG = {
  inputId: "__ALL__",
  outChannel: 1,        // 1..16
  ccTriggerMode: "high", // "high" (val >= 64) | "any" (0..127)
  omniMode: true,
  userBankMidiMode: "official", // "official" (LSB 0..11, PC 0..49) | "linear" (LSB 0..4, PC 0..127)
  activePedalProfile: "allrounder",
  showStagePedalStrip: true,
  pedalSwitchMaps: [
    { type: "pc", channel: 1, number: 0 },
    { type: "pc", channel: 1, number: 1 },
    { type: "pc", channel: 1, number: 2 },
    { type: "pc", channel: 1, number: 3 },
    { type: "cc", channel: 1, number: 24 },
    { type: "cc", channel: 1, number: 25 }
  ],
  pedalSlots: ["sfxTambourine", "sfxWindChimesDown", "toggleSmartHarm", "soloBoost", "favPrev", "favNext"],
  pedalHoldSlots: ["sfxCymbalSwell", "sfxWindChimes", "freezeChord", "reverbThrow", "toggleAmbientPad", "toggleTapTempoMode"],
  exprPedal: {
    cc: 11,
    min: 0,
    max: 127,
    target: "off" // "off" | "morph" | "wah" | "reverb" | "padvol"
  },
  mappings: {
    sfxTambourine: null,
    sfxWindChimes: null,
    toggleSmartHarm: null,
    comboBoostThrow: null,
    reverbThrow: null,
    soloBoost: null,
    sfxWindChimesDown: null,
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
  { key: "none", shortLabel: "— ไม่ตั้งค่า —", debounceMs: 0, title: "ไม่ตั้งค่า (ว่าง)", desc: "ไม่ส่งคำสั่งเมื่อกดค้าง" },
  { key: "sfxTambourine", shortLabel: "🪇 Tambourine", instantTap: true, debounceMs: 45, title: "🪇 เคาะเสียง Tambourine (เคาะจังหวะสด)", desc: "ยิงเสียง Tambourine อัดจริงออกลำโพง AE-20 ทันทีตั้งแต่วินาทีที่แตะ (0ms เหยียบตามกลองได้คมกริบ)" },
  { key: "sfxWindChimes", shortLabel: "🔔 Chimes ↗", debounceMs: 140, title: "🔔 รูดเสียง Wind Chimes ↗ (รูดขึ้น)", desc: "ยิงเสียง Percussion Bar Chimes รูดขึ้น + Hall Reverb ออกลำโพง AE-20" },
  { key: "sfxWindChimesDown", shortLabel: "🔔 Chimes ↘", debounceMs: 140, title: "🔔 รูดเสียง Wind Chimes ↘ (รูดลง)", desc: "ยิงเสียง Percussion Bar Chimes รูดลง + Hall Reverb ออกลำโพง AE-20" },
  { key: "sfxCymbalSwell", shortLabel: "🌊 Cymbal Swell", debounceMs: 180, title: "🌊 ฉาบม้วน Cymbal Swell", desc: "ยิงเสียงฉาบม้วนส่งเข้าท่อนฮุก / เปิดเพลงช้า" },
  { key: "sfxAirhorn", shortLabel: "📢 Horn ปิ้วๆๆ", debounceMs: 140, title: "📢 DJ Airhorn ปิ้วๆๆ", desc: "ยิงเสียงแอร์ฮอร์น 3 จังหวะปลุกคนดูงานปาร์ตี้" },
  { key: "sfxRimshot", shortLabel: "🥁 ตึ่งโป๊ะ!", debounceMs: 140, title: "🥁 ตึ่งโป๊ะ! (Ba-Dum-Tss)", desc: "ยิงเสียงกลองรับมุกบนเวที" },
  { key: "sfxDrumRoll", shortLabel: "🪘 Drum Roll", debounceMs: 180, title: "🪘 รัวกลองสแนร์ (Drum Roll)", desc: "ยิงเสียงรัวกลองลุ้นรางวัล / เปิดตัว" },
  { key: "sfxApplause", shortLabel: "👏 ปรบมือ", debounceMs: 180, title: "👏 เสียงปรบมือผู้ชม", desc: "ยิงเสียงปรบมือจบโซโล่ / เปิดตัว" },
  { key: "sfxCheer", shortLabel: "🎉 เย่! Cheer", debounceMs: 180, title: "🎉 เสียงเฮเชียร์!", desc: "ยิงเสียงคนดูเฮเชียร์" },
  { key: "toggleSmartHarm", shortLabel: "🎺 Smart 4-Voice", debounceMs: 200, title: "🎺 เปิด/ปิด Smart 4-Voice Harmonizer", desc: "เหยียบสลับเสียงเดี่ยว (Solo) ↔ ประสาน 4 เสียงอัจฉริยะตามคีย์เพลงล่าสุดทันที" },
  { key: "freezeChord", shortLabel: "🔒 Freeze Chord", debounceMs: 180, title: "🔒 Freeze Chord / Gate Hold", desc: "ค้างคอร์ดหรือโน้ตเบสที่กำลังเป่าไว้เป็นฐาน (Drone) แล้วโซโล่ทับด้านบนได้เลย" },
  { key: "toggleRotator", shortLabel: "🔄 MIDI Rotator", debounceMs: 200, title: "🔄 เปิด/ปิด Brecker MIDI Rotator", desc: "สลับโหมดเป่าทีละโน้ตแล้วหมุนซ้อนเป็นคอร์ด 4 เสียงอัตโนมัติ" },
  { key: "toggleAmbientPad", shortLabel: "🎹 Ambient Pad", debounceMs: 200, title: "🎹 เปิด/ปิด Warm Ambient Pad", desc: "เปิดเสียง Pad นุ่มๆ รองพื้นตามคีย์เพลงปัจจุบัน (หรือ Fade Out เมื่อเหยียบซ้ำ)" },
  { key: "reverbThrow", shortLabel: "🌊 Reverb Throw", debounceMs: 80, momentary: true, title: "🌊 Reverb Throw (สาดหาง Reverb)", desc: "โหมด CC Momentary: เหยียบค้าง = สาด Reverb (CC#91→115) ถอนเท้า = คืนค่าเดิม • โหมด PC: สลับเปิด/ปิด" },
  { key: "soloBoost", shortLabel: "🔥 Solo Boost", debounceMs: 180, title: "🔥 เปิด/ปิด Solo Boost (ดันโซโล่พุ่ง)", desc: "เหยียบสลับดันความดังโซโล่ (CC#11 → 127) และคืนค่าเดิมเมื่อเหยียบซ้ำ" },
  { key: "comboBoostThrow", shortLabel: "🔥🌊 Boost + Rev", debounceMs: 80, momentary: true, title: "🔥🌊 Combo: Solo Boost + Reverb Throw (2-in-1)", desc: "แตะสั้น = Solo Boost / เหยียบค้าง = Reverb Throw (โหมด PC เปิดคู่พร้อมกัน)" },
  { key: "favPrev", shortLabel: "◀ Fav ก่อนหน้า", debounceMs: 180, title: "◀ เลื่อนช่อง Favorite ก่อนหน้า", desc: "เปลี่ยนไปยังช่องเสียงก่อนหน้าในหน้า Favorite ปัจจุบันทันที" },
  { key: "favNext", shortLabel: "▶ Fav ถัดไป", debounceMs: 180, title: "▶ เลื่อนช่อง Favorite ถัดไป", desc: "เปลี่ยนไปยังช่องเสียงถัดไปในหน้า Favorite ปัจจุบันทันที" },
  { key: "nextProfile", shortLabel: "🔄 สลับโหมดแป้น", debounceMs: 220, title: "🔄 สลับโหมดแป้นเหยียบถัดไป (Cycle Profile)", desc: "วนสลับโหมดแป้นเหยียบ All-Rounder → EWI Virtuoso → Hands-Free → Party & Showman" },
  { key: "prevProfile", shortLabel: "🔄 โหมดแป้นก่อน", debounceMs: 220, title: "🔄 ย้อนกลับโหมดแป้นเหยียบก่อนหน้า", desc: "ย้อนกลับไปยังโหมดโปรไฟล์แป้นเหยียบก่อนหน้า" },
  { key: "tapTempoPedal", shortLabel: "⏱ Tap BPM", instantTap: true, debounceMs: 90, title: "⏱ เหยียบ Tap Tempo (ซิงก์จังหวะสด)", desc: "เหยียบตามจังหวะกลองเพื่อตั้ง BPM และซิงก์ MIDI Clock Delay เข้า AE-20 อัตโนมัติ" },
  { key: "toggleTapTempoMode", shortLabel: "⏱ โหมดเคาะที่ [D]", debounceMs: 180, title: "⏱ เปิด/ปิดโหมดใช้ปุ่ม [D] เคาะ Tap Tempo", desc: "เปลี่ยนปุ่ม [D] เป็นแป้นเคาะจังหวะ BPM ชั่วคราว (พอหยุดเคาะ 3.8 วินาที ปุ่ม [D] จะกลับเป็น Solo Boost ให้อัตโนมัติ!)" },
  { key: "nextSong", shortLabel: "▶ Next Song", debounceMs: 240, title: "Next Song / Section (ท่อน/เพลงถัดไป)", desc: "เลื่อนไปยังท่อนหรือเพลงถัดไปในเซ็ตลิสต์และส่ง PC เข้า AE-20 ทันที" },
  { key: "prevSong", shortLabel: "◀ Prev Song", debounceMs: 240, title: "Prev Song / Section (ท่อน/เพลงก่อนหน้า)", desc: "ย้อนกลับไปยังท่อนหรือเพลงก่อนหน้าและส่ง PC เข้า AE-20 ทันที" },
  { key: "panic", shortLabel: "🔇 Panic", debounceMs: 180, title: "Panic (หยุดเสียงค้างทั้งหมด)", desc: "ส่ง All Notes Off (CC#123) ทุก Channel เพื่อหยุดเสียงค้าง" },
  { key: "resendPC", shortLabel: "🔄 Resend PC", debounceMs: 200, title: "Resend PC (ส่งคำสั่งเสียงซ้ำ)", desc: "ส่ง Bank Select + Program Change ของเพลงปัจจุบันซ้ำอีกครั้ง" },
  { key: "chordSolo", shortLabel: "Solo", debounceMs: 180, title: "Chord: Solo (ปิดประสาน)", desc: "ปิด Part 2–4 เหลือเสียงเมโลดี้เดี่ยว" },
  { key: "chordMaj", shortLabel: "Chord M", debounceMs: 180, title: "Chord: Major (M)", desc: "เปิดประสาน 4 เสียงคอร์ด Major สดทันที" },
  { key: "chordMin", shortLabel: "Chord m", debounceMs: 180, title: "Chord: minor (m)", desc: "เปิดประสาน 4 เสียงคอร์ด minor สดทันที" },
  { key: "chordDom7", shortLabel: "Chord 7", debounceMs: 180, title: "Chord: Dom7 (7)", desc: "เปิดประสาน 4 เสียงคอร์ด Dominant 7th สดทันที" }
];

// ============================================================================
// App State
// ============================================================================
S.studioState = loadStudioState();
S.midiConfig = loadMidiConfig();
S.activeSongPos = 0;
S.activeSectionPos = 0;

S.midiAccess = null;
S.selectedOut = null;
S.learningAction = null;
let lastTriggerTime = {};
S.midiLogs = [];
S.rawSvdBuffer = null;

// Modal & Stage Performance states
S.songModalMode = "add"; // "add" | "edit"
S.editingSongPos = -1;
S.modalSectionsDraft = [];
S.setlistModalMode = "new"; // "new" | "rename"
S.bpmTimer = null;
S.activeBpm = 0;
S.tapTimes = [];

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
  localStorage.setItem(STORAGE_KEYS.STUDIO_DATA, JSON.stringify(S.studioState));
  bus.dispatchEvent(new CustomEvent("cloud:push"));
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
  localStorage.setItem(STORAGE_KEYS.MIDI_CONFIG, JSON.stringify(S.midiConfig));
}

function clampSceneIdx(idx) {
  const n = Number(idx);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(SCENES_U05.length - 1, Math.floor(n)));
}

function getActiveSetlist() {
  let sl = S.studioState.setlists.find((s) => s.id === S.studioState.activeSetlistId);
  if (!sl) {
    sl = S.studioState.setlists[0];
    S.studioState.activeSetlistId = sl.id;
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


const FORBIDDEN_EXPORT_KEYS = new Set([
  "aiConfig",
  "ae20_u05_ai_config_v1",
  "geminiKey",
  "claudeKey",
  "apiKey",
  "USER_GEMINI_API_KEY",
  "GEMINI_API_KEY",
  "USER_ANTHROPIC_API_KEY",
  "ANTHROPIC_API_KEY"
]);

function sanitizeExportObject(input) {
  if (!input || typeof input !== "object") return input;
  if (Array.isArray(input)) return input.map(sanitizeExportObject);
  const out = {};
  for (const [k, v] of Object.entries(input)) {
    if (FORBIDDEN_EXPORT_KEYS.has(k) || /apikey|secret|token/i.test(k)) continue;
    if (typeof v === "string" && /(AIzaSy[A-Za-z0-9_-]{25,}|sk-ant-[A-Za-z0-9_-]{20,})/.test(v)) continue;
    out[k] = (v && typeof v === "object") ? sanitizeExportObject(v) : v;
  }
  return out;
}

function matchEmojiOnText(hay, catNum = 0) {
  if (/(guitar|rock\s*gt|overdrive|\bod\b|dist|strat|les\s*paul|shred|power\s*chord|dual\s*rock)/i.test(hay) || catNum === 10) return "🎸";
  if (/(harmonica|blues\s*harp|accordion|melodica|bandoneon|concertina)/i.test(hay)) return "🪗";
  if (/(bell|chime|kalimba|marimba|vibraphone|vibes|xylophone|glocken|celesta|music\s*box|steel\s*drum|handpan)/i.test(hay)) return "🔔";
  if (/(euro\s*synth|rave|trance|supersaw|edm|jump\s*brs|80s\s*jump|พร้อมตื๊ด)/i.test(hay)) return "🔥";
  if (/(ewi|fusion\s*ld|fusion\s*lead|brecker|synchro)/i.test(hay)) return "🚀";
  if (/(synth\s*brass|80'?s\s*synth|80s\s*city\s*pop|d-50\s*brs|jp\s*brass|poly\s*brass)/i.test(hay)) return "⚡";
  if (/(late\s*shift|dream|ethereal|ethrl|night|moon|ambient|warm\s*pad|space\s*pad|atmosphere)/i.test(hay)) return "🌙";

  if (/(sax|alto|tenor|sopran|bari|แซก)/i.test(hay)) return "🎷";
  if (/(flugel|french\s*hrn|french\s*horn|\bhorn\b)/i.test(hay) && !/air\s*horn|4-horn/i.test(hay)) return "📯";
  if (/(trumpet|trombone|\btp\b|mute\s*tp|brass|\bbrs\b|4-horn|tuba|cornet|fanfare)/i.test(hay) || catNum === 6) return "🎺";
  if (/(erhu|shakuhachi|koto|sitar|duduk|hulusi|suona|pipa|shamisen|ethnic|bagpipe|shanai|zampona|quena)/i.test(hay) || catNum === 8) return "🏮";
  if (/(flute|piccolo|clarinet|oboe|bassoon|recorder|whistle|ocarina|pan\s*flt|woodwind|ขลุ่ย)/i.test(hay)) return "🪈";
  if (/(violin|viola|cello|contrabass|strings|\bstr\b|orchestra|orch|pizz|tremolo\s*str)/i.test(hay) || catNum === 7) return "🎻";
  if (/(choir|vox|voice|vocal|scat|aah|ooh)/i.test(hay) || catNum === 11) return "🎤";
  if (/(drum|perc|taiko|timpani)/i.test(hay) || catNum === 12) return "🥁";
  if (/(\bbass\b|\bbs\b|sub\s*bass|synth\s*bs)/i.test(hay) && !/bassoon|bass\s*cl/i.test(hay)) return "🔊";
  if (/(organ|rotary|\bb3\b|piano|epiano|rhodes|wurli|clav|juno|jupiter|synth|saw|square|pulse|lead|pad|poly)/i.test(hay) || (catNum >= 1 && catNum <= 4) || catNum === 9) return "🎹";
  if (catNum === 5) return "🎷";
  return null;
}

function getSoundEmoji(name, meta = {}) {
  const raw = String(name || "").trim();
  if (!raw || /^init\s*scene$/i.test(raw)) return "⚪";
  const catNum = Number(meta?.presetCat || 0);

  // Match primary title + note + category first, then fallback to layer parts
  const primary = matchEmojiOnText(`${raw} ${meta?.note || ""} ${meta?.category || ""}`.toLowerCase(), catNum);
  if (primary) return primary;

  if (Array.isArray(meta?.parts) && meta.parts.length) {
    const fromParts = matchEmojiOnText(meta.parts.join(" ").toLowerCase(), 0);
    if (fromParts) return fromParts;
  }
  return "🎵";
}

function decorateSoundNameWithEmoji(name, meta = {}) {
  const raw = String(name || "").trim();
  if (!raw) return "";
  // Skip if name already starts with an emoji / pictograph
  if (/^[\p{Extended_Pictographic}\u2600-\u27BF]/u.test(raw)) return raw;
  return `${getSoundEmoji(raw, meta)} ${raw}`;
}

export { DEFAULT_MIDI_CONFIG, DEFAULT_SETLISTS, MAPPING_ACTIONS, PEDAL_PROFILES, SCENES_U05, STORAGE_KEYS, clampSceneIdx, clone, decorateSoundNameWithEmoji, getActiveSetlist, getSoundEmoji, initPWA, lastTriggerTime, loadStudioState, sanitizeExportObject, saveMidiConfig, saveStudioState, showToast };
