/**
 * ==============================================================================
 * LAB 14: ESP32 MQTT + Node-RED IoT Dashboard Integration Studio (app.js)
 * Integrates LAB 12 (MQTT Pub/Sub) + LAB 13 (Node-RED :1880/ui)
 * ==============================================================================
 */

// --- 1. Audio Synthesizer ---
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
  if (label) label.textContent = soundEnabled ? 'เสียง: เปิด' : 'เสียง: ปิด';
  if (soundEnabled) playTone(880, 0.06);
}

// --- 2. Tab Navigation ---
function switchTab(tabIndex) {
  document.querySelectorAll('.tab-pane').forEach((pane, idx) => {
    pane.classList.toggle('active', idx === tabIndex - 1);
  });
  document.querySelectorAll('.tab-btn').forEach((btn, idx) => {
    btn.classList.toggle('active', idx === tabIndex - 1);
  });
  playTone(580 + tabIndex * 45, 0.04);
}

// --- 3. Tab 1: JSON Splitter Playground ---
function runJsonSplitterPlayground() {
  const raw = document.getElementById('pg-json-input')?.value || '';
  const out = document.getElementById('pg-json-output');
  if (!out) return;
  try {
    const obj = JSON.parse(raw);
    const temp = obj.temp ?? 0;
    const hum = obj.hum ?? 0;
    const soil = obj.soil ?? 0;
    const alert = temp > 32 ? 'ON (Temp > 32°C)' : 'OFF (Normal)';
    out.style.color = '#a7f3d0';
    out.textContent =
      `// ผลลัพธ์จาก Function Node หลังผ่านโหนด json:\n` +
      `Output 1 [→ ui_gauge Temp] : { payload: ${temp}, topic: "temp" }\n` +
      `Output 2 [→ ui_gauge Hum]  : { payload: ${hum}, topic: "hum" }\n` +
      `Output 3 [→ ui_chart Soil] : { payload: ${soil}, topic: "soil" }\n` +
      `Auto-Rule [→ mqtt out cmd] : "${alert}"`;
  } catch (e) {
    out.style.color = '#fda4af';
    out.textContent = `❌ JSON Parse Error: ${e.message}\n(ตรวจสอบเครื่องหมายคำพูด " " และวงเล็บปีกกาให้ถูกต้อง)`;
  }
}

// --- 4. Tab 2: 60 FPS Multi-Channel MQTT + Node-RED Analyzer ---
const analyzerCanvas = document.getElementById('analyzerCanvas');
const aCtx = analyzerCanvas ? analyzerCanvas.getContext('2d') : null;

let analyzerPaused = false;
let analyzerMode = 'rolling';
let analyzerZoom = 'macro';
let analyzerSpeed = 1.0;
let analyzerTime = 0;

let pubPulseTimer = 0;
let parsePulseTimer = 0;
let uiPushTimer = 0;
let downlinkTimer = 0;

