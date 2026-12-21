/**
 * ==============================================================================
 * ESP32 Web Server Architecture, HTTP/RESTful & Real-Time IoT Control (app.js)
 * LAB 09: Interactive Engineering Studio
 * 60 FPS HTTP Packet Flow Analyzer, Live Client-Server Simulator & GAS Sync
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

// ==============================================================================
// TAB 1: HTTP REQUEST/RESPONSE PLAYGROUND & DECODER
// ==============================================================================
const httpPlaygroundData = {
  '/': {
    reqHeader: 'GET / HTTP/1.1\nHost: 192.168.4.1\nUser-Agent: Mozilla/5.0 (iPhone)\nAccept: text/html,application/xhtml+xml',
    resHeader: 'HTTP/1.1 200 OK\nContent-Type: text/html; charset=utf-8\nContent-Length: 3420\nConnection: close',
    code: 'server.on("/", HTTP_GET, []() {\n  server.sendHeader("Connection", "close");\n  server.send_P(200, "text/html", INDEX_HTML);\n});'
  },
  '/api/status': {
    reqHeader: 'GET /api/status HTTP/1.1\nHost: 192.168.4.1\nAccept: application/json\nOrigin: http://192.168.4.1',
    resHeader: 'HTTP/1.1 200 OK\nContent-Type: application/json\nAccess-Control-Allow-Origin: *\n\n{\n  "led": true,\n  "relay": false,\n  "temperature": 28.5,\n  "humidity": 65.0,\n  "free_heap": 284160\n}',
    code: 'server.on("/api/status", HTTP_GET, []() {\n  StaticJsonDocument<256> doc;\n  doc["led"] = digitalRead(LED_PIN);\n  doc["temperature"] = dht.readTemperature();\n  String res;\n  serializeJson(doc, res);\n  server.send(200, "application/json", res);\n});'
  },
  '/api/toggle?target=led': {
    reqHeader: 'POST /api/toggle?target=led HTTP/1.1\nHost: 192.168.4.1\nContent-Length: 0\nAccept: application/json',
    resHeader: 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n{\n  "status": "success",\n  "target": "led",\n  "state": true\n}',
    code: 'server.on("/api/toggle", HTTP_POST, []() {\n  if (server.hasArg("target") && server.arg("target") == "led") {\n    ledState = !ledState;\n    digitalWrite(LED_PIN, ledState ? HIGH : LOW);\n  }\n  handleStatus();\n});'
  },
  '/api/toggle?target=relay': {
    reqHeader: 'POST /api/toggle?target=relay HTTP/1.1\nHost: 192.168.4.1\nContent-Length: 0\nAccept: application/json',
    resHeader: 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n{\n  "status": "success",\n  "target": "relay",\n  "state": true\n}',
    code: 'server.on("/api/toggle", HTTP_POST, []() {\n  if (server.hasArg("target") && server.arg("target") == "relay") {\n    relayState = !relayState;\n    digitalWrite(RELAY_PIN, relayState ? HIGH : LOW);\n  }\n  handleStatus();\n});'
  },
  '/undefined-path': {
    reqHeader: 'GET /undefined-path HTTP/1.1\nHost: 192.168.4.1\nAccept: text/html,application/json',
    resHeader: 'HTTP/1.1 404 Not Found\nContent-Type: text/plain\nContent-Length: 48\n\n404 Not Found: Endpoint does not exist on ESP32',
    code: 'server.onNotFound([]() {\n  String msg = "404 Not Found\\nURI: " + server.uri();\n  server.send(404, "text/plain", msg);\n});'
  }
};

function updatePlayground() {
  const methodSelect = document.getElementById('pg-method');
  const uriSelect = document.getElementById('pg-uri');
  const reqPre = document.getElementById('pg-req-preview');
  const resPre = document.getElementById('pg-res-preview');
  const codePre = document.getElementById('pg-code-preview');

  if (!uriSelect || !reqPre || !resPre || !codePre) return;

  const uri = uriSelect.value;
  const method = methodSelect ? methodSelect.value : 'GET';
  const data = httpPlaygroundData[uri] || httpPlaygroundData['/'];

  let customReq = data.reqHeader;
  if (method === 'POST' && !customReq.startsWith('POST')) {
    customReq = customReq.replace('GET', 'POST');
  } else if (method === 'GET' && customReq.startsWith('POST')) {
    customReq = customReq.replace('POST', 'GET');
  }

  reqPre.textContent = customReq;
  resPre.textContent = data.resHeader;
  codePre.textContent = data.code;

  playTone(550, 0.04);
}

// ==============================================================================
// TAB 2: 60 FPS LOGIC & HTTP PACKET FLOW ANALYZER
// ==============================================================================
const logicState = {
  mode: 'rolling', // 'rolling' or 'sweep'
  zoom: 'macro',   // 'macro', 'handshake', 'packet'
  paused: false,
  speed: 1.0,
  sweepX: 0,
  timeMs: 0,
  events: [],
  channels: [
    { name: 'CH0: TCP Socket State', color: '#38bdf8', y: 40, height: 45 },
    { name: 'CH1: HTTP Request Stream', color: '#34d399', y: 120, height: 45 },
    { name: 'CH2: MCU Execution & GPIO', color: '#f59e0b', y: 200, height: 45 },
    { name: 'CH3: HTTP Response Stream', color: '#c084fc', y: 280, height: 45 }
  ],
  cursorX: null,
  cursorY: null
};

// Seed an initial event
function triggerHttpRequest(method, uri) {
  const startTime = logicState.timeMs;
  let label = `${method} ${uri}`;
  let mcuTime = 6; // ms
  let resText = '200 OK';

  if (uri.includes('toggle')) {
    mcuTime = 12; // GPIO toggle
  } else if (uri.includes('status')) {
    mcuTime = 15; // Sensor Read & JSON Serialize
  } else if (uri.includes('not-found') || uri.includes('undefined')) {
    resText = '404 Not Found';
    mcuTime = 3;
  }

  const newPacket = {
    id: Date.now(),
    method: method,
    uri: uri,
    start: startTime,
    synEnd: startTime + 8,
    reqStart: startTime + 8,
    reqEnd: startTime + 24,
    mcuStart: startTime + 24,
    mcuEnd: startTime + 24 + mcuTime,
    resStart: startTime + 24 + mcuTime,
    resEnd: startTime + 48 + mcuTime,
    finEnd: startTime + 56 + mcuTime,
    resText: resText
  };

  logicState.events.push(newPacket);
  if (logicState.events.length > 30) logicState.events.shift();

  // Log to terminal
  appendSerialLog(`[HTTP] Incoming ${method} ${uri} from 192.168.4.2`);
  setTimeout(() => {
    appendSerialLog(`[HTTP] Dispatched in ${mcuTime}ms -> Sent ${resText}`);
  }, mcuTime * 20);

  playTone(840, 0.05);
}

function toggleLogicMode() {
  logicState.mode = logicState.mode === 'rolling' ? 'sweep' : 'rolling';
  const label = document.getElementById('label-logic-mode');
  if (label) label.textContent = logicState.mode === 'rolling' ? 'โหมด: Rolling' : 'โหมด: Sweep Line';
  playTone(680, 0.04);
}

function toggleLogicZoom() {
  if (logicState.zoom === 'macro') logicState.zoom = 'handshake';
  else if (logicState.zoom === 'handshake') logicState.zoom = 'packet';
  else logicState.zoom = 'macro';

  const label = document.getElementById('label-logic-zoom');
  if (label) {
    if (logicState.zoom === 'macro') label.textContent = 'ซูม: Macro (ภาพรวม)';
    else if (logicState.zoom === 'handshake') label.textContent = 'ซูม: Handshake';
    else label.textContent = 'ซูม: Packet/Byte';
  }
  playTone(720, 0.04);
}

function toggleLogicPlay() {
  logicState.paused = !logicState.paused;
  const label = document.getElementById('label-logic-play');
  const btn = document.getElementById('btn-logic-play');
  if (label && btn) {
    label.textContent = logicState.paused ? 'เล่นต่อ (Resume)' : 'หยุดภาพ (Freeze)';
    btn.style.color = logicState.paused ? '#f43f5e' : 'inherit';
  }
  playTone(logicState.paused ? 420 : 880, 0.05);
}

function cycleLogicSpeed() {
  if (logicState.speed === 1.0) logicState.speed = 2.0;
  else if (logicState.speed === 2.0) logicState.speed = 0.25;
  else logicState.speed = 1.0;

  const label = document.getElementById('label-logic-speed');
  if (label) label.textContent = `ความเร็ว: ${logicState.speed}x`;
  playTone(600, 0.04);
}

function renderLogicAnalyzer(ctx, width, height) {
  // Clear Background
  ctx.fillStyle = '#050911';
  ctx.fillRect(0, 0, width, height);

  // Grid Lines
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
  ctx.lineWidth = 1;
  const gridStep = 40;
  for (let x = 0; x < width; x += gridStep) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  // Draw 4 Channels Background & Separators
  logicState.channels.forEach((ch, idx) => {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.4)';
    ctx.fillRect(0, ch.y - 15, width, ch.height + 25);

    // High (1 / ACTIVE) faint guide line
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 4]);
    ctx.beginPath();
    ctx.moveTo(46, ch.y);
    ctx.lineTo(width, ch.y);
    ctx.stroke();

    // Channel 0 (IDLE) dashed reference baseline
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.52)';
    ctx.lineWidth = 1.3;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(46, ch.y + ch.height);
    ctx.lineTo(width, ch.y + ch.height);
    ctx.stroke();
    ctx.setLineDash([]);

    // Axis level labels (1 / 0)
    ctx.font = 'bold 9px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(203, 213, 225, 0.7)';
    ctx.fillText('1(ACT)', 42, ch.y + 4);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText('0(IDLE)', 42, ch.y + ch.height + 3);
    ctx.textAlign = 'left';

    // Channel Name Label
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillStyle = ch.color;
    ctx.fillText(ch.name, 52, ch.y - 3);
  });

  // Calculate zoom scale: pixels per millisecond
  let pxPerMs = 1.5;
  if (logicState.zoom === 'handshake') pxPerMs = 4.0;
  else if (logicState.zoom === 'packet') pxPerMs = 8.0;

  // Render Signals for each packet event
  const now = logicState.timeMs;

  logicState.events.forEach(evt => {
    // Time delta relative to right edge (Rolling) or sweep
    let offsetStart = 0;
    if (logicState.mode === 'rolling') {
      offsetStart = width - (now - evt.start) * pxPerMs;
    } else {
      offsetStart = (evt.start % (width / pxPerMs)) * pxPerMs;
    }

    if (offsetStart < -300 || offsetStart > width + 300) return;

    const synW = (evt.synEnd - evt.start) * pxPerMs;
    const reqW = (evt.reqEnd - evt.reqStart) * pxPerMs;
    const mcuW = (evt.mcuEnd - evt.mcuStart) * pxPerMs;
    const resW = (evt.resEnd - evt.resStart) * pxPerMs;

    // CH 0: TCP Handshake (SYN-ACK -> ESTABLISHED -> FIN)
    const ch0 = logicState.channels[0];
    const top0 = ch0.y;
    const bot0 = ch0.y + ch0.height;
    ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.8;

    ctx.fillRect(offsetStart, top0, synW + reqW + mcuW + resW, ch0.height);
    ctx.strokeRect(offsetStart, top0, synW + reqW + mcuW + resW, ch0.height);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '10px "JetBrains Mono"';
    ctx.fillText('ESTABLISHED', offsetStart + 4, top0 + 26);

    // CH 1: HTTP Request Stream
    const ch1 = logicState.channels[1];
    const top1 = ch1.y;
    const reqX = offsetStart + synW;
    ctx.fillStyle = 'rgba(16, 185, 129, 0.3)';
    ctx.strokeStyle = '#34d399';
    ctx.fillRect(reqX, top1, reqW, ch1.height);
    ctx.strokeRect(reqX, top1, reqW, ch1.height);
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(evt.method + ' ' + (evt.uri.length > 12 ? evt.uri.substring(0, 12) + '..' : evt.uri), reqX + 4, top1 + 26);

    // CH 2: MCU Execution / GPIO
    const ch2 = logicState.channels[2];
    const top2 = ch2.y;
    const mcuX = reqX + reqW;
    ctx.fillStyle = 'rgba(245, 158, 11, 0.35)';
    ctx.strokeStyle = '#f59e0b';
    ctx.fillRect(mcuX, top2, mcuW, ch2.height);
    ctx.strokeRect(mcuX, top2, mcuW, ch2.height);
    ctx.fillStyle = '#f8fafc';
    ctx.fillText('MCU BUSY', mcuX + 4, top2 + 26);

    // CH 3: HTTP Response Stream
    const ch3 = logicState.channels[3];
    const top3 = ch3.y;
    const resX = mcuX + mcuW;
    ctx.fillStyle = evt.resText.includes('404') ? 'rgba(244, 63, 94, 0.35)' : 'rgba(192, 132, 252, 0.35)';
    ctx.strokeStyle = evt.resText.includes('404') ? '#f43f5e' : '#c084fc';
    ctx.fillRect(resX, top3, resW, ch3.height);
    ctx.strokeRect(resX, top3, resW, ch3.height);
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(evt.resText, resX + 4, top3 + 26);
  });

  // Sweep Line Mode Indicator
  if (logicState.mode === 'sweep') {
    logicState.sweepX = (logicState.sweepX + 2 * logicState.speed) % width;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(logicState.sweepX, 0);
    ctx.lineTo(logicState.sweepX, height);
    ctx.stroke();
  }

  // Measurement Hover Cursor
  if (logicState.cursorX !== null) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(logicState.cursorX, 0);
    ctx.lineTo(logicState.cursorX, height);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

// Setup Canvas Mouse Interactions
const canvasElem = document.getElementById('logicCanvas');
if (canvasElem) {
  canvasElem.addEventListener('mousemove', (e) => {
    const rect = canvasElem.getBoundingClientRect();
    logicState.cursorX = (e.clientX - rect.left) * (canvasElem.width / rect.width);
    logicState.cursorY = (e.clientY - rect.top) * (canvasElem.height / rect.height);

    const tooltip = document.getElementById('logic-tooltip');
    if (tooltip) {
      tooltip.style.display = 'block';
      tooltip.style.left = (e.clientX - rect.left + 15) + 'px';
      tooltip.style.top = (e.clientY - rect.top + 15) + 'px';
      tooltip.innerHTML = `📍 Time Marker: ${(logicState.cursorX * 0.6).toFixed(1)} ms<br>📡 Channel at Y: ${logicState.cursorY < 100 ? 'CH0' : logicState.cursorY < 180 ? 'CH1' : logicState.cursorY < 260 ? 'CH2' : 'CH3'}`;
    }
  });

  canvasElem.addEventListener('mouseleave', () => {
    logicState.cursorX = null;
    logicState.cursorY = null;
    const tooltip = document.getElementById('logic-tooltip');
    if (tooltip) tooltip.style.display = 'none';
  });
}

// ==============================================================================
// TAB 3: CLIENT-SERVER LIVE SIMULATOR
// ==============================================================================
const hardwareState = {
  led: false,
  relay: false,
  temperature: 28.5,
  humidity: 65.0,
  freeHeap: 284160,
  requestCounter: 14
};

function updateSimulatorUI() {
  // Update Phone Screen Elements
  const phoneTemp = document.getElementById('sim-phone-temp');
  const phoneHum = document.getElementById('sim-phone-hum');
  const btnLed = document.getElementById('sim-btn-led');
  const labelLed = document.getElementById('sim-label-led');
  const btnRelay = document.getElementById('sim-btn-relay');
  const labelRelay = document.getElementById('sim-label-relay');
  const phoneHeap = document.getElementById('sim-phone-heap');

  if (phoneTemp) phoneTemp.textContent = hardwareState.temperature.toFixed(1);
  if (phoneHum) phoneHum.textContent = hardwareState.humidity.toFixed(1);

  if (btnLed && labelLed) {
    if (hardwareState.led) {
      btnLed.className = 'btn btn-primary';
      btnLed.style.background = 'linear-gradient(135deg, #0284c7, #38bdf8)';
      btnLed.style.boxShadow = '0 0 15px rgba(56, 189, 248, 0.5)';
      labelLed.textContent = 'LED: เปิด (ACTIVE ON)';
    } else {
      btnLed.className = 'btn btn-secondary';
      btnLed.style.background = 'rgba(30, 41, 59, 0.7)';
      btnLed.style.boxShadow = 'none';
      labelLed.textContent = 'LED: ปิด (INACTIVE)';
    }
  }

  if (btnRelay && labelRelay) {
    if (hardwareState.relay) {
      btnRelay.className = 'btn btn-success';
      btnRelay.style.background = 'linear-gradient(135deg, #059669, #34d399)';
      btnRelay.style.boxShadow = '0 0 15px rgba(52, 211, 153, 0.5)';
      labelRelay.textContent = 'RELAY: สับสวิตช์ (CLOSED ON)';
    } else {
      btnRelay.className = 'btn btn-secondary';
      btnRelay.style.background = 'rgba(30, 41, 59, 0.7)';
      btnRelay.style.boxShadow = 'none';
      labelRelay.textContent = 'RELAY: ปิด (OPEN)';
    }
  }

  if (phoneHeap) {
    phoneHeap.textContent = Math.round(hardwareState.freeHeap / 1024) + ' KB';
  }

  // Update ESP32 Hardware Widgets
  const hwLedBulb = document.getElementById('hw-led-bulb');
  const hwLedText = document.getElementById('hw-led-text');
  if (hwLedBulb && hwLedText) {
    if (hardwareState.led) {
      hwLedBulb.style.background = '#0284c7';
      hwLedBulb.style.color = '#fff';
      hwLedBulb.style.borderColor = '#38bdf8';
      hwLedBulb.style.boxShadow = '0 0 20px #38bdf8';
      hwLedText.textContent = 'HIGH (3.3V)';
      hwLedText.style.color = '#38bdf8';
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
      hwRelayBox.style.background = '#065f46';
      hwRelayBox.style.color = '#34d399';
      hwRelayBox.style.borderColor = '#34d399';
      hwRelayBox.style.boxShadow = '0 0 20px #34d399';
      hwRelayText.textContent = 'NO (ACTIVE)';
      hwRelayText.style.color = '#34d399';
    } else {
      hwRelayBox.style.background = '#1e293b';
      hwRelayBox.style.color = '#64748b';
      hwRelayBox.style.borderColor = '#334155';
      hwRelayBox.style.boxShadow = 'none';
      hwRelayText.textContent = 'NC (OPEN)';
      hwRelayText.style.color = '#64748b';
    }
  }

  const hwHeapVal = document.getElementById('hw-heap-val');
  if (hwHeapVal) {
    hwHeapVal.textContent = hardwareState.freeHeap.toLocaleString();
  }
}

function toggleHardware(target) {
  hardwareState.requestCounter++;
  if (target === 'led') {
    hardwareState.led = !hardwareState.led;
    triggerHttpRequest('POST', '/api/toggle?target=led');
    playTone(hardwareState.led ? 950 : 450, 0.08);
  } else if (target === 'relay') {
    hardwareState.relay = !hardwareState.relay;
    triggerHttpRequest('POST', '/api/toggle?target=relay');
    playTone(hardwareState.relay ? 620 : 380, 0.1, 'square');
  }

  // Slight heap fluctuation simulation
  hardwareState.freeHeap = 284160 + Math.floor(Math.random() * 400 - 200);
  updateSimulatorUI();
}

function onEnvSliderChange() {
  const sTemp = document.getElementById('slider-temp');
  const sHum = document.getElementById('slider-hum');
  const lTemp = document.getElementById('slider-temp-val');
  const lHum = document.getElementById('slider-hum-val');

  if (sTemp && lTemp) {
    hardwareState.temperature = parseFloat(sTemp.value);
    lTemp.textContent = hardwareState.temperature.toFixed(1) + ' °C';
  }
  if (sHum && lHum) {
    hardwareState.humidity = parseFloat(sHum.value);
    lHum.textContent = hardwareState.humidity.toFixed(1) + ' %';
  }
  updateSimulatorUI();
}

function appendSerialLog(msg) {
  const term = document.getElementById('serial-terminal');
  if (!term) return;

  const now = new Date();
  const timeStr = now.toTimeString().split(' ')[0] + '.' + String(now.getMilliseconds()).padStart(3, '0');
  const logLine = `[${timeStr}] ${msg}\n`;

  term.textContent += logLine;
  term.scrollTop = term.scrollHeight;
}

// Periodic AJAX simulation
setInterval(() => {
  const ind = document.getElementById('sim-ajax-indicator');
  if (ind) {
    ind.style.opacity = '0.3';
    setTimeout(() => { ind.style.opacity = '1'; }, 200);
  }
  hardwareState.freeHeap = 284160 + Math.floor(Math.random() * 120 - 60);
  updateSimulatorUI();
}, 2500);

// ==============================================================================
// TAB 4: WOKWI & VS CODE INTEGRATION
// ==============================================================================
function openProjectInVsCode() {
  const workspacePath = '/Users/allarmmac/myjob_folder/MyLaB/MCU_WebApps/esp32_webserver/vscode-wokwi-template';
  playTone(800, 0.05);

  // Native custom URI scheme handler (standard without blocking alert)
  window.location.href = `vscode://file${workspacePath}`;

  // Optional background trigger to local Node server
  fetch('/api/open-vscode', { method: 'POST' }).catch(() => {});
}

function copyFirmwareCode() {
  const codeElem = document.getElementById('code-main-preview');
  if (!codeElem) return;
  navigator.clipboard.writeText(codeElem.textContent).then(() => {
    alert('📋 คัดลอกซอร์สโค้ด src/main.cpp เรียบร้อยแล้ว!');
    playTone(880, 0.05);
  });
}

// ==============================================================================
// TAB 5: QUIZ 12 QUESTIONS & GAS INTEGRATION
// ==============================================================================
const quizQuestions = [
  {
    q: "1. โปรโตคอล HTTP ทำงานบน Transport Layer ด้วยโปรโตคอลใด และ ESP32 Web Server มาตรฐานมักจะเปิดรับการเชื่อมต่อที่พอร์ตหมายเลขใด?",
    options: [
      "A. UDP พอร์ต 53",
      "B. TCP พอร์ต 80",
      "C. ICMP พอร์ต 21",
      "D. WebSocket พอร์ต 443"
    ],
    ans: 1,
    exp: "HTTP ทำงานบน TCP (Transmission Control Protocol) เพื่อความน่าเชื่อถือในการส่งข้อมูล โดยหมายเลขพอร์ตมาตรฐานสำหรับ HTTP ที่ไม่มีการเข้ารหัสคือพอร์ต 80"
  },
  {
    q: "2. วงจรชีวิตของ HTTP Request-Response Cycle ระหว่าง Client กับ ESP32 ข้อใดเรียงลำดับได้ถูกต้องที่สุด?",
    options: [
      "A. ESP32 Response &rarr; TCP Handshake &rarr; Browser Request",
      "B. TCP 3-Way Handshake &rarr; Client HTTP Request &rarr; MCU Processing &rarr; HTTP Response",
      "C. Client Request &rarr; UDP Broadcast &rarr; Server Response",
      "D. FreeRTOS Task &rarr; HTTP Response &rarr; TCP Handshake"
    ],
    ans: 1,
    exp: "Client ต้องเริ่มต้นด้วย TCP 3-Way Handshake (SYN &rarr; SYN-ACK &rarr; ACK) ก่อน จากนั้นส่ง HTTP Request เมื่อ ESP32 ประมวลผลเสร็จจึงส่ง HTTP Response ตอบกลับ"
  },
  {
    q: "3. ในการเขียนโปรแกรมควบคุม GPIO เช่น การสั่งเปิด-ปิดไฟ LED หรือ Relay นิยมใช้ HTTP Method ใดตามหลักสถาปัตยกรรม RESTful API?",
    options: [
      "A. GET เพราะแค่อ่านข้อมูล",
      "B. POST หรือ PUT เนื่องจากเป็นการกระทำที่ทำให้เกิดการเปลี่ยนแปลงสถานะ (State Mutation)",
      "C. HEAD เพราะส่งเฉพาะ Header สั้นๆ",
      "D. OPTIONS เพื่อปิดการเชื่อมต่อ"
    ],
    ans: 1,
    exp: "ตามหลัก RESTful API เมธอด GET ควรเป็น Idempotent/Safe (สำหรับอ่านค่า) ส่วน POST/PUT ใช้สำหรับการสั่งงาน ควบคุม หรือเปลี่ยนสถานะของฮาร์ดแวร์"
  },
  {
    q: "4. เมื่อเบราว์เซอร์ร้องขอ URI ที่ไม่ได้ถูกกำหนดไว้ในบอร์ด ESP32 เซิร์ฟเวอร์ควรส่งรหัส HTTP Status Code ใดตอบกลับ?",
    options: [
      "A. 200 OK",
      "B. 301 Moved Permanently",
      "C. 404 Not Found",
      "D. 500 Internal Server Error"
    ],
    ans: 2,
    exp: "รหัส 404 Not Found เป็นรหัสมาตรฐานสากลที่ระบุว่าเซิร์ฟเวอร์ไม่พบทรัพยากร (Endpoint/URI) ที่ผู้ใช้ร้องขอมา"
  },
  {
    q: "5. หากต้องการให้ ESP32 ส่งข้อมูลสถานะเซนเซอร์กลับไปยังเว็บในรูปแบบ JSON เพื่อให้ JavaScript นำไปประมวลผลต่อ ต้องกำหนด Header Content-Type เป็นค่าใด?",
    options: [
      "A. text/html",
      "B. text/plain",
      "C. application/json",
      "D. multipart/form-data"
    ],
    ans: 2,
    exp: "Content-Type: application/json เป็น MIME Type มาตรฐานสำหรับเนื้อหาที่เป็นข้อความรูปแบบ JSON"
  },
  {
    q: "6. ฟังก์ชันใดในไลบรารี WebServer.h ที่ใช้สำหรับผูก Path (Route) เข้ากับฟังก์ชันประมวลผลของ ESP32?",
    options: [
      "A. server.bindPath()",
      "B. server.on(path, method, handler)",
      "C. server.listen()",
      "D. server.routeTo()"
    ],
    ans: 1,
    exp: "คำสั่ง server.on(\"/path\", HTTP_GET, handlerFunction) ใช้ในการจับคู่ Route กับ Callback Function"
  },
  {
    q: "7. คำสั่ง server.onNotFound(handler) มีบทบาทหน้าที่สำคัญอย่างไร?",
    options: [
      "A. รีเซ็ตบอร์ด ESP32 อัตโนมัติเมื่อหา WiFi ไม่เจอ",
      "B. ดักจับและจัดการคำขอ URL ที่ไม่มี Route รองรับ พร้อมส่งรหัส 404",
      "C. ปิดพอร์ต 80 ทันที",
      "D. ลบโค้ดใน Flash Memory"
    ],
    ans: 1,
    exp: "server.onNotFound() ใช้ดักจับคำขอ URI แปลกปลอมหรือที่ไม่ได้ประกาศไว้ เพื่อป้องกันข้อผิดพลาดและส่งหน้า 404 Not Found กลับไปอย่างถูกต้อง"
  },
  {
    q: "8. การจัดเก็บโค้ด HTML/CSS/JS ขนาดใหญ่ไว้ในหน่วยความจำ Flash (ROM) แทนที่จะเป็น SRAM นิยมใช้คีย์เวิร์ดใดในภาษา C++ ของ Arduino ESP32?",
    options: [
      "A. volatile",
      "B. register",
      "C. PROGMEM พร้อมส่งด้วย server.send_P()",
      "D. static thread_local"
    ],
    ans: 2,
    exp: "คีย์เวิร์ด PROGMEM ช่วยเก็บสตริง HTML ขนาดใหญ่ไว้ใน Flash Memory ทำให้ไม่กินพื้นที่ RAM (Heap) ของ ESP32 โดยส่งผ่านคำสั่ง server.send_P()"
  },
  {
    q: "9. ในฟังก์ชัน loop() ของโปรแกรม Arduino ที่ใช้ WebServer.h เหตุใดจึงต้องเรียก server.handleClient() อยู่ตลอดเวลา?",
    options: [
      "A. เพื่อตรวจสอบและกระจายงาน HTTP Request ที่เข้ามาจากคิวเครือข่าย",
      "B. เพื่อจ่ายไฟให้ขั้วต่อเสาอากาศ WiFi",
      "C. เพื่อคำนวณเลขทศนิยมของเซนเซอร์",
      "D. เพื่อส่งออกไฟล์ VCD"
    ],
    ans: 0,
    exp: "server.handleClient() ทำหน้าที่ดักฟังสัญญาณ TCP Socket และเรียกใช้ Route Handler เมื่อมี HTTP Request เข้ามา หากไม่เรียก เซิร์ฟเวอร์จะไม่ตอบสนอง"
  },
  {
    q: "10. ข้อใดเป็นสาเหตุสำคัญที่ทำให้ ESP32 Web Server เกิดอาการค้าง (Crash/Panic) หรือรีบูตด้วยสาเหตุ Memory Allocation Failed?",
    options: [
      "A. การต่อสายดิน GND ไม่ครบ",
      "B. ปัญหา Heap Fragmentation จากการต่อสตริง String วัตถุซ้ำๆ ในหน่วยความจำ RAM อย่างต่อเนื่อง",
      "C. ค่า Baud Rate 115200 เร็วเกินไป",
      "D. การใช้ตัวต้านทาน 220 โอห์ม"
    ],
    ans: 1,
    exp: "การสร้างและต่อเติม String object ใน C++ บ่อยๆ ทำให้เกิดขยะและช่องว่างใน RAM (Heap Fragmentation) จนระบบไม่สามารถหาบล็อกหน่วยความจำต่อเนื่องได้ แนะนำให้ใช้ char array หรือ ArduinoJson Buffer"
  },
  {
    q: "11. ประโยชน์หลักของการใช้เทคนิค AJAX (Fetch API) ในหน้า Dashboard ควบคุม ESP32 คืออะไร?",
    options: [
      "A. เพิ่มกำลังส่งของสัญญาณ WiFi ขึ้น 10 เท่า",
      "B. ช่วยให้อัปเดตข้อมูลเซนเซอร์และสั่งเปิด-ปิดไฟได้แบบ Real-time โดยเบราว์เซอร์ไม่ต้องกระพริบรีเฟรชหน้าเว็บใหม่ทั้งหน้า",
      "C. ป้องกันไม่ให้แฮกเกอร์เห็นรหัสผ่าน WiFi",
      "D. บังคับให้อุปกรณ์ชาร์จแบตเตอรี่เร็วขึ้น"
    ],
    ans: 1,
    exp: "AJAX ช่วยส่งคำขอแบบ Asynchronous ในเบื้องหลัง ดึงเฉพาะข้อมูล JSON มาอัปเดตชิ้นส่วน DOM ในหน้าเว็บ ส่งผลให้ UI ลื่นไหล ไม่กระตุก และประหยัด Bandwidth ของ ESP32 อย่างมาก"
  },
  {
    q: "12. ในการตั้งค่า Access Point ด้วยคำสั่ง WiFi.softAP(ssid, password) รหัสผ่าน WiFi ตามมาตรฐานความปลอดภัย WPA2 ต้องมีความยาวขั้นต่ำกี่ตัวอักษร?",
    options: [
      "A. 4 ตัวอักษร",
      "B. 6 ตัวอักษร",
      "C. 8 ตัวอักษร",
      "D. 16 ตัวอักษร"
    ],
    ans: 2,
    exp: "มาตรฐาน WPA2-PSK กำหนดให้รหัสผ่านต้องมีความยาวอย่างน้อย 8 ตัวอักษร (ถึง 63 ตัวอักษร) หากใส่ต่ำกว่า 8 ตัวอักษร ESP32 จะเปิดเครือข่ายเป็น Open Network ทันที"
  }
];

const studentAnswers = {};

function renderQuiz() {
  const container = document.getElementById('quiz-container');
  if (!container) return;

  container.innerHTML = '';
  quizQuestions.forEach((item, qIdx) => {
    const card = document.createElement('div');
    card.className = 'quiz-card';

    let optionsHtml = '';
    item.options.forEach((opt, optIdx) => {
      optionsHtml += `
        <button class="quiz-opt-btn" id="opt-${qIdx}-${optIdx}" onclick="selectQuizOption(${qIdx}, ${optIdx})">
          ${opt}
        </button>
      `;
    });

    card.innerHTML = `
      <div class="quiz-question">${item.q}</div>
      <div class="quiz-options">${optionsHtml}</div>
      <div id="quiz-exp-${qIdx}" style="display:none;margin-top:10px;padding:8px 12px;border-radius:6px;font-size:0.8rem;line-height:1.5;"></div>
    `;
    container.appendChild(card);
  });
}

function selectQuizOption(qIdx, optIdx) {
  const item = quizQuestions[qIdx];
  studentAnswers[qIdx] = optIdx;

  // Clear previous selected styling for this question
  item.options.forEach((_, idx) => {
    const btn = document.getElementById(`opt-${qIdx}-${idx}`);
    if (btn) {
      btn.className = 'quiz-opt-btn';
      if (idx === item.ans) {
        btn.classList.add('correct');
      } else if (idx === optIdx && optIdx !== item.ans) {
        btn.classList.add('wrong');
      }
    }
  });

  // Show explanation
  const expDiv = document.getElementById(`quiz-exp-${qIdx}`);
  if (expDiv) {
    expDiv.style.display = 'block';
    if (optIdx === item.ans) {
      expDiv.style.background = 'rgba(16, 185, 129, 0.15)';
      expDiv.style.color = '#34d399';
      expDiv.innerHTML = `<strong>✓ ถูกต้อง!</strong> ${item.exp}`;
      playTone(950, 0.08);
    } else {
      expDiv.style.background = 'rgba(244, 63, 94, 0.15)';
      expDiv.style.color = '#fb7185';
      expDiv.innerHTML = `<strong>❌ ไม่ถูกต้อง</strong> คำตอบที่ถูกคือข้อ ${item.options[item.ans].substring(0, 2)}<br>${item.exp}`;
      playTone(380, 0.08);
    }
  }

  evaluateQuiz();
}

function evaluateQuiz() {
  let score = 0;
  quizQuestions.forEach((item, idx) => {
    if (studentAnswers[idx] === item.ans) {
      score++;
    }
  });

  const scoreDisplay = document.getElementById('quiz-score-display');
  if (scoreDisplay) scoreDisplay.textContent = score;

  return score;
}

// ==============================================================================
// GOOGLE SHEETS & GAS SUITE HANDLERS
// ==============================================================================
function pingGoogleAppsScript() {
  const url = document.getElementById('sheets-url')?.value.trim();
  const btn = document.getElementById('btn-ping');
  const msg = document.getElementById('sheets-status-msg');

  if (!url || !url.startsWith('http')) {
    alert('⚠️ กรุณาระบุ Google Apps Script Web App URL ให้ถูกต้องก่อนทดสอบ Ping');
    document.getElementById('sheets-url')?.focus();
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
  localStorage.setItem('mcu_webserver_student_id', studentId);
  localStorage.setItem('mcu_webserver_student_name', studentName);
  localStorage.setItem('mcu_webserver_student_class', studentClass);
  localStorage.setItem('mcu_webserver_gas_url', sheetsUrl);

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
    <td style="padding:6px;color:#94a3b8;">${timeStr}</td>
    <td style="padding:6px;color:#38bdf8;font-family:var(--font-code);">${id}</td>
    <td style="padding:6px;color:#f8fafc;">${name}</td>
    <td style="padding:6px;color:#34d399;font-weight:700;">${score}/${total}</td>
  `;
  tbody.prepend(tr);
}

function openCodeGsModal() {
  const modal = document.getElementById('codegs-modal');
  const pre = document.getElementById('codegs-pre-content');
  if (modal) modal.style.display = 'flex';

  if (pre) {
    fetch('./Code.gs')
      .then(r => r.text())
      .then(code => { pre.textContent = code; })
      .catch(() => { pre.textContent = '// ไม่สามารถโหลดไฟล์ Code.gs ได้'; });
  }
  playTone(650, 0.04);
}

function closeCodeGsModal() {
  const modal = document.getElementById('codegs-modal');
  if (modal) modal.style.display = 'none';
  playTone(500, 0.04);
}

function copyCodeGsContent() {
  const pre = document.getElementById('codegs-pre-content');
  if (!pre) return;
  navigator.clipboard.writeText(pre.textContent).then(() => {
    alert('📋 คัดลอกซอร์สโค้ด Code.gs เรียบร้อยแล้ว!');
    playTone(850, 0.05);
  });
}

// ==============================================================================
// MASTER 60 FPS ANIMATION LOOP
// ==============================================================================
let lastTimestamp = performance.now();

function masterLoop(timestamp) {
  const dt = timestamp - lastTimestamp;
  lastTimestamp = timestamp;

  if (!logicState.paused) {
    logicState.timeMs += dt * logicState.speed;
  }

  const canvas = document.getElementById('logicCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    renderLogicAnalyzer(ctx, canvas.width, canvas.height);
  }

  requestAnimationFrame(masterLoop);
}

// ==============================================================================
// INITIALIZATION
// ==============================================================================
window.addEventListener('DOMContentLoaded', () => {
  renderQuiz();
  updatePlayground();
  updateSimulatorUI();

  // Restore cached student info or query params
  const urlParams = new URLSearchParams(window.location.search);
  const gasFromQuery = urlParams.get('gas');

  if (gasFromQuery) {
    const sheetsInput = document.getElementById('sheets-url');
    if (sheetsInput) sheetsInput.value = decodeURIComponent(gasFromQuery);
  } else {
    const cachedGas = localStorage.getItem('mcu_webserver_gas_url');
    if (cachedGas) {
      const sheetsInput = document.getElementById('sheets-url');
      if (sheetsInput) sheetsInput.value = cachedGas;
    }
  }

  const cachedId = localStorage.getItem('mcu_webserver_student_id');
  const cachedName = localStorage.getItem('mcu_webserver_student_name');
  const cachedClass = localStorage.getItem('mcu_webserver_student_class');

  if (cachedId && document.getElementById('student-id')) document.getElementById('student-id').value = cachedId;
  if (cachedName && document.getElementById('student-name')) document.getElementById('student-name').value = cachedName;
  if (cachedClass && document.getElementById('student-class')) document.getElementById('student-class').value = cachedClass;

  // Initial dummy event on logic analyzer
  setTimeout(() => {
    triggerHttpRequest('GET', '/');
  }, 500);

  // Start 60 FPS Master Loop
  requestAnimationFrame(masterLoop);
});
