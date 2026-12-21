/**
 * LAB 16: ESP32 Captive Portal & Wi-Fi Web UI Config + OLED Debug
 */
let soundOn = true;
let audioCtx = null;
let scopePaused = false;
let simState = {
  mode: 'AP',
  savedSsid: '',
  savedPass: '',
  ip: '192.168.4.1',
  rssi: 0,
  pulses: { ch1: 0, ch2: 0, ch3: 0, ch4: 0 },
  buf: { ch1: new Array(180).fill(0), ch2: new Array(180).fill(0), ch3: new Array(180).fill(0), ch4: new Array(180).fill(0) },
  tick: 0
};

function playTone(freq = 640, dur = 0.05) {
  if (!soundOn) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.06, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    o.connect(g); g.connect(audioCtx.destination);
    o.start(); o.stop(audioCtx.currentTime + dur);
  } catch (_) {}
}

function toggleSound() {
  soundOn = !soundOn;
  document.getElementById('sound-lbl').textContent = soundOn ? 'เสียง: เปิด' : 'เสียง: ปิด';
}

function switchTab(tabIndex) {
  playTone(540 + tabIndex * 45, 0.04);
  document.querySelectorAll('.tab-btn').forEach((b, i) => b.classList.toggle('active', i === tabIndex - 1));
  document.querySelectorAll('.tab-pane').forEach((p, i) => p.classList.toggle('active', i === tabIndex - 1));
}

function triggerPortalEvent(type) {
  playTone(760, 0.06);
  if (type === 'dns') {
    simState.pulses.ch1 = 22;
    document.getElementById('st-ch1').textContent = 'HIGH (1) — DNS Hijack: * -> 192.168.4.1 (UDP :53)';
  } else if (type === 'http302') {
    simState.pulses.ch2 = 26;
    document.getElementById('st-ch2').textContent = 'HIGH (1) — HTTP/1.1 302 Found -> Location: http://192.168.4.1/';
  } else if (type === 'save') {
    simState.pulses.ch2 = 18;
    simState.pulses.ch3 = 32;
    simState.mode = 'STA';
    document.getElementById('st-ch3').textContent = 'WRITE NVS Flash -> LED GPIO 18 Solid ON (STA)';
  } else if (type === 'reset') {
    simState.pulses.ch3 = 20;
    simState.mode = 'AP';
    document.getElementById('st-ch3').textContent = 'SW1 GPIO 0 Cleared NVS -> LED GPIO 18 Blinking (AP)';
  }
}

function togglePauseScope() {
  scopePaused = !scopePaused;
  document.getElementById('btn-pause-scope').innerHTML = scopePaused
    ? '<i class="fa-solid fa-play"></i> เล่นต่อ'
    : '<i class="fa-solid fa-pause"></i> พักกราฟ';
}

