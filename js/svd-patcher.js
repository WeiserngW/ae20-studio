// AE-20 Live Stage & Studio Suite — Module: js/svd-patcher.js
// Multi-Bank .SVD Browser & Reorderer (U01–U12, 600 Slots) + Live SysEx Capture + Visual .SVD Diff
import { S } from "./state.js";
import { SCENES_U05, showToast } from "./state.js";
import { findFactoryTone, readFullSceneFromAe20 } from "./library-editor.js";
import { sleepMs, sysexEnabled } from "./midi-sysex.js";

const SVD_MIN_SIZE = 2679920;
const SVD_BASE_REC = 0x40;
const SVD_REC_LEN = 0xB0C; // 2,828 bytes per User Scene
const SVD_TOTAL_SLOTS = 600; // U01-01 (0) .. U12-50 (599)

let svdSelectedIdx = 200; // Default U05-01
let svdClipboardIdx = -1;
let svdClipboardBytes = null;
let svdDiffBufferA = null;
let svdDiffBufferB = null;
let svdDiffNameA = "File A (Baseline)";
let svdDiffNameB = "File B (Updated)";

function slotIdxToLabel(idx) {
  const b = Math.floor(idx / 50) + 1;
  const n = (idx % 50) + 1;
  return `U${String(b).padStart(2, "0")}-${String(n).padStart(2, "0")}`;
}

function readAscii16(buf, offset) {
  let s = "";
  for (let i = 0; i < 16; i++) {
    const c = buf[offset + i];
    s += (c >= 0x20 && c <= 0x7E) ? String.fromCharCode(c) : " ";
  }
  return s.trim() || "INIT SCENE";
}

function writeAscii16(buf, offset, name) {
  const clean = String(name || "INIT SCENE").replace(/[^\x20-\x7E]/g, " ").padEnd(16, " ").slice(0, 16);
  for (let i = 0; i < 16; i++) buf[offset + i] = clean.charCodeAt(i);
}

function parseSvdSlot(svdBuf, idx) {
  if (!svdBuf || svdBuf.length < SVD_MIN_SIZE || idx < 0 || idx >= SVD_TOTAL_SLOTS) return null;
  const off = SVD_BASE_REC + idx * SVD_REC_LEN;
  const name = readAscii16(svdBuf, off);
  const parts = [];
  for (let p = 0; p < 4; p++) {
    const poff = off + 0x618 + p * 0x64;
    const sw = svdBuf[poff + 1] ? 1 : 0;
    const msb = svdBuf[poff + 2];
    const lsb = svdBuf[poff + 3];
    const pc = svdBuf[poff + 4];
    const level = svdBuf[poff + 5];
    const rawPan = svdBuf[poff + 6];
    const signedPan = rawPan > 127 ? rawPan - 256 : rawPan;
    const coarse = (svdBuf[poff + 7] ?? 64) - 64;
    const fine = (svdBuf[poff + 8] ?? 64) - 64;
    const toneObj = typeof findFactoryTone === "function" ? findFactoryTone(msb, lsb, pc) : null;
    parts.push({
      part: p + 1,
      sw,
      msb,
      lsb,
      pc,
      level,
      pan: 64 + signedPan,
      coarse,
      fine,
      toneName: toneObj ? toneObj.name : `${msb}/${lsb}/${pc}`
    });
  }
  return {
    idx,
    bank: Math.floor(idx / 50) + 1,
    num: (idx % 50) + 1,
    slotLabel: slotIdxToLabel(idx),
    name,
    parts
  };
}

function copySvdSlotBytes(svdBuf, idx) {
  const off = SVD_BASE_REC + idx * SVD_REC_LEN;
  return svdBuf.slice(off, off + SVD_REC_LEN);
}

function pasteSvdSlotBytes(svdBuf, targetIdx, recBytes) {
  if (!svdBuf || !recBytes || recBytes.length !== SVD_REC_LEN) return false;
  svdBuf.set(recBytes, SVD_BASE_REC + targetIdx * SVD_REC_LEN);
  return true;
}

function swapSvdSlots(svdBuf, idxA, idxB) {
  if (!svdBuf || idxA === idxB) return false;
  const bytesA = copySvdSlotBytes(svdBuf, idxA);
  const bytesB = copySvdSlotBytes(svdBuf, idxB);
  pasteSvdSlotBytes(svdBuf, idxA, bytesB);
  pasteSvdSlotBytes(svdBuf, idxB, bytesA);
  return true;
}

