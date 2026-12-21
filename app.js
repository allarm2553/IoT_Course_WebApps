/**
 * =========================================================================
 * 🚀 MCU WebApps - Master Portal & Instructor Console Application
 * =========================================================================
 */

// Application State
const state = {
  isSoundOn: true,
  currentTrack: 'all',
  modules: [],
  parsedStudents: [],
  masterGasUrl: '',
  showTScoreMode: false,
  onlinePorts: {},
  unitPolicies: {},
  teacherPin: 'teacher',
  audioCtx: null
};

// =========================================================================
// 1. INITIALIZATION & SOUND SYNTHESIZER
// =========================================================================

document.addEventListener('DOMContentLoaded', () => {
  // Load saved settings
  state.masterGasUrl = localStorage.getItem('mcu_master_gas_url') || '';
  if (state.masterGasUrl) {
    const input = document.getElementById('inputMasterGasUrl');
    if (input) input.value = state.masterGasUrl;
    document.getElementById('statGasStatus').innerHTML = '🟢 บันทึกแล้ว';
    document.getElementById('statGasStatus').style.color = 'var(--emerald)';
  }

  // Load modules
  loadModules();

  // Populate mock roster data if none exists
  initDefaultRosterData();

  // Auto health-check loop every 10 seconds
  checkPortsHealth();
  setInterval(checkPortsHealth, 10000);
});

function playTone(freq = 600, duration = 0.05, type = 'sine', gainVal = 0.08) {
  if (!state.isSoundOn) return;
  try {
    if (!state.audioCtx) {
      state.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    const osc = state.audioCtx.createOscillator();
    const gain = state.audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, state.audioCtx.currentTime);
    gain.gain.setValueAtTime(gainVal, state.audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, state.audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(state.audioCtx.destination);
    osc.start();
    osc.stop(state.audioCtx.currentTime + duration);
  } catch (e) {}
}

function toggleSound() {
  state.isSoundOn = !state.isSoundOn;
  const btn = document.getElementById('btnSound');
  const txt = document.getElementById('txtSound');
  if (state.isSoundOn) {
    btn.innerHTML = '<i class="fa-solid fa-volume-high"></i> <span>เสียง: เปิด</span>';
    playTone(880, 0.08);
  } else {
    btn.innerHTML = '<i class="fa-solid fa-volume-xmark"></i> <span>เสียง: ปิด</span>';
  }
}

// =========================================================================
// 2. DYNAMIC MODULES LOADING & RENDERING
// =========================================================================

async function loadModules() {
  try {
    const res = await fetch('/api/modules');
    if (res.ok) {
      state.modules = await res.json();
    } else {
      throw new Error('API fallback');
    }
  } catch (e) {
    console.warn('Loading fallback modules.json directly');
    const res = await fetch('modules.json');
    state.modules = await res.json();
  }

  document.getElementById('statTotalUnits').textContent = state.modules.length;
  await loadUnitPolicies();
  renderModulesGrid();
  renderAccessControlTable();
  populateDropdowns();
  updateDispatchPreview();
}

const IS_LOCAL_HOST = ['localhost', '127.0.0.1'].includes(window.location.hostname);

function renderModulesGrid() {
  const container = document.getElementById('modulesGrid');
  container.innerHTML = '';

  const filtered = state.currentTrack === 'all' 
    ? state.modules 
    : state.modules.filter(m => m.track === state.currentTrack);

  filtered.forEach(mod => {
    const isOnline = IS_LOCAL_HOST ? state.onlinePorts[mod.port] : true;
    const gasParam = state.masterGasUrl ? `?gas=${encodeURIComponent(state.masterGasUrl)}` : '';
    const labUrl = IS_LOCAL_HOST
      ? `http://localhost:${mod.port}/${gasParam}`
      : `./${mod.folder}/${gasParam}`;
    const pStatus = getUnitPolicyStatus(mod.id);

    const card = document.createElement('div');
    card.className = 'module-card';
    card.innerHTML = `
      <div>
        <div class="module-top">
          <span class="lab-badge">${mod.labNumber}</span>
          <div style="display:flex;align-items:center;gap:6px;">
            <span style="font-size:0.68rem;font-weight:700;padding:2px 7px;border-radius:999px;background:${pStatus.bg};color:${pStatus.color};border:1px solid ${pStatus.color}44;">${pStatus.label}</span>
            <span class="port-status">
              <span class="status-dot ${isOnline ? 'online' : ''}"></span>
              <span>${IS_LOCAL_HOST ? 'Port ' + mod.port : 'Online (Web)'}</span>
            </span>
          </div>
        </div>

        <h3 class="module-title">${mod.titleTh || mod.title}</h3>
        <div class="module-title-en">${mod.title}</div>

        <div class="module-tags">
          ${(mod.hardware || []).map(h => `<span class="tag-badge"><i class="fa-solid fa-microchip"></i> ${h}</span>`).join('')}
          ${(mod.protocols || []).map(p => `<span class="tag-badge" style="color:var(--cyan);"><i class="fa-solid fa-network-wired"></i> ${p}</span>`).join('')}
        </div>
      </div>

      <div class="module-actions">
        <a href="${labUrl}" target="_blank" class="btn-action primary" onclick="playTone(700, 0.05)">
          <i class="fa-solid fa-arrow-up-right-from-square"></i> เปิดแล็บ
        </a>
        ${IS_LOCAL_HOST ? `<button class="btn-action" title="เปิดใน VS Code Wokwi" onclick="openModuleVsCode('${mod.folder}')">
          <i class="fa-solid fa-code"></i> VS Code
        </button>` : ''}
        <a href="./${mod.folder}/${mod.folder}_vscode_wokwi_template.zip" download class="btn-action" title="ดาวน์โหลด Template ZIP">
          <i class="fa-solid fa-download"></i> .zip
        </a>
      </div>
    `;
    container.appendChild(card);
  });
}

function filterTrack(trackId) {
  playTone(550, 0.04);
  state.currentTrack = trackId;
  document.querySelectorAll('.pill-btn').forEach(btn => btn.classList.remove('active'));
  event.currentTarget.classList.add('active');
  renderModulesGrid();
}

function populateDropdowns() {
  const dispatchSelect = document.getElementById('selectDispatchModule');
  const resetSelect = document.getElementById('selectResetLabId');

  dispatchSelect.innerHTML = '';
  resetSelect.innerHTML = '<option value="all">ทุกแล็บ (All Labs)</option>';

  state.modules.forEach(m => {
    const opt1 = document.createElement('option');
    opt1.value = m.id;
    opt1.textContent = `${m.labNumber}: ${m.titleTh || m.title} (Port ${m.port})`;
    opt1.dataset.port = m.port;
    opt1.dataset.folder = m.folder;
    dispatchSelect.appendChild(opt1);

    const opt2 = document.createElement('option');
    opt2.value = m.id;
    opt2.textContent = `${m.labNumber}: ${m.title}`;
    resetSelect.appendChild(opt2);
  });
}

function openModuleVsCode(folder) {
  playTone(800, 0.05);
  const workspacePath = `/Users/allarmmac/myjob_folder/MyLaB/MCU_WebApps/${folder}/vscode-wokwi-template`;
  
  // Launch via macOS custom URL scheme handler
  window.location.href = `vscode://file${workspacePath}`;

  // Also call backend launcher as fallback
  fetch('/api/open-vscode', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ workspacePath: `${folder}/vscode-wokwi-template` })
  }).catch(() => {});
}

