/**
 * ==============================================================================
 * ESP32 WiFi Modes, Return Status & Event Architecture (app.js)
 * LAB 08: Interactive Engineering Studio
 * 60 FPS RF Packet Analyzer, Network Topology Canvas, True OLED & GAS Sync
 * ==============================================================================
 */

// --- Global Audio Synthesizer ---
let audioCtx = null;
let soundEnabled = true;

function playTone(freq, duration = 0.05, type = 'sine', gainVal = 0.08) {
  if (!soundEnabled) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {}
}

function toggleSound() {
  soundEnabled = !soundEnabled;
  const label = document.getElementById('sound-label');
  const btn = document.getElementById('btn-sound');
  if (label && btn) {
    label.textContent = soundEnabled ? 'เสียง: เปิด' : 'เสียง: ปิด';
    btn.style.color = soundEnabled ? '#38bdf8' : '#94a3b8';
  }
  if (soundEnabled) playTone(880, 0.06);
}

// --- Tab Navigation Engine ---
function switchTab(tabIndex) {
  document.querySelectorAll('.tab-pane').forEach((pane, idx) => {
    pane.classList.toggle('active', idx === tabIndex - 1);
  });
  document.querySelectorAll('.tab-btn').forEach((btn, idx) => {
    btn.classList.toggle('active', idx === tabIndex - 1);
  });
  playTone(600 + tabIndex * 40, 0.04);
}

// --- Tab 1: wl_status_t Decoder Playground ---
const statusDb = {
  '3': {
    name: 'WL_CONNECTED (3)',
    cssClass: 'conn',
    desc: 'ESP32 ทำการ Handshake สำเร็จและได้รับ IP Address จาก DHCP Server เรียบร้อยแล้ว พร้อมส่งข้อมูลผ่านเครือข่าย TCP/UDP ได้ทันที',
    code: 'if (WiFi.status() == WL_CONNECTED) {\n  Serial.println("WiFi Connected! IP: " + WiFi.localIP().toString());\n}'
  },
  '0': {
    name: 'WL_IDLE_STATUS (0)',
    cssClass: 'idle',
    desc: 'โมดูลวิทยุกำลังอยู่ในสถานะเตรียมพร้อม หรือกำลังเริ่มกระบวนการเปลี่ยนสถานะการเชื่อมต่อ (Transition State)',
    code: '// สถานะชั่วคราวระหว่างรอคำสั่ง หรือเพิ่งสั่ง WiFi.begin()\nwhile (WiFi.status() == WL_IDLE_STATUS) { delay(100); }'
  },
  '1': {
    name: 'WL_NO_SSID_AVAIL (1)',
    cssClass: 'disc',
    desc: 'ไม่พบ Access Point ที่มีชื่อ SSID ที่ระบุในระยะรับส่งสัญญาณ (ชื่อผิด, สัญญาณอ่อนเกินไป, หรือเราเตอร์ปิดอยู่)',
    code: 'if (WiFi.status() == WL_NO_SSID_AVAIL) {\n  Serial.println("❌ ไม่พบชื่อเครือข่าย SSID กรุณาตรวจสอบระยะหรือชื่อเราเตอร์");\n}'
  },
  '2': {
    name: 'WL_SCAN_COMPLETED (2)',
    cssClass: 'scan',
    desc: 'การสแกนคลื่น 2.4 GHz ด้วยคำสั่ง WiFi.scanNetworks() เสร็จสมบูรณ์ พร้อมดึงข้อมูล SSID, RSSI, Channel',
    code: 'int n = WiFi.scanNetworks();\nfor (int i=0; i<n; ++i) { Serial.println(WiFi.SSID(i)); }'
  },
  '4': {
    name: 'WL_CONNECT_FAILED (4)',
    cssClass: 'disc',
    desc: 'การเชื่อมต่อล้มเหลว มักเกิดจากรหัสผ่านไม่ถูกต้อง (WPA2 4-Way Handshake ล้มเหลว) หรือระบบความปลอดภัยไม่รองรับ',
    code: 'if (WiFi.status() == WL_CONNECT_FAILED) {\n  Serial.println("❌ รหัสผ่าน WiFi ไม่ถูกต้อง (Authentication Failed)");\n}'
  },
  '5': {
    name: 'WL_CONNECTION_LOST (5)',
    cssClass: 'idle',
    desc: 'สัญญาณขาดหายขณะที่กำลังเชื่อมต่ออยู่เดิม เช่น บอร์ด ESP32 ถูกเคลื่อนย้ายออกนอกระยะสัญญาณ หรือเราเตอร์รีบูต',
    code: 'if (WiFi.status() == WL_CONNECTION_LOST) {\n  Serial.println("⚠️ สัญญาณหลุด กำลังพยายามเชื่อมต่อใหม่...");\n  WiFi.reconnect();\n}'
  },
  '6': {
    name: 'WL_DISCONNECTED (6)',
    cssClass: 'disc',
    desc: 'หลุดการเชื่อมต่อ หรือยังไม่ได้สั่งเชื่อมต่อกับ Access Point ใดๆ',
    code: 'if (WiFi.status() == WL_DISCONNECTED) {\n  // สามารถเรียก WiFi.begin(ssid, pass) เพื่อเริ่มต้นเชื่อมต่อใหม่\n}'
  },
  '255': {
    name: 'WL_NO_SHIELD (255)',
    cssClass: 'disc',
    desc: 'ไม่พบโมดูลฮาร์ดแวร์ WiFi (สำหรับบอร์ด Arduino ดั้งเดิมที่ใช้บอร์ดเสริม WiFi Shield)',
    code: '// บน ESP32 ชิปมี WiFi ในตัว รหัสนี้จะไม่ค่อยพบยกเว้นฮาร์ดแวร์เสียหาย'
  }
};

function updateStatusPlayground() {
  const val = document.getElementById('status-select')?.value || '3';
  const item = statusDb[val];
  if (!item) return;

  const badge = document.getElementById('demo-status-badge');
  const intEl = document.getElementById('demo-status-int');
  const descEl = document.getElementById('demo-status-desc');
  const codeEl = document.getElementById('demo-code-snippet');

  if (badge) {
    badge.textContent = item.name;
    badge.className = `status-badge ${item.cssClass}`;
  }
  if (intEl) intEl.textContent = val;
  if (descEl) descEl.textContent = item.desc;
  if (codeEl) codeEl.textContent = item.code;

  playTone(650, 0.04);
}

// --- Tab 2: Packet Sequence & Logic Analyzer (60 FPS) ---
const analyzerCanvas = document.getElementById('analyzerCanvas');
const aCtx = analyzerCanvas ? analyzerCanvas.getContext('2d') : null;

let analyzerPaused = false;
let analyzerMode = 'rolling'; // 'rolling' or 'sweep'
let analyzerZoom = 'macro';   // 'macro', 'handshake', 'packet'
let analyzerSpeed = 1.0;
let analyzerTime = 0;

let simHandshakeActive = false;
let simHandshakeTimer = 0;
let simDhcpActive = false;
let simDhcpTimer = 0;

