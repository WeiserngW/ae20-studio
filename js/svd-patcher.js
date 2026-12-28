// AE-20 Live Stage & Studio Suite — Module: js/svd-patcher.js
import { S, bus } from "./state.js";
import { SCENES_U05, showToast } from "./state.js";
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
      S.rawSvdBuffer = new Uint8Array(ev.target.result);
      document.getElementById("svdFileLabel").textContent =
        `พร้อมแพตช์: ${file.name} (${S.rawSvdBuffer.length.toLocaleString()} bytes)`;
      document.getElementById("btnGenerateSvd").disabled = false;
    };
    r.readAsArrayBuffer(file);
  }

  document.getElementById("btnGenerateSvd").onclick = () => {
    if (!S.rawSvdBuffer || S.rawSvdBuffer.length < 2679920) {
      alert("กรุณาเลือกไฟล์ AE-20_BKUP@.SVD ขนาด 2.68 MB");
      return;
    }
    const data = new Uint8Array(S.rawSvdBuffer);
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


export { setupSvdPatcher };