// =========================================================================
// 3. HEALTH CHECK & PORT STATUS
// =========================================================================

async function checkPortsHealth() {
  if (!IS_LOCAL_HOST) {
    const statElem = document.getElementById('statOnlineUnits');
    if (statElem) {
      statElem.textContent = `${state.modules.length} / ${state.modules.length}`;
      statElem.style.color = 'var(--emerald)';
    }
    return;
  }
  try {
    const res = await fetch('/api/health-check');
    if (res.ok) {
      const data = await res.json();
      state.onlinePorts = data.ports || {};
      
      let onlineCount = 0;
      Object.values(state.onlinePorts).forEach(isUp => { if (isUp) onlineCount++; });
      
      const statElem = document.getElementById('statOnlineUnits');
      if (statElem) {
        statElem.textContent = `${onlineCount} / ${state.modules.length}`;
        statElem.style.color = onlineCount > 0 ? 'var(--emerald)' : 'var(--text-muted)';
      }
      renderModulesGrid();
    }
  } catch (e) {
    // Silent fail in dev
  }
}

// =========================================================================
// 4. INSTRUCTOR CONSOLE & MASTER GAS HUB
// =========================================================================

function toggleTeacherConsole() {
  playTone(650, 0.05);
  const panel = document.getElementById('instructorPanel');
  const btn = document.getElementById('btnTeacherConsole');

  if (panel && panel.style.display === 'block') {
    panel.style.display = 'none';
    sessionStorage.removeItem('mcu_teacher_auth');
    if (btn) {
      btn.classList.remove('active');
      btn.innerHTML = '<i class="fa-solid fa-shield-halved"></i> <span>โหมดครูผู้สอน</span>';
    }
    return;
  }

  // Always require teacher password whenever opening the Instructor Console
  openTeacherAuthModal();
}

function openTeacherAuthModal() {
  const modal = document.getElementById('modalTeacherAuth');
  const input = document.getElementById('inputTeacherAuthPassword');
  const errMsg = document.getElementById('msgTeacherAuthError');
  if (!modal || !input) return;
  input.value = '';
  if (errMsg) errMsg.style.display = 'none';
  modal.style.setProperty('display', 'flex', 'important');
  setTimeout(() => input.focus(), 100);
}

function submitTeacherAuth() {
  const input = document.getElementById('inputTeacherAuthPassword');
  const errMsg = document.getElementById('msgTeacherAuthError');
  const val = input.value.trim();

  // Master password: "teacher"
  if (val === 'teacher') {
    playTone(1000, 0.15);
    sessionStorage.setItem('mcu_teacher_auth', 'true');
    closeModal('modalTeacherAuth');

    const panel = document.getElementById('instructorPanel');
    const btn = document.getElementById('btnTeacherConsole');
    panel.style.display = 'block';
    btn.classList.add('active');
    btn.innerHTML = '<i class="fa-solid fa-lock-open"></i> <span>โหมดครูผู้สอน (ล็อกอินแล้ว)</span>';
    panel.scrollIntoView({ behavior: 'smooth' });
  } else {
    playTone(300, 0.2, 'sawtooth');
    if (errMsg) errMsg.style.display = 'block';
    input.classList.add('shake');
    setTimeout(() => input.classList.remove('shake'), 400);
  }
}