function drawScopeLoop() {
  const cv = document.getElementById('portalScopeCanvas');
  if (cv && !scopePaused) {
    const ctx = cv.getContext('2d');
    const W = cv.width, H = cv.height;
    simState.tick++;

    ['ch1', 'ch2', 'ch3'].forEach(k => {
      const val = simState.pulses[k] > 0 ? 1 : 0;
      if (simState.pulses[k] > 0) simState.pulses[k]--;
      simState.buf[k].push(val);
      simState.buf[k].shift();
    });
    const ledVal = simState.mode === 'STA' ? 1 : (Math.floor(simState.tick / 15) % 2);
    simState.buf.ch4.push(ledVal);
    simState.buf.ch4.shift();

    ctx.fillStyle = '#030712';
    ctx.fillRect(0, 0, W, H);

    const channels = [
      { key: 'ch1', label: 'CH1: DNS UDP :53', color: '#38bdf8', fill: 'rgba(56,189,248,0.16)' },
      { key: 'ch2', label: 'CH2: HTTP 302 / POST', color: '#c084fc', fill: 'rgba(192,132,252,0.16)' },
      { key: 'ch3', label: 'CH3: NVS Flash Write', color: '#fde047', fill: 'rgba(253,224,71,0.16)' },
      { key: 'ch4', label: 'CH4: LED (GPIO 18)', color: '#34d399', fill: 'rgba(52,211,153,0.16)' }
    ];
    const rowH = H / 4;
    const leftPad = 148;
    const plotW = W - leftPad - 18;

    channels.forEach((ch, idx) => {
      const yBase = (idx + 1) * rowH - 18;
      const yHigh = idx * rowH + 22;

      // Mandatory dashed 0 / LOW reference baseline
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = 'rgba(148,163,184,0.35)';
      ctx.beginPath();
      ctx.moveTo(leftPad, yBase);
      ctx.lineTo(W - 18, yBase);
      ctx.stroke();
      ctx.restore();

      // Axis labels 1 / 0 and channel title
      ctx.fillStyle = ch.color;
      ctx.font = '600 12px "JetBrains Mono", monospace';
      ctx.fillText(ch.label, 12, (yHigh + yBase) / 2 + 4);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillText('1', leftPad - 16, yHigh + 4);
      ctx.fillText('0', leftPad - 16, yBase + 4);

      const arr = simState.buf[ch.key];
      const step = plotW / (arr.length - 1);

      // Shaded area fill under HIGH pulses
      ctx.beginPath();
      ctx.moveTo(leftPad, yBase);
      arr.forEach((v, i) => {
        const x = leftPad + i * step;
        const y = v ? yHigh : yBase;
        if (i > 0 && arr[i - 1] !== v) ctx.lineTo(x, arr[i - 1] ? yHigh : yBase);
        ctx.lineTo(x, y);
      });
      ctx.lineTo(leftPad + plotW, yBase);
      ctx.closePath();
      ctx.fillStyle = ch.fill;
      ctx.fill();

      // Waveform line
      ctx.beginPath();
      arr.forEach((v, i) => {
        const x = leftPad + i * step;
        const y = v ? yHigh : yBase;
        if (i === 0) ctx.moveTo(x, y);
        else {
          if (arr[i - 1] !== v) ctx.lineTo(x, arr[i - 1] ? yHigh : yBase);
          ctx.lineTo(x, y);
        }
      });
      ctx.strokeStyle = ch.color;
      ctx.lineWidth = 2.2;
      ctx.stroke();
    });
  }
  requestAnimationFrame(drawScopeLoop);
}

// Tab 3 Simulator
function appendSerial(msg) {
  const box = document.getElementById('sim-serial-log');
  if (!box) return;
  box.innerHTML += '<br>' + msg;
  box.scrollTop = box.scrollHeight;
}

function updateOledUI() {
  const badge = document.getElementById('badge-mode');
  const om = document.getElementById('oled-mode');
  const ol = document.getElementById('oled-lines');
  if (simState.mode === 'STA') {
    badge.textContent = `STA CONNECTED (${simState.ip})`;
    om.textContent = 'MODE: STA';
    ol.innerHTML = `SSID: ${simState.savedSsid}<br>IP  : ${simState.ip}<br>RSSI: ${simState.rssi} dBm<br>LED18: ON (NVS OK)`;
  } else {
    badge.textContent = 'AP CONFIG MODE (192.168.4.1)';
    om.textContent = 'MODE: AP';
    ol.innerHTML = `SSID: ESP32-Setup-AP<br>IP  : 192.168.4.1<br>NVS : ${simState.savedSsid || '[EMPTY]'}<br>STAT: Captive Portal`;
  }
}

function simScanWifi() {
  playTone(720, 0.05);
  const nets = [
    { ssid: 'IoT_Lab_2.4G', rssi: -46 },
    { ssid: 'Campus_WiFi_Eng', rssi: -63 },
    { ssid: 'SmartFarm_Gateway', rssi: -74 }
  ];
  const list = document.getElementById('sim-ssid-list');
  list.innerHTML = nets.map(n =>
    `<button class="btn" style="justify-content:space-between;width:100%;font-size:0.8rem;" onclick="document.getElementById('sim-ssid').value='${n.ssid}';playTone(840,0.04);">
      <span><i class="fa-solid fa-wifi"></i> ${n.ssid}</span><span>${n.rssi} dBm</span>
    </button>`
  ).join('');
  appendSerial('[SCAN] Found 3 networks on 2.4 GHz band.');
}