function toggleAnalyzerPause() {
  analyzerPaused = !analyzerPaused;
  const btn = document.getElementById('btn-analyzer-pause');
  if (btn) {
    btn.innerHTML = analyzerPaused ? '<i class="fa-solid fa-play"></i> เล่นต่อ (Resume)' : '<i class="fa-solid fa-pause"></i> พักหน้าจอ (Freeze)';
    btn.style.color = analyzerPaused ? '#fbbf24' : '#38bdf8';
  }
  playTone(analyzerPaused ? 440 : 880, 0.05);
}

function toggleAnalyzerMode() {
  analyzerMode = analyzerMode === 'rolling' ? 'sweep' : 'rolling';
  const btn = document.getElementById('btn-analyzer-mode');
  if (btn) btn.textContent = `โหมด: ${analyzerMode === 'rolling' ? 'Rolling' : 'Sweep'}`;
  playTone(700, 0.04);
}

function setAnalyzerZoom(zoom) {
  analyzerZoom = zoom;
  playTone(750, 0.04);
}

function setAnalyzerSpeed(spd) {
  analyzerSpeed = spd;
  playTone(680, 0.04);
}

function triggerHandshakePulse() {
  simHandshakeActive = true;
  simHandshakeTimer = 80;
  logSerial('[Handshake] Starting WPA2 4-Way Handshake (EAPOL Msg 1..4)');
  playTone(850, 0.08);
}

function triggerDhcpPulse() {
  simDhcpActive = true;
  simDhcpTimer = 70;
  logSerial('[DHCP] DORA sequence: Discover -> Offer -> Request -> ACK (IP: 192.168.1.105)');
  playTone(1050, 0.08);
}

function drawLogicAnalyzer() {
  if (!aCtx || !analyzerCanvas) return;

  const w = analyzerCanvas.width;
  const h = analyzerCanvas.height;

  // Background
  aCtx.fillStyle = '#030712';
  aCtx.fillRect(0, 0, w, h);

  // Grid
  aCtx.strokeStyle = 'rgba(56, 189, 248, 0.07)';
  aCtx.lineWidth = 1;
  for (let x = 0; x < w; x += 40) {
    aCtx.beginPath();
    aCtx.moveTo(x, 0);
    aCtx.lineTo(x, h);
    aCtx.stroke();
  }
  for (let y = 0; y < h; y += 40) {
    aCtx.beginPath();
    aCtx.moveTo(0, y);
    aCtx.lineTo(w, y);
    aCtx.stroke();
  }

  // 4 Channel Rows
  const chHeight = h / 4;
  const channels = [
    { name: 'CH1: 2.4GHz Beacon & Probe Frame', color: '#38bdf8', signal: getBeaconSignal },
    { name: 'CH2: WPA2 4-Way Handshake (EAPOL)', color: '#f59e0b', signal: getHandshakeSignal },
    { name: 'CH3: DHCP DORA Sequence (UDP 67/68)', color: '#10b981', signal: getDhcpSignal },
    { name: 'CH4: GPIO 2 (Status LED Output)', color: '#ec4899', signal: getLedSignal }
  ];

  channels.forEach((ch, idx) => {
    const topY = idx * chHeight;
    const highY = topY + 18;
    const lowY = topY + chHeight - 16;

    // Divider line
    aCtx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    aCtx.beginPath();
    aCtx.moveTo(0, topY);
    aCtx.lineTo(w, topY);
    aCtx.stroke();

    // Channel Label
    aCtx.fillStyle = ch.color;
    aCtx.font = 'bold 11px JetBrains Mono';
    aCtx.textAlign = 'left';
    aCtx.fillText(ch.name, 12, topY + 20);

    const startX = 245;

    // Reference Guide Lines: HIGH (1) & 0V Baseline (LOW / IDLE)
    aCtx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    aCtx.lineWidth = 1;
    aCtx.setLineDash([2, 4]);
    aCtx.beginPath(); aCtx.moveTo(startX, highY); aCtx.lineTo(w, highY); aCtx.stroke();

    aCtx.strokeStyle = 'rgba(148, 163, 184, 0.52)';
    aCtx.lineWidth = 1.3;
    aCtx.setLineDash([5, 4]);
    aCtx.beginPath(); aCtx.moveTo(startX, lowY); aCtx.lineTo(w, lowY); aCtx.stroke();
    aCtx.setLineDash([]);

    // Left Axis Level Labels (1 / 0)
    aCtx.font = 'bold 9.5px JetBrains Mono';
    aCtx.textAlign = 'right';
    aCtx.fillStyle = 'rgba(203, 213, 225, 0.75)';
    aCtx.fillText('1', startX - 6, highY + 3);
    aCtx.fillStyle = '#cbd5e1';
    aCtx.fillText('0V', startX - 6, lowY + 3);

    // Current live state label
    const latestLevel = ch.signal(w - 1, (w - 1 - startX) + analyzerTime * 2 * analyzerSpeed);
    aCtx.textAlign = 'left';
    aCtx.font = 'bold 10px JetBrains Mono';
    aCtx.fillStyle = latestLevel ? ch.color : '#64748b';
    aCtx.fillText(latestLevel ? '● ACTIVE (1)' : '○ IDLE   (0)', 12, topY + 42);

    // Shaded area fill under HIGH pulses down to 0 baseline
    aCtx.fillStyle = ch.color + '1a';
    aCtx.beginPath();
    aCtx.moveTo(startX, lowY);
    let fillPrevY = ch.signal(0, analyzerTime) ? highY : lowY;
    aCtx.lineTo(startX, fillPrevY);
    for (let x = startX; x < w; x += 3) {
      const sampleTime = (x - startX) + analyzerTime * 2 * analyzerSpeed;
      const level = ch.signal(x, sampleTime);
      const currentY = level ? highY : lowY;
      if (currentY !== fillPrevY) {
        aCtx.lineTo(x, fillPrevY);
        aCtx.lineTo(x, currentY);
      } else {
        aCtx.lineTo(x, currentY);
      }
      fillPrevY = currentY;
    }
    aCtx.lineTo(w, lowY);
    aCtx.closePath();
    aCtx.fill();

    // Waveform
    aCtx.strokeStyle = ch.color;
    aCtx.lineWidth = 2;
    aCtx.shadowColor = ch.color;
    aCtx.shadowBlur = 6;
    aCtx.beginPath();

    let prevLevel = ch.signal(0, analyzerTime);
    let prevY = prevLevel ? highY : lowY;
    aCtx.moveTo(startX, prevY);

    for (let x = startX; x < w; x += 3) {
      const sampleTime = (x - startX) + analyzerTime * 2 * analyzerSpeed;
      const level = ch.signal(x, sampleTime);
      const currentY = level ? highY : lowY;

      if (currentY !== prevY) {
        aCtx.lineTo(x, prevY);
        aCtx.lineTo(x, currentY);
      } else {
        aCtx.lineTo(x, currentY);
      }
      prevY = currentY;
    }
    aCtx.stroke();
    aCtx.shadowBlur = 0;
  });

  // Advance time if not paused
  if (!analyzerPaused) {
    analyzerTime += 1;
    if (simHandshakeTimer > 0) simHandshakeTimer--;
    else simHandshakeActive = false;

    if (simDhcpTimer > 0) simDhcpTimer--;
    else simDhcpActive = false;
  }
}