function logoutTeacher() {
  playTone(600, 0.1);
  sessionStorage.removeItem('mcu_teacher_auth');
  const panel = document.getElementById('instructorPanel');
  const btn = document.getElementById('btnTeacherConsole');
  panel.style.display = 'none';
  btn.classList.remove('active');
  btn.innerHTML = '<i class="fa-solid fa-shield-halved"></i> <span>โหมดครูผู้สอน</span>';
  alert('🔒 ล็อกแผงควบคุมระบบของครูผู้สอนเรียบร้อยแล้ว');
}

function togglePasswordVisibility(inputId, btn) {
  const input = document.getElementById(inputId);
  if (input.type === 'password') {
    input.type = 'text';
    btn.innerHTML = '<i class="fa-solid fa-eye-slash"></i>';
  } else {
    input.type = 'password';
    btn.innerHTML = '<i class="fa-solid fa-eye"></i>';
  }
}

function switchTeacherTab(tabId) {
  playTone(600, 0.04);
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));

  event.currentTarget.classList.add('active');
  document.getElementById(tabId).classList.add('active');

  if (tabId === 'tabTScore') {
    renderMasterScoreTable();
  }
}

function saveMasterGasUrl() {
  const url = document.getElementById('inputMasterGasUrl').value.trim();
  if (!url) {
    alert('กรุณากรอก URL ของ Google Apps Script');
    return;
  }
  state.masterGasUrl = url;
  localStorage.setItem('mcu_master_gas_url', url);
  playTone(900, 0.1);
  alert('บันทึก Master Google Apps Script URL เรียบร้อยแล้ว! ทุกลิงก์และ QR Code จะผูกกับชีตนี้ทันที');
  document.getElementById('statGasStatus').innerHTML = '🟢 บันทึกแล้ว';
  document.getElementById('statGasStatus').style.color = 'var(--emerald)';
  renderModulesGrid();
  updateDispatchPreview();
}

async function pingMasterGas() {
  const url = document.getElementById('inputMasterGasUrl').value.trim() || state.masterGasUrl;
  if (!url) {
    alert('กรุณากรอก Google Apps Script Web App URL ก่อนกดทดสอบ');
    return;
  }
  playTone(700, 0.05);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'ping' })
    });
    const data = await res.json();
    playTone(1000, 0.15);
    alert('⚡ ' + (data.message || 'เชื่อมต่อ Google Apps Script สำเร็จ!'));
  } catch (err) {
    alert('เชื่อมต่อไม่สำเร็จ หรืออาจติด CORS! กรุณาตรวจสอบว่า Deploy Web App เป็น "Who has access: Anyone" แล้วหรือยัง');
  }
}

function copyMasterCodeGs() {
  playTone(800, 0.05);
  fetch('Master_Code.gs')
    .then(r => r.text())
    .then(code => {
      navigator.clipboard.writeText(code);
      alert('คัดลอกโค้ด Master_Code.gs ลงคลิปบอร์ดแล้ว! สามารถนำไปแปะใน Google Sheets Extension -> Apps Script ได้ทันที');
    })
    .catch(() => alert('ไม่สามารถโหลด Master_Code.gs ได้'));
}

// =========================================================================
// 5. STUDENT ROSTER IMPORT (PDF / EXCEL / PASTE)
// =========================================================================

function handleFileRosterUpload(e) {
  const file = e.target.files[0];
  if (!file) return;

  const fileName = file.name.toLowerCase();
  playTone(750, 0.08);

  if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls') || fileName.endsWith('.csv')) {
    parseExcelRoster(file);
  } else if (fileName.endsWith('.pdf')) {
    parsePdfRoster(file);
  } else {
    alert('กรุณาเลือกไฟล์ .xlsx, .xls, .csv หรือ .pdf');
  }
}

function parseExcelRoster(file) {
  const reader = new FileReader();
  reader.onload = function(e) {
    const data = new Uint8Array(e.target.result);
    const workbook = XLSX.read(data, { type: 'array' });
    const firstSheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];
    const json = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

    const students = [];
    json.forEach((row, idx) => {
      if (idx === 0) return; // Skip header
      const rowStr = row.join(' ');
      const idMatch = rowStr.match(/\b\d{9,13}\b/);
      if (idMatch) {
        const studentId = idMatch[0];
        let name = row[1] || row[2] || 'ไม่ระบุชื่อ';
        let cls = row[2] || row[3] || '4/5';
        students.push({ studentId, name, classRoom: cls });
      }
    });

    if (students.length > 0) {
      setParsedRoster(students);
    } else {
      alert('ไม่พบข้อมูลรหัสนักศึกษาในไฟล์ Excel');
    }
  };
  reader.readAsArrayBuffer(file);
}

async function parsePdfRoster(file) {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const students = [];

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      const text = textContent.items.map(item => item.str).join(' ');

      // Match 11-digit student ID followed by Thai name
      const regex = /(\b\d{10,13}\b)\s*([^\d\n\r]{4,40})/g;
      let match;
      while ((match = regex.exec(text)) !== null) {
        students.push({
          studentId: match[1].trim(),
          name: match[2].trim(),
          classRoom: '4/5'
        });
      }
    }

    if (students.length > 0) {
      setParsedRoster(students);
    } else {
      alert('อ่านข้อความจาก PDF ได้ แต่ไม่พบรูปแบบรหัสนักศึกษา');
    }
  } catch (err) {
    alert('เกิดข้อผิดพลาดในการอ่านไฟล์ PDF: ' + err.message);
  }
}

