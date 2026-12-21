/**
 * ==============================================================================
 * ESP32 WebSocket Protocol & Real-Time Telemetry Lab (app.js)
 * LAB 09: Interactive Engineering Studio
 * 60 FPS Packet Sequence Analyzer, Bidirectional Frame Simulator & GAS Sync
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

// --- Tab 1: Interactive Frame Masking Playground ---
const sampleMask = [0x37, 0xFA, 0x21, 0x3D];

function updateFramePlayground() {
  const payloadStr = document.getElementById('demo-payload')?.value || '{"relay":true}';
  const lenEl = document.getElementById('demo-len');
  const hexEl = document.getElementById('demo-masked-hex');

  const encoder = new TextEncoder();
  const rawBytes = encoder.encode(payloadStr);

  if (lenEl) lenEl.textContent = `${rawBytes.length} Bytes`;

  // Perform RFC 6455 XOR masking
  const maskedHexArr = [];
  // Byte 0: 0x81 (FIN=1, RSV=0, Opcode=0x1 Text)
  maskedHexArr.push('81');
  // Byte 1: Mask=1 (0x80) | Len (<=125)
  maskedHexArr.push((0x80 | (rawBytes.length & 0x7F)).toString(16).padStart(2, '0').toUpperCase());
  // Bytes 2-5: Masking Key
  sampleMask.forEach(b => maskedHexArr.push(b.toString(16).padStart(2, '0').toUpperCase()));
  // Masked Payload Bytes
  for (let i = 0; i < rawBytes.length; i++) {
    const maskedByte = rawBytes[i] ^ sampleMask[i % 4];
    maskedHexArr.push(maskedByte.toString(16).padStart(2, '0').toUpperCase());
  }

  if (hexEl) {
    hexEl.textContent = maskedHexArr.join(' ');
  }
  playTone(700, 0.02);
}

// --- Tab 2: Packet Sequence & Logic Analyzer (60 FPS) ---
const analyzerCanvas = document.getElementById('analyzerCanvas');
const aCtx = analyzerCanvas ? analyzerCanvas.getContext('2d') : null;

let analyzerPaused = false;
let analyzerMode = 'rolling'; // 'rolling' or 'sweep'
let analyzerZoom = 'macro';   // 'macro', 'handshake', 'frame'
let analyzerSpeed = 1.0;
let analyzerTime = 0;

let simHandshakeActive = false;
let simHandshakeTimer = 0;
let simClientCmdActive = false;
let simClientCmdTimer = 0;
let simPingPongActive = false;
let simPingPongTimer = 0;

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
  ['macro', 'handshake', 'frame'].forEach(z => {
    const el = document.getElementById(`btn-zoom-${z}`);
    if (el) el.classList.toggle('active', z === zoom);
  });
  playTone(zoom === 'macro' ? 550 : zoom === 'handshake' ? 750 : 950, 0.05);
}

function setAnalyzerSpeed(spd) {
  analyzerSpeed = spd;
  const spdMap = { 0.25: '025', 1.0: '1', 2.0: '2' };
  Object.keys(spdMap).forEach(s => {
    const el = document.getElementById(`btn-speed-${spdMap[s]}`);
    if (el) el.classList.toggle('active', parseFloat(s) === spd);
  });
  playTone(550 + spd * 180, 0.04);
}

function triggerClientCommand() {
  simClientCmdActive = true;
  simClientCmdTimer = 50;
  toggleHardware('relay');
  playTone(950, 0.06);
}

function triggerPingPongPulse() {
  simPingPongActive = true;
  simPingPongTimer = 60;
  const ts = formatTimestamp();
  logTerminal(`${ts} [WS] TX Control Frame (0x09): PING -> RX (0x0A): PONG (RTT: 1.1ms)`);
  playTone(1100, 0.08);
}

function drawLogicAnalyzer() {
  if (!aCtx || !analyzerCanvas) return;

  const w = analyzerCanvas.width;
  const h = analyzerCanvas.height;

  // Clear Background
  aCtx.fillStyle = '#030712';
  aCtx.fillRect(0, 0, w, h);

  // Zoom scaling & Grid
  let zoomFactor = 1.0;
  let gridSpacingX = 40;
  let timeLabel = 'Timebase: Macro (เต็มเฟรม)';
  if (analyzerZoom === 'handshake') {
    zoomFactor = 3.5;
    gridSpacingX = 50;
    timeLabel = 'Timebase: Handshake (101 Switching)';
  } else if (analyzerZoom === 'frame') {
    zoomFactor = 10.0;
    gridSpacingX = 60;
    timeLabel = 'Timebase: Frame (Payload Bits)';
  }

  // Grid
  aCtx.strokeStyle = 'rgba(56, 189, 248, 0.07)';
  aCtx.lineWidth = 1;
  for (let x = 0; x < w; x += gridSpacingX) {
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

  // Header Status on Canvas
  aCtx.fillStyle = '#38bdf8';
  aCtx.font = 'bold 11px JetBrains Mono';
  aCtx.textAlign = 'right';
  aCtx.fillText(`[ ${timeLabel} | สปีด: ${analyzerSpeed}x | โหมด: ${analyzerMode.toUpperCase()} ]`, w - 16, 20);
  aCtx.textAlign = 'left';

  // 4 Channel Rows
  const chHeight = h / 4;
  const channels = [
    { name: 'CH1: HTTP Upgrade Handshake (101)', color: '#38bdf8', signal: getHandshakeSignal },
    { name: 'CH2: Client -> ESP32 Inbound (Masked)', color: '#10b981', signal: getInboundSignal },
    { name: 'CH3: ESP32 -> Client Stream (Telemetry)', color: '#f59e0b', signal: getTelemetrySignal },
    { name: 'CH4: Heartbeat Ping / Pong Frames', color: '#c084fc', signal: getPingPongSignal }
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

    const startX = 275;
    const stepX = (analyzerZoom === 'frame') ? 1 : 2;

    // Reference Guide Lines: HIGH (1 / ACTIVE) & 0V Baseline (LOW / IDLE)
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
    aCtx.fillText('0', startX - 6, lowY + 3);

    // Current live state label
    const endSampleTime = ((w - 1 - startX) / zoomFactor) + analyzerTime * 2 * analyzerSpeed;
    const latestLevel = ch.signal(w - 1, endSampleTime);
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
    for (let x = startX; x < w; x += stepX) {
      const sampleTime = ((x - startX) / zoomFactor) + analyzerTime * 2 * analyzerSpeed;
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

    for (let x = startX; x < w; x += stepX) {
      const sampleTime = ((x - startX) / zoomFactor) + analyzerTime * 2 * analyzerSpeed;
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
    if (simClientCmdTimer > 0) simClientCmdTimer--;
    else simClientCmdActive = false;

    if (simPingPongTimer > 0) simPingPongTimer--;
    else simPingPongActive = false;
  }
}

// Waveform Signal Generators
function getHandshakeSignal(x, t) {
  // Initial upgrade handshake pulse
  const phase = t % 300;
  if (phase < 18) return 1; // GET Upgrade
  if (phase >= 18 && phase < 35) return 1; // 101 Switching Protocols
  return 0;
}

function getInboundSignal(x, t) {
  if (simClientCmdActive) {
    const p = 50 - simClientCmdTimer;
    if (p > 5 && p < 35) return (Math.sin(p * 1.8) > 0) ? 1 : 0;
  }
  return 0;
}

function getTelemetrySignal(x, t) {
  // Continuous 10 Hz burst stream
  const period = 50;
  const phase = t % period;
  if (phase < 8) return 1; // Start of frame
  if (phase >= 8 && phase < 22) return (phase % 3 === 0) ? 1 : 0; // JSON data payload
  return 0;
}

function getPingPongSignal(x, t) {
  if (simPingPongActive) {
    const p = 60 - simPingPongTimer;
    if (p > 5 && p < 18) return 1; // Opcode 0x9 Ping
    if (p > 28 && p < 42) return 1; // Opcode 0xA Pong
  }
  return 0;
}

// --- Tab 3: Real-Time Interactive Bidirectional Simulator (Phone Mockup & Hardware) ---
const hardwareState = {
  led: false,
  relay: false,
  temp: 28.5,
  hum: 65.0,
  freeHeap: 284211,
  clientIp: '192.168.4.2'
};

function formatTimestamp() {
  const d = new Date();
  const hh = d.getHours().toString().padStart(2, '0');
  const mm = d.getMinutes().toString().padStart(2, '0');
  const ss = d.getSeconds().toString().padStart(2, '0');
  const ms = d.getMilliseconds().toString().padStart(3, '0');
  return `[${hh}:${mm}:${ss}.${ms}]`;
}

function logTerminal(msg) {
  const term = document.getElementById('serial-terminal');
  if (!term) return;
  term.innerHTML += `\n${msg}`;
  term.scrollTop = term.scrollHeight;
}

function toggleHardware(target) {
  const ts = formatTimestamp();
  if (target === 'led') {
    hardwareState.led = !hardwareState.led;
    playTone(hardwareState.led ? 950 : 450, 0.08);

    logTerminal(`${ts} [WS #1] RX Inbound Frame: {"action":"toggle","pin":"LED","val":${hardwareState.led ? 1 : 0}}`);
    logTerminal(`${ts} [WS] GPIO 2 write: ${hardwareState.led ? 'HIGH (3.3V)' : 'LOW (0V)'}`);
    const ts2 = formatTimestamp();
    logTerminal(`${ts2} [WS] TX Broadcast ws.textAll(): {"led":${hardwareState.led},"relay":${hardwareState.relay},"temp":${hardwareState.temp.toFixed(1)},"hum":${hardwareState.hum.toFixed(1)}} (Latency: 1.2ms)`);
  } else if (target === 'relay') {
    hardwareState.relay = !hardwareState.relay;
    playTone(hardwareState.relay ? 620 : 380, 0.1, 'square');

    logTerminal(`${ts} [WS #1] RX Inbound Frame: {"action":"toggle","pin":"RELAY","val":${hardwareState.relay ? 1 : 0}}`);
    logTerminal(`${ts} [WS] GPIO 4 write: ${hardwareState.relay ? 'ACTIVE_LOW (0V)' : 'INACTIVE (3.3V)'}`);
    const ts2 = formatTimestamp();
    logTerminal(`${ts2} [WS] TX Broadcast ws.textAll(): {"led":${hardwareState.led},"relay":${hardwareState.relay},"temp":${hardwareState.temp.toFixed(1)},"hum":${hardwareState.hum.toFixed(1)}} (Latency: 1.4ms)`);
  }

  // Slight heap fluctuation simulation
  hardwareState.freeHeap = 284211 + Math.floor(Math.random() * 300 - 150);
  updateSimulatorUI();
}

function onEnvSliderChange() {
  const tVal = parseFloat(document.getElementById('slider-temp')?.value || 28.5);
  const hVal = parseFloat(document.getElementById('slider-hum')?.value || 65.0);

  hardwareState.temp = tVal;
  hardwareState.hum = hVal;

  const tLabel = document.getElementById('slider-temp-val');
  const hLabel = document.getElementById('slider-hum-val');
  const phoneTemp = document.getElementById('sim-phone-temp');
  const phoneHum = document.getElementById('sim-phone-hum');

  if (tLabel) tLabel.textContent = `${tVal.toFixed(1)} °C`;
  if (hLabel) hLabel.textContent = `${hVal.toFixed(1)} %`;
  if (phoneTemp) phoneTemp.textContent = tVal.toFixed(1);
  if (phoneHum) phoneHum.textContent = hVal.toFixed(1);

  // Periodically log real-time telemetry stream
  if (Math.random() < 0.25) {
    const ts = formatTimestamp();
    logTerminal(`${ts} [WS] TX Stream Broadcast &rarr; {"temp":${tVal.toFixed(1)},"hum":${hVal.toFixed(1)}} (Sub-2ms)`);
  }
}

function updateSimulatorUI() {
  // Update Phone Buttons
  const btnLed = document.getElementById('sim-btn-led');
  const labelLed = document.getElementById('sim-label-led');
  if (btnLed && labelLed) {
    if (hardwareState.led) {
      btnLed.classList.add('active-led');
      labelLed.textContent = 'LED: เปิด (ACTIVE)';
    } else {
      btnLed.classList.remove('active-led');
      labelLed.textContent = 'LED: ปิด (INACTIVE)';
    }
  }

  const btnRelay = document.getElementById('sim-btn-relay');
  const labelRelay = document.getElementById('sim-label-relay');
  if (btnRelay && labelRelay) {
    if (hardwareState.relay) {
      btnRelay.classList.add('active-relay');
      labelRelay.textContent = 'RELAY: เปิด (CLOSED)';
    } else {
      btnRelay.classList.remove('active-relay');
      labelRelay.textContent = 'RELAY: ปิด (OPEN)';
    }
  }

  // Update Hardware Bulbs & Indicators
  const hwLedBulb = document.getElementById('hw-led-bulb');
  const hwLedText = document.getElementById('hw-led-text');
  if (hwLedBulb && hwLedText) {
    if (hardwareState.led) {
      hwLedBulb.style.background = 'rgba(234, 179, 8, 0.25)';
      hwLedBulb.style.color = '#fef08a';
      hwLedBulb.style.borderColor = '#eab308';
      hwLedBulb.style.boxShadow = '0 0 16px rgba(234, 179, 8, 0.7)';
      hwLedText.textContent = 'HIGH (3.3V)';
      hwLedText.style.color = '#fef08a';
    } else {
      hwLedBulb.style.background = '#1e293b';
      hwLedBulb.style.color = '#64748b';
      hwLedBulb.style.borderColor = '#334155';
      hwLedBulb.style.boxShadow = 'none';
      hwLedText.textContent = 'LOW (0V)';
      hwLedText.style.color = '#64748b';
    }
  }

  const hwRelayBox = document.getElementById('hw-relay-box');
  const hwRelayText = document.getElementById('hw-relay-text');
  if (hwRelayBox && hwRelayText) {
    if (hardwareState.relay) {
      hwRelayBox.style.background = 'rgba(16, 185, 129, 0.25)';
      hwRelayBox.style.color = '#34d399';
      hwRelayBox.style.borderColor = '#10b981';
      hwRelayBox.style.boxShadow = '0 0 16px rgba(16, 185, 129, 0.7)';
      hwRelayBox.innerHTML = '<i class="fa-solid fa-toggle-on"></i>';
      hwRelayText.textContent = 'NO (CLOSED)';
      hwRelayText.style.color = '#34d399';
    } else {
      hwRelayBox.style.background = '#1e293b';
      hwRelayBox.style.color = '#64748b';
      hwRelayBox.style.borderColor = '#334155';
      hwRelayBox.style.boxShadow = 'none';
      hwRelayBox.innerHTML = '<i class="fa-solid fa-toggle-off"></i>';
      hwRelayText.textContent = 'NC (OPEN)';
      hwRelayText.style.color = '#64748b';
    }
  }

  // Update Free Heap
  const hwHeapVal = document.getElementById('hw-heap-val');
  const phoneHeap = document.getElementById('sim-phone-heap');
  if (hwHeapVal) hwHeapVal.textContent = hardwareState.freeHeap.toLocaleString();
  if (phoneHeap) phoneHeap.textContent = `${Math.round(hardwareState.freeHeap / 1024)} KB`;
}

// Master Animation Loop (60 FPS)
function masterLoop(timestamp) {
  drawLogicAnalyzer();
  requestAnimationFrame(masterLoop);
}

// --- Tab 4: VS Code Integration ---
function openProjectInVsCode() {
  const workspacePath = '/Users/allarmmac/myjob_folder/MyLaB/MCU_WebApps/esp32_websocket/vscode-wokwi-template';
  playTone(800, 0.05);
  window.location.href = `vscode://file${workspacePath}`;
  fetch('/api/open-vscode', { method: 'POST' }).catch(() => {});
}

// --- Tab 5: 12 Multiple Choice Quiz Engine & GAS Sync ---
const quizQuestions = [
  {
    q: '1. โปรโตคอล WebSocket (RFC 6455) มีข้อได้เปรียบที่โดดเด่นเหนือ HTTP Polling แบบดั้งเดิมในข้อใด?',
    options: [
      'ใช้การเชื่อมต่อ TCP เพียงครั้งเดียว (Single Persistent Connection) สื่อสารสองทางแบบ Full-Duplex หน่วงเวลาต่ำมาก (Sub-5ms)',
      'ไม่ต้องใช้เสาอากาศวิทยุในการเชื่อมต่อ',
      'สามารถส่งข้อมูลได้เฉพาะทิศทางจาก Server ไปยัง Client เท่านั้น',
      'รองรับเฉพาะข้อความภาษาอังกฤษเท่านั้น'
    ],
    ans: 0,
    exp: 'WebSocket สร้างท่อเชื่อมต่อ TCP ค้างไว้แบบถาวร สื่อสารได้สองทางพร้อมกัน (Full-Duplex) โดยไม่ต้องส่งส่วนหัว HTTP ซ้ำๆ ทุกครั้ง ทำให้ลด Latency เหลือเพียงไม่กี่มิลลิวินาที'
  },
  {
    q: '2. ขั้นตอนการเริ่มต้นการเชื่อมต่อ (WebSocket Handshake) ใช้รหัสสถานะ HTTP Response Code ใดในการตอบรับการ Upgrade โปรโตคอล?',
    options: [
      '200 OK',
      '101 Switching Protocols',
      '301 Moved Permanently',
      '404 Not Found'
    ],
    ans: 1,
    exp: 'เซิร์ฟเวอร์ตอบกลับด้วยรหัส 101 Switching Protocols ร่วมกับส่วนหัว Upgrade: websocket และ Sec-WebSocket-Accept เพื่อยืนยันการเปลี่ยนโปรโตคอลจาก HTTP เป็น WebSocket'
  },
  {
    q: '3. ตามมาตรฐาน RFC 6455 ทำไมทุกเฟรมที่ส่งจาก Client (เบราว์เซอร์) ไปยัง Server จึงจำเป็นต้องเปิดบิต MASK=1 และเข้ารหัส XOR Masking?',
    options: [
      'เพื่อป้องกันแคชพร็อกซี (Proxy Cache Poisoning) สับสนระหว่างคำขอ HTTP กับไส้ในของเฟรม WebSocket',
      'เพื่อบีบอัดข้อมูลให้มีขนาดเล็กลงครึ่งหนึ่ง',
      'เพื่อให้ ESP32 คำนวณความเร็วสัญญาณได้',
      'เพื่อปิดกั้นไม่ให้มือถือเชื่อมต่อ'
    ],
    ans: 0,
    exp: 'การ Mask ข้อมูลด้วย XOR 4 ไบต์จาก Client มีจุดประสงค์เพื่อความปลอดภัย ป้องกันไม่ให้แคชพร็อกซีตัวกลางที่ล้าสมัยเข้าใจผิดว่าเนื้อหาข้างในเป็นคำขอ HTTP ใหม่ (Cache Poisoning)'
  },
  {
    q: '4. ในโครงสร้างเฟรม WebSocket ค่า Opcode หมายเลข 0x1 และ 0x2 มีความหมายตรงกับประเภทข้อมูลใดตามลำดับ?',
    options: [
      '0x1 = Ping, 0x2 = Pong',
      '0x1 = Text Frame (UTF-8), 0x2 = Binary Frame',
      '0x1 = Connection Close, 0x2 = Continuation Frame',
      '0x1 = JSON, 0x2 = XML'
    ],
    ans: 1,
    exp: 'Opcode 4 บิต: 0x1 หมายถึง Text Frame (ข้อมูลข้อความเข้ารหัส UTF-8 เช่น JSON) ส่วน 0x2 หมายถึง Binary Frame (ข้อมูลไบนารี เช่น ไฟล์หรือข้อมูลดิบ)'
  },
  {
    q: '5. เมื่อฝั่งเซิร์ฟเวอร์หรือลูกข่ายต้องการตรวจสอบว่าการเชื่อมต่อยังคงทำงานอยู่ (Keep-Alive / Heartbeat) จะใช้ Opcode ใด?',
    options: [
      'Opcode 0x0',
      'Opcode 0x8 (Close)',
      'Opcode 0x9 (Ping) และฝั่งตรงข้ามต้องตอบด้วย Opcode 0xA (Pong)',
      'Opcode 0xF'
    ],
    ans: 2,
    exp: 'Control Frame สำหรับ Heartbeat ประกอบด้วย Opcode 0x9 (Ping Frame) และเมื่อได้รับแล้ว อีกฝั่งต้องตอบกลับด้วย Opcode 0xA (Pong Frame) เสมอ'
  },
  {
    q: '6. ในไลบรารี ESPAsyncWebServer เหตุการณ์ WS_EVT_DATA เกิดขึ้นเมื่อใด?',
    options: [
      'เมื่อลูกข่ายสั่งตัดการเชื่อมต่อ',
      'เมื่อได้รับข้อมูลเฟรมหรือข้อความใหม่จากลูกข่ายเข้ามายัง ESP32',
      'เมื่อหน่วยความจำแฟลชเต็ม',
      'เมื่อบอร์ด ESP32 เริ่มต้นบูต'
    ],
    ans: 1,
    exp: 'WS_EVT_DATA จะถูกทริกเกอร์ในฟังก์ชัน onEvent เมื่อมีข้อมูลเฟรมส่งมาจากลูกข่าย โดยมีพารามิเตอร์ AwsFrameInfo ชี้ไปยังข้อมูล Opcode, ความยาว และเนื้อหา'
  },
  {
    q: '7. หากต้องการส่งข้อความกระจายไปยังทุกเบราว์เซอร์ที่เชื่อมต่ออยู่พร้อมกันในคำสั่งเดียว ต้องใช้ฟังก์ชันใดของ AsyncWebSocket?',
    options: [
      'client->text("...")',
      'ws.textAll("...")',
      'Serial.println("...")',
      'WiFi.broadcast("...")'
    ],
    ans: 1,
    exp: 'ฟังก์ชัน ws.textAll(message) จะวนลูปบรอดแคสต์ส่งข้อความไปยังทุก Client ที่มีสถานะเชื่อมต่ออยู่ในรายการอัตโนมัติ'
  },
  {
    q: '8. ค่า Sec-WebSocket-Accept ที่ ESP32 ต้องคำนวณส่งกลับในขั้นตอน Handshake สร้างขึ้นมาจากขั้นตอนทางคณิตศาสตร์ใด?',
    options: [
      'การเข้ารหัส AES-256',
      'นำค่า Sec-WebSocket-Key ต่อท้ายด้วย Magic GUID แล้วหาแฮช SHA-1 จากนั้นเข้ารหัสแบบ Base64',
      'การบวกเลขแบบ Checksum 8 บิต',
      'การสุ่มตัวเลข 32 บิต'
    ],
    ans: 1,
    exp: 'สูตรมาตรฐาน: Base64(SHA1(Sec-WebSocket-Key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11")) เพื่อพิสูจน์ว่าเซิร์ฟเวอร์เข้าใจโปรโตคอล WebSocket อย่างแท้จริง'
  },
  {
    q: '9. ขนาดส่วนหัวต่ำสุด (Minimum Header Overhead) ของเฟรม WebSocket ที่ส่งจาก ESP32 ไปยัง Client มีขนาดกี่ไบต์?',
    options: [
      'เพียง 2 ไบต์ (Byte 1: FIN+Opcode, Byte 2: Mask=0 + Len)',
      '40 ไบต์',
      '512 ไบต์',
      '1,024 ไบต์'
    ],
    ans: 0,
    exp: 'หากส่งจาก Server ไปยัง Client จะไม่มี Masking Key (บิต MASK=0) ทำให้ถ้า Payload ยาวไม่เกิน 125 ไบต์ ส่วนหัวจะมีขนาดเพียง 2 ไบต์เท่านั้น'
  },
  {
    q: '10. ทำไมจึงควรเรียกคำสั่ง ws.cleanupClients() เป็นระยะในลูปการทำงานของ ESP32?',
    options: [
      'เพื่อลบประวัติการท่องเว็บของเบราว์เซอร์',
      'เพื่อปลดปล่อยหน่วยความจำ RAM (Free Memory) ที่ผูกอยู่กับลูกข่ายที่ตัดการเชื่อมต่อไปแล้ว ป้องกันปัญหา Memory Leak',
      'เพื่อตัดการเชื่อมต่อของ Client ทั้งหมด',
      'เพื่อเปลี่ยนรหัสผ่าน WiFi'
    ],
    ans: 1,
    exp: 'ws.cleanupClients() จะตรวจสอบและคืนพื้นที่หน่วยความจำแรมของ Client Object ที่ถูกทำลายหรือตัดการเชื่อมต่อแล้ว ป้องกันปัญหาหน่วยความจำรั่วไหล'
  },
  {
    q: '11. บนเว็บเบราว์เซอร์ (Client) สามารถสร้างการเชื่อมต่อ WebSocket ไปยัง ESP32 ด้วยคำสั่ง JavaScript ใด?',
    options: [
      'fetch("http://192.168.1.100/ws")',
      'let ws = new WebSocket("ws://192.168.1.100/ws");',
      'document.connect("192.168.1.100")',
      'window.openSocket("80")'
    ],
    ans: 1,
    exp: 'เบราว์เซอร์สมัยใหม่รองรับคลาสมาตรฐาน new WebSocket("ws://<HOST>/<PATH>") ซึ่งจะเริ่มกระบวนการ Handshake และเปิดท่อ Full-Duplex ให้อัตโนมัติ'
  },
  {
    q: '12. เมื่อบอร์ด ESP32 สตรีมข้อมูลแอนะล็อกแบบเรียลไทม์ 10 ครั้งต่อวินาที (10 Hz) การเลือกใช้รูปแบบข้อมูล (Payload Format) แบบใดสะดวกและนิยมสูงสุดในการส่งผ่าน WebSocket?',
    options: [
      'JSON String เช่น {"pot":2048, "volt":1.65}',
      'ไฟล์ PDF',
      'รูปภาพ JPEG ทุกครั้ง',
      'ไฟล์เสียง MP3'
    ],
    ans: 0,
    exp: 'ข้อความสตริงรูปแบบ JSON (JavaScript Object Notation) เป็นรูปแบบมาตรฐานที่ไลบรารี ArduinoJson บน ESP32 แพ็กได้รวดเร็ว และเบราว์เซอร์สามารถสั่ง JSON.parse(event.data) ได้ทันที'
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
  updateFramePlayground();
  onEnvSliderChange();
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