// Waveform Signal Generators
function getBeaconSignal(x, t) {
  // Beacons periodic every 120 t
  const phase = t % 120;
  if (phase < 8) return 1; // 100ms beacon burst
  if (phase > 40 && phase < 46) return 1; // probe request
  return 0;
}

function getHandshakeSignal(x, t) {
  if (simHandshakeActive) {
    // 4 bursts for 4-way handshake
    const phase = (80 - simHandshakeTimer);
    if (phase > 5 && phase < 15) return 1;  // Msg 1 (ANonce)
    if (phase > 22 && phase < 32) return 1; // Msg 2 (SNonce + MIC)
    if (phase > 40 && phase < 50) return 1; // Msg 3 (GTK + MIC)
    if (phase > 58 && phase < 68) return 1; // Msg 4 (ACK)
  }
  return 0;
}

function getDhcpSignal(x, t) {
  if (simDhcpActive) {
    // DORA 4 steps
    const phase = (70 - simDhcpTimer);
    if (phase > 5 && phase < 15) return 1;  // Discover
    if (phase > 20 && phase < 30) return 1; // Offer
    if (phase > 35 && phase < 45) return 1; // Request
    if (phase > 50 && phase < 60) return 1; // ACK
  }
  return 0;
}

function getLedSignal(x, t) {
  if (simWiFiStatus === 3) {
    return 1; // Solid HIGH on WL_CONNECTED
  } else if (simWiFiStatus === 6 || simWiFiStatus === 0) {
    // Blinking while connecting/idle
    return (Math.floor(t / 25) % 2 === 0) ? 1 : 0;
  }
  return 0; // LOW when off/failed
}

// --- Tab 3: Interactive WiFi Topology & Live Simulation ---
const networkCanvas = document.getElementById('networkCanvas');
const nCtx = networkCanvas ? networkCanvas.getContext('2d') : null;

const oledCanvas = document.getElementById('oledCanvas');
const oCtx = oledCanvas ? oledCanvas.getContext('2d') : null;

// System Variables
let simWiFiMode = 'STA'; // 'STA', 'AP', 'AP_STA', 'OFF'
let simWiFiStatus = 3;   // wl_status_t (3 = WL_CONNECTED)
let simRssi = -58;
let simConnectedClients = 1;
let simIp = '192.168.1.105';
let simApIp = '192.168.4.1';
let simPackets = [];
let simWaveRadius = 0;

function setSimMode(mode) {
  simWiFiMode = mode;
  document.querySelectorAll('#btn-mode-sta, #btn-mode-ap, #btn-mode-dual, #btn-mode-off').forEach(btn => {
    btn.classList.remove('active');
  });

  if (mode === 'STA') {
    document.getElementById('btn-mode-sta')?.classList.add('active');
    simWiFiStatus = 3;
    simIp = '192.168.1.105';
    logSerial('[WiFi.mode] Switched to WIFI_STA. Connected to Home-Fiber-WiFi');
  } else if (mode === 'AP') {
    document.getElementById('btn-mode-ap')?.classList.add('active');
    simWiFiStatus = 3;
    simIp = simApIp;
    logSerial('[WiFi.mode] Switched to WIFI_AP. SoftAP "ESP32-LAB-AP" running at 192.168.4.1');
  } else if (mode === 'AP_STA') {
    document.getElementById('btn-mode-dual')?.classList.add('active');
    simWiFiStatus = 3;
    simIp = '192.168.1.105';
    logSerial('[WiFi.mode] Switched to WIFI_AP_STA (Dual Mode). AP: 192.168.4.1 | STA: 192.168.1.105');
  } else if (mode === 'OFF') {
    document.getElementById('btn-mode-off')?.classList.add('active');
    simWiFiStatus = 6; // WL_DISCONNECTED
    simIp = '0.0.0.0';
    logSerial('[WiFi.mode] Radio Powered Off (WIFI_OFF). Sleep mode.');
  }

  updateSimulatorUI();
  playTone(mode === 'OFF' ? 380 : 800, 0.05);
}

function onRssiChange() {
  simRssi = parseInt(document.getElementById('slider-rssi')?.value || -58);
  document.getElementById('val-rssi').textContent = simRssi + ' dBm';
  document.getElementById('sim-rssi-text').textContent = simRssi + ' dBm';
}

function onClientsChange() {
  simConnectedClients = parseInt(document.getElementById('slider-clients')?.value || 1);
  document.getElementById('val-clients').textContent = simConnectedClients + ' เครื่อง';
  logSerial(`[WiFi-Event] ARDUINO_EVENT_WIFI_AP_STACONNECTED -> Active Clients: ${simConnectedClients}`);
  playTone(720, 0.04);
}

function simulateWiFiBegin() {
  logSerial("[WiFi.begin] Connecting to 'Home-Fiber-WiFi'...");
  simWiFiStatus = 0; // WL_IDLE_STATUS
  updateSimulatorUI();
  triggerHandshakePulse();

  setTimeout(() => {
    triggerDhcpPulse();
    setTimeout(() => {
      simWiFiStatus = 3; // WL_CONNECTED
      simIp = '192.168.1.105';
      logSerial('[WiFi-Event] ARDUINO_EVENT_WIFI_STA_GOT_IP -> IP: 192.168.1.105');
      updateSimulatorUI();
      playTone(1100, 0.1);
    }, 1200);
  }, 1000);
}

function simulateWiFiScan() {
  logSerial('[WiFi.scanNetworks] Scanning 2.4 GHz channels 1..13...');
  playTone(850, 0.05);

  setTimeout(() => {
    logSerial('--- Discovered 3 Networks ---');
    logSerial(' 1: Home-Fiber-WiFi   | RSSI: -58 dBm | Ch: 6  | WPA2');
    logSerial(' 2: IoT_Smart_Node    | RSSI: -72 dBm | Ch: 1  | WPA2');
    logSerial(' 3: Guest-Public-Net  | RSSI: -84 dBm | Ch: 11 | OPEN');
    logSerial('-----------------------------');
    playTone(950, 0.08);
  }, 900);
}

function simulateWiFiDisconnect() {
  simWiFiStatus = 6; // WL_DISCONNECTED
  simIp = '0.0.0.0';
  logSerial('[WiFi.disconnect] Disconnected from Access Point. (Status: WL_DISCONNECTED)');
  updateSimulatorUI();
  playTone(450, 0.06);
}