function parsePastedRoster() {
  const text = document.getElementById('txtPasteRoster').value.trim();
  if (!text) {
    alert('กรุณาวางข้อความรายชื่อนักศึกษาก่อน');
    return;
  }

  const lines = text.split('\n');
  const students = [];

  lines.forEach(line => {
    const parts = line.trim().split(/[\t\s]{2,}|\t/);
    if (parts.length >= 2) {
      const studentId = parts[0].trim();
      const name = parts[1].trim();
      const classRoom = parts[2] ? parts[2].trim() : '4/5';
      if (studentId.match(/\d{5,}/)) {
        students.push({ studentId, name, classRoom });
      }
    }
  });

  if (students.length > 0) {
    setParsedRoster(students);
  } else {
    alert('ไม่สามารถแยกข้อมูลได้ กรุณาตรวจสอบการเว้นวรรคหรือแท็บ');
  }
}

function setParsedRoster(students) {
  state.parsedStudents = students;
  playTone(850, 0.1);

  document.getElementById('rosterPreviewWrap').style.display = 'block';
  document.getElementById('parsedStudentCount').textContent = students.length;
  document.getElementById('statEnrolledStudents').textContent = students.length;

  const tbody = document.getElementById('rosterPreviewTbody');
  tbody.innerHTML = '';
  students.forEach((st, idx) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${idx + 1}</td>
      <td style="font-family:var(--font-code);font-weight:700;color:var(--cyan);">${st.studentId}</td>
      <td>${st.name}</td>
      <td><span class="tag-badge">${st.classRoom}</span></td>
    `;
    tbody.appendChild(tr);
  });
}

async function syncRosterToGoogleSheet() {
  if (state.parsedStudents.length === 0) return;
  if (!state.masterGasUrl) {
    alert('กรุณาตั้งค่าและบันทึก Master Google Apps Script URL ในแท็บ 1 ก่อนซิงก์');
    return;
  }

  playTone(800, 0.08);
  try {
    const res = await fetch(state.masterGasUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'importRoster',
        students: state.parsedStudents
      })
    });
    const result = await res.json();
    playTone(1050, 0.15);
    alert('✅ ' + (result.message || 'ซิงก์รายชื่อนักศึกษาลงในชีตเรียบร้อยแล้ว!'));
  } catch (err) {
    alert('ส่งข้อมูลไม่สำเร็จ หรือติดข้อจำกัด CORS: ' + err.message);
  }
}

// =========================================================================
// 6. MASTER SCORE TABLE & T-SCORE ENGINE (MIMIC SCREENSHOT)
// =========================================================================

function initDefaultRosterData() {
  // Pre-fill mock data based on the user's uploaded screenshot for instant visual fidelity
  state.parsedStudents = [
    { studentId: '69301050042', name: 'นายกรณ์ยศ สุวรรณพิทักษ์', classRoom: '4/5', lab0: 10, lab1: 10, lab1_1: 10 },
    { studentId: '69301050043', name: 'นายกฤษณะ ถิ่นอ่อน', classRoom: '4/5', lab0: '-', lab1: '-', lab1_1: '-' },
    { studentId: '69301050044', name: 'นายกันตินันท์ ศรีพิทักษ์', classRoom: '4/5', lab0: 10, lab1: 10, lab1_1: '-' },
    { studentId: '69301050045', name: 'นายจิรภัทร ใจบุญ', classRoom: '4/5', lab0: 10, lab1: 10, lab1_1: '-' },
    { studentId: '69301050046', name: 'นายเจษฎากร แจ่มแจ้ง', classRoom: '4/5', lab0: '-', lab1: '-', lab1_1: '-' },
    { studentId: '69301050047', name: 'นายชนาธิป อ่อนคลาย', classRoom: '4/5', lab0: '-', lab1: '-', lab1_1: '-' },
    { studentId: '69301050048', name: 'นายณฐกร บุญมา', classRoom: '4/5', lab0: 10, lab1: 10, lab1_1: '-' },
    { studentId: '69301050049', name: 'นายณัฐดนัย โสภณคณาพร', classRoom: '4/5', lab0: 8.7, lab1: '-', lab1_1: '-' },
    { studentId: '69301050051', name: 'นายธนวันต์ ภาคพรม', classRoom: '4/5', lab0: 10, lab1: 10, lab1_1: '-' },
    { studentId: '69301050052', name: 'นายธนาลักษณ์ เทียนทอง', classRoom: '4/5', lab0: 10, lab1: 10, lab1_1: '-' },
    { studentId: '69301050053', name: 'นายธิติวุฒิ ละอองเอี่ยม', classRoom: '4/5', lab0: 10, lab1: 10, lab1_1: '-' },
    { studentId: '69301050054', name: 'นายธีรวัฒน์ กองโคกกรวด', classRoom: '4/5', lab0: '-', lab1: 9.5, lab1_1: '-' },
    { studentId: '69301050055', name: 'นายนที งามเอกเอี่ยม', classRoom: '4/5', lab0: 9, lab1: '-', lab1_1: '-' },
    { studentId: '69301050056', name: 'นายปริญญา จิรพงษ์ไพบูลย์', classRoom: '4/5', lab0: 10, lab1: 10, lab1_1: '-' },
    { studentId: '69301050058', name: 'นายพงศธร หมื่นกุดเลาะ', classRoom: '4/5', lab0: 10, lab1: 10, lab1_1: '-' },
    { studentId: '69301050062', name: 'นายโพธิรักษ์ ศิลชาติ', classRoom: '4/6', lab0: '-', lab1: '-', lab1_1: '-' },
    { studentId: '69301050063', name: 'นายโค้นนท์ เครือชา', classRoom: '4/6', lab0: '-', lab1: 10, lab1_1: '-' },
    { studentId: '69301050064', name: 'นายภาณุพงศ์ วงษ์ปาน', classRoom: '4/6', lab0: '-', lab1: 10, lab1_1: '-' },
    { studentId: '69301050066', name: 'นายรณกร ไพฑูรย์', classRoom: '4/6', lab0: '-', lab1: 10, lab1_1: '-' },
    { studentId: '69301050068', name: 'นายศุภณัฐ วงษ์สุติน', classRoom: '4/6', lab0: '-', lab1: 10, lab1_1: '-' },
    { studentId: '69301050070', name: 'นายสุรทิน แสนเสนา', classRoom: '4/6', lab0: '-', lab1: 10, lab1_1: '-' },
    { studentId: '69301050071', name: 'นางสาวอริสรา สายปัญญา', classRoom: '4/6', lab0: '-', lab1: 10, lab1_1: '-' }
  ];
  document.getElementById('statEnrolledStudents').textContent = state.parsedStudents.length;
}

function renderMasterScoreTable() {
  const thead = document.getElementById('masterScoreThead');
  const tbody = document.getElementById('masterScoreTbody');

  const labCols = [
    'Lab 0', 'Lab 0 Pre', 'Lab 1', 'Lab 1.1', 'Lab 2', 'Lab 3',
    'Lab 3.1', 'Lab 3.2', 'Lab 4', 'Lab 4.1', 'Lab 5', 'Lab 6',
    'Lab 7', 'Lab 8', 'Lab 9', 'Lab Extra'
  ];

  // Headers matching screenshot
  thead.innerHTML = `
    <tr>
      <th style="background:#070b13;color:var(--cyan);position:sticky;left:0;z-index:2;">รหัสนักศึกษา</th>
      <th style="background:#070b13;color:var(--cyan);position:sticky;left:100px;z-index:2;">ชื่อ-นามสกุล</th>
      <th style="background:#070b13;color:var(--cyan);">กลุ่ม/ห้อง</th>
      ${labCols.map(col => `<th>${col}</th>`).join('')}
      <th>WebConfig</th>
    </tr>
  `;

  // Calculate statistics for T-Scores
  const stats = {};
  labCols.forEach(col => {
    const scores = [];
    state.parsedStudents.forEach(st => {
      let val = getStudentScoreVal(st, col);
      if (typeof val === 'number') scores.push(val);
    });
    if (scores.length > 0) {
      const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
      const variance = scores.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / (scores.length > 1 ? scores.length - 1 : 1);
      const sd = Math.sqrt(variance);
      stats[col] = { mean, sd, count: scores.length };
    } else {
      stats[col] = { mean: 0, sd: 0, count: 0 };
    }
  });

  tbody.innerHTML = '';
  state.parsedStudents.forEach(st => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="font-family:var(--font-code);font-weight:700;color:#38bdf8;background:rgba(7,11,19,0.9);position:sticky;left:0;">${st.studentId}</td>
      <td style="background:rgba(7,11,19,0.9);position:sticky;left:100px;">${st.name}</td>
      <td><span class="tag-badge">${st.classRoom}</span></td>
      ${labCols.map(col => {
        let val = getStudentScoreVal(st, col);
        if (state.showTScoreMode) {
          if (typeof val === 'number') {
            const stat = stats[col];
            if (stat.sd > 0) {
              const z = (val - stat.mean) / stat.sd;
              const t = (50 + 10 * z).toFixed(1);
              return `<td style="color:var(--amber);font-weight:700;">T:${t}</td>`;
            } else {
              return `<td>T:50.0</td>`;
            }
          }
          return `<td style="color:var(--text-dim);">-</td>`;
        } else {
          return `<td>${val !== '-' ? `<strong>${val}</strong>` : `<span style="color:var(--text-dim);">-</span>`}</td>`;
        }
      }).join('')}
      <td style="color:var(--text-dim);">-</td>
    `;
    tbody.appendChild(tr);
  });

  // Summary Mean & SD rows at bottom
  const trMean = document.createElement('tr');
  trMean.style.background = 'rgba(15, 23, 42, 0.95)';
  trMean.style.fontWeight = 'bold';
  trMean.innerHTML = `
    <td colspan="3" style="color:var(--emerald);text-align:right;">สถิติ: ค่าเฉลี่ย (Mean x̄):</td>
    ${labCols.map(col => `<td style="color:var(--emerald);">${stats[col].count > 0 ? stats[col].mean.toFixed(2) : '-'}</td>`).join('')}
    <td>-</td>
  `;
  tbody.appendChild(trMean);

  const trSd = document.createElement('tr');
  trSd.style.background = 'rgba(15, 23, 42, 0.95)';
  trSd.style.fontWeight = 'bold';
  trSd.innerHTML = `
    <td colspan="3" style="color:var(--purple);text-align:right;">สถิติ: ส่วนเบี่ยงเบน (S.D.):</td>
    ${labCols.map(col => `<td style="color:var(--purple);">${stats[col].count > 0 ? stats[col].sd.toFixed(2) : '-'}</td>`).join('')}
    <td>-</td>
  `;
  tbody.appendChild(trSd);
}