function encodeEditorStateIntoSvdSlot(svdBuf, targetIdx, edState) {
  if (!svdBuf || svdBuf.length < SVD_MIN_SIZE || !edState) return false;
  // Preserve valid Roland template bytes from existing slot (or U12-50 pristine INIT SCENE if blank)
  const existing = copySvdSlotBytes(svdBuf, targetIdx);
  const rec = new Uint8Array(existing);
  writeAscii16(rec, 0, edState.name || "Live Scene");

  for (let p = 0; p < 4; p++) {
    const pt = edState.parts?.[p];
    if (!pt) continue;
    const poff = 0x618 + p * 0x64;
    rec[poff + 0] = pt.mode ? 1 : 0;
    rec[poff + 1] = pt.sw ? 1 : 0;
    rec[poff + 2] = pt.msb & 0x7F;
    rec[poff + 3] = pt.lsb & 0x7F;
    rec[poff + 4] = pt.pc & 0x7F;
    rec[poff + 5] = pt.level & 0x7F;
    rec[poff + 6] = ((pt.pan ?? 64) - 64) & 0xFF;
    rec[poff + 7] = Math.max(16, Math.min(112, 64 + (pt.coarse || 0)));
    rec[poff + 8] = Math.max(14, Math.min(114, 64 + (pt.fine || 0)));
  }
  pasteSvdSlotBytes(svdBuf, targetIdx, rec);
  return true;
}

function diffSvdBuffers(bufA, bufB) {
  if (!bufA || !bufB || bufA.length < SVD_MIN_SIZE || bufB.length < SVD_MIN_SIZE) return [];
  const diffs = [];
  for (let idx = 0; idx < SVD_TOTAL_SLOTS; idx++) {
    const off = SVD_BASE_REC + idx * SVD_REC_LEN;
    let changedBytes = 0;
    for (let b = 0; b < SVD_REC_LEN; b++) {
      if (bufA[off + b] !== bufB[off + b]) changedBytes++;
    }
    if (changedBytes === 0) continue;

    const slotA = parseSvdSlot(bufA, idx);
    const slotB = parseSvdSlot(bufB, idx);
    const reasons = [];
    if (slotA.name !== slotB.name) reasons.push(`ชื่อ (${slotA.name} → ${slotB.name})`);
    for (let p = 0; p < 4; p++) {
      const pa = slotA.parts[p];
      const pb = slotB.parts[p];
      const pChanges = [];
      if (pa.sw !== pb.sw) pChanges.push(pb.sw ? "ON" : "OFF");
      if (pa.msb !== pb.msb || pa.lsb !== pb.lsb || pa.pc !== pb.pc) pChanges.push(`Tone→${pb.toneName}`);
      if (pa.level !== pb.level) pChanges.push(`Lvl ${pa.level}→${pb.level}`);
      if (pa.coarse !== pb.coarse) pChanges.push(`Pitch ${pa.coarse}→${pb.coarse}`);
      if (pChanges.length) reasons.push(`P${p + 1}: ${pChanges.join(", ")}`);
    }
    if (!reasons.length) reasons.push("FX / Control / Common params");

    diffs.push({
      idx,
      bank: slotA.bank,
      slotLabel: slotA.slotLabel,
      nameA: slotA.name,
      nameB: slotB.name,
      changedBytes,
      summary: reasons.join(" • ")
    });
  }
  return diffs;
}

function cherryPickSvdSlot(bufA, bufB, idx) {
  if (!bufA || !bufB || idx < 0 || idx >= SVD_TOTAL_SLOTS) return false;
  const recB = copySvdSlotBytes(bufB, idx);
  return pasteSvdSlotBytes(bufA, idx, recB);
}