function applyWiFiScenario(scenario) {
  if (scenario === 'sta_connected') {
    setSimMode('STA');
    simWiFiStatus = 3;
    simIp = '192.168.1.105';
    simRssi = -55;
  } else if (scenario === 'sta_wrong_pass') {
    setSimMode('STA');
    simWiFiStatus = 4; // WL_CONNECT_FAILED
    simIp = '0.0.0.0';
    logSerial('[WiFi-Error] WL_CONNECT_FAILED (4): WPA2 Auth Failed (Wrong Password!)');
  } else if (scenario === 'sta_out_range') {
    setSimMode('STA');
    simWiFiStatus = 1; // WL_NO_SSID_AVAIL
    simIp = '0.0.0.0';
    simRssi = -95;
    logSerial('[WiFi-Error] WL_NO_SSID_AVAIL (1): SSID not in range');
  } else if (scenario === 'ap_active') {
    setSimMode('AP');
    simConnectedClients = 3;
    const clSlider = document.getElementById('slider-clients');
    if (clSlider) clSlider.value = 3;
    document.getElementById('val-clients').textContent = '3 เครื่อง';
    logSerial('[WiFi.softAP] 3 Clients Connected: 192.168.4.2, 192.168.4.3, 192.168.4.4');
  }

  const rssiSlider = document.getElementById('slider-rssi');
  if (rssiSlider) rssiSlider.value = simRssi;
  document.getElementById('val-rssi').textContent = simRssi + ' dBm';

  updateSimulatorUI();
  playTone(820, 0.05);
}

function updateSimulatorUI() {
  const badge = document.getElementById('sim-status-badge');
  const modeText = document.getElementById('sim-mode-text');
  const retText = document.getElementById('sim-ret-text');
  const ipText = document.getElementById('sim-ip-text');
  const rssiText = document.getElementById('sim-rssi-text');

  if (modeText) modeText.textContent = `WIFI_${simWiFiMode}`;
  if (ipText) ipText.textContent = simIp;
  if (rssiText) rssiText.textContent = `${simRssi} dBm`;

  let statusName = 'WL_CONNECTED (3)';
  let badgeClass = 'conn';

  if (simWiFiStatus === 3) {
    statusName = 'WL_CONNECTED (3)';
    badgeClass = 'conn';
  } else if (simWiFiStatus === 0) {
    statusName = 'WL_IDLE_STATUS (0)';
    badgeClass = 'idle';
  } else if (simWiFiStatus === 1) {
    statusName = 'WL_NO_SSID_AVAIL (1)';
    badgeClass = 'disc';
  } else if (simWiFiStatus === 4) {
    statusName = 'WL_CONNECT_FAILED (4)';
    badgeClass = 'disc';
  } else if (simWiFiStatus === 6) {
    statusName = 'WL_DISCONNECTED (6)';
    badgeClass = 'disc';
  }

  if (retText) retText.textContent = statusName;
  if (badge) {
    badge.textContent = statusName;
    badge.className = `status-badge ${badgeClass}`;
  }
}

function logSerial(msg) {
  const logEl = document.getElementById('serial-log');
  if (!logEl) return;
  const time = new Date().toLocaleTimeString('th-TH');
  logEl.innerHTML += `<div>[${time}] ${msg}</div>`;
  logEl.scrollTop = logEl.scrollHeight;
}

function clearSerialLog() {
  const logEl = document.getElementById('serial-log');
  if (logEl) logEl.innerHTML = '<div>[System] Serial log cleared.</div>';
  playTone(500, 0.03);
}

// 60 FPS Network Topology & RF Wave Rendering
function drawNetworkTopology() {
  if (!nCtx || !networkCanvas) return;
  const w = networkCanvas.width;
  const h = networkCanvas.height;

  nCtx.clearRect(0, 0, w, h);

  // Background
  const bgGrad = nCtx.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, 350);
  bgGrad.addColorStop(0, '#0a162b');
  bgGrad.addColorStop(1, '#030814');
  nCtx.fillStyle = bgGrad;
  nCtx.fillRect(0, 0, w, h);

  // Coordinates
  const routerX = 100, routerY = 160;
  const espX = 300, espY = 160;
  const client1X = 500, client1Y = 100;
  const client2X = 500, client2Y = 220;

  // Animated RF Waves
  if (simWiFiMode !== 'OFF') {
    simWaveRadius = (simWaveRadius + 0.8) % 60;
    nCtx.strokeStyle = (simWiFiMode === 'AP' || simWiFiMode === 'AP_STA') ? 'rgba(16, 185, 129, 0.25)' : 'rgba(56, 189, 248, 0.25)';
    nCtx.lineWidth = 1.5;
    nCtx.beginPath();
    nCtx.arc(espX, espY, simWaveRadius + 20, 0, Math.PI * 2);
    nCtx.stroke();
  }

  // Draw Connecting Links
  // Link 1: Router to ESP32 (if in STA or AP_STA mode)
  if (simWiFiMode === 'STA' || simWiFiMode === 'AP_STA') {
    nCtx.strokeStyle = (simWiFiStatus === 3) ? '#10b981' : (simWiFiStatus === 0 ? '#f59e0b' : '#f43f5e');
    nCtx.lineWidth = 2.5;
    nCtx.setLineDash([6, 4]);
    nCtx.beginPath();
    nCtx.moveTo(routerX + 35, routerY);
    nCtx.lineTo(espX - 45, espY);
    nCtx.stroke();
    nCtx.setLineDash([]);
  }

  // Link 2: ESP32 to Clients (if in AP or AP_STA mode)
  if ((simWiFiMode === 'AP' || simWiFiMode === 'AP_STA') && simConnectedClients > 0) {
    nCtx.strokeStyle = '#10b981';
    nCtx.lineWidth = 2.5;
    nCtx.setLineDash([6, 4]);
    
    nCtx.beginPath();
    nCtx.moveTo(espX + 45, espY);
    nCtx.lineTo(client1X - 35, client1Y);
    nCtx.stroke();

    if (simConnectedClients > 1) {
      nCtx.beginPath();
      nCtx.moveTo(espX + 45, espY);
      nCtx.lineTo(client2X - 35, client2Y);
      nCtx.stroke();
    }
    nCtx.setLineDash([]);
  }

  // Draw Node 1: Router
  nCtx.fillStyle = '#1e293b';
  nCtx.strokeStyle = '#38bdf8';
  nCtx.lineWidth = 2;
  nCtx.beginPath();
  nCtx.roundRect(routerX - 45, routerY - 35, 90, 70, 10);
  nCtx.fill();
  nCtx.stroke();

  nCtx.fillStyle = '#38bdf8';
  nCtx.font = 'bold 11px JetBrains Mono';
  nCtx.textAlign = 'center';
  nCtx.fillText('ROUTER', routerX, routerY - 10);
  nCtx.fillStyle = '#94a3b8';
  nCtx.font = '9px Noto Sans Thai';
  nCtx.fillText('Home-Fiber', routerX, routerY + 6);
  nCtx.fillStyle = '#a7f3d0';
  nCtx.font = '8px JetBrains Mono';
  nCtx.fillText('192.168.1.1', routerX, routerY + 20);

  // Draw Node 2: ESP32 Center Chip
  nCtx.fillStyle = '#0f172a';
  nCtx.strokeStyle = (simWiFiStatus === 3) ? '#10b981' : '#f59e0b';
  nCtx.lineWidth = 2.5;
  nCtx.beginPath();
  nCtx.roundRect(espX - 55, espY - 45, 110, 90, 12);
  nCtx.fill();
  nCtx.stroke();

  nCtx.fillStyle = '#38bdf8';
  nCtx.font = 'bold 12px JetBrains Mono';
  nCtx.fillText('ESP32 DevKit', espX, espY - 18);
  
  nCtx.fillStyle = (simWiFiStatus === 3) ? '#34d399' : '#f43f5e';
  nCtx.font = '10px JetBrains Mono';
  nCtx.fillText(`[${simWiFiMode}]`, espX, espY);

  nCtx.fillStyle = '#cbd5e1';
  nCtx.font = '9px JetBrains Mono';
  nCtx.fillText(simIp, espX, espY + 16);

  nCtx.fillStyle = '#fbbf24';
  nCtx.font = '9px JetBrains Mono';
  nCtx.fillText(`${simRssi} dBm`, espX, espY + 30);

  // Draw Node 3: Client Phone
  nCtx.fillStyle = '#1e293b';
  nCtx.strokeStyle = (simConnectedClients >= 1) ? '#10b981' : '#64748b';
  nCtx.lineWidth = 2;
  nCtx.beginPath();
  nCtx.roundRect(client1X - 45, client1Y - 30, 90, 60, 8);
  nCtx.fill();
  nCtx.stroke();

  nCtx.fillStyle = (simConnectedClients >= 1) ? '#10b981' : '#64748b';
  nCtx.font = 'bold 10px JetBrains Mono';
  nCtx.fillText('Client Phone', client1X, client1Y - 8);
  nCtx.fillStyle = '#cbd5e1';
  nCtx.font = '8px JetBrains Mono';
  nCtx.fillText('192.168.4.2', client1X, client1Y + 10);

  // Draw Node 4: Client Laptop
  nCtx.fillStyle = '#1e293b';
  nCtx.strokeStyle = (simConnectedClients >= 2) ? '#a855f7' : '#64748b';
  nCtx.lineWidth = 2;
  nCtx.beginPath();
  nCtx.roundRect(client2X - 45, client2Y - 30, 90, 60, 8);
  nCtx.fill();
  nCtx.stroke();

  nCtx.fillStyle = (simConnectedClients >= 2) ? '#a855f7' : '#64748b';
  nCtx.font = 'bold 10px JetBrains Mono';
  nCtx.fillText('Client Laptop', client2X, client2Y - 8);
  nCtx.fillStyle = '#cbd5e1';
  nCtx.font = '8px JetBrains Mono';
  nCtx.fillText('192.168.4.3', client2X, client2Y + 10);

  nCtx.textAlign = 'start';
}