function getStudentScoreVal(st, col) {
  if (col === 'Lab 0') return st.lab0 || '-';
  if (col === 'Lab 1') return st.lab1 || '-';
  if (col === 'Lab 1.1') return st.lab1_1 || '-';
  return '-';
}

function toggleScoreViewMode() {
  playTone(600, 0.05);
  state.showTScoreMode = !state.showTScoreMode;
  document.getElementById('txtScoreViewMode').textContent = state.showTScoreMode 
    ? 'สลับเป็นคะแนนดิบ (Raw Scores)' 
    : 'สลับเป็นโหมด T-Score';
  renderMasterScoreTable();
}

function exportGradeReport() {
  playTone(850, 0.08);
  let csv = 'รหัสนักศึกษา,ชื่อ-นามสกุล,กลุ่ม/ห้อง,Lab 0,Lab 1,Lab 1.1\n';
  state.parsedStudents.forEach(st => {
    csv += `"${st.studentId}","${st.name}","${st.classRoom}","${st.lab0 || '-'}","${st.lab1 || '-'}","${st.lab1_1 || '-'}"\n`;
  });
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Master_IoT_LAB_Report_${new Date().toISOString().slice(0,10)}.csv`;
  a.click();
}

// =========================================================================
// 7. DISPATCHER & LIVE QR CODE GENERATOR
// =========================================================================

function updateDispatchPreview() {
  const modSelect = document.getElementById('selectDispatchModule');
  const clsSelect = document.getElementById('selectDispatchClass');
  const typeSelect = document.getElementById('selectDispatchTestType');

  const selectedOpt = modSelect.options[modSelect.selectedIndex];
  if (!selectedOpt) return;

  const port = selectedOpt.dataset.port || 3001;
  const folder = selectedOpt.dataset.folder || selectedOpt.value;
  const modId = selectedOpt.value;
  const cls = clsSelect.value;
  const testType = typeSelect.value;

  const gasParam = state.masterGasUrl ? `&gas=${encodeURIComponent(state.masterGasUrl)}` : '';
  const baseUrl = IS_LOCAL_HOST
    ? `http://localhost:${port}/`
    : new URL(`./${folder}/`, window.location.href).href;
  const url = `${baseUrl}?lab=${modId}&testType=${testType}&type=${testType}&class=${encodeURIComponent(cls)}${gasParam}`;

  document.getElementById('inputDispatchUrl').value = url;
  document.getElementById('txtQrCaption').innerHTML = `
    สแกนเข้า: <strong>${selectedOpt.textContent.split(':')[0]}</strong> (${testType.toUpperCase()})
  `;

  // Render QR Code
  const qrContainer = document.getElementById('qrcodeDisplay');
  qrContainer.innerHTML = '';
  new QRCode(qrContainer, {
    text: url,
    width: 170,
    height: 170,
    colorDark: '#070b13',
    colorLight: '#ffffff',
    correctLevel: QRCode.CorrectLevel.M
  });
}