function simSaveWifi() {
  const ssid = document.getElementById('sim-ssid').value.trim();
  const pass = document.getElementById('sim-pass').value.trim();
  if (!ssid) { alert('กรุณาระบุชื่อ Wi-Fi (SSID)'); return; }
  playTone(940, 0.08);
  simState.savedSsid = ssid;
  simState.savedPass = pass;
  simState.mode = 'STA';
  simState.ip = '192.168.1.' + (100 + Math.floor(Math.random() * 90));
  simState.rssi = -45 - Math.floor(Math.random() * 20);
  triggerPortalEvent('save');
  updateOledUI();
  appendSerial(`[NVS] Saved SSID="${ssid}" to Flash namespace "wifi-cfg".`);
  appendSerial(`[WIFI] Rebooted -> Connected STA! IP=${simState.ip}, RSSI=${simState.rssi} dBm`);
}

function simFactoryReset() {
  playTone(380, 0.08);
  simState.savedSsid = '';
  simState.savedPass = '';
  simState.mode = 'AP';
  simState.ip = '192.168.4.1';
  triggerPortalEvent('reset');
  updateOledUI();
  appendSerial('[GPIO0] SW1 held 3s -> prefs.clear() -> Starting Captive Portal AP!');
}

function simRebootDevice() {
  playTone(620, 0.05);
  if (simState.savedSsid) {
    simState.mode = 'STA';
    appendSerial(`[REBOOT] Loaded SSID="${simState.savedSsid}" from NVS Flash! Auto-connecting STA...`);
  } else {
    simState.mode = 'AP';
    appendSerial('[REBOOT] NVS is empty -> Entering Captive Portal SoftAP (192.168.4.1).');
  }
  updateOledUI();
}

function openVsCodeTemplate() {
  playTone(760, 0.05);
  window.location.href = 'vscode://file/Users/allarmmac/myjob_folder/MyLaB/MCU_WebApps/esp32_captive_portal/vscode-wokwi-template';
  fetch('/api/open-vscode', { method: 'POST' }).catch(() => {});
}

function copyCodeBlock() {
  playTone(820, 0.05);
  navigator.clipboard.writeText(document.getElementById('code-main-cpp').textContent);
  alert('คัดลอกโค้ด main.cpp เรียบร้อยแล้ว');
}