// 60 FPS Virtual OLED SSD1306 (128x64 true monochrome pixel rendering)
function drawOledScreen() {
  if (!oCtx || !oledCanvas) return;
  const w = oledCanvas.width;   // 256
  const h = oledCanvas.height;  // 128

  oCtx.fillStyle = '#000000';
  oCtx.fillRect(0, 0, w, h);

  // Line 1: Header Bar (Inverted White)
  oCtx.fillStyle = '#ffffff';
  oCtx.fillRect(0, 0, w, 22);
  oCtx.fillStyle = '#000000';
  oCtx.font = 'bold 12px "JetBrains Mono", monospace';
  oCtx.fillText('ESP32 WiFi LAB', 8, 16);
  oCtx.fillText(`[${simWiFiMode}]`, w - 62, 16);

  // Line 2: Status Return Code
  oCtx.fillStyle = '#ffffff';
  oCtx.font = '12px "JetBrains Mono", monospace';
  oCtx.fillText(`Status: ${simWiFiStatus} `, 8, 42);
  if (simWiFiStatus === 3) oCtx.fillText('(WL_CONN)', 86, 42);
  else if (simWiFiStatus === 0) oCtx.fillText('(IDLE)', 86, 42);
  else if (simWiFiStatus === 4) oCtx.fillText('(FAIL)', 86, 42);
  else oCtx.fillText('(DISC)', 86, 42);

  // Line 3: IP Address
  oCtx.fillText(`IP: ${simIp}`, 8, 64);

  // Line 4: RSSI or AP Clients
  if (simWiFiMode === 'AP') {
    oCtx.fillText(`Clients: ${simConnectedClients} (SSID:LAB)`, 8, 88);
  } else {
    oCtx.fillText(`RSSI: ${simRssi} dBm`, 8, 88);

    // Draw 4-segment RSSI bars
    let bars = 0;
    if (simRssi > -60) bars = 4;
    else if (simRssi > -70) bars = 3;
    else if (simRssi > -80) bars = 2;
    else if (simRssi > -90) bars = 1;

    for (let b = 0; b < 4; b++) {
      const barH = (b + 1) * 4;
      if (b < bars) {
        oCtx.fillRect(190 + b * 10, 88 - barH, 7, barH);
      } else {
        oCtx.strokeRect(190 + b * 10, 88 - barH, 7, barH);
      }
    }
  }

  // Line 5: Footnote
  oCtx.font = '10px "JetBrains Mono", monospace';
  oCtx.fillText('BTN(15): Switch Mode', 8, 114);
}

// Master Animation Loop (60 FPS)
function masterLoop() {
  drawLogicAnalyzer();
  drawNetworkTopology();
  drawOledScreen();
  requestAnimationFrame(masterLoop);
}

// --- Tab 4: VS Code Integration ---
function openProjectInVsCode() {
  const workspacePath = '/Users/allarmmac/myjob_folder/MyLaB/MCU_WebApps/esp32_wifi/vscode-wokwi-template';
  playTone(800, 0.05);
  window.location.href = `vscode://file${workspacePath}`;
  fetch('/api/open-vscode', { method: 'POST' }).catch(() => {});
}