function copyDispatchUrl() {
  playTone(800, 0.05);
  const input = document.getElementById('inputDispatchUrl');
  input.select();
  navigator.clipboard.writeText(input.value);
  alert('คัดลอกลิงก์เรียบร้อยแล้ว! สามารถนำไปส่งใน Line / Google Classroom ให้นักศึกษาได้ทันที');
}

// =========================================================================
// 8. SECURITY & RETAKE RESET (PIN PROTECTED)
// =========================================================================

async function executeTeacherResetScore() {
  const pin = document.getElementById('inputTeacherPin').value.trim();
  const studentId = document.getElementById('inputResetStudentId').value.trim();
  const labId = document.getElementById('selectResetLabId').value;
  const targetType = document.getElementById('selectResetType').value;

  if (!pin) {
    alert('กรุณาป้อนรหัสผ่านครูผู้สอน (Teacher PIN)');
    return;
  }
  if (!studentId) {
    alert('กรุณากรอกรหัสนักศึกษาที่ต้องการลบคะแนนเพื่อสอบใหม่');
    return;
  }

  playTone(500, 0.08);

  // If master gas url is set, call server action
  if (state.masterGasUrl) {
    try {
      const res = await fetch(state.masterGasUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'resetStudentScore',
          teacherPin: pin,
          studentId: studentId,
          labId: labId,
          targetType: targetType
        })
      });
      const data = await res.json();
      if (data.status === 'success') {
        playTone(1000, 0.15);
        alert('✅ ' + data.message);
        document.getElementById('inputTeacherPin').value = '';
        document.getElementById('inputResetStudentId').value = '';
      } else {
        alert('❌ ' + (data.message || 'รหัส PIN ไม่ถูกต้องหรือเกิดข้อผิดพลาด'));
      }
      return;
    } catch (e) {
      console.warn('GAS call error, falling back locally');
    }
  }

  // Local fallback simulation if offline
  if (pin === 'teacher' || pin === '1234') {
    playTone(1000, 0.15);
    alert(`✅ รีเซ็ตคะแนนรหัส ${studentId} ใน ${labId} สำเร็จ! ปลดล็อกให้นักศึกษาสามารถสอบใหม่ได้ทันที`);
    document.getElementById('inputTeacherPin').value = '';
    document.getElementById('inputResetStudentId').value = '';
  } else {
    alert('❌ รหัสผ่านครูผู้สอนไม่ถูกต้อง!');
  }
}

// =========================================================================
// 9. NEW STUDENT SESSION RESET (CLEAR CACHE)
// =========================================================================

function confirmResetNewStudent() {
  playTone(700, 0.05);
  document.getElementById('modalResetStudent').style.display = 'flex';
}