// ============================================================================
// TAB 5: 12-QUESTION QUIZ
// ============================================================================
const quizQuestions = [
  { q: 'วัตถุประสงค์หลักของ Wi-Fi Captive Portal ในอุปกรณ์ IoT คือข้อใด?', options: ['ให้ผู้ใช้ตั้งค่า SSID/Password ผ่านหน้าเว็บได้โดยไม่ต้องแก้โค้ดและแฟลชใหม่', 'เพื่อเพิ่มความเร็วสัญญาณนาฬิกา CPU ESP32', 'เพื่อแปลงแรงดัน 5V เป็น 3.3V', 'เพื่อตัดการเชื่อมต่ออินเทอร์เน็ตถาวร'], ans: 0, exp: 'Captive Portal ช่วยให้ตั้งค่า Wi-Fi ใหม่ได้ทุกสถานที่โดยไม่ต้อง Hardcode รหัสผ่านลงในซอร์สโค้ด' },
  { q: 'โปรโตคอลและพอร์ตใดที่ใช้ทำ DNS Hijack เพื่อดักทุกโดเมนให้ชี้กลับมาที่ ESP32?', options: ['UDP Port 53 (DNS Server)', 'TCP Port 1883 (MQTT)', 'TCP Port 22 (SSH)', 'TCP Port 5432 (PostgreSQL)'], ans: 0, exp: 'DNS Server ทำงานบน UDP พอร์ต 53 และตั้ง Wildcard "*" ชี้ไปที่ IP ของ SoftAP (192.168.4.1)' },
  { q: 'หมายเลข IP เริ่มต้น (Default IP) ของ ESP32 เมื่อเปิดโหมด SoftAP คือข้อใด?', options: ['192.168.4.1', '127.0.0.1', '10.0.0.254', '8.8.8.8'], ans: 0, exp: 'WiFi.softAPIP() เริ่มต้นของ ESP32 คือ 192.168.4.1' },
  { q: 'HTTP Status Code ใดที่ ESP32 ใช้ตอบกลับเมื่อมือถือยิง Probe URL เพื่อให้เด้งหน้าตั้งค่าอัตโนมัติ?', options: ['302 Found (Redirect)', '204 No Content', '403 Forbidden', '500 Internal Server Error'], ans: 0, exp: 'การส่ง HTTP 302 พร้อม Header Location: http://192.168.4.1/ จะกระตุ้นให้ iOS/Android เปิดหน้าต่าง Captive Portal' },
  { q: 'ไลบรารีมาตรฐานของ ESP32 สำหรับบันทึกชื่อ Wi-Fi และรหัสผ่านลง Flash แบบ Key-Value ไม่หายเมื่อไฟดับคือข้อใด?', options: ['Preferences.h (NVS Flash)', 'SPI.h', 'Servo.h', 'SD.h'], ans: 0, exp: 'Preferences.h ใช้พื้นที่ NVS (Non-Volatile Storage) ใน Flash Memory พร้อม Wear-Leveling' },
  { q: 'บนบอร์ดมาตรฐาน IPST-WiFi (ESP32) ขาปุ่มกด SW1 / BOOT ที่ใช้ล้างค่า Wi-Fi คือขาใด?', options: ['GPIO 0 (INPUT_PULLUP, Active-LOW)', 'GPIO 18', 'GPIO 21', 'GPIO 36'], ans: 0, exp: 'มาตรฐาน IPST-WiFi กำหนดปุ่ม SW1/BOOT อยู่ที่ GPIO 0 แบบ Active-LOW' },
  { q: 'บนบอร์ดมาตรฐาน IPST-WiFi (ESP32) ขา On-board Status LED คือขาใด?', options: ['GPIO 18', 'GPIO 2', 'GPIO 0', 'GPIO 33'], ans: 0, exp: 'บอร์ด IPST-WiFi ใช้ GPIO 18 เป็น Status LED (ไม่ใช้ GPIO 2)' },
  { q: 'เหตุใดเมื่อผู้ใช้กดบันทึก Wi-Fi ผ่านฟอร์มเว็บเสร็จแล้ว จึงนิยมเรียกคำสั่ง ESP.restart()?', options: ['เพื่อให้บอร์ดรีบูตปิด SoftAP/DNS Server และเริ่มเชื่อมต่อ Router ในโหมด STA อย่างสะอาด', 'เพื่อลบข้อมูลใน NVS Flash ทิ้งทั้งหมด', 'เพื่อปิดจอ OLED ถาวร', 'เพื่อให้เบราว์เซอร์ปิดตัวเอง'], ans: 0, exp: 'การรีสตาร์ทจะคืน RAM จาก DNS/Portal Server และบูตเข้าสู่โหมด STA ตามค่าใหม่ใน NVS' },
  { q: 'URL ใดที่ระบบปฏิบัติการ Android ใช้ตรวจสอบว่าเครือข่าย Wi-Fi มีอินเทอร์เน็ตหรือติด Captive Portal?', options: ['/generate_204', '/api/mqtt', '/index.php', '/postgres'], ans: 0, exp: 'Android ตรวจสอบ /generate_204 หากไม่ได้รับ 204 แต่ได้ 302 Redirect จะเด้งหน้า Captive Portal ทันที' },
  { q: 'ฟังก์ชันใดใน Arduino ESP32 ที่ใช้สแกนหาชื่อเครือข่าย Wi-Fi รอบข้างมาแสดงในหน้าเว็บ UI?', options: ['WiFi.scanNetworks()', 'WiFi.disconnect()', 'prefs.clear()', 'dnsServer.stop()'], ans: 0, exp: 'WiFi.scanNetworks() คืนค่าจำนวนเครือข่ายที่พบพร้อม SSID และ RSSI' },
  { q: 'หากต้องการล้างค่า SSID/Password เก่าใน Namespace "wifi-cfg" ของ Preferences ต้องเรียกคำสั่งใด?', options: ['prefs.clear()', 'prefs.begin("wifi-cfg", true)', 'WiFi.softAP()', 'Serial.flush()'], ans: 0, exp: 'prefs.clear() จะลบ Key ทั้งหมดใน Namespace ที่เปิดแบบ Read-Write (false)' },
  { q: 'จอ OLED SSD1306 (0x3C) บนบอร์ด IPST-WiFi เชื่อมต่อผ่านบัส I2C ขาใด?', options: ['SDA = GPIO 21, SCL = GPIO 22', 'SDA = GPIO 4, SCL = GPIO 5', 'SDA = GPIO 18, SCL = GPIO 19', 'SDA = GPIO 33, SCL = GPIO 36'], ans: 0, exp: 'ESP32 และ IPST-WiFi ใช้ขา I2C มาตรฐานคือ GPIO 21 (SDA) และ GPIO 22 (SCL)' }
];