// --- Tab 5: 12 Multiple Choice Quiz Engine & GAS Sync ---
const quizQuestions = [
  {
    q: '1. โหมดการทำงาน WIFI_STA (Station Mode) บน ESP32 มีพฤติกรรมการทำงานตรงกับข้อใด?',
    options: [
      'ทำหน้าที่เป็น Hotspot ปล่อยสัญญาณ WiFi ให้เครื่องอื่นเชื่อมต่อเข้ามา',
      'ทำหน้าที่เป็นลูกข่าย (Client) ไปเชื่อมต่อเข้ากับเราเตอร์หรือ Access Point ภายนอก',
      'ปิดการทำงานของภาควิทยุทั้งหมด',
      'กระจายสัญญาณบลูทูธอย่างเดียว'
    ],
    ans: 1,
    exp: 'WIFI_STA คือโหมดสถานีลูกข่าย (Station) ที่ ESP32 ทำหน้าที่เหมือนสมาร์ตโฟนหรือโน้ตบุ๊ก เชื่อมต่อไปยัง Access Point เพื่อขอรับ IP Address ผ่าน DHCP'
  },
  {
    q: '2. เมื่อเรียกฟังก์ชัน WiFi.status() แล้วได้รับค่าส่งกลับเป็น 3 หรือ WL_CONNECTED หมายความว่าอย่างไร?',
    options: [
      'ค้นหาชื่อเครือข่ายไม่พบ (No SSID)',
      'รหัสผ่านผิด การยืนยันตัวตนล้มเหลว',
      'เชื่อมต่อกับเครือข่ายสำเร็จและได้รับ IP Address เรียบร้อยแล้ว',
      'อยู่ในสถานะตัดการเชื่อมต่อ'
    ],
    ans: 2,
    exp: 'ค่า enum wl_status_t หมายเลข 3 ตรงกับ WL_CONNECTED ซึ่งบ่งชี้ว่า ESP32 ได้ผ่านการ Handshake และได้รับ IP Address พร้อมส่งข้อมูลได้สมบูรณ์'
  },
  {
    q: '3. หาก WiFi.status() คืนค่าเป็น WL_CONNECT_FAILED (ค่าตัวเลข 4) สาเหตุที่พบบ่อยที่สุดคือข้อใด?',
    options: [
      'รหัสผ่าน WiFi ไม่ถูกต้อง (WPA2 4-Way Handshake ล้มเหลว)',
      'ไม่ได้จ่ายไฟ 5V เข้าขา VIN',
      'เสาอากาศ PCB เสียหาย',
      'เมมโมรี่แรมเต็ม'
    ],
    ans: 0,
    exp: 'WL_CONNECT_FAILED บ่งบอกว่าพบ Access Point แต่การยืนยันตัวตนล้มเหลว ซึ่งส่วนใหญ่เกิดจากการกรอกรหัสผ่าน (Password/PSK) ไม่ถูกต้อง'
  },
  {
    q: '4. ค่าเริ่มต้น IP Address ประจำตัวของ ESP32 เมื่อเปิดใช้งานโหมด Soft Access Point (WIFI_AP) คือหมายเลขใด?',
    options: [
      '192.168.1.1',
      '192.168.4.1',
      '10.0.0.1',
      '172.16.0.1'
    ],
    ans: 1,
    exp: 'ESP32 ถูกกำหนดค่ามาตรฐานจากไลบรารี WiFi ให้มี IP ภายในสำหรับโหมด SoftAP เป็น 192.168.4.1 และทำหน้าที่เป็น DHCP Server จ่าย IP ให้ลูกข่ายเริ่มตั้งแต่ 192.168.4.2'
  },
  {
    q: '5. ฟังก์ชัน WiFi.softAP("ESP32-AP", "12345678") ส่งคืนค่า (Return Value) เป็นประเภทข้อมูลใด และมีความหมายอย่างไร?',
    options: [
      'คืนค่า int บอกความเร็วสัญญาณ',
      'คืนค่า bool โดยเป็น true ถ้าเปิด Access Point สำเร็จ และ false ถ้าล้มเหลว',
      'คืนค่า String แสดงชื่อ SSID',
      'คืนค่า IPAddress เสมอ'
    ],
    ans: 1,
    exp: 'WiFi.softAP() ส่งคืนค่าประเภท boolean (bool) เพื่อระบุความสำเร็จในการกำหนดค่าและเปิดภาคส่งสัญญาณ SoftAP'
  },
  {
    q: '6. ฟังก์ชัน WiFi.scanNetworks() ส่งคืนค่าเป็นประเภท int16_t ซึ่งมีความหมายตรงกับข้อใด?',
    options: [
      'คืนค่าความแรงสัญญาณ RSSI ของเราเตอร์ที่แรงที่สุด',
      'คืนค่าจำนวน Access Point ทั้งหมดที่ค้นพบในรัศมีสัญญาณ (หรือค่าติดลบหากเกิดข้อผิดพลาด)',
      'คืนค่าความถี่ช่องสัญญาณ Channel (1-13)',
      'คืนค่า IP Address ของเราเตอร์'
    ],
    ans: 1,
    exp: 'WiFi.scanNetworks() จะคืนค่าจำนวนเครือข่าย WiFi ทั้งหมดที่สแกนพบ (เช่น พบ 5 เครือข่าย จะคืนค่า 5) หากเกิดข้อผิดพลาดจะคืนค่า -1 หรือ -2'
  },
  {
    q: '7. หากต้องการอ่านค่าความแรงของสัญญาณ WiFi ที่ ESP32 กำลังเชื่อมต่ออยู่ ต้องใช้ฟังก์ชันใดและหน่วยเป็นอะไร?',
    options: [
      'WiFi.strength() หน่วยเป็นโวลต์',
      'WiFi.RSSI() หน่วยเป็นเดซิเบลมิลลิวัตต์ (dBm เช่น -50 ถึง -90 dBm)',
      'WiFi.signalQuality() หน่วยเป็นเปอร์เซ็นต์ 0-100%',
      'WiFi.bandwidth() หน่วยเป็น MHz'
    ],
    ans: 1,
    exp: 'WiFi.RSSI() (Received Signal Strength Indicator) ส่งคืนค่าเป็น dBm ยิ่งเข้าใกล้ 0 สัญญาณยิ่งแรง เช่น -40 dBm แรงมาก, -85 dBm สัญญาณอ่อนมาก'
  },
  {
    q: '8. การใช้ฟังก์ชัน WiFi.onEvent(WiFiEvent) มีข้อได้เปรียบเหนือการตรวจสอบสถานะด้วย WiFi.status() ในลูปอย่างไร?',
    options: [
      'ทำงานแบบ Asynchronous (Event-Driven) ตอบสนองทันทีที่เกิดเหตุการณ์โดยไม่ต้องเขียนโค้ด Polling ตรวจสอบซ้ำๆ',
      'ทำให้ ESP32 เชื่อมต่อ WiFi ได้เร็วขึ้น 10 เท่า',
      'ช่วยให้สามารถเชื่อมต่อกับ WiFi คลื่น 5 GHz ได้',
      'ช่วยเพิ่มระยะสัญญาณเสาอากาศ'
    ],
    ans: 0,
    exp: 'WiFi.onEvent() เป็นระบบดักฟังเหตุการณ์แบบ Asynchronous คล้ายกับ Interrupt ทำให้ระบบแจ้งเตือนทันทีเมื่อได้ IP หรือเมื่อเน็ตหลุด โดยไม่ต้องวนลูปถามสถานะตลอดเวลา'
  },
  {
    q: '9. เหตุใดการเขียนโค้ดเชื่อมต่อ WiFi ด้วยคำสั่ง while (WiFi.status() != WL_CONNECTED) { delay(500); } โดยไม่มี Timeout จึงเป็นวิธีที่ไม่แนะนำในงานอุตสาหกรรม?',
    options: [
      'ทำให้หน่วยความจำ Flash เสื่อมสภาพ',
      'หากชื่อเราเตอร์หรือรหัสผ่านผิด ระบบจะค้างในลูปตลอดไป (Infinite Loop / Blocking) ทำให้ฟังก์ชันควบคุมอื่นๆ ทำงานไม่ได้',
      'ทำให้ชิปเกิดความร้อนสูงจนพังทันที',
      'ทำให้ขา GPIO ทุกขาหยุดจ่ายไฟ'
    ],
    ans: 1,
    exp: 'การบล็อกด้วย while ลูปโดยไม่มีการนับรอบ Timeout จะทำให้ระบบค้างสมบูรณ์หากเราเตอร์ดับ ในงานจริงควรใช้ Non-blocking State Machine หรือจำกัดจำนวนรอบ'
  },
  {
    q: '10. โหมด WIFI_AP_STA (Dual Mode) มีประโยชน์ในโครงงาน IoT ประเภทใดมากที่สุด?',
    options: [
      'โหมดประหยัดพลังงานแบตเตอรี่',
      'ระบบตั้งค่าอุปกรณ์ครั้งแรกผ่านหน้าเว็บ (WiFi Provisioning Captive Portal) หรือเป็นตัวทวนสัญญาณ (WiFi Repeater)',
      'โหมดการส่งสัญญาณวิทยุ FM',
      'การควบคุมมอเตอร์ความเร็วสูง'
    ],
    ans: 1,
    exp: 'WIFI_AP_STA สามารถเปิด Hotspot ให้ผู้ใช้ล็อกอินเข้ามาป้อนชื่อ WiFi บ้านผ่านเว็บ ในขณะที่ตัวมันเองก็พยายามเชื่อมต่อไปยังเราเตอร์บ้านไปพร้อมๆ กัน'
  },
  {
    q: '11. ขั้นตอนการขอรับ IP Address ผ่านโโตคอล DHCP ระหว่าง ESP32 กับเราเตอร์ ประกอบด้วยลำดับ 4 ขั้นตอนใด (DORA)?',
    options: [
      'Download, Open, Read, Apply',
      'Discover, Offer, Request, Acknowledge',
      'Data, Output, Receive, Answer',
      'Detect, Operate, Reset, Accept'
    ],
    ans: 1,
    exp: 'DHCP DORA: Client ส่ง Discover &rarr; Server ตอบ Offer &rarr; Client ยืนยัน Request &rarr; Server ตอบยืนยัน Acknowledge พร้อมส่ง IP และ Gateway'
  },
  {
    q: '12. เมื่อต้องการตัดการเชื่อมต่อและสั่งปิดภาควิทยุ WiFi เพื่อเข้าสู่โหมดประหยัดพลังงาน ต้องสั่งฟังก์ชันใด?',
    options: [
      'WiFi.stop()',
      'WiFi.disconnect(true) หรือ WiFi.mode(WIFI_OFF)',
      'WiFi.erase()',
      'WiFi.end()'
    ],
    ans: 1,
    exp: 'คำสั่ง WiFi.disconnect(true) หรือ WiFi.mode(WIFI_OFF) จะทำการตัดการเชื่อมต่อและปิดกำลังไฟของภาครับส่งสัญญาณวิทยุ 2.4 GHz เพื่อลดการกินกระแส'
  }
];

