/**
 * ==============================================================================
 * ESP32 Smart Farm: Sensor & Display Interactive Engine (app.js)
 * LAB 07: DHT22, Soil Moisture, Button, Relay & OLED SSD1306
 * Standard 60 FPS Canvas Physics, Multi-Channel Logic Analyzer, Audio Synth & GAS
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

// --- Tab 1: Soil Moisture Calibration Playground ---
function updateSoilCal() {
  const dry = parseInt(document.getElementById('cal-dry-slider')?.value || 3500);
  const wet = parseInt(document.getElementById('cal-wet-slider')?.value || 1200);
  const raw = parseInt(document.getElementById('cal-raw-slider')?.value || 2350);

  document.getElementById('cal-dry-val').textContent = dry;
  document.getElementById('cal-wet-val').textContent = wet;
  document.getElementById('cal-raw-val').textContent = raw;

  // Voltage: ADC * 3.3 / 4095
  const volt = ((raw * 3.3) / 4095).toFixed(2);
  document.getElementById('cal-volt').textContent = volt + ' V';

  // Constrain & Map (Dry = High ADC = 0%, Wet = Low ADC = 100%)
  const clamped = Math.max(wet, Math.min(dry, raw));
  const percent = Math.round(((dry - clamped) / (dry - wet)) * 100);
  const boundedPct = Math.max(0, Math.min(100, percent));
  document.getElementById('cal-percent').textContent = boundedPct + ' %';

  let statusText = 'ความชื้นปานกลาง';
  let statusColor = '#34d399';
  let pumpText = 'OFF (หยุด)';
  let pumpColor = '#64748b';

  if (boundedPct < 25) {
    statusText = 'ดินแห้งแล้งมาก (Dry)';
    statusColor = '#f43f5e';
    pumpText = 'ON (สั่งรดน้ำทันที!)';
    pumpColor = '#34d399';
  } else if (boundedPct < 40) {
    statusText = 'เริ่มแห้ง (Needs Water)';
    statusColor = '#f59e0b';
    pumpText = 'ON (สั่งรดน้ำ)';
    pumpColor = '#34d399';
  } else if (boundedPct > 80) {
    statusText = 'น้ำแฉะมาก (Waterlogged)';
    statusColor = '#38bdf8';
    pumpText = 'OFF (ห้ามรดน้ำ)';
    pumpColor = '#f43f5e';
  }

  const statusEl = document.getElementById('cal-status');
  const pumpEl = document.getElementById('cal-pump');
  if (statusEl) {
    statusEl.textContent = statusText;
    statusEl.style.color = statusColor;
  }
  if (pumpEl) {
    pumpEl.textContent = pumpText;
    pumpEl.style.color = pumpColor;
  }
}

// --- Tab 2: Multi-Channel Real-Time Logic Analyzer (60 FPS) ---
const analyzerCanvas = document.getElementById('analyzerCanvas');
const aCtx = analyzerCanvas ? analyzerCanvas.getContext('2d') : null;

let analyzerPaused = false;
let analyzerMode = 'rolling'; // 'rolling' or 'sweep'
let analyzerZoom = 'macro';   // 'macro', 'frame', 'bit'
let analyzerSpeed = 1.0;
let analyzerTime = 0;

// Channels: CH1=DHT (4), CH2=BTN (15), CH3=RELAY (18), CH4=I2C SDA (21)
let simManualBtnPulse = false;
let simManualBtnTimer = 0;
let simManualRelayPulse = false;
let simManualRelayTimer = 0;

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
  ['macro', 'frame', 'bit'].forEach(z => {
    const el = document.getElementById(`btn-zoom-${z}`);
    if (el) el.classList.toggle('active', z === zoom);
  });
  playTone(zoom === 'macro' ? 550 : zoom === 'frame' ? 750 : 950, 0.05);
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

function triggerButtonPulse() {
  simManualBtnPulse = true;
  simManualBtnTimer = 60; // frames
  playTone(520, 0.06);
}

function triggerRelayPulse() {
  simManualRelayPulse = !simManualRelayPulse;
  playTone(simManualRelayPulse ? 1200 : 400, 0.08);
}

function drawLogicAnalyzer() {
  if (!aCtx || !analyzerCanvas) return;

  const w = analyzerCanvas.width;
  const h = analyzerCanvas.height;

  // Background
  aCtx.fillStyle = '#030712';
  aCtx.fillRect(0, 0, w, h);

  // Zoom scaling & Grid settings
  let zoomFactor = 1.0;
  let gridSpacingX = 40;
  let timeLabel = 'Timebase: Macro (เต็มเฟรม)';
  if (analyzerZoom === 'frame') {
    zoomFactor = 3.5;
    gridSpacingX = 50;
    timeLabel = 'Timebase: Frame (10ms/div)';
  } else if (analyzerZoom === 'bit') {
    zoomFactor = 10.0;
    gridSpacingX = 60;
    timeLabel = 'Timebase: Bit (100µs/div)';
  }

  // Grid
  aCtx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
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

  // Header Status Bar on Canvas
  aCtx.fillStyle = '#38bdf8';
  aCtx.font = 'bold 11px JetBrains Mono';
  aCtx.textAlign = 'right';
  aCtx.fillText(`[ ${timeLabel} | สปีด: ${analyzerSpeed}x | โหมด: ${analyzerMode.toUpperCase()} ]`, w - 16, 20);
  aCtx.textAlign = 'left';

  // 4 Channel Rows
  const chHeight = h / 4;
  const channels = [
    { name: 'CH1: DHT22 (GPIO 4)', color: '#f59e0b', signal: getDhtSignal },
    { name: 'CH2: BTN SW1 (GPIO 15)', color: '#34d399', signal: getBtnSignal },
    { name: 'CH3: RELAY IN (GPIO 18)', color: '#ec4899', signal: getRelaySignal },
    { name: 'CH4: I2C SDA (GPIO 21)', color: '#06b6d4', signal: getI2cSignal }
  ];

  channels.forEach((ch, idx) => {
    const topY = idx * chHeight;
    const midY = topY + chHeight / 2;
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

    const startX = 165;
    const stepX = (analyzerZoom === 'bit') ? 1 : 2;

    // Reference Guide Lines: HIGH (1 / 3.3V) & 0V Baseline (LOW / 0)
    aCtx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    aCtx.lineWidth = 1;
    aCtx.setLineDash([2, 4]);
    aCtx.beginPath(); aCtx.moveTo(startX, highY); aCtx.lineTo(w, highY); aCtx.stroke();

    aCtx.strokeStyle = 'rgba(148, 163, 184, 0.52)';
    aCtx.lineWidth = 1.3;
    aCtx.setLineDash([5, 4]);
    aCtx.beginPath(); aCtx.moveTo(startX, lowY); aCtx.lineTo(w, lowY); aCtx.stroke();
    aCtx.setLineDash([]);

    // Left Axis Level Labels (1 / 0V)
    aCtx.font = 'bold 9.5px JetBrains Mono';
    aCtx.textAlign = 'right';
    aCtx.fillStyle = 'rgba(203, 213, 225, 0.75)';
    aCtx.fillText('1', startX - 6, highY + 3);
    aCtx.fillStyle = '#cbd5e1';
    aCtx.fillText('0V', startX - 6, lowY + 3);

    // Current live state label on right edge sample
    const endSampleTime = ((w - 1 - startX) / zoomFactor) + analyzerTime * 2 * analyzerSpeed;
    const latestLevel = ch.signal(w - 1, endSampleTime);
    aCtx.textAlign = 'left';
    aCtx.font = 'bold 10px JetBrains Mono';
    aCtx.fillStyle = latestLevel ? ch.color : '#64748b';
    aCtx.fillText(latestLevel ? '● HIGH (3.3V)' : '○ LOW  (0.0V)', 12, topY + 42);

    // Shaded area fill under HIGH pulses down to 0V baseline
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
    if (simManualBtnTimer > 0) simManualBtnTimer--;
    else simManualBtnPulse = false;
  }
}

// Waveform Generators
function getDhtSignal(x, t) {
  // Periodically send 40-bit frame (every 300 t)
  const cycle = Math.floor(t / 250);
  const phase = t % 250;
  if (phase < 15) return 0; // Host Start (LOW)
  if (phase < 25) return 1; // Pull up
  if (phase < 35) return 0; // Sensor ACK LOW
  if (phase < 45) return 1; // Sensor ACK HIGH
  if (phase < 200) {
    // 40 bits stream
    const bitIndex = Math.floor((phase - 45) / 3.8);
    const sub = (phase - 45) % 3.8;
    if (sub < 1.2) return 0; // 50µs LOW
    // Alternating high width (0=28µs, 1=70µs)
    return ((bitIndex + cycle) % 2 === 0) ? (sub < 2.0 ? 1 : 0) : 1;
  }
  return 1; // Idle HIGH
}

function getBtnSignal(x, t) {
  if (simManualBtnPulse) {
    // Show contact bounce on press
    if (simManualBtnTimer > 45) {
      return (Math.sin(t * 1.5) > 0) ? 1 : 0; // Jitter
    }
    return 0; // Steady Active-LOW
  }
  // Idle HIGH (Internal pull-up)
  return 1;
}

function getRelaySignal(x, t) {
  // Active-LOW sinking drive: LOW when ON, HIGH when OFF
  if (simManualRelayPulse || simPumpState) {
    return 0; // LOW = Sinking / Energized
  }
  return 1; // HIGH = Sinking OFF / De-energized
}

function getI2cSignal(x, t) {
  // I2C bursts every 180 t
  const phase = t % 180;
  if (phase < 80) {
    // Clock/Data transitions
    const bit = Math.floor(phase / 4);
    if (phase % 4 < 2) return 1;
    return (bit % 3 === 0) ? 0 : 1;
  }
  return 1; // Idle HIGH
}

// --- Tab 3: Closed-Loop Smart Farm Physics Simulator (60 FPS) ---
const plantCanvas = document.getElementById('plantCanvas');
const pCtx = plantCanvas ? plantCanvas.getContext('2d') : null;

const oledCanvas = document.getElementById('oledCanvas');
const oCtx = oledCanvas ? oledCanvas.getContext('2d') : null;

// System Variables
let simTemp = 28.5;
let simHumi = 65;
let simSoil = 35;
let simThreshold = 40;
let simAutoMode = true;
let simPumpState = false;
let simWaterDroplets = [];
let simPlantHealth = 1.0; // 0 (wilted) to 1 (healthy)

function onSensorParamChange() {
  simTemp = parseFloat(document.getElementById('slider-temp')?.value || 28.5);
  simHumi = parseInt(document.getElementById('slider-humi')?.value || 65);
  simSoil = parseInt(document.getElementById('slider-soil')?.value || 35);
  simThreshold = parseInt(document.getElementById('slider-thresh')?.value || 40);

  document.getElementById('val-temp').textContent = simTemp.toFixed(1) + ' °C';
  document.getElementById('val-humi').textContent = simHumi + ' %RH';
  document.getElementById('val-soil').textContent = simSoil + ' %';
  document.getElementById('val-thresh').textContent = simThreshold + ' %';
  document.getElementById('sim-th-text').textContent = simThreshold + ' %';

  updateClosedLoopLogic();
}

function updateClosedLoopLogic() {
  if (simAutoMode) {
    if (simSoil < simThreshold) {
      if (!simPumpState) {
        simPumpState = true;
        playTone(950, 0.12, 'square', 0.05); // Relay Click
      }
    } else {
      if (simPumpState) {
        simPumpState = false;
        playTone(400, 0.08, 'square', 0.04);
      }
    }
  }

  // Update UI Elements
  const pumpBadge = document.getElementById('sim-pump-badge');
  const relayStatus = document.getElementById('sim-relay-status');
  const ledStatus = document.getElementById('sim-led-status');

  if (pumpBadge) {
    pumpBadge.textContent = simPumpState ? 'ปั๊ม: เปิดทำงาน (PUMPING)' : 'ปั๊ม: ปิด (STOPPED)';
    pumpBadge.style.background = simPumpState ? 'rgba(16, 185, 129, 0.2)' : 'rgba(244, 63, 94, 0.15)';
    pumpBadge.style.borderColor = simPumpState ? '#10b981' : '#f43f5e';
    pumpBadge.style.color = simPumpState ? '#34d399' : '#fb7185';
  }
  if (relayStatus) {
    relayStatus.textContent = simPumpState ? 'ON (Sinking LOW - 0V)' : 'OFF (Sinking HIGH - 3.3V)';
    relayStatus.style.color = simPumpState ? '#34d399' : '#cbd5e1';
  }
  if (ledStatus) {
    ledStatus.textContent = simPumpState ? 'ติดสว่าง (Green ON)' : 'ดับ (Off)';
    ledStatus.style.color = simPumpState ? '#34d399' : '#f43f5e';
  }
}

function toggleSimMode() {
  simAutoMode = !simAutoMode;
  const modeText = document.getElementById('sim-mode-text');
  if (modeText) {
    modeText.textContent = simAutoMode ? 'AUTO (อัตโนมัติ)' : 'MANUAL (ควบคุมเอง)';
    modeText.style.color = simAutoMode ? '#38bdf8' : '#c084fc';
  }
  playTone(simAutoMode ? 880 : 660, 0.08);
  updateClosedLoopLogic();
}

let btnPressTimer = null;
let btnPressStart = 0;

function onButtonPressDown() {
  btnPressStart = Date.now();
  triggerButtonPulse();
  playTone(500, 0.04);
}

function onButtonPressUp() {
  if (btnPressStart === 0) return;
  const duration = Date.now() - btnPressStart;
  btnPressStart = 0;

  if (duration >= 1200) {
    // Long Press: Toggle Mode
    toggleSimMode();
  } else {
    // Short Press
    if (!simAutoMode) {
      simPumpState = !simPumpState;
      playTone(simPumpState ? 1100 : 450, 0.1, 'square');
      updateClosedLoopLogic();
    } else {
      playTone(600, 0.05);
    }
  }
}

function applyPreset(preset) {
  const sSoil = document.getElementById('slider-soil');
  const sTemp = document.getElementById('slider-temp');
  const sHumi = document.getElementById('slider-humi');

  if (preset === 'dry') {
    if (sSoil) sSoil.value = 15;
    if (sTemp) sTemp.value = 35.0;
    if (sHumi) sHumi.value = 35;
  } else if (preset === 'optimal') {
    if (sSoil) sSoil.value = 60;
    if (sTemp) sTemp.value = 26.0;
    if (sHumi) sHumi.value = 70;
  } else if (preset === 'wet') {
    if (sSoil) sSoil.value = 92;
    if (sTemp) sTemp.value = 24.0;
    if (sHumi) sHumi.value = 88;
  }
  onSensorParamChange();
  playTone(720, 0.05);
}

// 60 FPS Plant & Physics Render Loop
function drawPlantSimulation() {
  if (!pCtx || !plantCanvas) return;
  const w = plantCanvas.width;
  const h = plantCanvas.height;

  pCtx.clearRect(0, 0, w, h);

  // Background Sky / Farm Greenhouse
  const skyGrad = pCtx.createLinearGradient(0, 0, 0, h);
  skyGrad.addColorStop(0, '#040b18');
  skyGrad.addColorStop(0.7, '#08172e');
  skyGrad.addColorStop(1, '#0e243f');
  pCtx.fillStyle = skyGrad;
  pCtx.fillRect(0, 0, w, h);

  // Soil Section (Bottom)
  const soilY = 220;
  // Soil color based on moisture: dry brown (#8d6e63) to moist dark (#1a0f05)
  const r = Math.round(141 - (simSoil / 100) * 115);
  const g = Math.round(110 - (simSoil / 100) * 95);
  const b = Math.round(99 - (simSoil / 100) * 90);
  pCtx.fillStyle = `rgb(${r}, ${g}, ${b})`;
  pCtx.fillRect(0, soilY, w, h - soilY);

  // Soil texture specks
  pCtx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  for (let i = 0; i < 20; i++) {
    const sx = (i * 37) % w;
    const sy = soilY + ((i * 29) % (h - soilY));
    pCtx.fillRect(sx, sy, 4, 3);
  }

  // Capacitive Soil Moisture Sensor in Soil
  const sensorX = 140;
  pCtx.fillStyle = '#1e293b';
  pCtx.fillRect(sensorX, soilY - 30, 28, 80);
  pCtx.fillStyle = '#38bdf8';
  pCtx.fillRect(sensorX + 6, soilY - 26, 16, 20); // Circuit head
  pCtx.fillStyle = '#f59e0b';
  pCtx.fillRect(sensorX + 4, soilY + 10, 8, 55); // Probe 1
  pCtx.fillRect(sensorX + 16, soilY + 10, 8, 55); // Probe 2

  // Sensor label
  pCtx.fillStyle = '#38bdf8';
  pCtx.font = '10px JetBrains Mono';
  pCtx.fillText('SOIL SENSOR', sensorX - 16, soilY - 36);

  // Plant Dynamics
  const plantX = 320;
  // Health: 1.0 (optimal) vs wilted if <25 or >85
  if (simSoil < 25) simPlantHealth = Math.max(0.2, simSoil / 25);
  else if (simSoil > 85) simPlantHealth = Math.max(0.4, 1.0 - (simSoil - 85) / 30);
  else simPlantHealth = 1.0;

  // Stem
  pCtx.strokeStyle = simPlantHealth > 0.5 ? '#22c55e' : '#84cc16';
  pCtx.lineWidth = 8;
  pCtx.lineCap = 'round';
  pCtx.beginPath();
  pCtx.moveTo(plantX, soilY);
  const bend = (1.0 - simPlantHealth) * 35;
  pCtx.quadraticCurveTo(plantX + bend, soilY - 70, plantX + bend * 1.5, soilY - 130);
  pCtx.stroke();

  // Leaves
  drawLeaf(pCtx, plantX + bend * 0.5, soilY - 50, -40 + bend, simPlantHealth);
  drawLeaf(pCtx, plantX + bend * 0.8, soilY - 80, 45 + bend, simPlantHealth);
  drawLeaf(pCtx, plantX + bend * 1.2, soilY - 110, -35 + bend, simPlantHealth);

  // Flower / Sprout Top
  pCtx.fillStyle = simPlantHealth > 0.6 ? '#f43f5e' : '#eab308';
  pCtx.beginPath();
  pCtx.arc(plantX + bend * 1.5, soilY - 135, 12, 0, Math.PI * 2);
  pCtx.fill();

  // Water Pipe & Sprinkler (Top Right)
  const pipeX = 480;
  pCtx.fillStyle = '#475569';
  pCtx.fillRect(pipeX - 60, 40, 100, 14); // Pipe
  pCtx.fillRect(pipeX - 10, 54, 20, 20);  // Nozzle

  // Pump Machine Box
  pCtx.fillStyle = simPumpState ? '#0ea5e9' : '#334155';
  pCtx.fillRect(pipeX + 40, 30, 45, 34);
  pCtx.fillStyle = '#fff';
  pCtx.font = '9px JetBrains Mono';
  pCtx.fillText('PUMP', pipeX + 46, 50);

  // If pump is active: generate water droplets
  if (simPumpState) {
    // Soil moisture slowly increases
    if (Math.random() < 0.08 && simSoil < 98) {
      simSoil = Math.min(100, simSoil + 0.3);
      const sSoil = document.getElementById('slider-soil');
      if (sSoil) sSoil.value = Math.round(simSoil);
      document.getElementById('val-soil').textContent = Math.round(simSoil) + ' %';
      updateClosedLoopLogic();
    }

    // Spawn spray droplets
    for (let k = 0; k < 3; k++) {
      simWaterDroplets.push({
        x: pipeX,
        y: 74,
        vx: -3 - Math.random() * 4,
        vy: 2 + Math.random() * 4,
        life: 40 + Math.random() * 20
      });
    }
  }

  // Draw & update droplets
  pCtx.fillStyle = '#38bdf8';
  for (let i = simWaterDroplets.length - 1; i >= 0; i--) {
    const d = simWaterDroplets[i];
    pCtx.beginPath();
    pCtx.arc(d.x, d.y, 2.5, 0, Math.PI * 2);
    pCtx.fill();

    d.x += d.vx;
    d.y += d.vy;
    d.vy += 0.15; // Gravity
    d.life--;

    if (d.life <= 0 || d.y >= soilY) {
      simWaterDroplets.splice(i, 1);
    }
  }
}

function drawLeaf(ctx, x, y, angleDeg, health) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((angleDeg * Math.PI) / 180);
  ctx.fillStyle = health > 0.6 ? '#16a34a' : '#a3e635';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(25, -15, 50, 0);
  ctx.quadraticCurveTo(25, 15, 0, 0);
  ctx.fill();
  ctx.restore();
}

// 60 FPS Virtual OLED SSD1306 (128x64 true monochrome pixel rendering)
function drawOledScreen() {
  if (!oCtx || !oledCanvas) return;
  const w = oledCanvas.width;   // 256
  const h = oledCanvas.height;  // 128

  // Clear display (OLED black)
  oCtx.fillStyle = '#000000';
  oCtx.fillRect(0, 0, w, h);

  // Line 1: Inverted Header Bar
  oCtx.fillStyle = '#ffffff';
  oCtx.fillRect(0, 0, w, 22);
  oCtx.fillStyle = '#000000';
  oCtx.font = 'bold 12px "JetBrains Mono", monospace';
  oCtx.fillText('SMART FARM', 8, 16);
  oCtx.fillText(`[${simAutoMode ? 'AUTO' : 'MAN'}]`, w - 58, 16);

  // Line 2: Temperature & Humidity
  oCtx.fillStyle = '#ffffff';
  oCtx.font = '12px "JetBrains Mono", monospace';
  oCtx.fillText(`Air: ${simTemp.toFixed(1)}C  ${simHumi}%RH`, 8, 42);

  // Line 3: Soil Moisture & Threshold
  oCtx.fillText(`Soil: ${Math.round(simSoil)}% (Th:${simThreshold}%)`, 8, 62);

  // Soil Progress Bar Frame (OLED style)
  oCtx.strokeStyle = '#ffffff';
  oCtx.lineWidth = 1;
  oCtx.strokeRect(8, 70, w - 16, 12);
  const barW = Math.max(0, Math.min(w - 20, Math.round(((w - 20) * simSoil) / 100)));
  oCtx.fillRect(10, 72, barW, 8);

  // Line 4: Pump State & Alert Icon
  oCtx.fillText('PUMP: ', 8, 108);
  if (simPumpState) {
    // Inverted RUN block
    oCtx.fillRect(52, 94, 76, 20);
    oCtx.fillStyle = '#000000';
    oCtx.fillText('[ RUN ]', 60, 108);
    oCtx.fillStyle = '#ffffff';
  } else {
    oCtx.strokeRect(52, 94, 76, 20);
    oCtx.fillText('[ OFF ]', 60, 108);
  }

  // Right warning indicator
  if (simSoil < simThreshold) {
    oCtx.fillText('! DRY', w - 62, 108);
  } else {
    oCtx.fillText('* OK', w - 50, 108);
  }
}

// Master Animation Loop (60 FPS)
function masterLoop() {
  drawLogicAnalyzer();
  drawPlantSimulation();
  drawOledScreen();
  requestAnimationFrame(masterLoop);
}

// --- Tab 4: VS Code Integration ---
function openProjectInVsCode() {
  const workspacePath = '/Users/allarmmac/myjob_folder/MyLaB/MCU_WebApps/sensor_display/vscode-wokwi-template';
  playTone(800, 0.05);
  window.location.href = `vscode://file${workspacePath}`;
  fetch('/api/open-vscode', { method: 'POST' }).catch(() => {});
}

// --- Tab 5: 12 Multiple Choice Quiz Engine & GAS Sync ---
const quizQuestions = [
  {
    q: '1. เซนเซอร์ DHT22 ใช้โปรโตคอลการสื่อสารแบบใดในการส่งข้อมูลอุณหภูมิและความชื้นไปยัง ESP32?',
    options: [
      'I2C แบบ 2 สาย (SDA และ SCL)',
      'Single-Wire ดิจิทัล 1 สาย ส่งข้อมูล 40 บิต สองทิศทางแบบ Half-Duplex',
      'SPI ความเร็วสูง 4 สาย (MOSI, MISO, SCK, CS)',
      'Analog Voltage 0-3.3V ผ่านขา ADC'
    ],
    ans: 1,
    exp: 'DHT22 ใช้โปรโตคอล Single-Wire ดิจิทัลบัสเพียงสายเดียว โดยส่งข้อมูลทั้งหมด 40 บิต (ความชื้น 16 บิต, อุณหภูมิ 16 บิต, และ Checksum 8 บิต)'
  },
  {
    q: '2. ในแพ็กเก็ต 40 บิตของ DHT22 สัญญาณพัลส์ลอจิก HIGH ที่มีความกว้างประมาณ 70 ไมโครวินาที (µs) มีความหมายตรงกับข้อมูลใด?',
    options: [
      'สัญญาณเริ่มต้น (Start Condition)',
      'บิตข้อมูลลอจิก "0"',
      'บิตข้อมูลลอจิก "1"',
      'สัญญาณสิ้นสุดการส่ง (Stop Bit)'
    ],
    ans: 2,
    exp: 'DHT22 ใช้ความกว้างของพัลส์ HIGH ในการแยกแยะข้อมูล: พัลส์ HIGH กว้าง 26-28 µs แทนบิต "0" ส่วนพัลส์ HIGH กว้างประมาณ 70 µs แทนบิต "1"'
  },
  {
    q: '3. เหตุใดเซนเซอร์วัดความชื้นในดินแบบ Capacitive (ตัวเก็บประจุ) จึงได้รับความนิยมมากกว่าแบบ Resistive (ความต้านทานสัมผัส)?',
    options: [
      'ทนทานต่อการกัดกร่อนจากน้ำและปุ๋ย ไม่เกิดการอิเล็กโทรไลซิสสึกกร่อนแผ่นทองแดง',
      'ไม่ต้องใช้ไฟเลี้ยง จ่ายไฟให้อัตโนมัติ',
      'สื่อสารผ่านบัส CAN ได้โดยตรง',
      'วัดค่าได้เฉพาะดินทรายเท่านั้น'
    ],
    ans: 0,
    exp: 'เซนเซอร์แบบ Capacitive หุ้มฉนวนป้องกันสนิมและวัดค่าผ่านการเปลี่ยนแปลงค่าความจุไฟฟ้าของดิน จึงไม่เกิดการสึกกร่อนจากการกัดกร่อนด้วยไฟฟ้า (Electrolysis)'
  },
  {
    q: '4. เมื่อสอบเทียบเซนเซอร์ความชื้นในดินด้วย ESP32 อ่านค่า ADC ในอากาศแห้งได้ 3500 และในน้ำได้ 1200 หากอ่านค่าปัจจุบันได้ 2350 ความชื้นในดินมีค่าประมาณเท่าใด?',
    options: [
      '20 %',
      '50 %',
      '75 %',
      '90 %'
    ],
    ans: 1,
    exp: 'สูตร: (3500 - 2350) / (3500 - 1200) * 100 = 1150 / 2300 * 100 = 50%'
  },
  {
    q: '5. ขา GPIO 34 บนบอร์ด ESP32 มีคุณสมบัติเฉพาะที่ต้องระวังในการออกแบบวงจรอย่างไร?',
    options: [
      'เป็นขาเอาต์พุตกำลังขับสูง (High Drive)',
      'เป็นขาที่ทำหน้าที่เป็นดิจิทัลอินพุตหรือแอนะล็อกอินพุต (ADC) เท่านั้น ไม่สามารถสั่ง digitalWrite() เป็นเอาต์พุตได้',
      'ต้องต่อตัวต้านทาน Pull-up ภายในเสมอ',
      'เชื่อมต่อกับ I2C บัสหลักของชิป'
    ],
    ans: 1,
    exp: 'ขา GPIO 34, 35, 36 (VP), 39 (VN) บน ESP32 เป็นพิน Input-Only ไม่มีวงจร Output Driver จึงใช้เป็นอินพุต ADC ได้เท่านั้น ไม่สามารถสั่งเอาต์พุตได้'
  },
  {
    q: '6. สวิตช์ปุ่มกดที่กำหนดโหมด pinMode(15, INPUT_PULLUP) เมื่อปล่อยปุ่มและเมื่อกดปุ่ม จะอ่านค่าดิจิทัลได้ระดับลอจิกใด?',
    options: [
      'ปล่อย = LOW (0V), กด = HIGH (3.3V)',
      'ปล่อย = HIGH (3.3V), กด = LOW (0V)',
      'ปล่อย = ลอย (Floating), กด = HIGH',
      'อ่านค่าเป็นแอนะล็อก 0-4095'
    ],
    ans: 1,
    exp: 'การต่อแบบ Active-LOW ร่วมกับตัวต้านทาน Pull-up ภายใน: ขณะปล่อยปุ่ม ตัวต้านทานดึงเข้าหา 3.3V อ่านได้ HIGH (1), เมื่อกดปุ่ม หน้าสัมผัสต่อลงกราวด์ อ่านได้ LOW (0)'
  },
  {
    q: '7. ปัญหาหน้าสัมผัสสวิตช์กระเพื่อมเชิงกล (Contact Bouncing) แก้ไขด้วยวิธีซอฟต์แวร์ (Debounce) ได้อย่างไร?',
    options: [
      'ใช้ฟังก์ชัน delay(5000) หยุดระบบ 5 วินาที',
      'จับเวลาด้วย millis() และหน่วงเวลาประมาณ 20-50 ms เพื่อรอให้ระดับสัญญาณนิ่งก่อนประเมินค่าสถานะใหม่',
      'เพิ่มแรงดันไฟฟ้าเลี้ยงวงจรเป็น 12V',
      'เปลี่ยนจากปุ่มกดเป็นรีเลย์'
    ],
    ans: 1,
    exp: 'Software Debounce ใช้ฟังก์ชันตรวจสอบความแตกต่างของเวลา (millis() - lastDebounceTime > 50ms) เพื่อกรองสัญญาณกระเพื่อมทางกลออกอย่างมีประสิทธิภาพโดยไม่บล็อกการทำงานของระบบ'
  },
  {
    q: '8. โมดูลรีเลย์แบบ Active-LOW ทำงานด้วยหลักการขับกระแส (Driving Mode) แบบใด?',
    options: [
      'Current Sourcing (จ่ายแรงดัน HIGH เพื่อเปิดไฟ LED ออปโต้)',
      'Current Sinking (ดึงขาสัญญาณลงกราวด์ LOW เพื่อให้กระแสไหลผ่านโฟโต้คัปเปลอร์ครบวงจร)',
      'PWM Duty Cycle Modulated',
      'High-Impedance Floating'
    ],
    ans: 1,
    exp: 'โมดูลรีเลย์ Active-LOW ใช้การขับแบบ Current Sinking: เมื่อ ESP32 สั่งลอจิก LOW (0V) ขั้วแคโทดของ LED ใน Optocoupler จะถูกดึงลงกราวด์ ทำให้กระแสไหลครบวงจรและรีเลย์ทำงาน'
  },
  {
    q: '9. ไดโอด Flyback Diode ที่ต่อขนานขั้วคอยล์รีเลย์มีหน้าที่สำคัญอย่างไรในวงจร?',
    options: [
      'แปลงไฟ AC เป็น DC',
      'สลายแรงดันไฟเหนี่ยวนำย้อนกลับ (Back-EMF) ไม่ให้ทะลุทำลายทรานซิสเตอร์หรือไมโครคอนโทรลเลอร์',
      'ลดสัญญาณรบกวนของ I2C บัส',
      'ทำหน้าที่เป็นฟิวส์ตัดกระแสเกิน'
    ],
    ans: 1,
    exp: 'เมื่อตัดกระแสไฟฟ้าออกจากขดลวดรีเลย์ จะเกิดแรงดันเหนี่ยวนำย้อนกลับสูง (Inductive Kickback) ไดโอด Flyback จะช่วยบายพาสกระแสนี้ลงกราวด์อย่างปลอดภัย'
  },
  {
    q: '10. จอแสดงผล OLED SSD1306 ขนาด 128x64 พิกเซล เชื่อมต่อด้วยโปรโตคอล I2C ใช้พินใดของ ESP32 โดยค่าเริ่มต้น?',
    options: [
      'GPIO 4 (SDA) และ GPIO 15 (SCL)',
      'GPIO 21 (SDA) และ GPIO 22 (SCL)',
      'GPIO 34 (SDA) และ GPIO 35 (SCL)',
      'GPIO 1 (TX) และ GPIO 3 (RX)'
    ],
    ans: 1,
    exp: 'ESP32 กำหนดพินมาตรฐานสำหรับฮาร์ดแวร์ I2C บัส 0 ไว้ที่ GPIO 21 สำหรับสายข้อมูล (SDA) และ GPIO 22 สำหรับสายสัญญาณนาฬิกา (SCL)'
  },
  {
    q: '11. โครงสร้างหน่วยความจำ Framebuffer ของจอ SSD1306 ขนาด 128x64 แบ่งออกเป็นกี่ Pages และใช้พื้นที่แรมทั้งหมดเท่าใด?',
    options: [
      'แบ่งเป็น 4 Pages ใช้แรม 512 ไบต์',
      'แบ่งเป็น 8 Pages (Page 0-7) ความสูงหน้าละ 8 พิกเซล ใช้แรม 1,024 ไบต์ (1 KB)',
      'แบ่งเป็น 16 Pages ใช้แรม 2,048 ไบต์',
      'ไม่ใช้แรม แสดงผลจากรอมโดยตรง'
    ],
    ans: 1,
    exp: 'จอ 128x64 แบ่งตามแนวตั้งเป็น 8 หน้า (Pages), หน้าละ 8 พิกเซล (1 ไบต์) รวมพื้นที่แนวนอน 128 คอลัมน์ จึงใช้ Framebuffer = 8 x 128 = 1,024 ไบต์ (1 KB)'
  },
  {
    q: '12. ในระบบรดน้ำอัตโนมัติแบบ Closed-Loop Control ตัวแปรป้อนกลับ (Feedback Variable) คืออะไร?',
    options: [
      'เวลาบนนาฬิกา RTC',
      'เปอร์เซ็นต์ความชื้นในดินที่อ่านได้จากเซนเซอร์แบบ Real-Time',
      'สถานะการกดสวิตช์รีเซ็ต',
      'จำนวนครั้งที่เปิดปิดไฟเลี้ยง'
    ],
    ans: 1,
    exp: 'ระบบควบคุมแบบวงปิด (Closed-Loop) ต้องนำค่าเอาต์พุตหรือผลกระทบทางกายภาพกลับมาตรวจวัดเป็นสัญญาณป้อนกลับ ในที่นี้คือค่าความชื้นในดินที่เปลี่ยนแปลงจากการรดน้ำ'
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
  updateSoilCal();
  onSensorParamChange();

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