const userAnswers = new Array(quizQuestions.length).fill(null);

function renderQuiz() {
  const c = document.getElementById('quiz-container');
  c.innerHTML = quizQuestions.map((q, i) => `
    <div class="quiz-item">
      <div style="font-weight:600;font-size:0.92rem;color:#f8fafc;">ข้อที่ ${i + 1}. ${q.q}</div>
      ${q.options.map((opt, j) => `
        <button class="quiz-opt ${userAnswers[i] === j ? 'selected' : ''}" id="q-${i}-opt-${j}" onclick="selectQuizOpt(${i},${j})">${['ก.', 'ข.', 'ค.', 'ง.'][j]} ${opt}</button>
      `).join('')}
      <div id="q-exp-${i}" style="display:none;margin-top:0.5rem;font-size:0.8rem;color:#34d399;"></div>
    </div>
  `).join('');
}

function selectQuizOpt(qIdx, optIdx) {
  playTone(680, 0.03);
  userAnswers[qIdx] = optIdx;
  for (let j = 0; j < 4; j++) {
    const b = document.getElementById(`q-${qIdx}-opt-${j}`);
    if (b) b.classList.toggle('selected', j === optIdx);
  }
}

async function testGasConnection() {
  const url = document.getElementById('sheets-url').value.trim();
  const msg = document.getElementById('sheets-status-msg');
  if (!url) { msg.textContent = '⚠️ กรุณากรอก Google Apps Script URL ก่อน'; return; }
  msg.textContent = '⏳ กำลังทดสอบเชื่อมต่อ...';
  try {
    await fetch(url, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'ping' }) });
    msg.textContent = '✅ ส่งสัญญาณ Ping ไปยัง Google Sheets สำเร็จ!';
  } catch (e) { msg.textContent = '❌ เชื่อมต่อไม่สำเร็จ: ' + e.message; }
}

async function submitQuizAndSave() {
  let score = 0;
  quizQuestions.forEach((q, i) => {
    const exp = document.getElementById(`q-exp-${i}`);
    if (userAnswers[i] === q.ans) score++;
    for (let j = 0; j < 4; j++) {
      const b = document.getElementById(`q-${i}-opt-${j}`);
      if (!b) continue;
      if (j === q.ans) b.classList.add('correct');
      else if (userAnswers[i] === j) b.classList.add('wrong');
    }
    if (exp) { exp.style.display = 'block'; exp.textContent = '💡 เฉลย: ' + q.exp; }
  });
  const pct = Math.round((score / quizQuestions.length) * 100);
  const msg = document.getElementById('sheets-status-msg');
  msg.textContent = `🏆 ได้คะแนน ${score} / ${quizQuestions.length} (${pct}%)`;
  const url = document.getElementById('sheets-url').value.trim();
  if (url && url.startsWith('http')) {
    await fetch(url, {
      method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'submitQuiz', unitId: 'esp32_captive_portal',
        testType: document.getElementById('test-type-select').value,
        studentId: document.getElementById('student-id').value.trim(),
        studentName: document.getElementById('student-name').value.trim(),
        studentClass: document.getElementById('student-class').value.trim(),
        score, total: quizQuestions.length, percentage: pct, answers: userAnswers, userAgent: navigator.userAgent
      })
    }).catch(() => {});
    msg.textContent += ' • บันทึกเข้า Google Sheets แล้ว!';
  }
}

function resetQuiz() {
  userAnswers.fill(null);
  renderQuiz();
  document.getElementById('sheets-status-msg').textContent = '';
}

document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  if (params.get('gas')) document.getElementById('sheets-url').value = params.get('gas');
  if (params.get('testType')) document.getElementById('test-type-select').value = params.get('testType');
  renderQuiz();
  updateOledUI();
  requestAnimationFrame(drawScopeLoop);
});