let studentAnswers = {};

function renderQuiz() {
  const container = document.getElementById('quiz-container');
  if (!container) return;

  container.innerHTML = '';
  quizQuestions.forEach((qObj, qIdx) => {
    const qBox = document.createElement('div');
    qBox.className = 'quiz-question-box';
    qBox.id = `qbox-${qIdx}`;

    let optionsHtml = '';
    qObj.options.forEach((optText, optIdx) => {
      optionsHtml += `
        <label class="quiz-option-label" id="opt-label-${qIdx}-${optIdx}">
          <input type="radio" name="question-${qIdx}" value="${optIdx}" onchange="selectOption(${qIdx}, ${optIdx})">
          <span>${optText}</span>
        </label>
      `;
    });

    qBox.innerHTML = `
      <div class="quiz-question-text">${qObj.q}</div>
      <div class="quiz-options-list">${optionsHtml}</div>
      <div class="quiz-explanation" id="exp-${qIdx}">
        <i class="fa-solid fa-circle-info" style="color:#38bdf8;"></i> <strong>คำอธิบาย:</strong> ${qObj.exp}
      </div>
    `;
    container.appendChild(qBox);
  });
}

function selectOption(qIdx, optIdx) {
  studentAnswers[qIdx] = optIdx;
  playTone(700 + optIdx * 50, 0.03);
}

function evaluateQuiz() {
  let score = 0;
  quizQuestions.forEach((qObj, qIdx) => {
    const selected = studentAnswers[qIdx];
    const expEl = document.getElementById(`exp-${qIdx}`);

    qObj.options.forEach((_, optIdx) => {
      const labelEl = document.getElementById(`opt-label-${qIdx}-${optIdx}`);
      if (labelEl) {
        labelEl.classList.remove('correct', 'incorrect');
        if (optIdx === qObj.ans) {
          labelEl.classList.add('correct');
        } else if (selected === optIdx) {
          labelEl.classList.add('incorrect');
        }
      }
    });

    if (selected === qObj.ans) {
      score++;
    }
    if (expEl) expEl.style.display = 'block';
  });

  const badge = document.getElementById('quiz-score-badge');
  if (badge) {
    badge.textContent = `คะแนน: ${score} / ${quizQuestions.length} (${Math.round((score / quizQuestions.length) * 100)}%)`;
  }

  playTone(score >= 8 ? 960 : 440, 0.15);
  return score;
}

function resetQuiz() {
  studentAnswers = {};
  document.querySelectorAll('.quiz-option-label').forEach(el => el.classList.remove('correct', 'incorrect'));
  document.querySelectorAll('.quiz-explanation').forEach(el => el.style.display = 'none');
  document.querySelectorAll('input[type="radio"]').forEach(el => el.checked = false);
  const badge = document.getElementById('quiz-score-badge');
  if (badge) badge.textContent = 'คะแนน: 0 / 12';
  playTone(600, 0.05);
}

// --- Google Sheets (GAS) Integration Suite ---
function testGasConnection() {
  const url = document.getElementById('sheets-url')?.value.trim();
  const btn = document.getElementById('btn-test-gas');
  const msg = document.getElementById('sheets-status-msg');

  if (!url || !url.startsWith('http')) {
    alert('กรุณากรอก Google Sheets Web App URL ให้ถูกต้องก่อนทดสอบ');
    return;
  }

  if (btn) btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> กำลังทดสอบ...';
  playTone(750, 0.05);

  fetch(url, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'ping' })
  })
  .then(() => {
    if (btn) btn.innerHTML = '<i class="fa-solid fa-circle-check"></i> เชื่อมต่อสำเร็จ!';
    if (msg) {
      msg.style.display = 'block';
      msg.style.background = 'rgba(16, 185, 129, 0.2)';
      msg.style.color = '#34d399';
      msg.textContent = '✓ ทดสอบส่ง Ping เรียบร้อย (Google Apps Script ตอบรับการเชื่อมต่อ)';
    }
    playTone(1050, 0.08);
  })
  .catch(err => {
    if (btn) btn.innerHTML = '<i class="fa-solid fa-circle-exclamation"></i> ไม่สำเร็จ';
    if (msg) {
      msg.style.display = 'block';
      msg.style.background = 'rgba(244, 63, 94, 0.2)';
      msg.style.color = '#fb7185';
      msg.textContent = '❌ การเชื่อมต่อล้มเหลว: ' + err.message;
    }
    playTone(350, 0.08);
  })
  .finally(() => {
    setTimeout(() => {
      if (btn) btn.innerHTML = '<i class="fa-solid fa-bolt"></i> ทดสอบการเชื่อมต่อ';
    }, 3500);
  });
}