function executeResetNewStudent() {
  playTone(900, 0.15);
  // Wipe all client storages
  localStorage.removeItem('mcu_student_id');
  localStorage.removeItem('mcu_student_name');
  sessionStorage.clear();

  // Clear any lab pretest keys
  for (let key in localStorage) {
    if (key.startsWith('pretest_') || key.startsWith('quiz_') || key.startsWith('timer_')) {
      localStorage.removeItem(key);
    }
  }

  closeModal('modalResetStudent');
  alert('✨ เคลียร์แคชเครื่องเรียบร้อยแล้ว! พร้อมสำหรับนักศึกษาคนถัดไปเริ่มใช้งาน');
}

function closeModal(modalId) {
  playTone(500, 0.04);
  document.getElementById(modalId).style.display = 'none';
}

// =========================================================================
// 10. ADD NEW MODULE (DYNAMIC REGISTRY)
// =========================================================================

async function submitNewModule() {
  const id = document.getElementById('newModId').value.trim();
  const labNumber = document.getElementById('newModNumber').value.trim();
  const titleTh = document.getElementById('newModTitleTh').value.trim();
  const title = document.getElementById('newModTitle').value.trim();
  const port = document.getElementById('newModPort').value.trim();
  const track = document.getElementById('newModTrack').value;
  const scaffold = document.getElementById('newModScaffold').checked;

  if (!id || !labNumber || !title || !port) {
    alert('กรุณากรอกข้อมูลให้ครบถ้วน: รหัสโมดูล, หมายเลขแล็บ, ชื่อแล็บ, และพอร์ต');
    return;
  }

  playTone(800, 0.08);
  const newMod = {
    id,
    labNumber,
    titleTh: titleTh || title,
    title,
    folder: id,
    port: Number(port),
    track,
    trackName: track === 'track1' ? 'Track 1: Foundation' : (track === 'track2' ? 'Track 2: Sensors' : 'Track 3: Networking'),
    icon: 'fa-microchip',
    accentColor: '#38bdf8',
    hardware: ['ESP32 DevKit V1'],
    protocols: ['Dynamic Protocol'],
    scaffold
  };

  try {
    const res = await fetch('/api/modules', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newMod)
    });
    const result = await res.json();
    if (res.ok) {
      playTone(1050, 0.2);
      alert(`🎉 เพิ่มหน่วยการเรียนรู้ "${title}" (Port ${port}) สำเร็จ!`);
      loadModules();
      switchTeacherTab('tabDispatcher');
    } else {
      alert('เกิดข้อผิดพลาด: ' + result.error);
    }
  } catch (err) {
    alert('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์: ' + err.message);
  }
}

// =========================================================================
// 9. INSTRUCTOR UNIT LOCK / UNLOCK & SUBMISSION DEADLINE MANAGER (TAB 7)
// =========================================================================

async function loadUnitPolicies() {
  try {
    const endpoint = IS_LOCAL_HOST ? '/api/unit-policies' : './unit_policies.json';
    const res = await fetch(endpoint, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      state.unitPolicies = data.policies || data || {};
    }
  } catch (e) {
    console.warn('Could not load unit policies:', e);
  }
}