function toggleAnalyzerPause() {
  analyzerPaused = !analyzerPaused;
  const btn = document.getElementById('btn-analyzer-pause');
  if (btn) {
    btn.innerHTML = analyzerPaused
      ? '<i class="fa-solid fa-play"></i> เล่นต่อ (Resume)'
      : '<i class="fa-solid fa-pause"></i> พักหน้าจอ (Freeze)';
    btn.style.color = analyzerPaused ? '#fde047' : '#93c5fd';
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
  ['macro', 'flow', 'packet'].forEach(z => {
    const el = document.getElementById(`btn-zoom-${z}`);
    if (el) el.classList.toggle('active', z === zoom);
  });
  playTone(zoom === 'macro' ? 560 : zoom === 'flow' ? 760 : 960, 0.04);
}

function setAnalyzerSpeed(spd) {
  analyzerSpeed = spd;
  const map = { 0.25: '025', 1.0: '1', 2.0: '2' };
  Object.keys(map).forEach(k => {
    const el = document.getElementById(`btn-speed-${map[k]}`);
    if (el) el.classList.toggle('active', parseFloat(k) === spd);
  });
  playTone(550 + spd * 180, 0.04);
}

function triggerPwmCmd() {
  downlinkTimer = 55;
  onDashboardPwmChange(Math.min(100, (simState.pwmPct + 25) % 125));
  const slider = document.getElementById('ui-pwm-slider');
  if (slider) slider.value = simState.pwmPct;
}

function getPubSignal(x, t) {
  if (pubPulseTimer > 30) return 1;
  return (t % 180) < 16 ? 1 : 0;
}

function getParseSignal(x, t) {
  if (parsePulseTimer > 18 && parsePulseTimer <= 46) return 1;
  const p = t % 180;
  return (p >= 18 && p < 34) ? 1 : 0;
}

function getUiPushSignal(x, t) {
  if (uiPushTimer > 6 && uiPushTimer <= 34) return 1;
  const p = t % 180;
  return (p >= 36 && p < 54) ? 1 : 0;
}

function getDownlinkSignal(x, t) {
  if (downlinkTimer > 10) return 1;
  return 0;
}

function drawLogicAnalyzer() {
  if (!aCtx || !analyzerCanvas) return;
  const w = analyzerCanvas.width;
  const h = analyzerCanvas.height;

  aCtx.fillStyle = '#030712';
  aCtx.fillRect(0, 0, w, h);

  let zoomFactor = 1.0;
  let gridSpacingX = 40;
  let timeLabel = 'Timebase: Macro';
  if (analyzerZoom === 'flow') {
    zoomFactor = 3.0;
    gridSpacingX = 50;
    timeLabel = 'Timebase: Publish → Parse (10ms/div)';
  } else if (analyzerZoom === 'packet') {
    zoomFactor = 7.5;
    gridSpacingX = 60;
    timeLabel = 'Timebase: Packet (1ms/div)';
  }

  aCtx.strokeStyle = 'rgba(56, 189, 248, 0.07)';
  aCtx.lineWidth = 1;
  for (let x = 0; x < w; x += gridSpacingX) {
    aCtx.beginPath(); aCtx.moveTo(x, 0); aCtx.lineTo(x, h); aCtx.stroke();
  }
  for (let y = 0; y < h; y += 45) {
    aCtx.beginPath(); aCtx.moveTo(0, y); aCtx.lineTo(w, y); aCtx.stroke();
  }

  aCtx.fillStyle = '#38bdf8';
  aCtx.font = 'bold 11px JetBrains Mono';
  aCtx.textAlign = 'right';
  aCtx.fillText(`[ ${timeLabel} | Speed: ${analyzerSpeed}x | Mode: ${analyzerMode.toUpperCase()} ]`, w - 16, 18);
  aCtx.textAlign = 'left';

  const chHeight = h / 4;
  const channels = [
    { name: 'CH1: ESP32 MQTT PUB (telemetry)', color: '#38bdf8', signal: getPubSignal },
    { name: 'CH2: Node-RED JSON -> Function', color: '#c084fc', signal: getParseSignal },
    { name: 'CH3: Dashboard WS Push (:1880/ui)', color: '#34d399', signal: getUiPushSignal },
    { name: 'CH4: Downlink Cmd (Relay / PWM)', color: '#fde047', signal: getDownlinkSignal }
  ];

  const startX = 260;
  const stepX = analyzerZoom === 'packet' ? 1 : 2;

  channels.forEach((ch, idx) => {
    const topY = idx * chHeight;
    const highY = topY + 20;
    const lowY = topY + chHeight - 16;

    // Channel divider
    aCtx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    aCtx.lineWidth = 1;
    aCtx.beginPath(); aCtx.moveTo(0, topY); aCtx.lineTo(w, topY); aCtx.stroke();

    // Dashed 1 (ACTIVE) & 0 (IDLE) Reference Baselines
    aCtx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    aCtx.setLineDash([2, 4]);
    aCtx.beginPath(); aCtx.moveTo(startX, highY); aCtx.lineTo(w, highY); aCtx.stroke();

    aCtx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
    aCtx.lineWidth = 1.3;
    aCtx.setLineDash([5, 4]);
    aCtx.beginPath(); aCtx.moveTo(startX, lowY); aCtx.lineTo(w, lowY); aCtx.stroke();
    aCtx.setLineDash([]);

    // Axis Labels 1 / 0
    aCtx.font = 'bold 9.5px JetBrains Mono';
    aCtx.textAlign = 'right';
    aCtx.fillStyle = 'rgba(203, 213, 225, 0.75)';
    aCtx.fillText('1', startX - 6, highY + 3);
    aCtx.fillStyle = '#cbd5e1';
    aCtx.fillText('0', startX - 6, lowY + 3);

    // Channel Name & Live State
    const endSampleTime = ((w - 1 - startX) / zoomFactor) + analyzerTime * 2 * analyzerSpeed;
    const latestLevel = ch.signal(w - 1, endSampleTime);
    aCtx.textAlign = 'left';
    aCtx.fillStyle = ch.color;
    aCtx.font = 'bold 11px JetBrains Mono';
    aCtx.fillText(ch.name, 12, topY + 22);
    aCtx.font = 'bold 10px JetBrains Mono';
    aCtx.fillStyle = latestLevel ? ch.color : '#64748b';
    aCtx.fillText(latestLevel ? '● ACTIVE (1)' : '○ IDLE   (0)', 12, topY + 44);

    // Shaded area fill down to 0 baseline
    aCtx.fillStyle = ch.color + '1a';
    aCtx.beginPath();
    aCtx.moveTo(startX, lowY);
    let fillPrevY = ch.signal(0, analyzerTime) ? highY : lowY;
    aCtx.lineTo(startX, fillPrevY);
    for (let x = startX; x < w; x += stepX) {
      const sampleTime = ((x - startX) / zoomFactor) + analyzerTime * 2 * analyzerSpeed;
      const level = ch.signal(x, sampleTime);
      const cy = level ? highY : lowY;
      if (cy !== fillPrevY) {
        aCtx.lineTo(x, fillPrevY);
        aCtx.lineTo(x, cy);
      } else {
        aCtx.lineTo(x, cy);
      }
      fillPrevY = cy;
    }
    aCtx.lineTo(w, lowY);
    aCtx.closePath();
    aCtx.fill();

    // Waveform
    aCtx.strokeStyle = ch.color;
    aCtx.lineWidth = 2;
    aCtx.shadowColor = ch.color;
    aCtx.shadowBlur = 5;
    aCtx.beginPath();
    let prevY = ch.signal(0, analyzerTime) ? highY : lowY;
    aCtx.moveTo(startX, prevY);
    for (let x = startX; x < w; x += stepX) {
      const sampleTime = ((x - startX) / zoomFactor) + analyzerTime * 2 * analyzerSpeed;
      const level = ch.signal(x, sampleTime);
      const cy = level ? highY : lowY;
      if (cy !== prevY) {
        aCtx.lineTo(x, prevY);
        aCtx.lineTo(x, cy);
      } else {
        aCtx.lineTo(x, cy);
      }
      prevY = cy;
    }
    aCtx.stroke();
    aCtx.shadowBlur = 0;
  });

  if (!analyzerPaused) {
    analyzerTime += 1;
    if (pubPulseTimer > 0) pubPulseTimer--;
    if (parsePulseTimer > 0) parsePulseTimer--;
    if (uiPushTimer > 0) uiPushTimer--;
    if (downlinkTimer > 0) downlinkTimer--;
  }
}

// --- 5. Tab 3: Live ESP32 <-> MQTT Broker <-> Node-RED Dashboard (/ui) ---
const simState = {
  temp: 29.5,
  hum: 62.0,
  soil: 48,
  relayOn: false,
  pwmPct: 0,
  espOnline: true,
  autoPublish: true,
  historyTemp: [],
  historyHum: []
};

for (let i = 0; i < 36; i++) {
  simState.historyTemp.push(29.5);
  simState.historyHum.push(62.0);
}

function logBroker(msg) {
  const el = document.getElementById('mqtt-broker-log');
  if (!el) return;
  const ts = new Date().toLocaleTimeString('th-TH');
  el.textContent += `\n[${ts}] ${msg}`;
  el.scrollTop = el.scrollHeight;
}

function clearBrokerLog() {
  const el = document.getElementById('mqtt-broker-log');
  if (el) el.textContent = '[BROKER] Log cleared.';
  playTone(500, 0.04);
}

function onEspSensorInput() {
  simState.temp = parseFloat(document.getElementById('esp-temp-slider')?.value || 29.5);
  simState.hum = parseFloat(document.getElementById('esp-hum-slider')?.value || 62);
  simState.soil = parseInt(document.getElementById('esp-soil-slider')?.value || 48, 10);

  const tL = document.getElementById('esp-temp-lbl');
  const hL = document.getElementById('esp-hum-lbl');
  const sL = document.getElementById('esp-soil-lbl');
  if (tL) tL.textContent = `${simState.temp.toFixed(1)} °C`;
  if (hL) hL.textContent = `${simState.hum.toFixed(1)} %`;
  if (sL) sL.textContent = `${simState.soil} %`;
}

function publishTelemetryNow() {
  if (!simState.espOnline) {
    logBroker('⚠️ ESP32 is OFFLINE (LWT Active) — cannot publish telemetry');
    playTone(300, 0.08);
    return;
  }

  pubPulseTimer = 50;
  parsePulseTimer = 50;
  uiPushTimer = 50;

  const payload = {
    temp: Number(simState.temp.toFixed(1)),
    hum: Number(simState.hum.toFixed(1)),
    soil: simState.soil,
    relay: simState.relayOn
  };
  logBroker(`PUB [lab14/farm/telemetry] QoS 0 → ${JSON.stringify(payload)}`);

  // Push to Node-RED Dashboard History
  simState.historyTemp.push(simState.temp);
  simState.historyHum.push(simState.hum);
  if (simState.historyTemp.length > 36) simState.historyTemp.shift();
  if (simState.historyHum.length > 36) simState.historyHum.shift();

  // Check Auto-Threshold Rule inside Node-RED Function Node
  const autoRule = document.getElementById('ui-auto-rule')?.checked;
  if (autoRule && simState.temp > 32 && !simState.relayOn) {
    simState.relayOn = true;
    downlinkTimer = 55;
    logBroker(`NODE-RED RULE (Temp > 32°C) → PUB [lab14/farm/cmd/relay] QoS 1 → "ON"`);
    playTone(980, 0.08);
  }

  updateDashboardWidgets();
  drawDashboardChart();
}

function toggleAutoPublish() {
  simState.autoPublish = !simState.autoPublish;
  const btn = document.getElementById('btn-auto-pub');
  if (btn) {
    btn.classList.toggle('active', simState.autoPublish);
    btn.innerHTML = simState.autoPublish
      ? '<i class="fa-solid fa-rotate"></i> Auto Publish: ON'
      : '<i class="fa-solid fa-pause"></i> Auto Publish: OFF';
  }
  playTone(720, 0.04);
}

function toggleEspOnline() {
  simState.espOnline = !simState.espOnline;
  const btn = document.getElementById('btn-lwt-toggle');
  const badge = document.getElementById('ui-device-badge');
  if (simState.espOnline) {
    if (btn) btn.innerHTML = '<i class="fa-solid fa-plug-circle-xmark"></i> จำลองหลุด (LWT)';
    if (badge) {
      badge.textContent = '● ESP32 ONLINE';
      badge.style.background = 'rgba(16,185,129,0.25)';
      badge.style.borderColor = '#34d399';
      badge.style.color = '#a7f3d0';
    }
    logBroker('PUB [lab14/farm/status] Retain=true → "ONLINE"');
    playTone(920, 0.07);
  } else {
    if (btn) btn.innerHTML = '<i class="fa-solid fa-plug-circle-check"></i> เชื่อมต่อ ESP32 กลับ';
    if (badge) {
      badge.textContent = '● ESP32 OFFLINE (LWT)';
      badge.style.background = 'rgba(244,63,94,0.25)';
      badge.style.borderColor = '#f43f5e';
      badge.style.color = '#fda4af';
    }
    logBroker('⚠️ BROKER LWT TRIGGERED [lab14/farm/status] → "OFFLINE"');
    playTone(280, 0.14, 'sawtooth');
  }
}

function toggleDashboardRelay() {
  simState.relayOn = !simState.relayOn;
  downlinkTimer = 55;
  const cmd = simState.relayOn ? 'ON' : 'OFF';
  logBroker(`DASHBOARD ui_switch → PUB [lab14/farm/cmd/relay] QoS 1 → "${cmd}"`);
  if (simState.espOnline) {
    logBroker(`ESP32 SUB [lab14/farm/cmd/relay] → GPIO 18 = ${simState.relayOn ? 'ACTIVE (ON)' : 'INACTIVE (OFF)'}`);
  }
  updateDashboardWidgets();
  playTone(simState.relayOn ? 880 : 460, 0.06);
}

function onDashboardPwmChange(val) {
  simState.pwmPct = parseInt(val, 10);
  const duty255 = Math.round((simState.pwmPct / 100) * 255);
  downlinkTimer = 45;
  const lbl = document.getElementById('ui-pwm-lbl');
  if (lbl) lbl.textContent = `${simState.pwmPct}%`;
  const espPwm = document.getElementById('esp-pwm-state');
  if (espPwm) espPwm.textContent = `${simState.pwmPct}% (Duty: ${duty255}/255)`;
  logBroker(`DASHBOARD ui_slider → PUB [lab14/farm/cmd/pwm] → "${duty255}"`);
  playTone(520 + simState.pwmPct * 4, 0.03);
}

function updateDashboardWidgets() {
  // Update Temp Gauge (0-50°C, arc length 220)
  const tempArc = document.getElementById('gauge-temp-arc');
  const tempText = document.getElementById('gauge-temp-text');
  const tempFrac = Math.max(0, Math.min(1, simState.temp / 50));
  if (tempArc) {
    tempArc.setAttribute('stroke-dashoffset', (220 * (1 - tempFrac)).toFixed(1));
    tempArc.setAttribute('stroke', simState.temp > 32 ? '#ef4444' : '#34d399');
  }
  if (tempText) tempText.textContent = `${simState.temp.toFixed(1)}°`;

  // Update Hum Gauge (0-100%, arc length 220)
  const humArc = document.getElementById('gauge-hum-arc');
  const humText = document.getElementById('gauge-hum-text');
  const humFrac = Math.max(0, Math.min(1, simState.hum / 100));
  if (humArc) humArc.setAttribute('stroke-dashoffset', (220 * (1 - humFrac)).toFixed(1));
  if (humText) humText.textContent = `${Math.round(simState.hum)}%`;

  // Alert Banner
  const banner = document.getElementById('ui-alert-banner');
  if (banner) {
    if (simState.temp > 32) {
      banner.style.background = 'rgba(244, 63, 94, 0.18)';
      banner.style.borderColor = '#f43f5e';
      banner.style.color = '#fda4af';
      banner.innerHTML = `🔥 แจ้งเตือนอุณหภูมิสูง (${simState.temp.toFixed(1)}°C &gt; 32°C) — Node-RED สั่งงานปั๊มน้ำ/พัดลมผ่าน MQTT!`;
    } else {
      banner.style.background = 'rgba(16, 185, 129, 0.14)';
      banner.style.borderColor = 'rgba(52, 211, 153, 0.35)';
      banner.style.color = '#6ee7b7';
      banner.innerHTML = `✅ สถานะปกติ — Temp: ${simState.temp.toFixed(1)}°C | Hum: ${simState.hum.toFixed(0)}% | Soil: ${simState.soil}%`;
    }
  }

  // Relay Switch UI & ESP32 Hardware Indicator
  const sw = document.getElementById('ui-relay-switch');
  const swLbl = document.getElementById('ui-relay-lbl');
  const espRel = document.getElementById('esp-relay-state');
  if (sw) sw.classList.toggle('on', simState.relayOn);
  if (swLbl) {
    swLbl.textContent = simState.relayOn ? 'ON' : 'OFF';
    swLbl.style.color = simState.relayOn ? '#34d399' : '#94a3b8';
  }
  if (espRel) {
    espRel.textContent = simState.relayOn ? '● ON (ACTIVE)' : '○ OFF (INACTIVE)';
    espRel.style.color = simState.relayOn ? '#34d399' : '#64748b';
  }
}

function drawDashboardChart() {
  const canvas = document.getElementById('dashChartCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const padL = 36, padR = 12, padT = 14, padB = 18;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  ctx.fillStyle = '#030712';
  ctx.fillRect(0, 0, w, h);

  // Horizontal grid + clear 0 reference baseline
  [100, 50, 0].forEach(val => {
    const y = padT + plotH - (val / 100) * plotH;
    const isZero = val === 0;
    ctx.strokeStyle = isZero ? 'rgba(148, 163, 184, 0.55)' : 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = isZero ? 1.4 : 1;
    ctx.setLineDash(isZero ? [5, 4] : []);
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = isZero ? '#cbd5e1' : '#64748b';
    ctx.font = 'bold 9px JetBrains Mono';
    ctx.textAlign = 'right';
    ctx.fillText(String(val), padL - 5, y + 3);
  });

  // Plot Humidity (Cyan)
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  simState.historyHum.forEach((v, i) => {
    const x = padL + (i / (simState.historyHum.length - 1)) * plotW;
    const y = padT + plotH - (v / 100) * plotH;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.stroke();

  // Plot Temperature (Red/Coral)
  ctx.strokeStyle = '#f87171';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  simState.historyTemp.forEach((v, i) => {
    const x = padL + (i / (simState.historyTemp.length - 1)) * plotW;
    const y = padT + plotH - (v / 100) * plotH;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.stroke();
}

function masterLoop() {
  drawLogicAnalyzer();
  requestAnimationFrame(masterLoop);
}

// --- 6. Tab 4: Template Code Viewer & VS Code Launch ---
const TEMPLATE_FILES = {
  flows: {
    title: 'vscode-wokwi-template/flows.json (Import เข้า Node-RED)',
    code: `[
  { "id": "tab_lab14", "type": "tab", "label": "LAB 14 MQTT Dashboard" },
  { "id": "broker_hive", "type": "mqtt-broker", "name": "HiveMQ Public", "broker": "broker.hivemq.com", "port": "1883" },
  {
    "id": "mqtt_in_tel", "type": "mqtt in", "z": "tab_lab14",
    "name": "ESP32 Telemetry", "topic": "lab14/farm/telemetry", "qos": "0",
    "broker": "broker_hive", "x": 140, "y": 120, "wires": [["json_parse"]]
  },
  {
    "id": "json_parse", "type": "json", "z": "tab_lab14",
    "name": "Parse JSON", "x": 330, "y": 120, "wires": [["fn_split"]]
  },
  {
    "id": "fn_split", "type": "function", "z": "tab_lab14",
    "name": "Split Temp & Hum",
    "func": "const t = { payload: msg.payload.temp, topic: 'Temp' };\\nconst h = { payload: msg.payload.hum, topic: 'Hum' };\\nconst autoCmd = msg.payload.temp > 32 ? { payload: 'ON' } : null;\\nreturn [t, h, autoCmd];",
    "outputs": 3, "x": 520, "y": 120, "wires": [["debug_temp"], ["debug_hum"], ["mqtt_out_relay"]]
  },
  { "id": "debug_temp", "type": "debug", "z": "tab_lab14", "name": "-> ui_gauge Temp", "x": 750, "y": 80, "wires": [] },
  { "id": "debug_hum", "type": "debug", "z": "tab_lab14", "name": "-> ui_gauge Hum", "x": 750, "y": 120, "wires": [] },
  {
    "id": "mqtt_out_relay", "type": "mqtt out", "z": "tab_lab14",
    "name": "Relay Control", "topic": "lab14/farm/cmd/relay", "qos": "1",
    "broker": "broker_hive", "x": 750, "y": 170, "wires": []
  }
]`
  },
  cpp: {
    title: 'vscode-wokwi-template/src/main.cpp (ESP32 Bidirectional MQTT)',
    code: `#include <Arduino.h>
#include <WiFi.h>
#include <PubSubClient.h>
#include <DHT.h>

#define DHTPIN 4
#define DHTTYPE DHT22
#define RELAY_PIN 18
#define PWM_PIN 2

const char* ssid = "Wokwi-GUEST";
const char* password = "";
const char* mqtt_server = "broker.hivemq.com";

WiFiClient espClient;
PubSubClient client(espClient);
DHT dht(DHTPIN, DHTTYPE);

void mqttCallback(char* topic, byte* payload, unsigned int length) {
  String msg;
  for (unsigned int i = 0; i < length; i++) msg += (char)payload[i];
  Serial.printf("RX [%s]: %s\\n", topic, msg.c_str());

  if (String(topic) == "lab14/farm/cmd/relay") {
    digitalWrite(RELAY_PIN, msg == "ON" ? HIGH : LOW);
  } else if (String(topic) == "lab14/farm/cmd/pwm") {
    analogWrite(PWM_PIN, constrain(msg.toInt(), 0, 255));
  }
}

void reconnect() {
  while (!client.connected()) {
    if (client.connect("ESP32_LAB14_Farm", "lab14/farm/status", 1, true, "OFFLINE")) {
      client.publish("lab14/farm/status", "ONLINE", true);
      client.subscribe("lab14/farm/cmd/#", 1);
    } else {
      delay(2000);
    }
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(RELAY_PIN, OUTPUT);
  pinMode(PWM_PIN, OUTPUT);
  dht.begin();
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) delay(300);
  client.setServer(mqtt_server, 1883);
  client.setCallback(mqttCallback);
}

void loop() {
  if (!client.connected()) reconnect();
  client.loop();

  static unsigned long lastPub = 0;
  if (millis() - lastPub > 2000) {
    lastPub = millis();
    float t = dht.readTemperature();
    float h = dht.readHumidity();
    if (isnan(t)) { t = 29.5; h = 62.0; }
    String json = "{\\"temp\\":" + String(t, 1) + ",\\"hum\\":" + String(h, 1) + "}";
    client.publish("lab14/farm/telemetry", json.c_str());
  }
}`
  },
  pio: {
    title: 'vscode-wokwi-template/platformio.ini',
    code: `[env:esp32dev]
platform = espressif32
board = esp32dev
framework = arduino
monitor_speed = 115200
lib_deps =
  knolleary/PubSubClient@^2.8
  adafruit/DHT sensor library@^1.4.6
  adafruit/Adafruit Unified Sensor@^1.1.14`
  },
  toml: {
    title: 'vscode-wokwi-template/wokwi.toml',
    code: `[wokwi]
version = 1
firmware = '.pio/build/esp32dev/firmware.bin'
elf = '.pio/build/esp32dev/firmware.elf'`
  }
};

let currentTemplateKey = 'flows';

function showTemplateFile(key) {
  currentTemplateKey = key;
  ['flows', 'cpp', 'pio', 'toml'].forEach(k => {
    const b = document.getElementById(`code-tab-${k}`);
    if (b) b.classList.toggle('active', k === key);
  });
  const t = TEMPLATE_FILES[key];
  const titleEl = document.getElementById('template-file-title');
  const viewEl = document.getElementById('template-code-view');
  if (titleEl) titleEl.textContent = t.title;
  if (viewEl) viewEl.textContent = t.code;
  playTone(680, 0.04);
}

function copyCurrentTemplateCode() {
  const txt = TEMPLATE_FILES[currentTemplateKey]?.code || '';
  navigator.clipboard.writeText(txt).then(() => {
    playTone(900, 0.05);
    alert('คัดลอกซอร์สโค้ดเรียบร้อยแล้ว!');
  });
}

function openProjectInVsCode() {
  const workspacePath = '/Users/allarmmac/myjob_folder/MyLaB/MCU_WebApps/mqtt_nodered_dashboard/vscode-wokwi-template';
  playTone(800, 0.05);
  window.location.href = `vscode://file${workspacePath}`;
  fetch('/api/open-vscode', { method: 'POST' }).catch(() => {});
}

// --- 7. Tab 5: 12-Question Quiz & Google Sheets (GAS) ---
const quizQuestions = [
  {
    q: '1. ในระบบบูรณาการ ESP32 + MQTT + Node-RED โหนดใดใน Node-RED ที่ใช้ "รับ" ข้อมูลเซนเซอร์จาก MQTT Broker?',
    options: ['mqtt in', 'mqtt out', 'http response', 'delay'],
    ans: 0,
    exp: 'โหนด mqtt in ทำหน้าที่ Subscribe หัวข้อ (Topic) จาก MQTT Broker เพื่อรับข้อมูลเข้าสู่ Flow ของ Node-RED'
  },
  {
    q: '2. เมื่อ ESP32 ส่งข้อมูลเป็นสตริง JSON เช่น {"temp":30.5,"hum":60} เข้ามาใน Node-RED ควรต่อโหนดใดถัดจาก mqtt in เพื่อให้เข้าถึง msg.payload.temp ได้ทันที?',
    options: ['โหนด json (JSON Parser)', 'โหนด delay', 'โหนด csv', 'โหนด tcp out'],
    ans: 0,
    exp: 'โหนด json จะแปลงสตริง JSON ให้เป็น JavaScript Object เพื่อให้โหนด Function หรือ Dashboard อ่านค่า msg.payload.temp ได้โดยตรง'
  },
  {
    q: '3. หากต้องการให้โหนด Function ใน Node-RED แยกค่าอุณหภูมิและความชื้นออกไปแสดงผลบน ui_gauge 2 ตัวพร้อมกัน ต้องเขียนคำสั่ง return อย่างไร?',
    options: ['return [msgTemp, msgHum]; (กำหนด Outputs = 2)', 'return msgTemp + msgHum;', 'console.log(msgTemp);', 'exit(0);'],
    ans: 0,
    exp: 'โหนด Function รองรับหลายพอร์ตเอาต์พุตโดยส่งคืนเป็น Array เช่น return [msg1, msg2]; ตามจำนวน Outputs ที่ตั้งไว้'
  },
  {
    q: '4. URL มาตรฐานสำหรับเปิดดูหน้าเว็บ Dashboard ที่สร้างด้วย Node-RED Dashboard บนเครื่อง Local คือข้อใด?',
    options: ['http://localhost:1880/ui', 'http://localhost:1883/mqtt', 'http://localhost:22/ssh', 'http://localhost:80/admin'],
    ans: 0,
    exp: 'หน้า Editor อยู่ที่ :1880/ ส่วนหน้าแสดงผล Dashboard อยู่ที่ :1880/ui (หรือ /dashboard ใน Dashboard 2.0)'
  },
  {
    q: '5. ในการสั่งเปิด-ปิดรีเลย์บน ESP32 จากหน้า Node-RED Dashboard ควรเชื่อมต่อโหนดตามลำดับใด?',
    options: ['ui_switch → mqtt out (Topic คำสั่ง) → Broker → ESP32 Subscribe', 'ui_gauge → mqtt in → ESP32', 'debug → inject → ui_chart', 'mqtt in → ui_text'],
    ans: 0,
    exp: 'เมื่อผู้ใช้กดปุ่ม ui_switch บน Dashboard จะส่ง payload ON/OFF ออกทางโหนด mqtt out ผ่าน Broker ไปยัง ESP32 ที่ Subscribe รออยู่'
  },
  {
    q: '6. เหตุใดจึงไม่ควรใช้ Topic เดียวกันทั้งการส่งค่าเซนเซอร์ (ESP32 → Node-RED) และคำสั่งควบคุม (Node-RED → ESP32)?',
    options: ['อาจเกิดลูปการรับส่งซ้ำไม่รู้จบ (Feedback Loop) และแยกชนิดข้อมูลลำบาก', 'เพราะ MQTT จำกัดความยาว Topic ไม่เกิน 3 ตัวอักษร', 'เพราะ Node-RED รองรับได้แค่ 1 Topic ต่อโปรเจกต์', 'เพราะ ESP32 ส่งได้เฉพาะตัวเลขฐานสอง'],
    ans: 0,
    exp: 'การแยก Topic เช่น lab14/farm/telemetry สำหรับขาขึ้น และ lab14/farm/cmd/relay สำหรับขาลง ช่วยป้องกัน Message Loop และจัดการสิทธิ์ได้ง่าย'
  },
  {
    q: '7. สำหรับคำสั่งควบคุมรีเลย์ปั๊มน้ำ (lab14/farm/cmd/relay) ควรเลือกใช้ระดับ MQTT QoS ใดจึงเหมาะสมที่สุด?',
    options: ['QoS 1 (At Least Once) เพื่อยืนยันว่าคำสั่งไปถึง ESP32 แน่นอน', 'QoS -1', 'ไม่ต้องเชื่อมต่อ Broker', 'ส่งแบบ Broadcast UDP'],
    ans: 0,
    exp: 'QoS 1 มีแพ็กเก็ต PUBACK ยืนยันการส่งถึงปลายทาง เหมาะกับคำสั่งควบคุมอุปกรณ์ที่สำคัญอย่างรีเลย์'
  },
  {
    q: '8. ฟีเจอร์ใดของ MQTT ที่ช่วยให้หน้า Node-RED Dashboard ทราบได้ทันทีเมื่อบอร์ด ESP32 ไฟดับหรือเน็ตหลุดกะทันหัน?',
    options: ['LWT (Last Will and Testament) คู่กับ Retain Flag', 'PWM Duty Cycle', 'I2C Pull-Up Resistor', 'HTML CSS Flexbox'],
    ans: 0,
    exp: 'เมื่อ ESP32 หลุดการเชื่อมต่อผิดปกติ Broker จะส่งข้อความ LWT เช่น "OFFLINE" ไปยัง Topic status ให้ Dashboard อัปเดตสถานะทันที'
  },
  {
    q: '9. วิดเจ็ตใดของ Node-RED Dashboard ที่เหมาะกับการแสดงแนวโน้มอุณหภูมิย้อนหลังแบบกราฟเส้น Real-Time?',
    options: ['ui_chart', 'ui_button', 'ui_dropdown', 'ui_audio'],
    ans: 0,
    exp: 'ui_chart ใช้พล็อตกราฟเส้นหรือกราฟแท่งแบบ Real-Time พร้อมเก็บประวัติข้อมูลย้อนหลังตามช่วงเวลาได้'
  },
  {
    q: '10. หากต้องการปรับความเร็วพัดลม PWM (0–255) บน ESP32 จากหน้า Dashboard ควรใช้วิดเจ็ตใด?',
    options: ['ui_slider', 'ui_led', 'ui_toast', 'ui_text'],
    ans: 0,
    exp: 'ui_slider ให้ผู้ใช้เลื่อนปรับค่าตัวเลขต่อเนื่อง (เช่น 0–255) แล้วส่งออกทาง mqtt out ไปยัง ESP32'
  },
  {
    q: '11. ในโค้ด ESP32 (PubSubClient) หากต้องการรับทุกคำสั่งย่อยภายใต้ lab14/farm/cmd/ (ทั้ง relay และ pwm) ด้วยการ Subscribe ครั้งเดียว ควรใช้ Wildcard ใด?',
    options: ['lab14/farm/cmd/#', 'lab14/farm/cmd/*', 'lab14/farm/cmd/?', 'lab14/farm/cmd/$'],
    ans: 0,
    exp: 'เครื่องหมาย # คือ Multi-level Wildcard ในโปรโตคอล MQTT ใช้รับทุกหัวข้อย่อยภายใต้พาธที่กำหนด'
  },
  {
    q: '12. หลังจากแก้ไขโหนดหรือสร้างวิดเจ็ตใหม่ในหน้า Node-RED Editor แล้ว ต้องกดปุ่มใดเพื่อให้หน้า Dashboard (/ui) อัปเดตการทำงานจริง?',
    options: ['ปุ่ม Deploy สีแดงมุมขวาบน', 'ปุ่ม Shutdown เครื่อง', 'ปุ่ม Clear Cache เบราว์เซอร์', 'ปุ่ม Reset Wi-Fi Router'],
    ans: 0,
    exp: 'การเปลี่ยนแปลงในหน้า Editor จะยังไม่ทำงานจริงจนกว่าจะกดปุ่ม Deploy เพื่อบันทึกและรีโหลด flows.json บน Node-RED Runtime'
  }
];

let studentAnswers = {};
let currentTestType = 'pre';
let currentQrTestType = 'pre';

function setTestType(type) {
  currentTestType = type;
  const bPre = document.getElementById('tab5-btn-pre');
  const bPost = document.getElementById('tab5-btn-post');
  if (bPre && bPost) {
    bPre.className = type === 'pre' ? 'btn-sm-tool yellow' : 'btn-sm-tool';
    bPost.className = type === 'post' ? 'btn-sm-tool purple' : 'btn-sm-tool';
    bPre.style.flex = '1'; bPre.style.justifyContent = 'center';
    bPost.style.flex = '1'; bPost.style.justifyContent = 'center';
  }
  playTone(720, 0.04);
}

function renderQuiz() {
  const container = document.getElementById('quiz-container');
  if (!container) return;
  container.innerHTML = '';
  quizQuestions.forEach((item, qIdx) => {
    const div = document.createElement('div');
    div.className = 'quiz-item';
    const optsHtml = item.options.map((opt, oIdx) => `
      <label class="quiz-option" id="q-${qIdx}-opt-${oIdx}" onclick="selectAnswer(${qIdx}, ${oIdx})">
        <input type="radio" name="q-${qIdx}" value="${oIdx}" ${studentAnswers[qIdx] === oIdx ? 'checked' : ''}>
        <span>${opt}</span>
      </label>
    `).join('');
    div.innerHTML = `
      <div style="font-size:0.88rem;font-weight:600;color:#f8fafc;margin-bottom:0.35rem;">${item.q}</div>
      ${optsHtml}
      <div id="q-exp-${qIdx}" style="display:none;margin-top:0.55rem;padding:0.55rem 0.75rem;border-radius:7px;background:rgba(56,189,248,0.1);border-left:3px solid #38bdf8;font-size:0.78rem;color:#cbd5e1;"></div>
    `;
    container.appendChild(div);
  });
}

function selectAnswer(qIdx, oIdx) {
  studentAnswers[qIdx] = oIdx;
  playTone(660, 0.03);
}

function evaluateQuiz() {
  let score = 0;
  quizQuestions.forEach((item, qIdx) => {
    const chosen = studentAnswers[qIdx];
    const expEl = document.getElementById(`q-exp-${qIdx}`);
    item.options.forEach((_, oIdx) => {
      const optEl = document.getElementById(`q-${qIdx}-opt-${oIdx}`);
      if (!optEl) return;
      optEl.classList.remove('correct', 'wrong');
      if (oIdx === item.ans) optEl.classList.add('correct');
      else if (chosen === oIdx) optEl.classList.add('wrong');
    });
    if (chosen === item.ans) score++;
    if (expEl) {
      expEl.style.display = 'block';
      expEl.innerHTML = `<strong>เฉลย:</strong> ${item.exp}`;
    }
  });
  const badge = document.getElementById('quiz-score-badge');
  if (badge) badge.textContent = `คะแนน: ${score} / ${quizQuestions.length}`;
  playTone(score >= 9 ? 1040 : 520, 0.12);
  return score;
}

function resetQuiz() {
  studentAnswers = {};
  renderQuiz();
  const badge = document.getElementById('quiz-score-badge');
  if (badge) badge.textContent = `คะแนน: 0 / ${quizQuestions.length}`;
  playTone(500, 0.05);
}

// --- 8. Google Sheets (GAS) & QR Code Modal ---
function testGasConnection() {
  const url = document.getElementById('sheets-url')?.value.trim();
  const statusMsg = document.getElementById('sheets-status-msg');
  if (!url) { alert('กรุณากรอก Google Sheets Web App URL (GAS) ก่อนทดสอบ'); return; }
  localStorage.setItem('mcu_gas_url', url);
  if (statusMsg) {
    statusMsg.style.display = 'block';
    statusMsg.style.background = 'rgba(56, 189, 248, 0.15)';
    statusMsg.style.color = '#38bdf8';
    statusMsg.textContent = '⏳ กำลังส่งสัญญาณ Ping ทดสอบการเชื่อมต่อ...';
  }
  fetch(url, {
    method: 'POST', mode: 'no-cors',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'ping' })
  })
    .then(() => {
      if (statusMsg) {
        statusMsg.style.background = 'rgba(16, 185, 129, 0.2)';
        statusMsg.style.color = '#34d399';
        statusMsg.textContent = '✓ ส่งคำขอ Ping ไปยัง GAS Web App สำเร็จ พร้อมรับคะแนน!';
      }
      playTone(960, 0.08);
    })
    .catch(err => {
      if (statusMsg) {
        statusMsg.style.background = 'rgba(244, 63, 94, 0.2)';
        statusMsg.style.color = '#fb7185';
        statusMsg.textContent = '❌ เชื่อมต่อไม่สำเร็จ: ' + err.message;
      }
      playTone(320, 0.1);
    });
}

function getShareUrl(testType) {
  const gasUrl = document.getElementById('sheets-url')?.value.trim();
  const base = window.location.origin + window.location.pathname;
  let shareUrl = `${base}?testType=${testType || currentTestType}`;
  if (gasUrl) shareUrl += `&gas=${encodeURIComponent(gasUrl)}`;
  return shareUrl;
}

function copyStudentShareLink() {
  const url = getShareUrl(currentQrTestType);
  navigator.clipboard.writeText(url).then(() => {
    playTone(920, 0.05);
    alert('คัดลอกลิงก์สำหรับนักศึกษาเรียบร้อยแล้ว!\n' + url);
  });
}

function openQrCodeModal() {
  const modal = document.getElementById('qr-modal');
  if (modal) modal.classList.add('show');
  selectQrTestType(currentTestType);
  playTone(820, 0.05);
}

function closeQrCodeModal() {
  const modal = document.getElementById('qr-modal');
  if (modal) modal.classList.remove('show');
  playTone(540, 0.04);
}

function selectQrTestType(type) {
  currentQrTestType = type;
  const btnPre = document.getElementById('qr-btn-pretest');
  const btnPost = document.getElementById('qr-btn-posttest');
  if (btnPre && btnPost) {
    if (type === 'pre') {
      btnPre.style.border = '1px solid #eab308';
      btnPre.style.background = 'rgba(234,179,8,0.25)';
      btnPre.style.color = '#fde047';
      btnPost.style.border = '1px solid rgba(255,255,255,0.1)';
      btnPost.style.background = 'transparent';
      btnPost.style.color = '#94a3b8';
    } else {
      btnPost.style.border = '1px solid #a855f7';
      btnPost.style.background = 'rgba(168,85,247,0.25)';
      btnPost.style.color = '#d8b4fe';
      btnPre.style.border = '1px solid rgba(255,255,255,0.1)';
      btnPre.style.background = 'transparent';
      btnPre.style.color = '#94a3b8';
    }
  }
  const shareUrl = getShareUrl(type);
  const urlText = document.getElementById('qr-share-url-text');
  if (urlText) urlText.textContent = shareUrl;

  const qrImg = document.getElementById('qr-image');
  const qrLoading = document.getElementById('qr-loading');
  if (qrImg) {
    if (qrLoading) qrLoading.style.display = 'flex';
    qrImg.style.display = 'none';
    qrImg.onload = () => {
      if (qrLoading) qrLoading.style.display = 'none';
      qrImg.style.display = 'block';
    };
    qrImg.onerror = () => {
      qrImg.src = `https://quickchart.io/qr?size=260&text=${encodeURIComponent(shareUrl)}`;
    };
    qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=10&data=${encodeURIComponent(shareUrl)}`;
  }
}

function submitQuizToSheets() {
  const studentId = document.getElementById('student-id')?.value.trim();
  const studentName = document.getElementById('student-name')?.value.trim();
  const studentClass = document.getElementById('student-class')?.value.trim() || '-';
  const sheetsUrl = document.getElementById('sheets-url')?.value.trim();
  const statusMsg = document.getElementById('sheets-status-msg');

  if (!studentId || !studentName) {
    alert('กรุณากรอกรหัสประจำตัวและชื่อ-นามสกุลนักศึกษา');
    return;
  }
  const score = evaluateQuiz();
  const total = quizQuestions.length;

  localStorage.setItem('mcu_student_id', studentId);
  localStorage.setItem('mcu_student_name', studentName);
  localStorage.setItem('mcu_student_class', studentClass);
  if (sheetsUrl) localStorage.setItem('mcu_gas_url', sheetsUrl);

  addScoreToHistory(studentId, studentName, score, total);

  if (!sheetsUrl) {
    if (statusMsg) {
      statusMsg.style.display = 'block';
      statusMsg.style.background = 'rgba(234, 179, 8, 0.18)';
      statusMsg.style.color = '#fde047';
      statusMsg.textContent = `บันทึกในตารางเซสชันแล้ว (${score}/${total}) — กรอก GAS URL หากต้องการส่งขึ้น Google Sheets`;
    }
    return;
  }

  const payload = {
    labId: 'mqtt_nodered_dashboard',
    labName: 'LAB 14: ESP32 MQTT + Node-RED Dashboard',
    testType: currentTestType,
    studentId, studentName, studentClass, score, total,
    answers: studentAnswers,
    userAgent: navigator.userAgent
  };

  fetch(sheetsUrl, {
    method: 'POST', mode: 'no-cors',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
    .then(() => {
      if (statusMsg) {
        statusMsg.style.display = 'block';
        statusMsg.style.background = 'rgba(16, 185, 129, 0.2)';
        statusMsg.style.color = '#34d399';
        statusMsg.textContent = `✓ บันทึกคะแนน (${score}/${total} • ${currentTestType.toUpperCase()}) เข้า Google Sheets สำเร็จ!`;
      }
      playTone(1100, 0.14);
    })
    .catch(err => {
      if (statusMsg) {
        statusMsg.style.display = 'block';
        statusMsg.style.background = 'rgba(244, 63, 94, 0.2)';
        statusMsg.style.color = '#fb7185';
        statusMsg.textContent = '❌ ส่งคะแนนล้มเหลว: ' + err.message;
      }
      playTone(340, 0.1);
    });
}

function addScoreToHistory(id, name, score, total) {
  const tbody = document.getElementById('history-tbody');
  if (!tbody) return;
  if (tbody.innerHTML.includes('ยังไม่มีประวัติ')) tbody.innerHTML = '';
  const tr = document.createElement('tr');
  tr.style.borderBottom = '1px solid rgba(255,255,255,0.06)';
  tr.innerHTML = `
    <td style="padding:5px 6px;color:#94a3b8;">${new Date().toLocaleTimeString('th-TH')}</td>
    <td style="padding:5px 6px;color:#38bdf8;font-family:var(--font-code);">${id}</td>
    <td style="padding:5px 6px;color:#f8fafc;">${name}</td>
    <td style="padding:5px 6px;color:#34d399;font-weight:700;">${score}/${total}</td>
  `;
  tbody.prepend(tr);
}

function copyCodeGsContent() {
  fetch('./Code.gs')
    .then(r => r.text())
    .then(code => navigator.clipboard.writeText(code))
    .then(() => {
      playTone(880, 0.05);
      alert('คัดลอกซอร์สโค้ด Code.gs เรียบร้อยแล้ว!');
    })
    .catch(() => window.open('./Code.gs', '_blank'));
}

// --- 9. Initialization ---
window.addEventListener('DOMContentLoaded', () => {
  runJsonSplitterPlayground();
  showTemplateFile('flows');
  renderQuiz();
  updateDashboardWidgets();
  drawDashboardChart();

  const urlParams = new URLSearchParams(window.location.search);
  const gasParam = urlParams.get('gas');
  const testTypeParam = urlParams.get('testType');
  if (testTypeParam === 'pre' || testTypeParam === 'post') setTestType(testTypeParam);

  const sheetsInput = document.getElementById('sheets-url');
  if (sheetsInput) {
    if (gasParam) sheetsInput.value = decodeURIComponent(gasParam);
    else if (localStorage.getItem('mcu_gas_url')) sheetsInput.value = localStorage.getItem('mcu_gas_url');
  }

  ['student-id', 'student-name', 'student-class'].forEach((id, i) => {
    const key = ['mcu_student_id', 'mcu_student_name', 'mcu_student_class'][i];
    const el = document.getElementById(id);
    if (el && localStorage.getItem(key)) el.value = localStorage.getItem(key);
  });

  // Periodic Auto-Publish Telemetry every 2 seconds
  setInterval(() => {
    if (simState.autoPublish && simState.espOnline) {
      publishTelemetryNow();
    }
  }, 2000);

  requestAnimationFrame(masterLoop);
});