function downloadSvdBlob(uint8, filename) {
  const blob = new Blob([uint8], { type: "application/octet-stream" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function setupSvdPatcher() {
  const dropzone = document.getElementById("svdDropzone");
  const fileInput = document.getElementById("svdFileInput");
  if (!dropzone || !fileInput) return;

  const bankFilterEl = document.getElementById("svdBankFilter");
  const searchEl = document.getElementById("svdSlotSearch");
  const gridEl = document.getElementById("svdSlotsGrid");
  const detailEl = document.getElementById("svdSelectedDetail");
  const exportWsBtn = document.getElementById("btnExportWorkspaceSvd");
  const copyBtn = document.getElementById("btnSvdCopySlot");
  const pasteBtn = document.getElementById("btnSvdPasteSlot");
  const swapBtn = document.getElementById("btnSvdSwapSlot");
  const renameBtn = document.getElementById("btnSvdRenameSlot");
  const captureBtn = document.getElementById("btnSvdCaptureLive");

  const renderSvdSelectedDetail = () => {
    if (!detailEl) return;
    if (!S.rawSvdBuffer || S.rawSvdBuffer.length < SVD_MIN_SIZE) {
      detailEl.textContent = "โหลดไฟล์ .SVD ด้านบนเพื่อเปิดดูและจัดการ User Scene ทั้ง 600 ช่อง (U01–U12)";
      return;
    }
    const info = parseSvdSlot(S.rawSvdBuffer, svdSelectedIdx);
    if (!info) return;
    const activeParts = info.parts
      .filter((p) => p.sw)
      .map((p) => `P${p.part}: ${p.toneName} (Lvl ${p.level}${p.coarse ? `, ${p.coarse > 0 ? "+" : ""}${p.coarse}st` : ""})`)
      .join(" | ") || "ไม่มี Part ที่เปิดอยู่";
    const clipHint = svdClipboardIdx >= 0 ? ` • 📋 คัดลอกค้างไว้: ${slotIdxToLabel(svdClipboardIdx)}` : "";
    detailEl.textContent = `เลือกช่อง ${info.slotLabel}: "${info.name}" — ${activeParts}${clipHint}`;

    if (pasteBtn) pasteBtn.disabled = !svdClipboardBytes;
    if (swapBtn) swapBtn.disabled = svdClipboardIdx < 0 || svdClipboardIdx === svdSelectedIdx;
    if (copyBtn) copyBtn.disabled = false;
    if (renameBtn) renameBtn.disabled = false;
    if (captureBtn) captureBtn.disabled = false;
    if (exportWsBtn) exportWsBtn.disabled = false;
  };

  const renderSvdWorkspace = () => {
    if (!gridEl) return;
    gridEl.innerHTML = "";
    if (!S.rawSvdBuffer || S.rawSvdBuffer.length < SVD_MIN_SIZE) {
      renderSvdSelectedDetail();
      return;
    }
    const bankVal = bankFilterEl ? bankFilterEl.value : "5";
    const q = (searchEl?.value || "").trim().toLowerCase();
    const startIdx = bankVal === "all" ? 0 : (Math.max(1, parseInt(bankVal, 10) || 5) - 1) * 50;
    const endIdx = bankVal === "all" ? SVD_TOTAL_SLOTS : startIdx + 50;

    const frag = document.createDocumentFragment();
    for (let idx = startIdx; idx < endIdx; idx++) {
      const slot = parseSvdSlot(S.rawSvdBuffer, idx);
      if (!slot) continue;
      if (q && !`${slot.slotLabel} ${slot.name}`.toLowerCase().includes(q)) continue;

      const card = document.createElement("button");
      card.type = "button";
      card.className = "svd-slot-card" +
        (idx === svdSelectedIdx ? " selected" : "") +
        (idx === svdClipboardIdx ? " copied" : "") +
        (slot.name === "INIT SCENE" ? " is-init" : "");

      const activeCount = slot.parts.filter((p) => p.sw).length;
      const codeEl = document.createElement("span");
      codeEl.className = "svd-slot-code";
      codeEl.textContent = slot.slotLabel;

      const nameEl = document.createElement("strong");
      nameEl.className = "svd-slot-name";
      nameEl.textContent = slot.name;

      const metaEl = document.createElement("span");
      metaEl.className = "svd-slot-meta";
      metaEl.textContent = `${activeCount}P`;

      card.appendChild(codeEl);
      card.appendChild(nameEl);
      card.appendChild(metaEl);
      card.onclick = () => {
        svdSelectedIdx = idx;
        renderSvdWorkspace();
      };
      frag.appendChild(card);
    }
    gridEl.appendChild(frag);
    renderSvdSelectedDetail();
  };

  function loadSvd(file) {
    const r = new FileReader();
    r.onload = (ev) => {
      S.rawSvdBuffer = new Uint8Array(ev.target.result);
      document.getElementById("svdFileLabel").textContent =
        `พร้อมแพตช์: ${file.name} (${S.rawSvdBuffer.length.toLocaleString()} bytes)`;
      document.getElementById("btnGenerateSvd").disabled = false;
      renderSvdWorkspace();
    };
    r.readAsArrayBuffer(file);
  }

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

  // Classic 1-Click Bank U05 (U05-01 .. U05-18) Patcher (100% Backward Compatible)
  document.getElementById("btnGenerateSvd").onclick = () => {
    if (!S.rawSvdBuffer || S.rawSvdBuffer.length < SVD_MIN_SIZE) {
      alert("กรุณาเลือกไฟล์ AE-20_BKUP@.SVD ขนาด 2.68 MB");
      return;
    }
    const data = new Uint8Array(S.rawSvdBuffer);
    const tplOff = SVD_BASE_REC + 200 * SVD_REC_LEN;
    const initTemplate = data.slice(tplOff, tplOff + SVD_REC_LEN);

    SCENES_U05.forEach((sc, i) => {
      const off = SVD_BASE_REC + (200 + i) * SVD_REC_LEN;
      const rec = new Uint8Array(initTemplate);
      writeAscii16(rec, 0, sc.name);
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

    S.rawSvdBuffer = data;
    renderSvdWorkspace();
    downloadSvdBlob(data, "AE-20_18SCENES_U05.SVD");

    const con = document.getElementById("svdConsole");
    con.classList.remove("hidden");
    con.textContent =
      "สร้างไฟล์ AE-20_18SCENES_U05.SVD สำเร็จ!\nนำไป Restore ลงเครื่องแล้วเลือก Bank U05 (U05-01 – U05-18) ได้ทันที";
    showToast("ดาวน์โหลด AE-20_18SCENES_U05.SVD สำเร็จ");
  };

  // Multi-Bank Workspace Actions
  if (bankFilterEl) bankFilterEl.onchange = renderSvdWorkspace;
  if (searchEl) searchEl.oninput = renderSvdWorkspace;

  if (copyBtn) {
    copyBtn.onclick = () => {
      if (!S.rawSvdBuffer) return;
      svdClipboardIdx = svdSelectedIdx;
      svdClipboardBytes = copySvdSlotBytes(S.rawSvdBuffer, svdSelectedIdx);
      renderSvdWorkspace();
      showToast(`📋 คัดลอกช่อง ${slotIdxToLabel(svdSelectedIdx)} แล้ว (เลือกช่องปลายทางแล้วกด Paste หรือ Swap)`);
    };
  }
  if (pasteBtn) {
    pasteBtn.onclick = () => {
      if (!S.rawSvdBuffer || !svdClipboardBytes) return;
      pasteSvdSlotBytes(S.rawSvdBuffer, svdSelectedIdx, svdClipboardBytes);
      renderSvdWorkspace();
      showToast(`📥 วางทับลงช่อง ${slotIdxToLabel(svdSelectedIdx)} แล้ว`);
    };
  }
  if (swapBtn) {
    swapBtn.onclick = () => {
      if (!S.rawSvdBuffer || svdClipboardIdx < 0) return;
      const fromLbl = slotIdxToLabel(svdClipboardIdx);
      const toLbl = slotIdxToLabel(svdSelectedIdx);
      swapSvdSlots(S.rawSvdBuffer, svdClipboardIdx, svdSelectedIdx);
      svdClipboardIdx = svdSelectedIdx;
      svdClipboardBytes = copySvdSlotBytes(S.rawSvdBuffer, svdSelectedIdx);
      renderSvdWorkspace();
      showToast(`⇄ สลับช่อง ${fromLbl} ↔ ${toLbl} เรียบร้อย`);
    };
  }
  if (renameBtn) {
    renameBtn.onclick = () => {
      if (!S.rawSvdBuffer) return;
      const cur = parseSvdSlot(S.rawSvdBuffer, svdSelectedIdx);
      const next = prompt(`ตั้งชื่อใหม่ให้ช่อง ${cur.slotLabel} (สูงสุด 16 ตัวอักษรภาษาอังกฤษ):`, cur.name);
      if (next === null) return;
      writeAscii16(S.rawSvdBuffer, SVD_BASE_REC + svdSelectedIdx * SVD_REC_LEN, next);
      renderSvdWorkspace();
      showToast(`✏️ เปลี่ยนชื่อ ${cur.slotLabel} แล้ว`);
    };
  }
  if (captureBtn) {
    captureBtn.onclick = async () => {
      if (!S.rawSvdBuffer || S.rawSvdBuffer.length < SVD_MIN_SIZE) {
        alert("กรุณาโหลดไฟล์ .SVD ด้านบนก่อนครับ");
        return;
      }
      const targetLbl = slotIdxToLabel(svdSelectedIdx);
      if (S.selectedOut && sysexEnabled) {
        showToast(`📡 กำลังดึง Temporary Scene สดจาก AE-20 ลงช่อง ${targetLbl}...`);
        await readFullSceneFromAe20(true);
        await sleepMs(260);
      }
      encodeEditorStateIntoSvdSlot(S.rawSvdBuffer, svdSelectedIdx, S.editorState);
      renderSvdWorkspace();
      showToast(`✅ บันทึกเสียง "${S.editorState?.name || "Live Scene"}" ลงช่อง ${targetLbl} ใน Workspace แล้ว!`);
    };
  }
  if (exportWsBtn) {
    exportWsBtn.onclick = () => {
      if (!S.rawSvdBuffer || S.rawSvdBuffer.length < SVD_MIN_SIZE) return;
      const dt = new Date().toISOString().slice(0, 10);
      downloadSvdBlob(S.rawSvdBuffer, `AE-20_CUSTOM_BANKS_${dt}.SVD`);
      showToast("💾 ดาวน์โหลดไฟล์ .SVD ที่แก้ไขแล้วสำเร็จ");
    };
  }

  // ==========================================================================
  // Visual .SVD Diff Tool (File A: Baseline vs File B: Updated + Cherry-Pick)
  // ==========================================================================
  const fileAIn = document.getElementById("svdDiffFileA");
  const fileBIn = document.getElementById("svdDiffFileB");
  const btnLoadA = document.getElementById("btnSvdLoadA");
  const btnUseWsA = document.getElementById("btnSvdUseWorkspaceA");
  const btnLoadB = document.getElementById("btnSvdLoadB");
  const diffBankSel = document.getElementById("svdDiffBankFilter");
  const diffSearchIn = document.getElementById("svdDiffSearch");
  const diffBodyEl = document.getElementById("svdDiffTableBody");
  const diffSummaryEl = document.getElementById("svdDiffSummary");
  const btnExportMergedA = document.getElementById("btnSvdExportMergedA");
  const btnCherryAll = document.getElementById("btnSvdCherryPickAll");

  const renderSvdDiffTable = () => {
    if (!diffBodyEl || !diffSummaryEl) return;
    diffBodyEl.innerHTML = "";

    if (!svdDiffBufferA || !svdDiffBufferB) {
      diffSummaryEl.textContent = `ไฟล์ A: ${svdDiffBufferA ? svdDiffNameA : "ยังไม่เลือก"} • ไฟล์ B: ${svdDiffBufferB ? svdDiffNameB : "ยังไม่เลือก"}`;
      if (btnExportMergedA) btnExportMergedA.disabled = !svdDiffBufferA;
      if (btnCherryAll) btnCherryAll.disabled = true;
      return;
    }

    const allDiffs = diffSvdBuffers(svdDiffBufferA, svdDiffBufferB);
    const bFilter = diffBankSel ? diffBankSel.value : "all";
    const q = (diffSearchIn?.value || "").trim().toLowerCase();
    const filtered = allDiffs.filter((d) => {
      if (bFilter !== "all" && String(d.bank) !== bFilter) return false;
      if (q && !`${d.slotLabel} ${d.nameA} ${d.nameB} ${d.summary}`.toLowerCase().includes(q)) return false;
      return true;
    });

    diffSummaryEl.textContent = allDiffs.length === 0
      ? `✅ ไฟล์ A (${svdDiffNameA}) และ B (${svdDiffNameB}) เหมือนกันทุกช่อง 100%`
      : `🔍 พบความต่างทั้งหมด ${allDiffs.length} ช่อง (แสดง ${filtered.length} ช่อง) • กด Cherry-Pick เพื่อดึงเฉพาะช่องจาก B → A`;

    if (btnExportMergedA) btnExportMergedA.disabled = false;
    if (btnCherryAll) btnCherryAll.disabled = filtered.length === 0;

    if (btnCherryAll) {
      btnCherryAll.onclick = () => {
        filtered.forEach((d) => cherryPickSvdSlot(svdDiffBufferA, svdDiffBufferB, d.idx));
        S.rawSvdBuffer = new Uint8Array(svdDiffBufferA);
        renderSvdWorkspace();
        renderSvdDiffTable();
        showToast(`🍒 Cherry-Pick รวม ${filtered.length} ช่องจาก B → A แล้ว!`);
      };
    }

    filtered.forEach((d) => {
      const tr = document.createElement("tr");

      const tdSlot = document.createElement("td");
      tdSlot.innerHTML = `<strong>${d.slotLabel}</strong>`;

      const tdNames = document.createElement("td");
      const sA = document.createElement("span");
      sA.className = "diff-name-a";
      sA.textContent = d.nameA;
      const arrow = document.createElement("span");
      arrow.textContent = " → ";
      const sB = document.createElement("strong");
      sB.className = "diff-name-b";
      sB.textContent = d.nameB;
      tdNames.append(sA, arrow, sB);

      const tdBytes = document.createElement("td");
      tdBytes.textContent = `${d.changedBytes} B`;

      const tdSum = document.createElement("td");
      tdSum.className = "diff-param-sum";
      tdSum.textContent = d.summary;

      const tdAct = document.createElement("td");
      const pickBtn = document.createElement("button");
      pickBtn.type = "button";
      pickBtn.className = "primary";
      pickBtn.style.cssText = "padding:4px 9px; font-size:11.5px; white-space:nowrap;";
      pickBtn.textContent = "🍒 B → A";
      pickBtn.onclick = () => {
        cherryPickSvdSlot(svdDiffBufferA, svdDiffBufferB, d.idx);
        S.rawSvdBuffer = new Uint8Array(svdDiffBufferA);
        renderSvdWorkspace();
        renderSvdDiffTable();
        showToast(`🍒 ดึงช่อง ${d.slotLabel} ("${d.nameB}") จาก B → A แล้ว`);
      };
      tdAct.appendChild(pickBtn);

      tr.append(tdSlot, tdNames, tdBytes, tdSum, tdAct);
      diffBodyEl.appendChild(tr);
    });
  };

  if (btnLoadA && fileAIn) {
    btnLoadA.onclick = () => fileAIn.click();
    fileAIn.onchange = (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = (ev) => {
        svdDiffBufferA = new Uint8Array(ev.target.result);
        svdDiffNameA = f.name;
        const lbl = document.getElementById("svdDiffLabelA");
        if (lbl) lbl.textContent = `${f.name} (${svdDiffBufferA.length.toLocaleString()} B)`;
        renderSvdDiffTable();
      };
      r.readAsArrayBuffer(f);
    };
  }
  if (btnUseWsA) {
    btnUseWsA.onclick = () => {
      if (!S.rawSvdBuffer || S.rawSvdBuffer.length < SVD_MIN_SIZE) {
        alert("ยังไม่ได้โหลดไฟล์ใน Workspace ด้านบนครับ");
        return;
      }
      svdDiffBufferA = new Uint8Array(S.rawSvdBuffer);
      svdDiffNameA = "Workspace ปัจจุบัน";
      const lbl = document.getElementById("svdDiffLabelA");
      if (lbl) lbl.textContent = svdDiffNameA;
      renderSvdDiffTable();
      showToast("ใช้ไฟล์ใน Workspace เป็น File A (Baseline) แล้ว");
    };
  }
  if (btnLoadB && fileBIn) {
    btnLoadB.onclick = () => fileBIn.click();
    fileBIn.onchange = (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = (ev) => {
        svdDiffBufferB = new Uint8Array(ev.target.result);
        svdDiffNameB = f.name;
        const lbl = document.getElementById("svdDiffLabelB");
        if (lbl) lbl.textContent = `${f.name} (${svdDiffBufferB.length.toLocaleString()} B)`;
        renderSvdDiffTable();
      };
      r.readAsArrayBuffer(f);
    };
  }
  if (diffBankSel) diffBankSel.onchange = renderSvdDiffTable;
  if (diffSearchIn) diffSearchIn.oninput = renderSvdDiffTable;
  if (btnExportMergedA) {
    btnExportMergedA.onclick = () => {
      if (!svdDiffBufferA) return;
      const dt = new Date().toISOString().slice(0, 10);
      downloadSvdBlob(svdDiffBufferA, `AE-20_MERGED_${dt}.SVD`);
      showToast("💾 ดาวน์โหลดไฟล์ A ที่รวมผล Cherry-Pick แล้วสำเร็จ");
    };
  }

  renderSvdWorkspace();
  renderSvdDiffTable();
}

export {
  SVD_BASE_REC,
  SVD_MIN_SIZE,
  SVD_REC_LEN,
  SVD_TOTAL_SLOTS,
  cherryPickSvdSlot,
  copySvdSlotBytes,
  diffSvdBuffers,
  encodeEditorStateIntoSvdSlot,
  parseSvdSlot,
  pasteSvdSlotBytes,
  setupSvdPatcher,
  slotIdxToLabel,
  swapSvdSlots
};