function getUnitPolicyStatus(labId) {
  const p = state.unitPolicies[labId] || { locked: false, openAt: '', closeAt: '', note: '' };
  const now = new Date();
  if (p.locked) {
    return { code: 'LOCKED', label: '🔒 ล็อคส่งงาน', color: '#f43f5e', bg: 'rgba(244,63,94,0.16)' };
  }
  if (p.openAt && !isNaN(new Date(p.openAt).getTime()) && now < new Date(p.openAt)) {
    return { code: 'WAITING', label: '⏳ รอเปิดส่ง', color: '#fbbf24', bg: 'rgba(234,179,8,0.16)' };
  }
  if (p.closeAt && !isNaN(new Date(p.closeAt).getTime())) {
    const closeDate = new Date(p.closeAt);
    if (now > closeDate) {
      return { code: 'EXPIRED', label: '⏰ หมดเวลาส่ง', color: '#f43f5e', bg: 'rgba(244,63,94,0.16)' };
    }
    const shortDt = closeDate.toLocaleString('th-TH', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    return { code: 'TIMED', label: `⏱️ ถึง ${shortDt}`, color: '#38bdf8', bg: 'rgba(56,189,248,0.16)' };
  }
  return { code: 'OPEN', label: '🟢 เปิดรับงาน', color: '#34d399', bg: 'rgba(16,185,129,0.15)' };
}

function renderAccessControlTable() {
  const tbody = document.getElementById('accessControlTbody');
  if (!tbody) return;
  if (!state.modules || state.modules.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:16px;color:var(--text-muted);">ยังไม่มีหน่วยการเรียนรู้</td></tr>';
    return;
  }

  tbody.innerHTML = state.modules.map(m => {
    const p = state.unitPolicies[m.id] || { locked: false, openAt: '', closeAt: '', note: '' };
    const st = getUnitPolicyStatus(m.id);
    return `
      <tr style="border-bottom:1px solid rgba(255,255,255,0.06);">
        <td style="padding:8px 10px;">
          <div style="font-weight:700;color:#38bdf8;font-family:var(--font-mono);font-size:0.75rem;">${m.labNumber} <span style="color:#64748b;">(:${m.port})</span></div>
          <div style="color:#e2e8f0;font-size:0.76rem;margin-top:2px;">${m.titleTh || m.title}</div>
        </td>
        <td style="padding:8px 6px;text-align:center;">
          <span style="display:inline-block;padding:3px 8px;border-radius:999px;font-size:0.72rem;font-weight:700;background:${st.bg};color:${st.color};border:1px solid ${st.color}44;">${st.label}</span>
        </td>
        <td style="padding:8px 6px;">
          <input type="datetime-local" id="pol-open-${m.id}" value="${p.openAt || ''}" style="width:100%;padding:5px 6px;border-radius:6px;background:#0f172a;border:1px solid rgba(148,163,184,0.28);color:#e2e8f0;font-family:var(--font-mono);font-size:0.72rem;">
        </td>
        <td style="padding:8px 6px;">
          <input type="datetime-local" id="pol-close-${m.id}" value="${p.closeAt || ''}" style="width:100%;padding:5px 6px;border-radius:6px;background:#0f172a;border:1px solid rgba(148,163,184,0.28);color:#fde047;font-family:var(--font-mono);font-size:0.72rem;">
        </td>
        <td style="padding:8px 6px;">
          <input type="text" id="pol-note-${m.id}" value="${(p.note || '').replace(/"/g, '&quot;')}" placeholder="เช่น ส่งในคาบ" style="width:100%;padding:5px 7px;border-radius:6px;background:#0f172a;border:1px solid rgba(148,163,184,0.25);color:#cbd5e1;font-size:0.73rem;">
        </td>
        <td style="padding:8px 8px;text-align:center;">
          <div style="display:flex;gap:4px;justify-content:center;flex-wrap:wrap;">
            <button class="btn-action" style="padding:4px 8px;font-size:0.72rem;border-color:${p.locked ? '#10b981' : '#f43f5e'};color:${p.locked ? '#6ee7b7' : '#fda4af'};" onclick="toggleUnitLock('${m.id}', ${!p.locked})">
              <i class="fa-solid ${p.locked ? 'fa-lock-open' : 'fa-lock'}"></i> ${p.locked ? 'ปลดล็อค' : 'ล็อค'}
            </button>
            <button class="btn-action primary" style="padding:4px 8px;font-size:0.72rem;" onclick="saveUnitSchedule('${m.id}')">
              <i class="fa-solid fa-floppy-disk"></i> บันทึก
            </button>
            <button class="btn-action" title="ล้างเวลาส่ง" style="padding:4px 7px;font-size:0.72rem;border-color:#475569;color:#94a3b8;" onclick="clearUnitSchedule('${m.id}')">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

async function toggleUnitLock(labId, shouldLock) {
  try {
    const openAt = document.getElementById(`pol-open-${labId}`)?.value || '';
    const closeAt = document.getElementById(`pol-close-${labId}`)?.value || '';
    const note = document.getElementById(`pol-note-${labId}`)?.value.trim() || '';
    const res = await fetch('/api/unit-policies', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ labId, locked: shouldLock, openAt, closeAt, note })
    });
    const data = await res.json();
    if (res.ok && data.policies) {
      state.unitPolicies = data.policies;
      renderAccessControlTable();
      renderModulesGrid();
      playTone(shouldLock ? 420 : 920, 0.08);
    }
  } catch (e) {
    alert('บันทึกสถานะล็อคไม่สำเร็จ: ' + e.message);
  }
}

async function saveUnitSchedule(labId) {
  const prev = state.unitPolicies[labId] || { locked: false };
  const openAt = document.getElementById(`pol-open-${labId}`)?.value || '';
  const closeAt = document.getElementById(`pol-close-${labId}`)?.value || '';
  const note = document.getElementById(`pol-note-${labId}`)?.value.trim() || '';

  if (openAt && closeAt && new Date(openAt) >= new Date(closeAt)) {
    alert('⚠️ เวลาเปิดส่ง (Open) ต้องมาก่อนเวลาปิดส่ง (Deadline) ครับ');
    return;
  }

  try {
    const res = await fetch('/api/unit-policies', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ labId, locked: !!prev.locked, openAt, closeAt, note })
    });
    const data = await res.json();
    if (res.ok && data.policies) {
      state.unitPolicies = data.policies;
      renderAccessControlTable();
      renderModulesGrid();
      playTone(980, 0.08);
      alert(`✅ บันทึกกำหนดเวลาส่งงานของหน่วย "${labId}" เรียบร้อยแล้ว!`);
    }
  } catch (e) {
    alert('บันทึกเวลาไม่สำเร็จ: ' + e.message);
  }
}

async function clearUnitSchedule(labId) {
  const prev = state.unitPolicies[labId] || { locked: false };
  try {
    const res = await fetch('/api/unit-policies', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ labId, locked: !!prev.locked, openAt: '', closeAt: '', note: '' })
    });
    const data = await res.json();
    if (res.ok && data.policies) {
      state.unitPolicies = data.policies;
      renderAccessControlTable();
      renderModulesGrid();
      playTone(620, 0.05);
    }
  } catch (e) {}
}

async function bulkUnitPolicy(action) {
  const labelMap = {
    lockAll: 'ล็อคการส่งงานทุกหน่วยการเรียน',
    unlockAll: 'ปลดล็อคการส่งงานทุกหน่วยการเรียน',
    clearSchedules: 'ล้างกำหนดเวลาเปิด-ปิดส่งงานทุกหน่วย'
  };
  if (!confirm(`ยืนยันคำสั่ง: ${labelMap[action]}?`)) return;
  try {
    const res = await fetch('/api/unit-policies', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action })
    });
    const data = await res.json();
    if (res.ok && data.policies) {
      state.unitPolicies = data.policies;
      renderAccessControlTable();
      renderModulesGrid();
      playTone(action === 'lockAll' ? 380 : 960, 0.1);
    }
  } catch (e) {
    alert('ดำเนินการไม่สำเร็จ: ' + e.message);
  }
}