function copyStudentShareLink() {
  const gasUrl = document.getElementById('sheets-url')?.value.trim();
  const base = window.location.origin + window.location.pathname;
  const shareUrl = gasUrl ? `${base}?gas=${encodeURIComponent(gasUrl)}` : base;

  navigator.clipboard.writeText(shareUrl).then(() => {
    alert('📋 คัดลอกลิงก์สำหรับส่งให้นักศึกษาเรียบร้อยแล้ว!\n(ลิงก์นี้ผูก URL ของ GAS ให้อัตโนมัติ)');
    playTone(880, 0.05);
  }).catch(() => {
    prompt('กรุณาคัดลอกลิงก์ด้านล่างนี้:', shareUrl);
  });
}

function openQrCodeModal() {
  const gasUrl = document.getElementById('sheets-url')?.value.trim();
  const base = window.location.origin + window.location.pathname;
  const shareUrl = gasUrl ? `${base}?gas=${encodeURIComponent(gasUrl)}` : base;

  const modal = document.getElementById('qr-modal');
  const qrImg = document.getElementById('qr-image');
  const qrLoading = document.getElementById('qr-loading');
  const urlText = document.getElementById('qr-share-url-text');

  if (urlText) urlText.textContent = shareUrl;
  if (modal) modal.style.display = 'flex';

  if (qrImg) {
    if (qrLoading) qrLoading.style.display = 'flex';
    qrImg.style.display = 'none';

    const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=10&data=${encodeURIComponent(shareUrl)}`;
    qrImg.onload = () => {
      if (qrLoading) qrLoading.style.display = 'none';
      qrImg.style.display = 'block';
    };
    qrImg.onerror = () => {
      qrImg.src = `https://quickchart.io/qr?size=260&text=${encodeURIComponent(shareUrl)}`;
    };
    qrImg.src = qrApiUrl;
  }
  playTone(720, 0.05);
}

function closeQrCodeModal() {
  const modal = document.getElementById('qr-modal');
  if (modal) modal.style.display = 'none';
  playTone(520, 0.04);
}

function submitQuizToSheets() {
  const studentId = document.getElementById('student-id')?.value.trim();
  const studentName = document.getElementById('student-name')?.value.trim();
  const studentClass = document.getElementById('student-class')?.value.trim();
  const sheetsUrl = document.getElementById('sheets-url')?.value.trim();
  const statusMsg = document.getElementById('sheets-status-msg');

  if (!studentId || !studentName) {
    alert('⚠️ กรุณากรอกรหัสนักศึกษาและชื่อ-นามสกุลให้ครบถ้วนก่อนส่งคะแนน');
    if (!studentId) document.getElementById('student-id')?.focus();
    else document.getElementById('student-name')?.focus();
    return;
  }
  if (!sheetsUrl || !sheetsUrl.startsWith('http')) {
    alert('⚠️ กรุณาระบุ Google Apps Script Web App URL (GAS) ให้ถูกต้อง');
    document.getElementById('sheets-url')?.focus();
    return;
  }

  // Save student info & GAS URL to localStorage
  localStorage.setItem('mcu_student_id', studentId);
  localStorage.setItem('mcu_student_name', studentName);
  localStorage.setItem('mcu_student_class', studentClass);
  localStorage.setItem('mcu_gas_url', sheetsUrl);

  const score = evaluateQuiz();
  const total = quizQuestions.length;

  if (statusMsg) {
    statusMsg.style.display = 'block';
    statusMsg.style.background = 'rgba(56, 189, 248, 0.2)';
    statusMsg.style.color = '#38bdf8';
    statusMsg.textContent = '⏳ กำลังส่งข้อมูลไปยัง Google Sheets...';
  }

  const payload = {
    action: 'submitQuiz',
    studentId: studentId,
    studentName: studentName,
    studentClass: studentClass,
    score: score,
    total: total,
    answers: studentAnswers,
    userAgent: navigator.userAgent
  };

  fetch(sheetsUrl, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  .then(() => {
    if (statusMsg) {
      statusMsg.style.background = 'rgba(16, 185, 129, 0.2)';
      statusMsg.style.color = '#34d399';
      statusMsg.textContent = `✓ บันทึกคะแนน (${score}/${total}) เข้า Google Sheets เรียบร้อยแล้ว!`;
    }
    addScoreToHistory(studentId, studentName, score, total);
    playTone(1100, 0.15);
  })
  .catch(err => {
    if (statusMsg) {
      statusMsg.style.background = 'rgba(244, 63, 94, 0.2)';
      statusMsg.style.color = '#fb7185';
      statusMsg.textContent = '❌ ส่งคะแนนล้มเหลว: ' + err.message;
    }
    playTone(350, 0.1);
  });
}

function addScoreToHistory(id, name, score, total) {
  const tbody = document.getElementById('history-tbody');
  if (!tbody) return;

  const now = new Date();
  const timeStr = now.toLocaleTimeString('th-TH');

  if (tbody.innerHTML.includes('ยังไม่มีประวัติการส่งคะแนน')) {
    tbody.innerHTML = '';
  }

  const tr = document.createElement('tr');
  tr.style.borderBottom = '1px solid rgba(255,255,255,0.05)';
  tr.innerHTML = `
    <td style="padding:5px 6px;color:#94a3b8;">${timeStr}</td>
    <td style="padding:5px 6px;color:#38bdf8;font-family:var(--font-code);">${id}</td>
    <td style="padding:5px 6px;color:#f8fafc;">${name}</td>
    <td style="padding:5px 6px;color:#34d399;font-weight:700;">${score}/${total}</td>
  `;
  tbody.prepend(tr);
}

function copyCodeGsContent() {
  fetch('./Code.gs')
    .then(r => r.text())
    .then(code => {
      navigator.clipboard.writeText(code).then(() => {
        alert('📋 คัดลอกซอร์สโค้ด Code.gs เรียบร้อยแล้ว!');
        playTone(850, 0.05);
      });
    })
    .catch(() => {
      window.open('./Code.gs', '_blank');
    });
}

// --- Window Initialization ---
window.addEventListener('DOMContentLoaded', () => {
  renderQuiz();
  updateStatusPlayground();
  updateSimulatorUI();

  // Restore cached student info or query params
  const urlParams = new URLSearchParams(window.location.search);
  const gasFromQuery = urlParams.get('gas');

  if (gasFromQuery) {
    const sheetsInput = document.getElementById('sheets-url');
    if (sheetsInput) sheetsInput.value = decodeURIComponent(gasFromQuery);
  } else {
    const cachedGas = localStorage.getItem('mcu_gas_url');
    if (cachedGas) {
      const sheetsInput = document.getElementById('sheets-url');
      if (sheetsInput) sheetsInput.value = cachedGas;
    }
  }

  const cachedId = localStorage.getItem('mcu_student_id');
  const cachedName = localStorage.getItem('mcu_student_name');
  const cachedClass = localStorage.getItem('mcu_student_class');

  if (cachedId && document.getElementById('student-id')) document.getElementById('student-id').value = cachedId;
  if (cachedName && document.getElementById('student-name')) document.getElementById('student-name').value = cachedName;
  if (cachedClass && document.getElementById('student-class')) document.getElementById('student-class').value = cachedClass;

  // Start 60 FPS master animation loop
  requestAnimationFrame(masterLoop);
});
