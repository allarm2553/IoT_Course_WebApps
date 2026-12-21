/**
 * ==============================================================================
 * ESP32 MQTT Protocol, Broker Architecture & Cloud IoT Lab
 * Interactive 60 FPS Logic Analyzer, Simulation Engine, Quiz & GAS Suite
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
  } catch (e) {
    // AudioContext blocked before interaction
  }
}

function toggleSound() {
  soundEnabled = !soundEnabled;
  const label = document.getElementById('sound-label');
  const btn = document.getElementById('btn-sound');
  if (label) label.textContent = soundEnabled ? 'เสียง: เปิด' : 'เสียง: ปิด';
  if (btn) {
    btn.innerHTML = soundEnabled 
      ? '<i class="fa-solid fa-volume-high"></i> <span id="sound-label">เสียง: เปิด</span>'
      : '<i class="fa-solid fa-volume-xmark"></i> <span id="sound-label">เสียง: ปิด</span>';
  }
  playTone(soundEnabled ? 880 : 330, 0.08);
}

// --- Tab Switching ---
function switchTab(tabNum) {
  document.querySelectorAll('.tab-btn').forEach((btn, idx) => {
    btn.classList.toggle('active', idx + 1 === tabNum);
  });
  document.querySelectorAll('.tab-pane').forEach((pane, idx) => {
    pane.classList.toggle('active', idx + 1 === tabNum);
  });
  playTone(550 + tabNum * 60, 0.04);
}

// ==============================================================================
// TAB 1: TOPIC WILDCARD MATCHER ENGINE
// ==============================================================================
function matchMqttTopic(subPattern, pubTopic) {
  const subParts = subPattern.split('/');
  const pubParts = pubTopic.split('/');

  for (let i = 0; i < subParts.length; i++) {
    const s = subParts[i];

    if (s === '#') {
      // Multi-level wildcard: matches rest of topic
      return true;
    }

    if (s === '+') {
      // Single-level wildcard: matches exactly one level
      if (i >= pubParts.length) return false;
      continue;
    }

    if (s !== pubParts[i]) {
      return false;
    }
  }

  return subParts.length === pubParts.length;
}

function testTopicMatch() {
  const sub = document.getElementById('pg-sub-topic')?.value.trim() || '';
  const pub = document.getElementById('pg-pub-topic')?.value.trim() || '';

  const matched = matchMqttTopic(sub, pub);
  const resultBox = document.getElementById('pg-match-result');
  const badge = document.getElementById('pg-match-badge');
  const desc = document.getElementById('pg-match-desc');
  const icon = document.getElementById('pg-match-icon');

  if (resultBox && badge && desc && icon) {
    if (matched) {
      resultBox.style.background = 'rgba(16, 185, 129, 0.15)';
      resultBox.style.borderColor = '#10b981';
      badge.textContent = '✓ MATCHED (ข้อความถูกส่งถึงสำเร็จ)';
      badge.style.color = '#34d399';
      desc.textContent = `Subscriber ที่จอง "${sub}" จะได้รับข้อความจาก "${pub}" ผ่านตัวกลาง Broker`;
      icon.className = 'fa-solid fa-circle-check';
      icon.style.color = '#34d399';
      playTone(850, 0.03);
    } else {
      resultBox.style.background = 'rgba(244, 63, 94, 0.15)';
      resultBox.style.borderColor = '#f43f5e';
      badge.textContent = '✗ MISMATCH (ข้อความถูกคัดกรองทิ้ง ไม่ได้รับ)';
      badge.style.color = '#fb7185';
      desc.textContent = `โครงสร้างชั้น Topic ไม่ตรงกับเงื่อนไขของ Wildcard (+ หรือ #)`;
      icon.className = 'fa-solid fa-circle-xmark';
      icon.style.color = '#fb7185';
      playTone(320, 0.05);
    }
  }
}

function setTopicExample(sub, pub) {
  const sInput = document.getElementById('pg-sub-topic');
  const pInput = document.getElementById('pg-pub-topic');
  if (sInput) sInput.value = sub;
  if (pInput) pInput.value = pub;
  testTopicMatch();
}

// ==============================================================================
// TAB 2: REAL-TIME 60 FPS LOGIC & PACKET FLOW ANALYZER
// ==============================================================================
const canvas = document.getElementById('logicCanvas');
const ctx = canvas ? canvas.getContext('2d') : null;

let isPaused = false;
let logicSpeed = 1.0;
let logicZoom = 1.0; // 1.0 = Macro, 2.0 = Handshake, 3.0 = QoS Detail
let analyzerTime = 0;

// Pulse Queues for Channels
// CH1: CONNECT/CONNACK, CH2: Telemetry (QoS 0), CH3: Cmd & PUBACK (QoS 1), CH4: PING Heartbeat
const packetEvents = [];

function addPacketEvent(channel, type, label, durationMs = 120) {
  packetEvents.push({
    channel: channel,
    type: type,
    label: label,
    startTime: analyzerTime,
    duration: durationMs
  });
}

function triggerMqttTelemetry() {
  addPacketEvent(2, 'PUBLISH', 'PUBLISH: esp32/lab/telemetry (QoS 0)', 140);
  playTone(720, 0.05);
  logTerminal(`[MQTT TX] Telemetry Published: {"temp":27.5,"hum":62.0} (QoS 0)`);
}

function triggerMqttCommand() {
  addPacketEvent(3, 'CMD_PUB', 'PUBLISH: esp32/lab/cmd/led (QoS 1)', 150);
  setTimeout(() => {
    addPacketEvent(3, 'PUBACK', 'PUBACK (MsgID: 1042)', 80);
    playTone(950, 0.06);
    logTerminal(`[MQTT RX] Inbound Cmd: esp32/lab/cmd/led -> Sent PUBACK 1042`);
  }, 160);
  playTone(580, 0.05);
}

function triggerMqttPing() {
  addPacketEvent(4, 'PINGREQ', 'PINGREQ (0xC0)', 70);
  setTimeout(() => {
    addPacketEvent(4, 'PINGRESP', 'PINGRESP (0xD0)', 70);
    playTone(880, 0.04);
    logTerminal(`[MQTT] Keep-Alive: PINGREQ -> PINGRESP (Round-trip: 18ms)`);
  }, 100);
  playTone(480, 0.04);
}

function triggerMqttLwt() {
  addPacketEvent(1, 'DISCONNECT', 'LWT Triggered: esp32/lab/status -> offline', 200);
  playTone(280, 0.15, 'sawtooth');
  logTerminal(`[MQTT ALERT] Connection lost! Broker dispatched LWT: {"status":"offline"}`);
}

function toggleLogicPause() {
  isPaused = !isPaused;
  const lbl = document.getElementById('lbl-pause');
  if (lbl) lbl.textContent = isPaused ? 'เล่นต่อ' : 'พักหน้าจอ';
  playTone(450, 0.04);
}

function toggleLogicZoom() {
  if (logicZoom === 1.0) {
    logicZoom = 2.0;
    document.getElementById('lbl-zoom').textContent = 'ซูม: Handshake';
  } else if (logicZoom === 2.0) {
    logicZoom = 3.0;
    document.getElementById('lbl-zoom').textContent = 'ซูม: QoS Detail';
  } else {
    logicZoom = 1.0;
    document.getElementById('lbl-zoom').textContent = 'ซูม: Macro (ภาพรวม)';
  }
  playTone(600, 0.04);
}

function cycleLogicSpeed() {
  if (logicSpeed === 1.0) logicSpeed = 2.0;
  else if (logicSpeed === 2.0) logicSpeed = 0.5;
  else logicSpeed = 1.0;

  const lbl = document.getElementById('lbl-speed');
  if (lbl) lbl.textContent = `ความเร็ว: ${logicSpeed}x`;
  playTone(650, 0.04);
}

function renderAnalyzerCanvas() {
  if (!ctx || !canvas) return;

  const w = canvas.width;
  const h = canvas.height;

  // Background
  ctx.fillStyle = '#030712';
  ctx.fillRect(0, 0, w, h);

  // Grid lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.lineWidth = 1;
  const gridStep = 40;
  for (let x = 0; x < w; x += gridStep) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += gridStep) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // 4 Channels setup
  const channelCount = 4;
  const chHeight = h / channelCount;
  const chColors = ['#38bdf8', '#34d399', '#c084fc', '#fde047'];
  const chNames = [
    'CH1: TCP CONNECT / CONNACK',
    'CH2: Telemetry (QoS 0 Stream)',
    'CH3: Actuator Cmd & PUBACK (QoS 1)',
    'CH4: Keep-Alive PING Heartbeat'
  ];

  for (let ch = 0; ch < channelCount; ch++) {
    const yBaseline = ch * chHeight + chHeight - 14;
    const yHigh = ch * chHeight + 24;
    const startX = 52;

    // Channel divider
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, ch * chHeight);
    ctx.lineTo(w, ch * chHeight);
    ctx.stroke();

    // High (1 / ACTIVE) guide & 0 (IDLE) dashed reference baseline
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.setLineDash([2, 4]);
    ctx.beginPath(); ctx.moveTo(startX, yHigh); ctx.lineTo(w, yHigh); ctx.stroke();

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.52)';
    ctx.lineWidth = 1.3;
    ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.moveTo(startX, yBaseline); ctx.lineTo(w, yBaseline); ctx.stroke();
    ctx.setLineDash([]);

    // Axis level labels (1 / 0)
    ctx.font = 'bold 9px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(203, 213, 225, 0.7)';
    ctx.fillText('1(ACT)', startX - 6, yHigh + 3);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText('0(IDLE)', startX - 6, yBaseline + 3);
    ctx.textAlign = 'left';

    // Channel Label
    ctx.fillStyle = chColors[ch];
    ctx.font = 'bold 10.5px "JetBrains Mono", monospace';
    ctx.fillText(chNames[ch], startX + 4, ch * chHeight + 14);

    // Waveform rendering
    const pixelsPerMs = 0.5 * logicSpeed * logicZoom;
    const timeWindow = (w - startX) / pixelsPerMs;
    const startTime = analyzerTime - timeWindow;

    // Shaded fill under active pulses down to 0 baseline
    ctx.fillStyle = chColors[ch] + '1f';
    ctx.beginPath();
    ctx.moveTo(startX, yBaseline);
    let fillY = yBaseline;
    for (let x = startX; x < w; x += 3) {
      const t = startTime + ((x - startX) / pixelsPerMs);
      const ev = packetEvents.find(e => e.channel === (ch + 1) && t >= e.startTime && t <= (e.startTime + e.duration));
      const targetY = ev ? yHigh : yBaseline;
      if (targetY !== fillY) {
        ctx.lineTo(x, fillY);
        ctx.lineTo(x, targetY);
      } else {
        ctx.lineTo(x, targetY);
      }
      fillY = targetY;
    }
    ctx.lineTo(w, yBaseline);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = chColors[ch];
    ctx.lineWidth = 2;
    ctx.beginPath();

    let currentY = yBaseline;

    for (let x = startX; x < w; x += 3) {
      const t = startTime + ((x - startX) / pixelsPerMs);
      
      // Check if t falls inside any packet event for this channel
      const ev = packetEvents.find(e => e.channel === (ch + 1) && t >= e.startTime && t <= (e.startTime + e.duration));
      
      const targetY = ev ? yHigh : yBaseline;

      if (x === startX) {
        ctx.moveTo(x, targetY);
      } else {
        if (targetY !== currentY) {
          ctx.lineTo(x, currentY); // Horizontal to edge
          ctx.lineTo(x, targetY);  // Vertical transition
        } else {
          ctx.lineTo(x, targetY);
        }
      }
      currentY = targetY;

      // Draw packet tag if start of event
      if (ev && Math.abs(t - ev.startTime) < 20) {
        ctx.fillStyle = chColors[ch];
        ctx.font = '9px "JetBrains Mono"';
        ctx.fillText(ev.label, x + 4, yHigh - 4);
      }
    }
    ctx.stroke();
  }

  // Sweep Time Marker Line
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(w - 2, 0);
  ctx.lineTo(w - 2, h);
  ctx.stroke();
  ctx.setLineDash([]);

  // Time stamp indicator
  ctx.fillStyle = '#94a3b8';
  ctx.font = '10px "JetBrains Mono"';
  ctx.fillText(`T = ${(analyzerTime / 1000).toFixed(2)}s | 60 FPS`, w - 140, 16);
}

// Master Animation Loop
function masterAnimationLoop() {
  if (!isPaused) {
    analyzerTime += 16.6 * logicSpeed;

    // Auto-generate periodic telemetry every 4s
    if (Math.floor(analyzerTime) % 3500 < 20) {
      addPacketEvent(2, 'PUBLISH', 'PUBLISH: esp32/lab/telemetry (QoS 0)', 140);
    }
    // Auto-generate Keep-Alive heartbeat every 8s
    if (Math.floor(analyzerTime) % 7500 < 20) {
      addPacketEvent(4, 'PINGREQ', 'PINGREQ', 60);
      setTimeout(() => addPacketEvent(4, 'PINGRESP', 'PINGRESP', 60), 80);
    }

    // Clean up old events (older than 25 seconds)
    if (packetEvents.length > 50) {
      packetEvents.shift();
    }
  }

  renderAnalyzerCanvas();
  requestAnimationFrame(masterAnimationLoop);
}

// ==============================================================================
// TAB 3: REAL-TIME INTERACTIVE SIMULATOR (MQTT CLIENT & HARDWARE)
// ==============================================================================
const hardwareState = {
  led: false,
  relay: false,
  temp: 27.5,
  hum: 62.0,
  freeHeap: 284310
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

function toggleMqttHardware(target) {
  const ts = formatTimestamp();
  const qos = document.getElementById('sim-qos-select')?.value || '1';
  const retain = document.getElementById('sim-retain-check')?.checked ? 'true' : 'false';

  if (target === 'led') {
    hardwareState.led = !hardwareState.led;
    playTone(hardwareState.led ? 950 : 450, 0.08);

    const val = hardwareState.led ? 'ON' : 'OFF';
    logTerminal(`${ts} [MQTT RX] Topic: [esp32/lab/cmd/led] | Payload: "${val}" (QoS ${qos}, Retain: ${retain})`);
    logTerminal(`${ts} [ACTUATOR] GPIO 2 (LED) -> ${hardwareState.led ? 'HIGH (3.3V)' : 'LOW (0V)'}`);
    
    if (qos === '1') {
      logTerminal(`${ts} [MQTT TX] Dispatched PUBACK (PacketId: ${Math.floor(Math.random() * 8000 + 1000)})`);
    }

    addPacketEvent(3, 'CMD_PUB', `CMD: led=${val} (QoS ${qos})`, 130);
  } else if (target === 'relay') {
    hardwareState.relay = !hardwareState.relay;
    playTone(hardwareState.relay ? 620 : 380, 0.1, 'square');

    const val = hardwareState.relay ? 'ON' : 'OFF';
    logTerminal(`${ts} [MQTT RX] Topic: [esp32/lab/cmd/relay] | Payload: "${val}" (QoS ${qos}, Retain: ${retain})`);
    logTerminal(`${ts} [ACTUATOR] GPIO 4 (RELAY) -> ${hardwareState.relay ? 'ACTIVE (NO Closed)' : 'INACTIVE (NC Open)'}`);
    
    if (qos === '1') {
      logTerminal(`${ts} [MQTT TX] Dispatched PUBACK (PacketId: ${Math.floor(Math.random() * 8000 + 1000)})`);
    }

    addPacketEvent(3, 'CMD_PUB', `CMD: relay=${val} (QoS ${qos})`, 130);
  }

  // Memory heap fluctuation
  hardwareState.freeHeap = 284310 + Math.floor(Math.random() * 240 - 120);
  updateSimulatorUI();
}

function triggerHardwareButton() {
  const ts = formatTimestamp();
  playTone(800, 0.06);

  logTerminal(`${ts} [HARDWARE] Tactile Button SW1 (GPIO 0) Pressed!`);
  const payload = `{"event":"button_press","gpio":0,"uptime":${Math.floor(analyzerTime/1000)}}`;
  logTerminal(`${ts} [MQTT TX] Published to [esp32/lab/event]: ${payload} (QoS 1)`);
  logTerminal(`${ts} [MQTT RX] Received PUBACK from Broker HiveMQ`);

  addPacketEvent(3, 'EVENT_PUB', 'PUB: esp32/lab/event (QoS 1)', 140);
}

function onEnvSliderChange() {
  const tVal = parseFloat(document.getElementById('slider-temp')?.value || 27.5);
  const hVal = parseFloat(document.getElementById('slider-hum')?.value || 62.0);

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

  // Periodically log MQTT Telemetry
  if (Math.random() < 0.25) {
    const ts = formatTimestamp();
    logTerminal(`${ts} [MQTT TX] Telemetry Published: {"temp":${tVal.toFixed(1)},"hum":${hVal.toFixed(1)}} (QoS 0)`);
    addPacketEvent(2, 'PUBLISH', 'PUBLISH: Telemetry (QoS 0)', 120);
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

  // Update Hardware Telemetry
  const hwLedBulb = document.getElementById('hw-led-bulb');
  const hwLedText = document.getElementById('hw-led-text');
  if (hwLedBulb && hwLedText) {
    if (hardwareState.led) {
      hwLedBulb.style.background = '#38bdf8';
      hwLedBulb.style.color = '#fff';
      hwLedBulb.style.boxShadow = '0 0 20px #38bdf8';
      hwLedBulb.style.borderColor = '#38bdf8';
      hwLedText.textContent = 'HIGH (3.3V)';
      hwLedText.style.color = '#38bdf8';
    } else {
      hwLedBulb.style.background = '#1e293b';
      hwLedBulb.style.color = '#64748b';
      hwLedBulb.style.boxShadow = 'none';
      hwLedBulb.style.borderColor = '#334155';
      hwLedText.textContent = 'LOW (0V)';
      hwLedText.style.color = '#64748b';
    }
  }

  const hwRelayBox = document.getElementById('hw-relay-box');
  const hwRelayText = document.getElementById('hw-relay-text');
  if (hwRelayBox && hwRelayText) {
    if (hardwareState.relay) {
      hwRelayBox.style.background = '#c084fc';
      hwRelayBox.style.color = '#fff';
      hwRelayBox.style.boxShadow = '0 0 20px #c084fc';
      hwRelayBox.style.borderColor = '#c084fc';
      hwRelayBox.innerHTML = '<i class="fa-solid fa-toggle-on"></i>';
      hwRelayText.textContent = 'ACTIVE (CLOSED)';
      hwRelayText.style.color = '#c084fc';
    } else {
      hwRelayBox.style.background = '#1e293b';
      hwRelayBox.style.color = '#64748b';
      hwRelayBox.style.boxShadow = 'none';
      hwRelayBox.style.borderColor = '#334155';
      hwRelayBox.innerHTML = '<i class="fa-solid fa-toggle-off"></i>';
      hwRelayText.textContent = 'NC (OPEN)';
      hwRelayText.style.color = '#64748b';
    }
  }

  const heapVal = document.getElementById('hw-heap-val');
  const phoneHeap = document.getElementById('sim-phone-heap');
  if (heapVal) heapVal.textContent = hardwareState.freeHeap.toLocaleString();
  if (phoneHeap) phoneHeap.textContent = `${Math.round(hardwareState.freeHeap / 1024)} KB`;
}

// ==============================================================================
// TAB 4: WOKWI & VS CODE INTEGRATION
// ==============================================================================
function openProjectInVsCode() {
  const workspacePath = '/Users/allarmmac/myjob_folder/MyLaB/MCU_WebApps/esp32_mqtt/vscode-wokwi-template';
  playTone(800, 0.05);

  // Native custom URI scheme handler (standard without blocking alert)
  window.location.href = `vscode://file${workspacePath}`;

  // Optional background trigger to local Node server
  fetch('/api/open-vscode', { method: 'POST' }).catch(() => {});
}

function copyFirmwareCode() {
  fetch('./vscode-wokwi-template/src/main.cpp')
    .then(r => r.text())
    .then(code => {
      navigator.clipboard.writeText(code).then(() => {
        alert('📋 คัดลอกโค้ดต้นฉบับ src/main.cpp เรียบร้อยแล้ว!');
        playTone(900, 0.05);
      });
    })
    .catch(() => {
      alert('❌ ไม่สามารถอ่านไฟล์ซอร์สโค้ดได้');
    });
}

function loadFirmwarePreview() {
  const pre = document.getElementById('code-main-preview');
  if (!pre) return;
  fetch('./vscode-wokwi-template/src/main.cpp')
    .then(r => r.text())
    .then(code => { pre.textContent = code; })
    .catch(() => {
      pre.textContent = '// ไม่สามารถโหลดซอร์สโค้ดจากไดเรกทอรีได้';
    });
}

// ==============================================================================
// TAB 5: 12 MULTIPLE CHOICE QUESTIONS & GAS INTEGRATION SUITE
// ==============================================================================
const quizQuestions = [
  {
    q: '1. ข้อใดอธิบายโมเดลการสื่อสารของโปรโตคอล MQTT (Message Queuing Telemetry Transport) ได้ถูกต้องที่สุด?',
    options: [
      'Client ส่งคำขอ (Request) ไปหา Server แล้วรอรับการตอบกลับ (Response) เสมอ',
      'Publish / Subscribe ผ่านตัวกลาง Broker ทำให้ผู้ส่งและผู้รับแยกจากกันโดยสมบูรณ์ (Decoupled)',
      'Master / Slave สื่อสารทางเดียวแบบ Polling',
      'Peer-to-Peer โดยอุปกรณ์ทุกตัวต้องเชื่อมต่อหากันโดยตรงแบบ Full Mesh'
    ],
    ans: 1,
    exp: 'MQTT ใช้สถาปัตยกรรม Publish / Subscribe โดยมี MQTT Broker ทำหน้าที่เป็นตัวกลางรับและกระจายข้อความ ทำให้ Publisher และ Subscriber ไม่จำเป็นต้องทราบ IP หรือสถานะของกันและกัน'
  },
  {
    q: '2. เพราะเหตุใดโปรโตคอล MQTT จึงประหยัดพลังงานและแบนด์วิดท์มากกว่า HTTP ในงานระบบสมองกลฝังตัวและ IoT?',
    options: [
      'ขนาด Fixed Header ต่ำสุดของ MQTT มีเพียง 2 Bytes และรักษาท่อเชื่อมต่อด้วย Keep-Alive โดยไม่ต้องสร้าง TCP Handshake ใหม่ทุกครั้ง',
      'MQTT บังคับส่งข้อมูลเป็นตัวอักษรพิมพ์ใหญ่เท่านั้น',
      'MQTT ทำงานบน UDP เสมอทำให้ไม่มีการยืนยันข้อมูล',
      'MQTT ไม่มีการเข้ารหัสความปลอดภัยใด ๆ ในระดับ Transport Layer'
    ],
    ans: 0,
    exp: 'Fixed Header ของ MQTT มีขนาดเล็กมากเริ่มต้นเพียง 2 ไบต์ และใช้การเปิดท่อ TCP ค้างไว้ ส่งข้อความแบบ Event-Driven Push จึงลด Overhead ขนาดใหญ่ของ HTTP Header (หลายร้อยไบต์) ได้อย่างมหาศาล'
  },
  {
    q: '3. ในการระบุหัวข้อ (Topic Hierarchy) เครื่องหมาย Wildcard บวก (+) มีหน้าที่และการทำงานอย่างไร?',
    options: [
      'แทนที่หลายระดับชั้น (Multi-level) ตั้งแต่จุดนั้นไปจนถึงชั้นสุดท้าย',
      'แทนที่เพียง 1 ระดับชั้นเดียวเท่านั้น (Single-level Wildcard)',
      'ใช้สำหรับระบุชื่อ Broker',
      'ใช้แทนเครื่องหมายบวกในการคำนวณทางคณิตศาสตร์'
    ],
    ans: 1,
    exp: 'เครื่องหมาย "+" คือ Single-Level Wildcard ใช้แทนระดับชั้นของ Topic เพียงระดับเดียว เช่น "home/+/temp" จะตรงกับ "home/kitchen/temp" แต่จะไม่ตรงกับ "home/kitchen/firstfloor/temp"'
  },
  {
    q: '4. หาก Subscriber ทำการ Subscribe หัวข้อ "factory/building_A/#" ข้อความจาก Topic ใดด้านล่างนี้จะถูกส่งมาถึง?',
    options: [
      'factory/building_B/temp',
      'factory/building_A/floor1/room2/sensor/dht22',
      'home/building_A/floor1',
      'building_A/line1/status'
    ],
    ans: 1,
    exp: 'เครื่องหมาย "#" คือ Multi-Level Wildcard ที่แทนที่ทุกระดับชั้นถัดจากนั้นทั้งหมด ดังนั้นหัวข้อที่ขึ้นต้นด้วย "factory/building_A/" ไม่ว่าจะมีกี่ชั้นต่อท้ายก็จะได้รับข้อความทั้งหมด'
  },
  {
    q: '5. ระดับคุณภาพการให้บริการ QoS 0 (At Most Once) มีพฤติกรรมการส่งข้อมูลอย่างไร?',
    options: [
      'ส่งแบบ Fire and Forget ส่งออกไปเพียงครั้งเดียวโดยไม่มีการยืนยัน ACK จากผู้รับ เหมาะกับข้อมูลเซนเซอร์สตรีมต่อเนื่อง',
      'ส่งซ้ำจนกว่าจะได้คำตอบรับ PUBACK เสมอ',
      'ใช้ 4-Way Handshake ยืนยันว่าถึงแน่นอนและไม่ซ้ำซ้อน',
      'เก็บข้อมูลไว้บน Hard Disk ของ Broker นาน 30 วัน'
    ],
    ans: 0,
    exp: 'QoS 0 เป็นระดับที่เร็วที่สุดและกินแบนด์วิดท์น้อยที่สุด ผู้ส่งจะส่งแพ็กเก็ต PUBLISH ออกไปโดยไม่รอรับการยืนยันใด ๆ จึงอาจมีความเสี่ยงข้อมูลสูญหายหากเครือข่ายขัดข้อง'
  },
  {
    q: '6. ในระดับ QoS 1 (At Least Once) ผู้ส่งจะถือว่าการส่งข้อมูล PUBLISH สำเร็จสมบูรณ์เมื่อได้รับแพ็กเก็ตตอบรับใดจาก Broker?',
    options: [
      'CONNACK (0x20)',
      'PUBACK (0x40)',
      'PUBREC (0x50)',
      'PINGRESP (0xD0)'
    ],
    ans: 1,
    exp: 'ใน QoS 1 ผู้รับจะตอบกลับด้วยแพ็กเก็ต PUBACK (Publish Acknowledgement) ซึ่งมี Message Identifier ตรงกัน หากผู้ส่งไม่ได้รับ PUBACK ภายในเวลาที่กำหนดจะทำการส่งซ้ำ (DUP = 1)'
  },
  {
    q: '7. คุณสมบัติ Retained Message (Retain = true) บน MQTT Broker มีประโยชน์สำคัญอย่างไรในการควบคุม IoT?',
    options: [
      'บันทึกข้อความทั้งหมดลงฐานข้อมูล SQL บนเซิร์ฟเวอร์',
      'ทำให้ Broker จดจำข้อความล่าสุดของ Topic นั้นไว้ และส่งให้ Client ที่เพิ่ง Subscribe เข้ามาใหม่ทันที',
      'ลบข้อความทิ้งทันทีที่ไม่มีใครอ่าน',
      'เข้ารหัสข้อความด้วยอัลกอริทึม AES-256'
    ],
    ans: 1,
    exp: 'เมื่อ Publish โดยตั้ง Retain Flag เป็น true ตัว Broker จะจัดเก็บข้อความล่าสุดไว้ในหน่วยความจำ เมื่อมีอุปกรณ์หรือแอปเปิดขึ้นมาใหม่แล้ว Subscribe หัวข้อนั้น Broker จะส่งข้อความสถานะล่าสุดให้ทันทีโดยไม่ต้องรอให้อุปกรณ์ส่งใหม่'
  },
  {
    q: '8. ฟังก์ชัน Last Will and Testament (LWT) ในโปรโตคอล MQTT มีหน้าที่อะไรในระบบ IoT?',
    options: [
      'ใช้ตั้งเวลารีเซ็ตบอร์ด ESP32 อัตโนมัติทุก 24 ชั่วโมง',
      'ให้ Broker เผยแพร่ข้อความที่ตั้งไว้ล่วงหน้า (เช่น "offline") ไปยัง Topic ที่กำหนดโดยอัตโนมัติเมื่อ Client ขาดการเชื่อมต่อกะทันหัน',
      'สร้างไฟล์ Backup ซอร์สโค้ดก่อนเฟิร์มแวร์หยุดทำงาน',
      'ล้างค่าหน่วยความจำ Flash ของ ESP32'
    ],
    ans: 1,
    exp: 'LWT เป็นพินัยกรรมที่ Client ฝากไว้กับ Broker ตั้งแต่ตอนส่งแพ็กเก็ต CONNECT หากการเชื่อมต่อหลุดกะทันหัน (เช่น ไฟดับ หรือเน็ตเวิร์กขาด) Broker จะบรอดแคสต์ข้อความ LWT นั้นให้ Subscriber ทราบทันที'
  },
  {
    q: '9. กลไก Keep-Alive และการส่งแพ็กเก็ต PINGREQ / PINGRESP มีไว้เพื่อวัตถุประสงค์ใด?',
    options: [
      'เพื่อดาวน์โหลดเฟิร์มแวร์เวอร์ชันล่าสุดแบบ OTA',
      'เพื่อตรวจสอบว่าท่อเชื่อมต่อ TCP ยังคงมีชีวิตอยู่ และป้องกันไม่ให้เราเตอร์/ไฟร์วอลล์ตัดท่อเชื่อมต่อเมื่อไม่มีข้อมูลส่ง',
      'เพื่อรีเซ็ตหมายเลข IP Address ใหม่',
      'เพื่อวัดค่าความเร็วในการประมวลผลของ CPU ESP32'
    ],
    ans: 1,
    exp: 'Keep-Alive มีไว้ตรวจสอบสถานะของท่อสื่อสาร หากไม่มีการส่งข้อมูลใด ๆ ในช่วงเวลาที่กำหนด Client จะส่ง PINGREQ และ Broker จะตอบกลับ PINGRESP เพื่อยืนยันว่าการเชื่อมต่อยังสมบูรณ์และรักษา NAT Table ในเราเตอร์ไว้'
  },
  {
    q: '10. ในการเขียนโปรแกรมบน ESP32 ด้วยไลบรารี PubSubClient คำสั่งใดต่อไปนี้ต้องเรียกในฟังก์ชัน loop() อย่างสม่ำเสมอเพื่อให้ระบบสามารถประมวลผลรับส่งแพ็กเก็ตและเรียก Callback ได้?',
    options: [
      'client.loop()',
      'client.connect()',
      'client.publish()',
      'client.disconnect()'
    ],
    ans: 0,
    exp: 'ฟังก์ชัน client.loop() ทำหน้าที่รักษาการเชื่อมต่อ ส่ง Keep-Alive PING และคอยดักฟังแพ็กเก็ตขาเข้าเพื่อส่งต่อไปยัง Callback Function จึงต้องถูกเรียกซ้ำอย่างต่อเนื่องใน loop()'
  },
  {
    q: '11. หากต้องการสั่งเปิด-ปิดหลอดไฟ LED บนขา GPIO 2 ของ ESP32 ผ่าน MQTT ควรออกแบบการทำงานอย่างไรให้ถูกต้องตามหลักสถาปัตยกรรม IoT?',
    options: [
      'ให้ ESP32 ทำการ Subscribe หัวข้อคำสั่ง เช่น "esp32/lab/cmd/led" และเขียนฟังก์ชัน Callback เพื่อตรวจสอบ Payload แล้วสั่ง digitalWrite()',
      'ให้ ESP32 ทำการ Publish รหัสผ่านไปยัง Broker ทุกวินาที',
      'เปิดพอร์ต Web Server 80 บน ESP32 เพื่อรอให้ Broker ส่ง HTTP POST มาหา',
      'ใช้สาย USB เสียบต่อตรงระหว่าง Broker กับหลอดไฟ LED'
    ],
    ans: 0,
    exp: 'แนวทางที่ถูกต้องคือ ESP32 สมัครรับข้อความ (Subscribe) ใน Topic คำสั่ง เมื่อมี Client อื่น Publish คำสั่งเข้ามา ฟังก์ชัน Callback จะถูกเรียกขึ้นมาประมวลผลและสั่งงานขาดิจิทัล'
  },
  {
    q: '12. เมื่อบอร์ด ESP32 อ่านค่าเซนเซอร์ DHT22 ได้อุณหภูมิ 27.5 °C และความชื้น 62.0 % การเลือกใช้รูปแบบ Payload ข้อความใดเหมาะสมและนิยมสูงสุดในการ Publish ขึ้น MQTT Cloud?',
    options: [
      'ข้อความ JSON สตริง เช่น {"temp":27.5, "hum":62.0}',
      'ไฟล์เอกสาร Microsoft Word (.docx)',
      'ภาพกราฟิกไฟล์ Bitmap ขนาด 1080p',
      'ไฟล์เพลง MP3 เสียงอ่านค่าอุณหภูมิ'
    ],
    ans: 0,
    exp: 'ข้อความสตริงรูปแบบ JSON เป็นมาตรฐานสากลที่มีขนาดกะทัดรัด สามารถอ่านเข้าใจได้ง่ายทั้งมนุษย์และโปรแกรม (Human-readable & Machine-readable) และรองรับการ Parse ในทุกแพลตฟอร์มคลาวด์'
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
  playTone(700 + optIdx * 60, 0.03);

  const qObj = quizQuestions[qIdx];
  const expEl = document.getElementById(`exp-${qIdx}`);

  // Immediate feedback
  qObj.options.forEach((_, idx) => {
    const label = document.getElementById(`opt-label-${qIdx}-${idx}`);
    if (label) {
      label.classList.remove('correct', 'incorrect');
      if (idx === qObj.ans) label.classList.add('correct');
      else if (idx === optIdx) label.classList.add('incorrect');
    }
  });

  if (expEl) expEl.style.display = 'block';

  // Calculate score live
  let score = 0;
  quizQuestions.forEach((q, i) => {
    if (studentAnswers[i] === q.ans) score++;
  });

  const scoreEl = document.getElementById('quiz-score-display');
  if (scoreEl) scoreEl.textContent = score;
}

// ==============================================================================
// GOOGLE SHEETS & GAS SUITE HANDLERS
// ==============================================================================
function pingGoogleAppsScript() {
  const url = document.getElementById('sheets-url')?.value.trim();
  const btn = document.getElementById('btn-ping');
  const msg = document.getElementById('sheets-status-msg');

  if (!url || !url.startsWith('http')) {
    alert('⚠️ กรุณาระบุ Google Apps Script Web App URL ให้ถูกต้อง');
    return;
  }

  if (btn) btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> กำลังทดสอบ...';
  playTone(600, 0.05);

  fetch(url, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'ping' })
  })
  .then(() => {
    if (msg) {
      msg.style.display = 'block';
      msg.style.background = 'rgba(16, 185, 129, 0.2)';
      msg.style.border = '1px solid #10b981';
      msg.style.color = '#34d399';
      msg.innerHTML = '<i class="fa-solid fa-circle-check"></i> ส่งคำขอเชื่อมต่อไปยัง Google Apps Script เรียบร้อยแล้ว!';
    }
    playTone(950, 0.1);
  })
  .catch(err => {
    if (msg) {
      msg.style.display = 'block';
      msg.style.background = 'rgba(244, 63, 94, 0.2)';
      msg.style.border = '1px solid #f43f5e';
      msg.style.color = '#fb7185';
      msg.innerHTML = `<i class="fa-solid fa-circle-xmark"></i> การเชื่อมต่อขัดข้อง: ${err.message}`;
    }
    playTone(320, 0.1);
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
    alert('📋 คัดลอกลิงก์สำหรับนักศึกษาเรียบร้อยแล้ว!\nลิงก์นี้จะฝัง URL ของ Google Sheets ให้นักศึกษาอัตโนมัติ');
    playTone(850, 0.05);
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
  const qrText = document.getElementById('qr-share-url-text');
  const qrLoading = document.getElementById('qr-loading');

  if (modal) modal.style.display = 'flex';
  if (qrText) qrText.textContent = shareUrl;

  if (qrImg && qrLoading) {
    qrLoading.style.display = 'flex';
    qrImg.style.display = 'none';

    const qrApi = `https://api.qrserver.com/v1/create-qr-code/?size=260x260&data=${encodeURIComponent(shareUrl)}`;
    qrImg.onload = () => {
      qrLoading.style.display = 'none';
      qrImg.style.display = 'block';
    };
    qrImg.src = qrApi;
  }
  playTone(700, 0.05);
}

function closeQrCodeModal() {
  const modal = document.getElementById('qr-modal');
  if (modal) modal.style.display = 'none';
}

function submitQuizToSheets() {
  const studentId = document.getElementById('student-id')?.value.trim();
  const studentName = document.getElementById('student-name')?.value.trim();
  const studentClass = document.getElementById('student-class')?.value.trim() || '-';
  const sheetsUrl = document.getElementById('sheets-url')?.value.trim();
  const msg = document.getElementById('sheets-status-msg');

  if (!studentId || !studentName) {
    alert('⚠️ กรุณากรอกรหัสนักศึกษาและชื่อ-นามสกุลให้ครบถ้วน');
    return;
  }
  if (!sheetsUrl || !sheetsUrl.startsWith('http')) {
    alert('⚠️ กรุณาระบุ Google Apps Script Web App URL ให้ถูกต้อง');
    return;
  }

  // Calculate score
  let score = 0;
  quizQuestions.forEach((q, idx) => {
    if (studentAnswers[idx] === q.ans) score++;
  });
  const total = quizQuestions.length;

  // Save to localStorage for convenience
  localStorage.setItem('mcu_student_id', studentId);
  localStorage.setItem('mcu_student_name', studentName);
  localStorage.setItem('mcu_student_class', studentClass);
  localStorage.setItem('mcu_gas_url', sheetsUrl);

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

  if (msg) {
    msg.style.display = 'block';
    msg.style.background = 'rgba(56, 189, 248, 0.15)';
    msg.style.border = '1px solid #38bdf8';
    msg.style.color = '#38bdf8';
    msg.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> กำลังบันทึกคะแนนเข้า Google Sheets...';
  }

  fetch(sheetsUrl, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  .then(() => {
    if (msg) {
      msg.style.background = 'rgba(16, 185, 129, 0.2)';
      msg.style.border = '1px solid #10b981';
      msg.style.color = '#34d399';
      msg.innerHTML = `✓ บันทึกคะแนน (${score}/${total} ข้อ) เข้าสู่ Google Sheets สำเร็จเรียบร้อยแล้ว!`;
    }
    addScoreToHistory(studentId, studentName, score, total);
    playTone(1050, 0.15);
  })
  .catch(err => {
    if (msg) {
      msg.style.background = 'rgba(244, 63, 94, 0.2)';
      msg.style.border = '1px solid #f43f5e';
      msg.style.color = '#fb7185';
      msg.innerHTML = `❌ ไม่สามารถบันทึกข้อมูลได้: ${err.message}`;
    }
    playTone(320, 0.1);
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
      .catch(() => { pre.textContent = '// ไม่สามารถโหลด Code.gs ได้'; });
  }
  playTone(700, 0.05);
}

function closeCodeGsModal() {
  const modal = document.getElementById('codegs-modal');
  if (modal) modal.style.display = 'none';
}

function copyCodeGsContent() {
  fetch('./Code.gs')
    .then(r => r.text())
    .then(code => {
      navigator.clipboard.writeText(code).then(() => {
        alert('📋 คัดลอกซอร์สโค้ด Code.gs เรียบร้อยแล้ว!');
        playTone(900, 0.05);
      });
    });
}

// --- Window Initialization ---
window.addEventListener('DOMContentLoaded', () => {
  renderQuiz();
  loadFirmwarePreview();
  testTopicMatch();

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
  requestAnimationFrame(masterAnimationLoop);
});
