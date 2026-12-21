/**
 * ESP32 DHTxx & Ultrasonic Sensor Timing Lab
 * Interactive Logic Simulation & Assessment Engine
 */

/* ===================================================================
   1. GLOBAL STATE & CONFIGURATION
   =================================================================== */
const state = {
  // Audio
  audioEnabled: true,
  audioCtx: null,

  // DHT State
  dhtType: 'DHT22', // 'DHT11' or 'DHT22'
  dhtTemp: 25.5,
  dhtHumi: 60.0,
  dhtPullupK: 10,
  dhtZoom: 'macro', // 'macro', 'handshake', 'bits'
  dhtWaveform: [], // array of { t, val, label, phase, bitVal, bitIndex }
  dhtTotalUs: 25000,
  dhtBitsArray: [],

  // Live Time Engine for DHTxx
  dhtMode: 'live', // 'live' (Real-time 60 FPS Stream) or 'freeze' (Static Inspection)
  dhtLiveRunning: true, // play/pause
  dhtLiveType: 'sweep', // 'sweep' (Oscilloscope scanline) or 'roll' (Logic rolling)
  dhtLiveSpeed: 1.0, // 0.25 (Slow-Mo), 1.0 (Normal), 2.0 (Fast)
  dhtLiveIntervalMs: 2000, // 1000, 2000, 3000, 600
  dhtCycleStartTime: 0,
  dhtSweepProgress: 0.0, // 0.0 to 1.0
  dhtRollBuffer: new Array(240).fill(1),
  dhtRollQueue: [],
  dhtLastRollFrameTime: 0,
  dhtLiveBusVoltage: 3.3,
  dhtLiveProtocolPhase: 'IDLE (Pull-up HIGH)',
  dhtLiveActiveBitIndex: -1,
  dhtLiveActiveByteIndex: -1,

  // Ultrasonic State
  ultraDistanceCm: 50.0,
  ultraTempC: 25.0,
  ultraLiveMode: true, // Continuous live ToF stream by default
  ultraPaused: false,
  ultraScrollSpeed: 2, // 1, 2, or 3 samples per frame
  ultraPingIntervalMs: 1000, // 2000 (slow), 1000 (med), 400 (fast)
  ultraNextPingCountdownMs: 0,
  ultraLastFrameTime: 0,
  ultraHistoryLen: 240,
  ultraPingQueue: [],
  ultraTracks: {
    trig: new Array(240).fill(0),
    burst: new Array(240).fill(0),
    echo: new Array(240).fill(0)
  },
  ultraObstacleWave: null,

  // Quiz State
  quizAnswers: {},
  quizGraded: {}
};

/* ===================================================================
   2. AUDIO SYNTHESIZER (WEB AUDIO API)
   =================================================================== */
function initAudio() {
  if (!state.audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) state.audioCtx = new AudioContext();
  }
  if (state.audioCtx && state.audioCtx.state === 'suspended') {
    state.audioCtx.resume();
  }
}

function playTone(freq, duration, type = 'sine', gainVal = 0.08) {
  if (!state.audioEnabled) return;
  initAudio();
  if (!state.audioCtx) return;

  try {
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
  } catch (e) {
    console.warn('Audio tone failed', e);
  }
}

function toggleAudio() {
  state.audioEnabled = !state.audioEnabled;
  const btn = document.getElementById('btn-sound-toggle');
  const lbl = document.getElementById('lbl-sound-status');
  if (btn && lbl) {
    if (state.audioEnabled) {
      btn.innerHTML = '<i class="fa-solid fa-volume-high"></i> <span id="lbl-sound-status">เสียง: เปิด</span>';
      playTone(660, 0.08);
    } else {
      btn.innerHTML = '<i class="fa-solid fa-volume-xmark"></i> <span id="lbl-sound-status">เสียง: ปิด</span>';
    }
  }
}

/* ===================================================================
   3. TAB SWITCHING
   =================================================================== */
function switchTab(tabId) {
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));

  const activeBtn = Array.from(document.querySelectorAll('.tab-btn')).find(b => b.getAttribute('onclick')?.includes(tabId));
  if (activeBtn) activeBtn.classList.add('active');

  const targetTab = document.getElementById(tabId);
  if (targetTab) targetTab.classList.add('active');

  playTone(520, 0.04);

  // Redraw canvases on tab enter
  if (tabId === 'tab-dht') {
    updateDhtSimulation();
  } else if (tabId === 'tab-ultrasonic') {
    updateUltrasonicSimulation();
  }
}

/* ===================================================================
   4. DHTxx SINGLE-WIRE LOGIC ANALYZER ENGINE (LIVE & FREEZE MODES)
   =================================================================== */
function setDhtType(type) {
  state.dhtType = type;
  document.getElementById('lbl-dht-type').textContent = type === 'DHT11' ? 'DHT11 (Single-Wire)' : 'DHT22 (AM2302)';
  document.getElementById('btn-sel-dht11')?.classList.toggle('active', type === 'DHT11');
  document.getElementById('btn-sel-dht22')?.classList.toggle('active', type === 'DHT22');

  const selInterval = document.getElementById('sel-dht-interval');
  if (selInterval) {
    selInterval.value = type === 'DHT11' ? '1000' : '2000';
    state.dhtLiveIntervalMs = parseInt(selInterval.value, 10);
  }

  // Adjust sliders if DHT11
  const sliderTemp = document.getElementById('slider-dht-temp');
  if (type === 'DHT11') {
    if (sliderTemp && parseFloat(sliderTemp.value) < 0) sliderTemp.value = 0;
  }
  updateDhtSimulation();
  state.dhtCycleStartTime = performance.now(); // restart cycle
  playTone(740, 0.05);
}

function setDhtMode(mode) {
  state.dhtMode = mode;
  const isLive = (mode === 'live');
  document.getElementById('btn-mode-live')?.classList.toggle('active', isLive);
  document.getElementById('btn-mode-freeze')?.classList.toggle('active', !isLive);

  const tbLive = document.getElementById('toolbar-dht-live');
  const tbFreeze = document.getElementById('toolbar-dht-freeze');
  if (tbLive) tbLive.style.display = isLive ? 'flex' : 'none';
  if (tbFreeze) tbFreeze.style.display = isLive ? 'none' : 'flex';

  if (isLive) {
    state.dhtLiveRunning = true;
    state.dhtCycleStartTime = performance.now();
    playTone(880, 0.06);
  } else {
    state.dhtLiveRunning = false;
    drawDhtScope();
    playTone(550, 0.06);
  }
}

function toggleDhtLivePlay() {
  state.dhtLiveRunning = !state.dhtLiveRunning;
  const btn = document.getElementById('btn-live-playpause');
  if (btn) {
    btn.innerHTML = state.dhtLiveRunning
      ? '<i class="fa-solid fa-pause"></i> <span>หยุดชั่วคราว</span>'
      : '<i class="fa-solid fa-play"></i> <span>เล่นต่อ (Resume)</span>';
  }
  if (state.dhtLiveRunning) {
    state.dhtCycleStartTime = performance.now();
    playTone(820, 0.05);
  }
}

function triggerDhtLiveManual() {
  state.dhtCycleStartTime = performance.now();
  state.dhtLiveRunning = true;
  updateDhtSimulation();
  queueDhtTransmission();
  playTone(960, 0.07);
}

function setDhtLiveType(type) {
  state.dhtLiveType = type;
  document.getElementById('btn-live-type-sweep')?.classList.toggle('active', type === 'sweep');
  document.getElementById('btn-live-type-roll')?.classList.toggle('active', type === 'roll');
  playTone(680, 0.04);
}

function setDhtLiveInterval(val) {
  state.dhtLiveIntervalMs = parseInt(val, 10);
  state.dhtCycleStartTime = performance.now();
  playTone(600, 0.04);
}

function setDhtLiveSpeed(speed) {
  state.dhtLiveSpeed = speed;
  document.getElementById('btn-speed-slow')?.classList.toggle('active', speed === 0.25);
  document.getElementById('btn-speed-normal')?.classList.toggle('active', speed === 1.0);
  document.getElementById('btn-speed-fast')?.classList.toggle('active', speed === 2.0);
  playTone(700, 0.04);
}

function setDhtZoom(zoom) {
  state.dhtZoom = zoom;
  ['macro', 'handshake', 'bits'].forEach(z => {
    document.getElementById(`btn-zoom-${z}`)?.classList.toggle('active', z === zoom);
  });
  drawDhtScope();
  playTone(620, 0.04);
}

/**
 * Encodes Temperature & Humidity into 40 bits (5 bytes)
 */
function encodeDhtData(temp, humi, type) {
  let b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0;

  if (type === 'DHT11') {
    // DHT11: 8-bit integer humidity, 8-bit integer temp
    b1 = Math.min(99, Math.max(0, Math.floor(humi)));
    b2 = 0; // decimal is 0 in DHT11
    b3 = Math.min(60, Math.max(0, Math.floor(temp)));
    b4 = 0;
  } else {
    // DHT22: 16-bit humidity (humi * 10), 16-bit temp (temp * 10, sign bit 15)
    const rawH = Math.round(humi * 10);
    b1 = (rawH >> 8) & 0xFF;
    b2 = rawH & 0xFF;

    let rawT = Math.round(Math.abs(temp) * 10);
    if (temp < 0) rawT |= 0x8000; // sign bit
    b3 = (rawT >> 8) & 0xFF;
    b4 = rawT & 0xFF;
  }

  // Checksum formula: (Byte1 + Byte2 + Byte3 + Byte4) & 0xFF
  b5 = (b1 + b2 + b3 + b4) & 0xFF;

  return [b1, b2, b3, b4, b5];
}

function buildDhtWaveform(bytes, type) {
  const points = [];
  let t = 0;

  // 1. Initial Idle (Bus pulled HIGH by resistor): 200us
  points.push({ t: t, val: 1, phase: 'IDLE' });
  t += 200;
  points.push({ t: t, val: 1, phase: 'IDLE' });

  // 2. MCU Host Start Signal (MCU pulls LOW)
  // DHT11: 18ms (18,000us) | DHT22: 1ms (1,200us)
  const startLowUs = (type === 'DHT11') ? 18000 : 1200;
  points.push({ t: t, val: 0, phase: 'MCU_START', label: `MCU Start: ${startLowUs} µs LOW` });
  t += startLowUs;
  points.push({ t: t, val: 0, phase: 'MCU_START' });

  // 3. MCU Releases Bus (Pull-up pulls it HIGH): 30us
  points.push({ t: t, val: 1, phase: 'MCU_RELEASE', label: 'Host Release: 30 µs HIGH' });
  t += 30;
  points.push({ t: t, val: 1, phase: 'MCU_RELEASE' });

  // 4. DHT Response ACK (Sensor pulls LOW 80us, then HIGH 80us)
  points.push({ t: t, val: 0, phase: 'DHT_ACK', label: 'DHT ACK: 80 µs LOW' });
  t += 80;
  points.push({ t: t, val: 0, phase: 'DHT_ACK' });

  points.push({ t: t, val: 1, phase: 'DHT_ACK', label: 'DHT ACK: 80 µs HIGH' });
  t += 80;
  points.push({ t: t, val: 1, phase: 'DHT_ACK' });

  // 5. 40 Data Bits (Each bit starts with 50us LOW)
  // Bit 0: 27us HIGH | Bit 1: 70us HIGH
  const bitsArray = [];
  for (let byteIdx = 0; byteIdx < 5; byteIdx++) {
    const byteVal = bytes[byteIdx];
    for (let bitIdx = 7; bitIdx >= 0; bitIdx--) {
      const bit = (byteVal >> bitIdx) & 1;
      const bitGlobalIdx = (byteIdx * 8) + (7 - bitIdx);
      bitsArray.push({ bit, byteIdx, bitIdx, bitGlobalIdx });

      // 50us LOW preamble
      points.push({ t: t, val: 0, phase: 'BIT_LOW', bitVal: bit, bitIndex: bitGlobalIdx });
      t += 50;
      points.push({ t: t, val: 0, phase: 'BIT_LOW', bitVal: bit, bitIndex: bitGlobalIdx });

      // Bit HIGH duration: 27us for 0, 70us for 1
      const highUs = bit === 1 ? 70 : 27;
      points.push({ t: t, val: 1, phase: 'BIT_HIGH', bitVal: bit, bitIndex: bitGlobalIdx, label: `Bit ${bit}: ${highUs} µs` });
      t += highUs;
      points.push({ t: t, val: 1, phase: 'BIT_HIGH', bitVal: bit, bitIndex: bitGlobalIdx });
    }
  }

  // 6. End of Transmission (DHT pulls LOW 50us then releases to idle HIGH)
  points.push({ t: t, val: 0, phase: 'END', label: 'End: 50 µs LOW' });
  t += 50;
  points.push({ t: t, val: 0, phase: 'END' });

  points.push({ t: t, val: 1, phase: 'IDLE', label: 'Bus Idle (Pull-up HIGH)' });
  t += 500;
  points.push({ t: t, val: 1, phase: 'IDLE' });

  return { points, totalUs: t, bitsArray };
}

function updateDhtSimulation() {
  const sliderTemp = document.getElementById('slider-dht-temp');
  const sliderHumi = document.getElementById('slider-dht-humi');
  const sliderPullup = document.getElementById('slider-dht-pullup');

  if (sliderTemp) state.dhtTemp = parseFloat(sliderTemp.value);
  if (sliderHumi) state.dhtHumi = parseFloat(sliderHumi.value);
  if (sliderPullup) state.dhtPullupK = parseFloat(sliderPullup.value);

  document.getElementById('val-dht-temp').textContent = `${state.dhtTemp.toFixed(1)} °C`;
  document.getElementById('val-dht-humi').textContent = `${state.dhtHumi.toFixed(1)} %RH`;
  document.getElementById('val-dht-pullup').textContent = `${state.dhtPullupK.toFixed(1)} kΩ`;

  // Encode 40 bits
  const bytes = encodeDhtData(state.dhtTemp, state.dhtHumi, state.dhtType);
  const wf = buildDhtWaveform(bytes, state.dhtType);
  state.dhtWaveform = wf.points;
  state.dhtTotalUs = wf.totalUs;
  state.dhtBitsArray = wf.bitsArray;

  // Render 40-Bit Live Cards
  renderDhtByteCards(bytes);

  // If in freeze mode, redraw immediately
  if (state.dhtMode === 'freeze') {
    drawDhtScope();
  }
}

function renderDhtByteCards(bytes) {
  const [b1, b2, b3, b4, b5] = bytes;

  document.getElementById('b1-hex').textContent = `0x${b1.toString(16).toUpperCase().padStart(2, '0')}`;
  document.getElementById('b2-hex').textContent = `0x${b2.toString(16).toUpperCase().padStart(2, '0')}`;
  document.getElementById('b3-hex').textContent = `0x${b3.toString(16).toUpperCase().padStart(2, '0')}`;
  document.getElementById('b4-hex').textContent = `0x${b4.toString(16).toUpperCase().padStart(2, '0')}`;
  document.getElementById('b5-hex').textContent = `0x${b5.toString(16).toUpperCase().padStart(2, '0')}`;

  if (state.dhtType === 'DHT11') {
    document.getElementById('b1-dec').textContent = `${b1} %RH`;
    document.getElementById('b2-dec').textContent = `.0`;
    document.getElementById('b3-dec').textContent = `${b3} °C`;
    document.getElementById('b4-dec').textContent = `.0`;
  } else {
    const rawH = (b1 << 8) | b2;
    const rawT = (b3 << 8) | b4;
    const isNeg = (rawT & 0x8000) !== 0;
    const trueT = (isNeg ? -(rawT & 0x7FFF) : rawT) / 10.0;
    document.getElementById('b1-dec').textContent = `${Math.floor(rawH / 10)} %`;
    document.getElementById('b2-dec').textContent = `.${rawH % 10}`;
    document.getElementById('b3-dec').textContent = `${Math.floor(Math.abs(trueT))} °C`;
    document.getElementById('b4-dec').textContent = `.${Math.round(Math.abs(trueT) * 10) % 10}`;
  }
  document.getElementById('b5-dec').textContent = `0x${b5.toString(16).toUpperCase().padStart(2, '0')}`;

  [b1, b2, b3, b4, b5].forEach((bVal, idx) => {
    const container = document.getElementById(`b${idx + 1}-bits`);
    if (container) {
      container.innerHTML = '';
      for (let bit = 7; bit >= 0; bit--) {
        const bitVal = (bVal >> bit) & 1;
        const pip = document.createElement('div');
        pip.className = `bit-pip ${bitVal === 1 ? 'one' : 'zero'}`;
        pip.textContent = bitVal;
        container.appendChild(pip);
      }
    }
  });

  const calculatedSum = (b1 + b2 + b3 + b4) & 0xFF;
  const isMatch = (calculatedSum === b5);
  const mathStr = `(0x${b1.toString(16).toUpperCase().padStart(2,'0')} + 0x${b2.toString(16).toUpperCase().padStart(2,'0')} + 0x${b3.toString(16).toUpperCase().padStart(2,'0')} + 0x${b4.toString(16).toUpperCase().padStart(2,'0')}) & 0xFF = 0x${calculatedSum.toString(16).toUpperCase().padStart(2,'0')}`;
  document.getElementById('lbl-checksum-math').textContent = mathStr;

  const badge = document.getElementById('badge-checksum');
  const verdict = document.getElementById('lbl-checksum-verdict');
  if (isMatch) {
    badge.className = 'chip-badge on';
    badge.innerHTML = '<i class="fa-solid fa-check"></i> Checksum ผ่านเกณฑ์ (OK)';
    verdict.style.color = '#34d399';
    verdict.textContent = '✓ ข้อมูลสมบูรณ์ ไม่มีการสูญหายหรือบิดเบือนในสายส่ง';
  } else {
    badge.className = 'chip-badge err';
    badge.innerHTML = '<i class="fa-solid fa-xmark"></i> Checksum ผิดพลาด (Error)';
    verdict.style.color = '#fb7185';
    verdict.textContent = '✗ ข้อมูลเกิดความผิดพลาด (Packet Corrupted)';
  }
}

/**
 * 4.1 LIVE TIME REAL-TIME SWEEP RENDERER (60 FPS OSCILLOSCOPE)
 */
function drawDhtLiveSweep(now) {
  const canvas = document.getElementById('canvas-dht');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#030712';
  ctx.fillRect(0, 0, w, h);

  // Background Grid
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 10; i++) {
    const x = (w / 10) * i;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
  }
  for (let i = 0; i < 6; i++) {
    const y = (h / 6) * i;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }

  const yHigh = 55;
  const yLow = 230;
  const padLeft = 60;
  const plotW = w - padLeft - 20;

  // Voltage labels
  ctx.font = 'bold 11px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('3.3V (HIGH)', padLeft - 10, yHigh + 4);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText('0.0V (LOW)', padLeft - 10, yLow + 4);

  // Reference Lines: 3.3V HIGH guide & 0.0V LOW baseline
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.18)';
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 4]);
  ctx.beginPath(); ctx.moveTo(padLeft, yHigh); ctx.lineTo(padLeft + plotW, yHigh); ctx.stroke();

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
  ctx.lineWidth = 1.4;
  ctx.setLineDash([6, 4]);
  ctx.beginPath(); ctx.moveTo(padLeft, yLow); ctx.lineTo(padLeft + plotW, yLow); ctx.stroke();
  ctx.setLineDash([]);

  // Time reference axis
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
  ctx.beginPath();
  ctx.moveTo(padLeft, yLow + 15);
  ctx.lineTo(padLeft + plotW, yLow + 15);
  ctx.stroke();

  // Timing Cycle Management
  if (state.dhtCycleStartTime === 0) state.dhtCycleStartTime = now;
  const elapsedCycle = now - state.dhtCycleStartTime;
  const visualTransDurMs = 1300 / state.dhtLiveSpeed;

  let currentVal = 1;
  let currentPhase = 'IDLE (บัสรอคำสั่งรอบถัดไป - Pull-up HIGH)';
  let activeBitIdx = -1;
  let activeByteIdx = -1;

  if (state.dhtLiveRunning) {
    if (elapsedCycle < visualTransDurMs) {
      state.dhtSweepProgress = Math.min(1.0, elapsedCycle / visualTransDurMs);
    } else {
      state.dhtSweepProgress = 1.0;
      if (elapsedCycle >= state.dhtLiveIntervalMs) {
        // Trigger next poll cycle
        state.dhtCycleStartTime = now;
        state.dhtSweepProgress = 0.0;
        // Re-encode with updated slider values
        const bytes = encodeDhtData(state.dhtTemp, state.dhtHumi, state.dhtType);
        const wf = buildDhtWaveform(bytes, state.dhtType);
        state.dhtWaveform = wf.points;
        state.dhtTotalUs = wf.totalUs;
        state.dhtBitsArray = wf.bitsArray;
        renderDhtByteCards(bytes);
        playTone(920, 0.04);
      }
    }
  }

  const pts = state.dhtWaveform;
  const maxT = state.dhtTotalUs;
  const scanX = padLeft + state.dhtSweepProgress * plotW;
  const currentT = state.dhtSweepProgress * maxT;

  function toX(t) {
    return padLeft + (t / maxT) * plotW;
  }

  // Draw faint phosphor ghost trail
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  let st = false;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const px = Math.min(padLeft + plotW, toX(p.t));
    const py = p.val === 1 ? yHigh : yLow;
    if (!st) { ctx.moveTo(px, py); st = true; } else { ctx.lineTo(px, py); }
  }
  ctx.stroke();

  // Draw active live trace up to scanhead
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.8;
  ctx.shadowColor = '#38bdf8';
  ctx.shadowBlur = 8;
  ctx.beginPath();
  st = false;

  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    if (p.t > currentT) {
      const prev = pts[i - 1] || p;
      currentVal = prev.val;
      currentPhase = prev.phase;
      if (prev.bitIndex !== undefined) {
        activeBitIdx = prev.bitIndex;
        activeByteIdx = Math.floor(prev.bitIndex / 8);
      }
      ctx.lineTo(scanX, prev.val === 1 ? yHigh : yLow);
      break;
    }
    const px = toX(p.t);
    const py = p.val === 1 ? yHigh : yLow;
    if (!st) { ctx.moveTo(px, py); st = true; } else { ctx.lineTo(px, py); }
    currentVal = p.val;
    currentPhase = p.phase;
    if (p.bitIndex !== undefined) {
      activeBitIdx = p.bitIndex;
      activeByteIdx = Math.floor(p.bitIndex / 8);
    }
  }
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Draw Vertical Laser Scanhead Bar
  if (state.dhtSweepProgress < 1.0) {
    const grad = ctx.createLinearGradient(scanX, yHigh - 20, scanX, yLow + 20);
    grad.addColorStop(0, 'rgba(56, 189, 248, 0.7)');
    grad.addColorStop(0.5, 'rgba(168, 85, 247, 0.9)');
    grad.addColorStop(1, 'rgba(56, 189, 248, 0.7)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(scanX, yHigh - 25);
    ctx.lineTo(scanX, yLow + 25);
    ctx.stroke();

    // Glowing bead
    const beadY = currentVal === 1 ? yHigh : yLow;
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(scanX, beadY, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  // Update Live Telemetry
  state.dhtLiveBusVoltage = currentVal === 1 ? 3.3 : 0.0;
  const lblBus = document.getElementById('lbl-live-bus-val');
  if (lblBus) {
    lblBus.textContent = `${state.dhtLiveBusVoltage.toFixed(2)}V (${currentVal === 1 ? 'HIGH' : 'LOW'})`;
    lblBus.style.color = currentVal === 1 ? '#38bdf8' : '#94a3b8';
  }
  const ledPin = document.getElementById('live-led-pin');
  if (ledPin) {
    ledPin.style.background = currentVal === 1 ? '#38bdf8' : '#334155';
    ledPin.style.boxShadow = currentVal === 1 ? '0 0 10px #38bdf8' : 'none';
  }

  const lblPhase = document.getElementById('lbl-live-protocol-state');
  if (lblPhase) {
    let phaseText = currentPhase;
    let phaseColor = '#34d399';
    if (currentPhase === 'MCU_START') {
      phaseText = `MCU START SIGNAL (ดึงบัส LOW ${state.dhtType === 'DHT11' ? '18ms' : '1.2ms'})`;
      phaseColor = '#38bdf8';
    } else if (currentPhase === 'MCU_RELEASE') {
      phaseText = 'HOST RELEASE (ปล่อยบัส HIGH 30 µs)';
      phaseColor = '#f59e0b';
    } else if (currentPhase === 'DHT_ACK') {
      phaseText = 'DHT SENSOR ACK (ตอบรับ LOW 80µs / HIGH 80µs)';
      phaseColor = '#a855f7';
    } else if (currentPhase.includes('BIT')) {
      phaseText = `TRANSMITTING 40-BIT DATA (กำลังส่งบิตที่ ${activeBitIdx + 1}/40)`;
      phaseColor = '#c084fc';
    } else if (state.dhtSweepProgress >= 1.0) {
      phaseText = 'IDLE (บัสว่าง ดึง HIGH ด้วย Pull-up - รออ่านรอบถัดไป)';
      phaseColor = '#34d399';
    }
    lblPhase.textContent = phaseText;
    lblPhase.style.color = phaseColor;
  }

  // Pulse highlight active byte card
  for (let b = 1; b <= 5; b++) {
    const card = document.getElementById(`b${b}-bits`)?.parentElement;
    if (card) {
      if (activeByteIdx === (b - 1) && state.dhtSweepProgress < 1.0) {
        card.style.borderColor = '#c084fc';
        card.style.boxShadow = '0 0 14px rgba(168, 85, 247, 0.45)';
      } else {
        card.style.borderColor = 'var(--border-color)';
        card.style.boxShadow = 'none';
      }
    }
  }

  const lblWin = document.getElementById('lbl-dht-time-window');
  if (lblWin) {
    lblWin.textContent = `สตรีมสดเรียลไทม์: 0 – ${Math.round(maxT).toLocaleString()} µs (ความเร็ว ${state.dhtLiveSpeed}x • สแกน ${(state.dhtSweepProgress * 100).toFixed(0)}%)`;
  }
}

/**
 * 4.2 LIVE TIME ROLLING WAVEFORM RENDERER (LOGIC ANALYZER STREAM)
 */
function queueDhtTransmission() {
  state.dhtRollQueue = [];
  // 1. MCU Start (LOW)
  const startLowCount = state.dhtType === "DHT11" ? 16 : 8;
  for (let i = 0; i < startLowCount; i++) state.dhtRollQueue.push({ val: 0, phase: "MCU_START", bitIdx: -1 });
  // 2. MCU Release (HIGH)
  for (let i = 0; i < 3; i++) state.dhtRollQueue.push({ val: 1, phase: "MCU_RELEASE", bitIdx: -1 });
  // 3. DHT ACK (LOW 80us, HIGH 80us)
  for (let i = 0; i < 4; i++) state.dhtRollQueue.push({ val: 0, phase: "DHT_ACK", bitIdx: -1 });
  for (let i = 0; i < 4; i++) state.dhtRollQueue.push({ val: 1, phase: "DHT_ACK", bitIdx: -1 });
  // 4. 40 Bits transmission
  const bits = state.dhtBitsArray || [];
  for (let bIdx = 0; bIdx < bits.length; bIdx++) {
    const bit = bits[bIdx];
    // Bit start LOW (50us)
    for (let i = 0; i < 3; i++) state.dhtRollQueue.push({ val: 0, phase: "BIT_LOW", bitIdx: bIdx });
    // Bit HIGH (26-28us for 0 -> 2 samples; 70us for 1 -> 6 samples)
    const highSamples = (bit === 1) ? 6 : 2;
    for (let i = 0; i < highSamples; i++) state.dhtRollQueue.push({ val: 1, phase: "BIT_HIGH", bitIdx: bIdx });
  }
  // 5. End LOW (50us)
  for (let i = 0; i < 3; i++) state.dhtRollQueue.push({ val: 0, phase: "END", bitIdx: -1 });
  // 6. Return to IDLE HIGH
  for (let i = 0; i < 4; i++) state.dhtRollQueue.push({ val: 1, phase: "IDLE", bitIdx: -1 });
}

function drawDhtLiveRoll(now) {
  const canvas = document.getElementById("canvas-dht");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width, h = canvas.height;

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#030712";
  ctx.fillRect(0, 0, w, h);

  // Grid
  ctx.strokeStyle = "rgba(56, 189, 248, 0.08)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 10; i++) {
    const x = (w / 10) * i;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
  }
  for (let i = 0; i < 6; i++) {
    const y = (h / 6) * i;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }

  const yHigh = 55;
  const yLow = 230;
  const padLeft = 60;
  const plotW = w - padLeft - 20;

  // Voltage labels
  ctx.font = "bold 11px JetBrains Mono, monospace";
  ctx.textAlign = "right";
  ctx.fillStyle = "#38bdf8";
  ctx.fillText("3.3V (HIGH)", padLeft - 10, yHigh + 4);
  ctx.fillStyle = "#cbd5e1";
  ctx.fillText("0.0V (LOW)", padLeft - 10, yLow + 4);

  // Reference Lines: 3.3V HIGH guide & 0.0V LOW baseline
  ctx.strokeStyle = "rgba(56, 189, 248, 0.18)";
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 4]);
  ctx.beginPath(); ctx.moveTo(padLeft, yHigh); ctx.lineTo(padLeft + plotW, yHigh); ctx.stroke();

  ctx.strokeStyle = "rgba(148, 163, 184, 0.55)";
  ctx.lineWidth = 1.4;
  ctx.setLineDash([6, 4]);
  ctx.beginPath(); ctx.moveTo(padLeft, yLow); ctx.lineTo(padLeft + plotW, yLow); ctx.stroke();
  ctx.setLineDash([]);

  // Time reference axis
  ctx.strokeStyle = "rgba(148, 163, 184, 0.2)";
  ctx.beginPath();
  ctx.moveTo(padLeft, yLow + 15);
  ctx.lineTo(padLeft + plotW, yLow + 15);
  ctx.stroke();

  // Advance roll buffer
  if (state.dhtCycleStartTime === 0) state.dhtCycleStartTime = now;
  const elapsedCycle = now - state.dhtCycleStartTime;

  let currentSample = { val: 1, phase: "IDLE", bitIdx: -1 };

  if (state.dhtLiveRunning) {
    if (elapsedCycle >= state.dhtLiveIntervalMs && state.dhtRollQueue.length === 0) {
      queueDhtTransmission();
      state.dhtCycleStartTime = now;
      playTone(920, 0.04);
    }

    const rollStep = Math.max(1, Math.round(state.dhtLiveSpeed * 2));
    for (let s = 0; s < rollStep; s++) {
      if (state.dhtRollQueue.length > 0) {
        currentSample = state.dhtRollQueue.shift();
      } else {
        currentSample = { val: 1, phase: "IDLE", bitIdx: -1 };
      }
      state.dhtRollBuffer.push(currentSample.val);
      if (state.dhtRollBuffer.length > 240) state.dhtRollBuffer.shift();
    }
  }

  // Draw Rolling Waveform
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 2.5;
  ctx.shadowColor = "#38bdf8";
  ctx.shadowBlur = 6;
  ctx.beginPath();

  const buf = state.dhtRollBuffer;
  for (let i = 0; i < buf.length; i++) {
    const px = padLeft + (i / (buf.length - 1)) * plotW;
    const py = buf[i] === 1 ? yHigh : yLow;
    if (i === 0) {
      ctx.moveTo(px, py);
    } else {
      const prevPy = buf[i - 1] === 1 ? yHigh : yLow;
      if (prevPy !== py) ctx.lineTo(px, prevPy);
      ctx.lineTo(px, py);
    }
  }
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Telemetry updates
  state.dhtLiveBusVoltage = currentSample.val === 1 ? 3.3 : 0.0;
  const lblBus = document.getElementById("lbl-live-bus-val");
  if (lblBus) {
    lblBus.textContent = `${state.dhtLiveBusVoltage.toFixed(2)}V (${currentSample.val === 1 ? "HIGH" : "LOW"})`;
    lblBus.style.color = currentSample.val === 1 ? "#38bdf8" : "#94a3b8";
  }
  const ledPin = document.getElementById("live-led-pin");
  if (ledPin) {
    ledPin.style.background = currentSample.val === 1 ? "#38bdf8" : "#334155";
  }

  const lblPhase = document.getElementById("lbl-live-protocol-state");
  if (lblPhase) {
    let pTxt = currentSample.phase;
    if (pTxt === "MCU_START") pTxt = "MCU START SIGNAL (ดึงบัส LOW)";
    else if (pTxt === "MCU_RELEASE") pTxt = "HOST RELEASE (ปล่อยบัส HIGH)";
    else if (pTxt === "DHT_ACK") pTxt = "DHT SENSOR ACK (ตอบรับ 80µs LOW / 80µs HIGH)";
    else if (pTxt.includes("BIT")) pTxt = `กำลังส่งข้อมูล 40 บิต (Bit ${currentSample.bitIdx + 1}/40)`;
    else pTxt = "บัสว่าง (IDLE Pull-up HIGH) • รออ่านรอบถัดไป";

    lblPhase.textContent = `โหมด Live Rolling: ${pTxt}`;
    lblPhase.style.color = currentSample.phase === "IDLE" ? "#34d399" : "#c084fc";
  }

  // Active Byte Card highlighting during rolling
  if (currentSample.bitIdx >= 0) {
    const activeByte = Math.floor(currentSample.bitIdx / 8);
    for (let b = 1; b <= 5; b++) {
      const card = document.getElementById(`b${b}-bits`)?.parentElement;
      if (card) {
        if (activeByte === (b - 1)) {
          card.style.borderColor = "#c084fc";
          card.style.boxShadow = "0 0 14px rgba(168, 85, 247, 0.45)";
        } else {
          card.style.borderColor = "var(--border-color)";
          card.style.boxShadow = "none";
        }
      }
    }
  }

  const lblWin = document.getElementById("lbl-dht-time-window");
  if (lblWin) {
    lblWin.textContent = `กราฟวิ่งไหลต่อเนื่อง (Continuous Rolling): อัปเดตสด 60 FPS • ความเร็ว ${state.dhtLiveSpeed}x`;
  }
}

/**
 * 4.3 FREEZE INSPECTION RENDERER (STATIC 40-BIT PACKET ANALYZER)
 */
function drawDhtScope() {
  const canvas = document.getElementById('canvas-dht');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#030712';
  ctx.fillRect(0, 0, w, h);

  // Grid lines
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 10; i++) {
    const x = (w / 10) * i;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
  }
  for (let i = 0; i < 6; i++) {
    const y = (h / 6) * i;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }

  let tStart = 0;
  let tEnd = state.dhtTotalUs;

  if (state.dhtZoom === 'macro') {
    tStart = 0;
    tEnd = state.dhtTotalUs;
    document.getElementById('lbl-dht-time-window').textContent = `[โหมดภาพนิ่ง] หน้าต่างเวลาเต็มเฟรม: 0 – ${Math.round(tEnd).toLocaleString()} µs`;
  } else if (state.dhtZoom === 'handshake') {
    const startLowUs = (state.dhtType === 'DHT11') ? 18000 : 1200;
    tStart = Math.max(0, startLowUs - 200);
    tEnd = startLowUs + 600;
    document.getElementById('lbl-dht-time-window').textContent = `[โหมดภาพนิ่ง] ขยายรอยต่อ Handshake: ${Math.round(tStart).toLocaleString()} – ${Math.round(tEnd).toLocaleString()} µs`;
  } else if (state.dhtZoom === 'bits') {
    const startLowUs = (state.dhtType === 'DHT11') ? 18000 : 1200;
    tStart = startLowUs + 200;
    tEnd = tStart + 700;
    document.getElementById('lbl-dht-time-window').textContent = `[โหมดภาพนิ่ง] ขยายดูความกว้างบิต 0 vs 1: ${Math.round(tStart).toLocaleString()} – ${Math.round(tEnd).toLocaleString()} µs`;
  }

  const yHigh = 55;
  const yLow = 230;
  const padLeft = 60;
  const plotW = w - padLeft - 20;

  ctx.font = 'bold 11px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('3.3V (HIGH)', padLeft - 10, yHigh + 4);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText('0.0V (LOW)', padLeft - 10, yLow + 4);

  // Reference Lines: 3.3V HIGH guide & 0.0V LOW baseline
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.18)';
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 4]);
  ctx.beginPath(); ctx.moveTo(padLeft, yHigh); ctx.lineTo(padLeft + plotW, yHigh); ctx.stroke();

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
  ctx.lineWidth = 1.4;
  ctx.setLineDash([6, 4]);
  ctx.beginPath(); ctx.moveTo(padLeft, yLow); ctx.lineTo(padLeft + plotW, yLow); ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
  ctx.beginPath();
  ctx.moveTo(padLeft, yLow + 15);
  ctx.lineTo(padLeft + plotW, yLow + 15);
  ctx.stroke();

  const pts = state.dhtWaveform;
  if (!pts || pts.length === 0) return;

  function toX(t) {
    return padLeft + ((t - tStart) / (tEnd - tStart)) * plotW;
  }

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  let started = false;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const px = Math.min(padLeft + plotW, Math.max(padLeft, toX(p.t)));
    const py = p.val === 1 ? yHigh : yLow;
    if (!started) { ctx.moveTo(px, py); started = true; } else { ctx.lineTo(px, py); }
  }
  ctx.stroke();

  // Draw Annotations in Zoomed Views
  if (state.dhtZoom === 'bits' || state.dhtZoom === 'handshake') {
    ctx.textAlign = 'center';
    for (let i = 0; i < pts.length - 1; i++) {
      const p1 = pts[i];
      const p2 = pts[i + 1];
      if (p1.val === 1 && p1.phase === 'BIT_HIGH' && p1.t >= tStart && p2.t <= tEnd) {
        const xMid = toX((p1.t + p2.t) / 2);
        const bitVal = p1.bitVal;
        const dur = Math.round(p2.t - p1.t);

        ctx.fillStyle = bitVal === 1 ? 'rgba(168, 85, 247, 0.18)' : 'rgba(56, 189, 248, 0.15)';
        ctx.fillRect(toX(p1.t), yHigh - 22, toX(p2.t) - toX(p1.t), yLow - yHigh + 30);

        ctx.fillStyle = bitVal === 1 ? '#c084fc' : '#38bdf8';
        ctx.font = 'bold 12px "JetBrains Mono", monospace';
        ctx.fillText(`Bit '${bitVal}'`, xMid, yHigh - 8);
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillText(`${dur} µs`, xMid, yLow - 15);
      }
    }
  }

  // Set freeze banner text
  const lblPhase = document.getElementById('lbl-live-protocol-state');
  if (lblPhase) {
    lblPhase.textContent = '⏸️ โหมดหยุดภาพ (Freeze) • สามารถซูมดูรูปคลื่นและวัดความกว้างบิตได้';
    lblPhase.style.color = '#c084fc';
  }
}

/* ===================================================================
   5. ULTRASONIC HC-SR04 60 FPS ROLLING LOGIC ANALYZER & LIVE ToF ENGINE
   =================================================================== */
function toggleUltraLiveMode() {
  toggleUltraPause();
}

function toggleUltraPause() {
  state.ultraPaused = !state.ultraPaused;
  const btn = document.getElementById("btn-ultra-pause");
  const lbl = document.getElementById("lbl-ultra-pause");
  if (btn && lbl) {
    btn.classList.toggle("active", state.ultraPaused);
    lbl.textContent = state.ultraPaused ? "เล่นต่อ (Resume)" : "หยุดชั่วคราว";
  }
  const statusLbl = document.getElementById("lbl-ultra-live-status");
  if (statusLbl) {
    statusLbl.textContent = state.ultraPaused ? "หยุดชั่วคราว (Paused)" : "สตรีมสด (Live Time 60 FPS)";
  }
  playTone(state.ultraPaused ? 520 : 820, 0.05);
}

function clearUltraTracks() {
  state.ultraTracks.trig.fill(0);
  state.ultraTracks.burst.fill(0);
  state.ultraTracks.echo.fill(0);
  state.ultraPingQueue = [];
  playTone(450, 0.05);
}

function pingUltrasonicManual() {
  queueUltrasonicPing();
  playTone(2400, 0.04, "triangle");
}

function setUltraPingRate(rate) {
  ["slow", "med", "fast"].forEach(r => {
    document.getElementById(`btn-ping-${r}`)?.classList.toggle("active", r === rate);
  });
  if (rate === "slow") state.ultraPingIntervalMs = 2000;
  else if (rate === "med") state.ultraPingIntervalMs = 1000;
  else if (rate === "fast") state.ultraPingIntervalMs = 400;
  playTone(650, 0.04);
}

function setUltraScrollSpeed(spd) {
  state.ultraScrollSpeed = spd;
  ["slow", "normal", "fast"].forEach((k, idx) => {
    const s = idx + 1;
    document.getElementById(`btn-uscroll-${k}`)?.classList.toggle("active", s === spd);
  });
  playTone(720, 0.04);
}

function updateUltrasonicSimulation() {
  const sliderDist = document.getElementById("slider-target-distance");
  const sliderTemp = document.getElementById("slider-ultra-temp");

  if (sliderDist) state.ultraDistanceCm = parseFloat(sliderDist.value);
  if (sliderTemp) state.ultraTempC = parseFloat(sliderTemp.value);

  document.getElementById("val-target-distance").textContent = `${state.ultraDistanceCm} cm`;
  document.getElementById("val-ultra-temp").textContent = `${state.ultraTempC.toFixed(1)} °C`;

  // Physics Calculations
  const speedMps = 331.3 + (0.606 * state.ultraTempC);
  const speedCmPerUs = speedMps * 0.0001;
  const echoDurationUs = (2.0 * state.ultraDistanceCm) / speedCmPerUs;

  document.getElementById("calc-speed").textContent = `${speedMps.toFixed(1)} m/s`;
  document.getElementById("calc-time").textContent = `${Math.round(echoDurationUs).toLocaleString()} µs`;
  document.getElementById("calc-distance").textContent = `${state.ultraDistanceCm.toFixed(2)} cm`;
  document.getElementById("lbl-echo-duration").textContent = `${Math.round(echoDurationUs).toLocaleString()} µs`;

  const badge = document.getElementById("badge-target-status");
  if (badge) {
    if (state.ultraDistanceCm < 2) {
      badge.className = "chip-badge warn";
      badge.textContent = "ระยะบอด (< 2 cm)";
    } else if (state.ultraDistanceCm > 400) {
      badge.className = "chip-badge err";
      badge.textContent = "เกินระยะตรวจจับ (> 400 cm)";
    } else {
      badge.className = "chip-badge on";
      badge.textContent = "ระยะตรวจจับสมบูรณ์";
    }
  }

  // Draw obstacle visualizer immediately if paused
  if (state.ultraPaused) {
    drawObstacleVisualizerLive(0);
  }
}

function queueUltrasonicPing() {
  playTone(2200, 0.03, "triangle", 0.05);

  // 1. Trig pulse (HIGH for 3 samples -> 10us pulse)
  state.ultraPingQueue.push({ trig: 1, burst: 0, echo: 0 });
  state.ultraPingQueue.push({ trig: 1, burst: 0, echo: 0 });
  state.ultraPingQueue.push({ trig: 1, burst: 0, echo: 0 });

  // 2. Sonic Burst (8-10 samples of 40 kHz acoustic burst)
  const burstAngles = [0.2, 0.9, -0.9, 0.85, -0.85, 0.7, -0.7, 0.5, -0.4, 0];
  burstAngles.forEach(v => {
    state.ultraPingQueue.push({ trig: 0, burst: v, echo: 0 });
  });

  // 3. Acoustic propagation delay (2 samples before echo rises)
  state.ultraPingQueue.push({ trig: 0, burst: 0, echo: 0 });
  state.ultraPingQueue.push({ trig: 0, burst: 0, echo: 0 });

  // 4. Echo pulse width proportional to distance (2cm to 400cm -> 3 to 95 samples)
  const echoSampleCount = Math.max(3, Math.round((state.ultraDistanceCm / 400) * 95));
  for (let i = 0; i < echoSampleCount; i++) {
    state.ultraPingQueue.push({ trig: 0, burst: 0, echo: 1 });
  }

  // 5. Echo returns to 0
  state.ultraPingQueue.push({ trig: 0, burst: 0, echo: 0 });
  state.ultraPingQueue.push({ trig: 0, burst: 0, echo: 0 });

  // Start sound wave arc animation
  state.ultraObstacleWave = {
    progress: 0,
    totalMs: Math.max(250, Math.min(800, (state.ultraDistanceCm / 400) * 800))
  };
}

function pingUltrasonic() {
  pingUltrasonicManual();
}

/**
 * 5.1 LIVE TIME 60 FPS ULTRASONIC RENDERER (ROLLING LOGIC ANALYZER ENGINE)
 */
function stepAndDrawUltrasonicLive(now) {
  if (!state.ultraLastFrameTime) state.ultraLastFrameTime = now;
  const dt = Math.min(100, now - state.ultraLastFrameTime);
  state.ultraLastFrameTime = now;

  // Live dynamic slider read
  const sliderDist = document.getElementById("slider-target-distance");
  const sliderTemp = document.getElementById("slider-ultra-temp");
  if (sliderDist) state.ultraDistanceCm = parseFloat(sliderDist.value);
  if (sliderTemp) state.ultraTempC = parseFloat(sliderTemp.value);

  // Update physics calculations
  const speedMps = 331.3 + (0.606 * state.ultraTempC);
  const speedCmPerUs = speedMps * 0.0001;
  const echoDurationUs = (2.0 * state.ultraDistanceCm) / speedCmPerUs;

  document.getElementById("calc-speed").textContent = `${speedMps.toFixed(1)} m/s`;
  document.getElementById("calc-time").textContent = `${Math.round(echoDurationUs).toLocaleString()} µs`;
  document.getElementById("calc-distance").textContent = `${state.ultraDistanceCm.toFixed(2)} cm`;
  document.getElementById("lbl-echo-duration").textContent = `${Math.round(echoDurationUs).toLocaleString()} µs`;

  // Status badge
  const badge = document.getElementById("badge-target-status");
  if (badge) {
    if (state.ultraDistanceCm < 2) {
      badge.className = "chip-badge warn";
      badge.textContent = "ระยะบอด (< 2 cm)";
    } else if (state.ultraDistanceCm > 400) {
      badge.className = "chip-badge err";
      badge.textContent = "เกินระยะตรวจจับ (> 400 cm)";
    } else {
      badge.className = "chip-badge on";
      badge.textContent = "ระยะตรวจจับสมบูรณ์";
    }
  }

  // Handle countdown for automatic periodic ping
  if (!state.ultraPaused) {
    state.ultraNextPingCountdownMs -= dt;
    if (state.ultraNextPingCountdownMs <= 0) {
      queueUltrasonicPing();
      state.ultraNextPingCountdownMs = state.ultraPingIntervalMs;
    }

    // Step the rolling buffers
    const steps = state.ultraScrollSpeed;
    for (let s = 0; s < steps; s++) {
      let sample = { trig: 0, burst: 0, echo: 0 };
      if (state.ultraPingQueue.length > 0) {
        sample = state.ultraPingQueue.shift();
      }
      state.ultraTracks.trig.push(sample.trig);
      state.ultraTracks.trig.shift();

      state.ultraTracks.burst.push(sample.burst);
      state.ultraTracks.burst.shift();

      state.ultraTracks.echo.push(sample.echo);
      state.ultraTracks.echo.shift();
    }
  }

  // Draw Rolling Scope Canvas
  drawUltrasonicRollingScope();

  // Draw Obstacle Visualizer
  drawObstacleVisualizerLive(dt);
}

function drawUltrasonicRollingScope() {
  const canvas = document.getElementById("canvas-ultrasonic");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width, h = canvas.height;

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#050b14";
  ctx.fillRect(0, 0, w, h);

  // Oscilloscope Grid
  ctx.strokeStyle = "rgba(56, 189, 248, 0.08)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 10; i++) {
    const x = (w / 10) * i;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
  }
  for (let i = 0; i < 6; i++) {
    const y = (h / 6) * i;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }

  const channels = [
    {
      name: "CH1: TRIG (GPIO 5)",
      sub: "10 µs Pulse Out",
      data: state.ultraTracks.trig,
      color: "#38bdf8",
      type: "digital"
    },
    {
      name: "Sonic Burst (40kHz)",
      sub: "8 Acoustic Cycles",
      data: state.ultraTracks.burst,
      color: "#f59e0b",
      type: "analog"
    },
    {
      name: "CH2: ECHO (GPIO 18)",
      sub: "3.3V Divided (ToF Pulse)",
      data: state.ultraTracks.echo,
      color: "#a855f7",
      type: "digital",
      fill: "rgba(168, 85, 247, 0.18)"
    }
  ];

  const padLeft = 145;
  const padRight = 15;
  const plotW = w - padLeft - padRight;
  const chH = 86;

  channels.forEach((ch, idx) => {
    const yTop = 15 + idx * chH;
    const yHigh = yTop + 14;
    const yLow = yTop + 62;
    const yMid = yTop + 38;

    // Track boundary box
    ctx.strokeStyle = "rgba(148, 163, 184, 0.12)";
    ctx.lineWidth = 1;
    ctx.strokeRect(padLeft, yTop, plotW, chH - 10);

    // Track labels
    ctx.fillStyle = ch.color;
    ctx.font = "bold 11px JetBrains Mono, monospace";
    ctx.textAlign = "left";
    ctx.fillText(ch.name, 12, yTop + 24);

    ctx.font = "10px JetBrains Mono, monospace";
    ctx.fillStyle = "#64748b";
    ctx.fillText(ch.sub, 12, yTop + 42);

    // High / Low voltage labels & 0V reference baseline on track
    if (ch.type === "digital") {
      ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 4]);
      ctx.beginPath(); ctx.moveTo(padLeft, yHigh); ctx.lineTo(padLeft + plotW, yHigh); ctx.stroke();

      ctx.strokeStyle = "rgba(148, 163, 184, 0.5)";
      ctx.lineWidth = 1.2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(padLeft, yLow); ctx.lineTo(padLeft + plotW, yLow); ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = "bold 9px JetBrains Mono, monospace";
      ctx.textAlign = "right";
      ctx.fillStyle = "rgba(203, 213, 225, 0.7)";
      ctx.fillText("3.3V", padLeft - 6, yHigh + 3);
      ctx.fillStyle = "#cbd5e1";
      ctx.fillText("0.0V", padLeft - 6, yLow + 3);
    } else {
      // Analog 40kHz center 0V reference line
      ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
      ctx.lineWidth = 1.2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(padLeft, yMid); ctx.lineTo(padLeft + plotW, yMid); ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = "bold 9px JetBrains Mono, monospace";
      ctx.textAlign = "right";
      ctx.fillStyle = "#cbd5e1";
      ctx.fillText("0V", padLeft - 6, yMid + 3);
    }

    // Waveform
    ctx.strokeStyle = ch.color;
    ctx.lineWidth = 2.2;
    ctx.beginPath();

    const len = state.ultraHistoryLen;
    if (ch.type === "digital") {
      for (let i = 0; i < len; i++) {
        const val = ch.data[i];
        const px = padLeft + (i / (len - 1)) * plotW;
        const py = val === 1 ? yHigh : yLow;
        if (i === 0) {
          ctx.moveTo(px, py);
        } else {
          const prevVal = ch.data[i - 1];
          const prevPy = prevVal === 1 ? yHigh : yLow;
          if (prevPy !== py) ctx.lineTo(px, prevPy);
          ctx.lineTo(px, py);
        }
      }
      ctx.stroke();

      // Shaded fill under pulse (especially for ECHO pulse)
      if (ch.fill) {
        ctx.fillStyle = ch.fill;
        let inPulse = false;
        let pulseStartPx = 0;
        for (let i = 0; i < len; i++) {
          const val = ch.data[i];
          const px = padLeft + (i / (len - 1)) * plotW;
          if (val === 1 && !inPulse) {
            inPulse = true;
            pulseStartPx = px;
          } else if (val === 0 && inPulse) {
            inPulse = false;
            ctx.fillRect(pulseStartPx, yHigh, px - pulseStartPx, yLow - yHigh);
          }
        }
        if (inPulse) {
          ctx.fillRect(pulseStartPx, yHigh, (padLeft + plotW) - pulseStartPx, yLow - yHigh);
        }
      }
    } else {
      // Analog burst wave
      for (let i = 0; i < len; i++) {
        const val = ch.data[i];
        const px = padLeft + (i / (len - 1)) * plotW;
        const py = yMid - (val * 20);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  });

  // Time direction and axis indicator
  ctx.fillStyle = "#64748b";
  ctx.font = "10px JetBrains Mono, monospace";
  ctx.textAlign = "left";
  ctx.fillText("← สัญญาณที่ผ่านไปแล้ว (Past)", padLeft, h - 6);
  ctx.textAlign = "right";
  ctx.fillStyle = "#34d399";
  ctx.fillText("สัญญาณสดแบบเรียลไทม์ (Live Rolling 60 FPS) →", padLeft + plotW, h - 6);
}

function drawObstacleVisualizerLive(dt) {
  const canvas = document.getElementById("canvas-obstacle");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width, h = canvas.height;

  ctx.clearRect(0, 0, w, h);

  // Transducer Module
  ctx.fillStyle = "#1e293b";
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 2;
  ctx.fillRect(15, 25, 45, 70);
  ctx.strokeRect(15, 25, 45, 70);

  ctx.fillStyle = "#0284c7";
  ctx.beginPath(); ctx.arc(38, 45, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#fff"; ctx.font = "bold 9px sans-serif"; ctx.textAlign = "center";
  ctx.fillText("T", 38, 48);

  ctx.fillStyle = "#0284c7";
  ctx.beginPath(); ctx.arc(38, 75, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#fff"; ctx.fillText("R", 38, 78);

  // Obstacle
  const normDist = (state.ultraDistanceCm - 2) / (400 - 2);
  const targetX = 90 + normDist * (w - 140);

  ctx.fillStyle = "#f43f5e";
  ctx.strokeStyle = "#fda4af";
  ctx.fillRect(targetX, 20, 20, 80);
  ctx.strokeRect(targetX, 20, 20, 80);

  // Distance line
  ctx.strokeStyle = "rgba(148, 163, 184, 0.4)";
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(60, 60);
  ctx.lineTo(targetX, 60);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = "#a855f7";
  ctx.font = "bold 11px JetBrains Mono, monospace";
  ctx.fillText(`${state.ultraDistanceCm} cm`, (60 + targetX) / 2, 54);

  // Live Sound wave pulse animation traveling to target and reflecting back
  if (state.ultraObstacleWave) {
    state.ultraObstacleWave.progress += dt / state.ultraObstacleWave.totalMs;
    const prog = state.ultraObstacleWave.progress;

    if (prog <= 0.5) {
      // Forward acoustic wave (T -> Obstacle)
      const fwProg = prog * 2;
      const waveX = 60 + fwProg * (targetX - 60);
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(waveX, 45, 16, -Math.PI / 3, Math.PI / 3);
      ctx.stroke();
    } else if (prog <= 1.0) {
      // Reflected acoustic echo (Obstacle -> R)
      const retProg = (prog - 0.5) * 2;
      const waveX = targetX - retProg * (targetX - 60);
      ctx.strokeStyle = "#a855f7";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(waveX, 75, 16, Math.PI * 2 / 3, Math.PI * 4 / 3);
      ctx.stroke();
    } else {
      state.ultraObstacleWave = null;
    }
  }
}

/**
 * 60 FPS MASTER ANIMATION LOOP
 */
function masterAnimLoop(timestamp) {
  const activeTab = document.querySelector(".tab-content.active")?.id;

  if (activeTab === "tab-dht") {
    if (state.dhtMode === "live") {
      if (state.dhtLiveType === "sweep") {
        drawDhtLiveSweep(timestamp);
      } else {
        drawDhtLiveRoll(timestamp);
      }
    }
  } else if (activeTab === "tab-ultrasonic") {
    stepAndDrawUltrasonicLive(timestamp);
  }

  requestAnimationFrame(masterAnimLoop);
}

/* ===================================================================
   6. WOKWI INTERACTIVE SIMULATOR & EXPERIMENTS ENGINE
   =================================================================== */

// Global state extension for Wokwi
state.wokwiCurrentExp = 'dht'; // 'dht', 'ultra', 'combo'
state.wokwiCurrentTab = 'sketch'; // 'sketch', 'diagram', 'lib', 'serial'
state.wokwiCurrentView = 'wokwi'; // 'wokwi', 'svg'
state.wokwiIsRunning = false;
state.wokwiSimStartTime = 0;
state.wokwiSimTimerInterval = null;
state.wokwiSimLogInterval = null;
state.wokwiSimDHTTemp = 25.5;
state.wokwiSimDHTHumi = 60.0;
state.wokwiSimUltraDist = 50.0;

const WOKWI_EXPERIMENTS = {
  dht: {
    name: '1. เซ็นเซอร์ DHT22 (วัดอุณหภูมิและความชื้น 1-Wire)',
    badge: 'ESP32 DevKit v4 • DHT22 Wokwi Ready',
    sketch: `/**
 * LAB 05 - Experiment 1: ESP32 with DHT22 (AM2302)
 * Protocol: Single-Wire Bus (Half-Duplex 40-Bit)
 * Pin: GPIO 4 (with 10k Pull-up to 3.3V)
 */
#include <Arduino.h>
#include <DHT.h>

#define DHTPIN 4
#define DHTTYPE DHT22

DHT dht(DHTPIN, DHTTYPE);

void setup() {
  Serial.begin(115200);
  delay(1000);
  Serial.println("\n==========================================");
  Serial.println("  ESP32 DHT22 1-Wire Sensor Simulation");
  Serial.println("==========================================");
  dht.begin();
  Serial.println("[Ready] Reading sensor every 2 seconds...\n");
}

void loop() {
  float h = dht.readHumidity();
  float t = dht.readTemperature();

  if (isnan(h) || isnan(t)) {
    Serial.println("[Error] Failed to read from DHT22! Check pull-up resistor on GPIO 4.");
  } else {
    Serial.printf("[DHT22] Humidity: %.1f %% | Temperature: %.1f °C\n", h, t);
  }
  delay(2000); // 2s rate limit for DHT22
}`,
    diagram: `{
  "version": 1,
  "author": "MCU WebApps IoT Lab",
  "editor": "wokwi",
  "parts": [
    { "type": "board-esp32-devkit-c-v4", "id": "esp", "top": 40, "left": 80, "attrs": {} },
    { "type": "wokwi-dht22", "id": "dht", "top": -70, "left": -30, "attrs": { "temperature": "25.5", "humidity": "60.0" } },
    { "type": "wokwi-resistor", "id": "r_pullup", "top": 10, "left": -20, "attrs": { "value": "10000" } },
    { "type": "wokwi-logic-analyzer", "id": "logic", "top": 240, "left": -60, "attrs": { "filename": "dht22_waveform.vcd" } }
  ],
  "connections": [
    [ "esp:3V3", "dht:VCC", "red", [ "v0" ] ],
    [ "esp:GND.1", "dht:GND", "black", [ "v0" ] ],
    [ "esp:4", "dht:SDA", "green", [ "v0" ] ],
    [ "esp:3V3", "r_pullup:1", "red", [ "v0" ] ],
    [ "dht:SDA", "r_pullup:2", "green", [ "v0" ] ],
    [ "dht:SDA", "logic:D0", "green", [ "v0" ] ],
    [ "esp:GND.1", "logic:GND", "black", [ "v0" ] ]
  ]
}`,
    lib: `Adafruit Unified Sensor
DHT sensor library`,
    pinout: [
      { pin: 'DHT Pin 1 (VCC)', esp: '3V3', desc: 'จ่ายไฟเลี้ยง 3.3V ให้กับตัวเซ็นเซอร์', color: '#f43f5e' },
      { pin: 'DHT Pin 2 (DATA)', esp: 'GPIO 4', desc: 'บัสข้อมูลสายเดี่ยว (Single-Wire) พร้อม R Pull-up 10k ต่อไปที่ 3.3V', color: '#10b981' },
      { pin: 'DHT Pin 3 (NC)', esp: 'ไม่ต่อ', desc: 'ขาว่าง (No Connect / ห้ามต่อลงกราวด์)', color: '#64748b' },
      { pin: 'DHT Pin 4 (GND)', esp: 'GND', desc: 'กราวด์ร่วมของระบบ', color: '#94a3b8' }
    ]
  },

  ultra: {
    name: '2. เซ็นเซอร์ Ultrasonic HC-SR04 (วัดระยะทาง Time-of-Flight)',
    badge: 'ESP32 DevKit v4 • HC-SR04 Wokwi Ready',
    sketch: `/**
 * LAB 05 - Experiment 2: ESP32 with HC-SR04 Ultrasonic
 * Protocol: Acoustic Time-of-Flight (40 kHz)
 * Pins: TRIG=GPIO 5 (Out), ECHO=GPIO 18 (In via 1k/2k Voltage Divider)
 */
#include <Arduino.h>

#define TRIG_PIN 5
#define ECHO_PIN 18

void setup() {
  Serial.begin(115200);
  delay(1000);
  Serial.println("\n==========================================");
  Serial.println("  ESP32 HC-SR04 Ultrasonic Simulation");
  Serial.println("==========================================");

  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  digitalWrite(TRIG_PIN, LOW);
  Serial.println("[Ready] Ultrasonic initialized with Voltage Divider on ECHO.\n");
}

void loop() {
  // Send 10us trigger pulse
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(4);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);

  // Measure echo pulse width (Timeout 30,000us ~ 500cm)
  unsigned long duration = pulseIn(ECHO_PIN, HIGH, 30000);

  if (duration == 0) {
    Serial.println("[HC-SR04] Timeout / Out of range (> 400 cm)!");
  } else {
    // Speed of sound at 20°C: 343 m/s = 0.0343 cm/us
    float distanceCm = (duration * 0.0343) / 2.0;
    Serial.printf("[HC-SR04] Echo Time: %5lu us | Distance: %6.2f cm\n", duration, distanceCm);
  }
  delay(500); // 2Hz rate
}`,
    diagram: `{
  "version": 1,
  "author": "MCU WebApps IoT Lab",
  "editor": "wokwi",
  "parts": [
    { "type": "board-esp32-devkit-c-v4", "id": "esp", "top": 40, "left": 80, "attrs": {} },
    { "type": "wokwi-hc-sr04", "id": "ultrasonic", "top": -70, "left": 180, "attrs": { "distance": "50" } },
    { "type": "wokwi-resistor", "id": "r_div1", "top": 120, "left": 280, "attrs": { "value": "1000" } },
    { "type": "wokwi-resistor", "id": "r_div2", "top": 170, "left": 280, "attrs": { "value": "2000" } },
    { "type": "wokwi-logic-analyzer", "id": "logic", "top": 240, "left": -60, "attrs": { "filename": "ultrasonic_waveform.vcd" } }
  ],
  "connections": [
    [ "esp:5V", "ultrasonic:VCC", "red", [ "v0" ] ],
    [ "esp:GND.2", "ultrasonic:GND", "black", [ "v0" ] ],
    [ "esp:5", "ultrasonic:TRIG", "blue", [ "v0" ] ],
    [ "ultrasonic:ECHO", "r_div1:1", "orange", [ "v0" ] ],
    [ "r_div1:2", "esp:18", "purple", [ "v0" ] ],
    [ "r_div1:2", "r_div2:1", "purple", [ "v0" ] ],
    [ "r_div2:2", "esp:GND.2", "black", [ "v0" ] ],
    [ "esp:5", "logic:D1", "blue", [ "v0" ] ],
    [ "esp:18", "logic:D2", "purple", [ "v0" ] ],
    [ "esp:GND.1", "logic:GND", "black", [ "v0" ] ]
  ]
}`,
    lib: `// HC-SR04 uses built-in Arduino pulseIn() functions`,
    pinout: [
      { pin: 'HC-SR04 VCC', esp: '5V (VIN)', desc: 'ไฟเลี้ยง 5.0V สำหรับภาคส่งคลื่นเสียงอุลตร้าโซนิค', color: '#f43f5e' },
      { pin: 'HC-SR04 TRIG', esp: 'GPIO 5', desc: 'รับพัลส์ 10 µs จาก ESP32 (3.3V สั่งงาน TTL 5V ได้โดยตรง)', color: '#38bdf8' },
      { pin: 'HC-SR04 ECHO (5V)', esp: 'GPIO 18 via R1/R2', desc: 'ลดทอนแรงดัน 5V เหลือ 3.33V ด้วย R1(1k) + R2(2k) เข้า GPIO 18', color: '#c084fc' },
      { pin: 'HC-SR04 GND', esp: 'GND', desc: 'กราวด์ร่วมของระบบทั้งหมด', color: '#94a3b8' }
    ]
  },

  combo: {
    name: '3. ระบบรวมเซ็นเซอร์ DHT22 + HC-SR04 (ชดเชยอุณหภูมิตามเวลาจริง)',
    badge: 'ESP32 DevKit v4 • Multi-Sensor Timing Lab',
    sketch: `/**
 * LAB 05 - Experiment 3: Full Multi-Sensor System
 * Hardware:
 *   - DHT22 SDA -> GPIO 4 (10k Pull-up to 3.3V)
 *   - HC-SR04 TRIG -> GPIO 5
 *   - HC-SR04 ECHO -> GPIO 18 (via 1k/2k Divider: 5V -> 3.33V)
 */
#include <Arduino.h>
#include <DHT.h>

#define DHTPIN 4
#define DHTTYPE DHT22
#define TRIG_PIN 5
#define ECHO_PIN 18

DHT dht(DHTPIN, DHTTYPE);

void setup() {
  Serial.begin(115200);
  delay(1000);
  Serial.println("\n=======================================================");
  Serial.println("  ESP32 DHT22 + HC-SR04 Temperature-Compensated System");
  Serial.println("=======================================================");

  dht.begin();
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  digitalWrite(TRIG_PIN, LOW);
  Serial.println("[Ready] System initialized. Logging every 2 seconds...\n");
}

void loop() {
  // 1. Read Ambient Temperature & Humidity
  float h = dht.readHumidity();
  float t = dht.readTemperature();
  if (isnan(h) || isnan(t)) t = 25.0; // Fallback

  // 2. Trigger HC-SR04
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(4);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);

  unsigned long duration = pulseIn(ECHO_PIN, HIGH, 30000);

  // 3. Dynamic Physics Calculation: v = 331.3 + (0.606 * T)
  float speedOfSound = 331.3 + (0.606 * t); // m/s
  float distanceCm = (duration * (speedOfSound * 0.0001)) / 2.0;

  Serial.printf("[COMBO] Temp: %4.1f °C | Humi: %4.1f %% | Sound: %5.1f m/s | Echo: %5lu us | Dist: %6.2f cm\n",
                t, h, speedOfSound, duration, distanceCm);

  delay(2000);
}`,
    diagram: `{
  "version": 1,
  "author": "MCU WebApps IoT Lab",
  "editor": "wokwi",
  "parts": [
    { "type": "board-esp32-devkit-c-v4", "id": "esp", "top": 50, "left": 100, "attrs": {} },
    { "type": "wokwi-dht22", "id": "dht", "top": -80, "left": -50, "attrs": { "temperature": "25.5", "humidity": "60.0" } },
    { "type": "wokwi-hc-sr04", "id": "ultrasonic", "top": -80, "left": 260, "attrs": { "distance": "50" } },
    { "type": "wokwi-resistor", "id": "r_pullup", "top": 20, "left": -20, "attrs": { "value": "10000" } },
    { "type": "wokwi-resistor", "id": "r_div1", "top": 120, "left": 360, "attrs": { "value": "1000" } },
    { "type": "wokwi-resistor", "id": "r_div2", "top": 170, "left": 360, "attrs": { "value": "2000" } },
    { "type": "wokwi-logic-analyzer", "id": "logic", "top": 260, "left": -60, "attrs": { "filename": "esp32_sensor_waveform.vcd" } }
  ],
  "connections": [
    [ "esp:3V3", "dht:VCC", "red", [ "v0" ] ],
    [ "esp:GND.1", "dht:GND", "black", [ "v0" ] ],
    [ "esp:4", "dht:SDA", "green", [ "v0" ] ],
    [ "esp:3V3", "r_pullup:1", "red", [ "v0" ] ],
    [ "dht:SDA", "r_pullup:2", "green", [ "v0" ] ],
    [ "esp:5V", "ultrasonic:VCC", "red", [ "v0" ] ],
    [ "esp:GND.2", "ultrasonic:GND", "black", [ "v0" ] ],
    [ "esp:5", "ultrasonic:TRIG", "blue", [ "v0" ] ],
    [ "ultrasonic:ECHO", "r_div1:1", "orange", [ "v0" ] ],
    [ "r_div1:2", "esp:18", "purple", [ "v0" ] ],
    [ "r_div1:2", "r_div2:1", "purple", [ "v0" ] ],
    [ "r_div2:2", "esp:GND.2", "black", [ "v0" ] ],
    [ "dht:SDA", "logic:D0", "green", [ "v0" ] ],
    [ "esp:5", "logic:D1", "blue", [ "v0" ] ],
    [ "esp:18", "logic:D2", "purple", [ "v0" ] ],
    [ "esp:GND.1", "logic:GND", "black", [ "v0" ] ]
  ]
}`,
    lib: `Adafruit Unified Sensor
DHT sensor library`,
    pinout: [
      { pin: 'DHT22 DATA', esp: 'GPIO 4', desc: 'Single-Wire Bus พร้อม 10k Pull-up to 3.3V', color: '#10b981' },
      { pin: 'HC-SR04 TRIG', esp: 'GPIO 5', desc: 'Trigger Output 10 µs HIGH', color: '#38bdf8' },
      { pin: 'HC-SR04 ECHO', esp: 'GPIO 18', desc: 'Echo Input ผ่านวงจรแบ่งแรงดัน 5V -> 3.33V', color: '#c084fc' },
      { pin: 'Power & Ground', esp: '3V3 / 5V / GND', desc: '3.3V สำหรับ DHT22, 5V สำหรับ HC-SR04, GND ร่วมกัน', color: '#f43f5e' }
    ]
  }
};

/**
 * 6.1 EXPERIMENT SWITCHING & VIEWS
 */
function selectWokwiExperiment(expKey) {
  state.wokwiCurrentExp = expKey;

  // Toggle toolbar buttons
  ['dht', 'ultra', 'combo'].forEach(k => {
    document.getElementById(`btn-exp-${k}`)?.classList.toggle('active', k === expKey);
  });

  const exp = WOKWI_EXPERIMENTS[expKey];
  if (!exp) return;

  // Update badge
  const badge = document.getElementById('wokwi-exp-badge');
  if (badge) badge.textContent = exp.badge;

  // Update code content
  updateWokwiCodeDisplay();

  // Render hardware visual stage
  renderWokwiHardwareStage();

  // Render dynamic sensor sliders
  renderWokwiSensorControls();

  // Render SVG schematic view
  renderWokwiSvgView();

  // Reset simulator if running
  if (state.wokwiIsRunning) {
    appendWokwiSerialLog(`\n--- สลับสู่: ${exp.name} ---\n`);
  }

  playTone(700, 0.04);
}

function switchWokwiView(viewKey) {
  state.wokwiCurrentView = viewKey;
  const isWokwi = (viewKey === 'wokwi');

  document.getElementById('btn-view-wokwi')?.classList.toggle('active', isWokwi);
  document.getElementById('btn-view-svg')?.classList.toggle('active', !isWokwi);

  const vWokwi = document.getElementById('wokwi-workspace-view');
  const vSvg = document.getElementById('wokwi-svg-view');

  if (vWokwi) vWokwi.style.display = isWokwi ? 'block' : 'none';
  if (vSvg) vSvg.style.display = isWokwi ? 'none' : 'block';

  if (!isWokwi) {
    renderWokwiSvgView();
  }
  playTone(620, 0.04);
}

function toggleWokwiFullscreen() {
  const card = document.getElementById('card-wokwi-main');
  if (!card) return;

  if (!document.fullscreenElement) {
    card.requestFullscreen().catch(err => {
      alert(`ไม่สามารถเปิดเต็มจอได้: ${err.message}`);
    });
    document.getElementById('btn-view-full').innerHTML = '<i class="fa-solid fa-compress"></i> ย่อขนาด';
  } else {
    document.exitFullscreen();
    document.getElementById('btn-view-full').innerHTML = '<i class="fa-solid fa-expand"></i> โหมดเต็มจอ';
  }
}

function switchWokwiTab(tabKey) {
  state.wokwiCurrentTab = tabKey;
  ['sketch', 'diagram', 'lib', 'serial'].forEach(k => {
    document.getElementById(`tab-wokwi-code-${k}`)?.classList.toggle('active', k === tabKey);
  });

  const editor = document.getElementById('wokwi-editor-content');
  const serial = document.getElementById('wokwi-serial-pane');

  if (tabKey === 'serial') {
    if (editor) editor.style.display = 'none';
    if (serial) serial.style.display = 'block';
  } else {
    if (editor) editor.style.display = 'block';
    if (serial) serial.style.display = 'none';
    updateWokwiCodeDisplay();
  }
  playTone(550, 0.03);
}

function updateWokwiCodeDisplay() {
  const exp = WOKWI_EXPERIMENTS[state.wokwiCurrentExp];
  if (!exp) return;

  const editor = document.getElementById('wokwi-editor-content');
  if (!editor) return;

  if (state.wokwiCurrentTab === 'sketch') {
    editor.textContent = exp.sketch;
  } else if (state.wokwiCurrentTab === 'diagram') {
    editor.textContent = exp.diagram;
  } else if (state.wokwiCurrentTab === 'lib') {
    editor.textContent = exp.lib;
  }
}

function copyCurrentWokwiCode() {
  const editor = document.getElementById('wokwi-editor-content');
  if (editor) {
    navigator.clipboard.writeText(editor.textContent).then(() => {
      alert('คัดลอกโค้ดเรียบร้อยแล้ว!');
      playTone(850, 0.04);
    });
  }
}

/**
 * 6.2 WOKWI HARDWARE VISUAL STAGE & CONTROLS
 */
function renderWokwiHardwareStage() {
  const stage = document.getElementById('wokwi-hardware-stage');
  if (!stage) return;

  const exp = state.wokwiCurrentExp;

  if (exp === 'dht') {
    stage.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:center;gap:2rem;width:100%;flex-wrap:wrap;">
        <!-- ESP32 Board -->
        <div style="background:#1e293b;border:2px solid #38bdf8;border-radius:10px;padding:1.2rem 1rem;width:140px;text-align:center;box-shadow:0 0 16px rgba(56,189,248,0.25);">
          <div style="font-size:0.75rem;font-weight:700;color:#fff;">ESP32 DevKit</div>
          <div style="background:#334155;border-radius:4px;padding:0.6rem 0;margin:0.6rem 0;font-size:0.68rem;color:#94a3b8;font-family:var(--font-code);">WROOM-32</div>
          <div style="font-family:var(--font-code);font-size:0.7rem;text-align:left;line-height:1.7;">
            <div><span style="color:#f43f5e;">● 3V3</span></div>
            <div><span style="color:#10b981;">● GPIO 4</span> (DHT)</div>
            <div><span style="color:#94a3b8;">● GND</span></div>
          </div>
          <div id="led-wokwi-power" style="width:7px;height:7px;border-radius:50%;background:#ef4444;margin:0.5rem auto 0 auto;"></div>
        </div>

        <!-- Connection Wire Representation -->
        <div style="font-size:0.75rem;color:#94a3b8;font-family:var(--font-code);line-height:1.6;text-align:center;">
          <span style="color:#10b981;">── Single-Wire ──</span><br>
          <span style="color:#facc15;font-size:0.68rem;">[ Pull-up 10k&Omega; ]</span><br>
          <span style="color:#38bdf8;font-size:0.68rem;">D0: Logic Analyzer</span>
        </div>

        <!-- DHT22 Sensor Component -->
        <div style="background:#0284c7;border:2px solid #7dd3fc;border-radius:10px;padding:1.2rem 1rem;width:140px;text-align:center;color:#fff;box-shadow:0 0 16px rgba(2,132,199,0.3);">
          <div style="font-size:0.8rem;font-weight:700;">DHT22 (AM2302)</div>
          <div style="background:rgba(15,23,42,0.4);border-radius:4px;padding:0.4rem;margin:0.6rem 0;font-family:var(--font-code);font-size:0.72rem;">
            <div style="color:#fde047;" id="disp-wokwi-dht-t">${state.wokwiSimDHTTemp.toFixed(1)} °C</div>
            <div style="color:#67e8f9;" id="disp-wokwi-dht-h">${state.wokwiSimDHTHumi.toFixed(1)} %RH</div>
          </div>
          <div style="font-size:0.65rem;color:#e0f2fe;font-family:monospace;">Pins: VCC | DATA | NC | GND</div>
        </div>
      </div>
    `;
  } else if (exp === 'ultra') {
    stage.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:center;gap:1.5rem;width:100%;flex-wrap:wrap;">
        <!-- ESP32 Board -->
        <div style="background:#1e293b;border:2px solid #a855f7;border-radius:10px;padding:1.2rem 1rem;width:130px;text-align:center;box-shadow:0 0 16px rgba(168,85,247,0.25);">
          <div style="font-size:0.75rem;font-weight:700;color:#fff;">ESP32 DevKit</div>
          <div style="background:#334155;border-radius:4px;padding:0.5rem 0;margin:0.5rem 0;font-size:0.68rem;color:#94a3b8;font-family:var(--font-code);">WROOM-32</div>
          <div style="font-family:var(--font-code);font-size:0.68rem;text-align:left;line-height:1.6;">
            <div><span style="color:#f43f5e;">● 5V</span> (VIN)</div>
            <div><span style="color:#38bdf8;">● GPIO 5</span> (TRIG)</div>
            <div><span style="color:#c084fc;">● GPIO 18</span> (ECHO)</div>
            <div><span style="color:#94a3b8;">● GND</span></div>
          </div>
          <div id="led-wokwi-power" style="width:7px;height:7px;border-radius:50%;background:#ef4444;margin:0.5rem auto 0 auto;"></div>
        </div>

        <!-- Voltage Divider Resistors Box -->
        <div style="background:rgba(15,23,42,0.8);border:1px solid rgba(168,85,247,0.3);border-radius:8px;padding:0.6rem 0.8rem;font-size:0.7rem;font-family:var(--font-code);text-align:center;line-height:1.6;">
          <span style="color:#f59e0b;font-weight:700;">Voltage Divider</span><br>
          <span style="color:#e2e8f0;">R1: 1k&Omega; | R2: 2k&Omega;</span><br>
          <span style="color:#34d399;font-weight:700;">5V &rarr; 3.33V Safe</span>
        </div>

        <!-- HC-SR04 Module Component -->
        <div style="background:#0284c7;border:2px solid #38bdf8;border-radius:10px;padding:1rem;width:160px;text-align:center;color:#fff;box-shadow:0 0 16px rgba(2,132,199,0.3);">
          <div style="display:flex;justify-content:center;gap:0.8rem;margin-bottom:0.5rem;">
            <div style="width:36px;height:36px;border-radius:50%;background:#334155;border:2px solid #94a3b8;display:flex;align-items:center;justify-content:center;font-weight:bold;color:#38bdf8;">T</div>
            <div style="width:36px;height:36px;border-radius:50%;background:#334155;border:2px solid #94a3b8;display:flex;align-items:center;justify-content:center;font-weight:bold;color:#a855f7;">R</div>
          </div>
          <div style="font-size:0.8rem;font-weight:700;">HC-SR04</div>
          <div style="background:rgba(15,23,42,0.5);border-radius:4px;padding:0.3rem;margin:0.4rem 0;font-family:var(--font-code);font-size:0.72rem;color:#facc15;" id="disp-wokwi-dist">
            Dist: ${state.wokwiSimUltraDist.toFixed(1)} cm
          </div>
          <div style="font-size:0.65rem;color:#e0f2fe;font-family:monospace;">VCC | TRIG | ECHO | GND</div>
        </div>
      </div>
    `;
  } else {
    // Combo
    stage.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:center;gap:1.2rem;width:100%;flex-wrap:wrap;">
        <!-- DHT22 -->
        <div style="background:#0284c7;border:2px solid #7dd3fc;border-radius:8px;padding:0.8rem;width:120px;text-align:center;color:#fff;">
          <div style="font-size:0.75rem;font-weight:700;">DHT22</div>
          <div style="font-family:var(--font-code);font-size:0.68rem;color:#fde047;margin-top:0.3rem;" id="disp-wokwi-dht-t">${state.wokwiSimDHTTemp.toFixed(1)} °C</div>
          <div style="font-family:var(--font-code);font-size:0.68rem;color:#67e8f9;" id="disp-wokwi-dht-h">${state.wokwiSimDHTHumi.toFixed(1)} %RH</div>
        </div>

        <!-- ESP32 -->
        <div style="background:#1e293b;border:2px solid #10b981;border-radius:10px;padding:1rem 0.8rem;width:130px;text-align:center;">
          <div style="font-size:0.75rem;font-weight:700;color:#fff;">ESP32 DevKit</div>
          <div style="font-family:var(--font-code);font-size:0.65rem;color:#94a3b8;margin:0.4rem 0;">WROOM-32</div>
          <div style="font-family:var(--font-code);font-size:0.65rem;text-align:left;line-height:1.5;">
            <div><span style="color:#10b981;">● GPIO 4:</span> DHT</div>
            <div><span style="color:#38bdf8;">● GPIO 5:</span> TRIG</div>
            <div><span style="color:#c084fc;">● GPIO 18:</span> ECHO</div>
          </div>
          <div id="led-wokwi-power" style="width:7px;height:7px;border-radius:50%;background:#ef4444;margin:0.4rem auto 0 auto;"></div>
        </div>

        <!-- HC-SR04 -->
        <div style="background:#0284c7;border:2px solid #38bdf8;border-radius:8px;padding:0.8rem;width:140px;text-align:center;color:#fff;">
          <div style="font-size:0.75rem;font-weight:700;">HC-SR04 ToF</div>
          <div style="font-family:var(--font-code);font-size:0.68rem;color:#facc15;margin-top:0.3rem;" id="disp-wokwi-dist">${state.wokwiSimUltraDist.toFixed(1)} cm</div>
          <div style="font-size:0.62rem;color:#a7f3d0;">Voltage Divider Safe</div>
        </div>
      </div>
    `;
  }
}

function renderWokwiSensorControls() {
  const container = document.getElementById('wokwi-sensor-controls-row');
  if (!container) return;

  const exp = state.wokwiCurrentExp;

  if (exp === 'dht') {
    container.innerHTML = `
      <div style="display:flex;align-items:center;gap:0.4rem;font-size:0.74rem;">
        <span style="color:#fde047;">อุณหภูมิ:</span>
        <input type="range" min="0" max="60" step="0.5" value="${state.wokwiSimDHTTemp}" oninput="updateWokwiSimSensor('temp', this.value)" style="width:110px;">
        <span id="lbl-wokwi-sl-temp" style="font-family:var(--font-code);color:#fff;min-width:45px;">${state.wokwiSimDHTTemp.toFixed(1)} °C</span>
      </div>
      <div style="display:flex;align-items:center;gap:0.4rem;font-size:0.74rem;">
        <span style="color:#67e8f9;">ความชื้น:</span>
        <input type="range" min="10" max="95" step="0.5" value="${state.wokwiSimDHTHumi}" oninput="updateWokwiSimSensor('humi', this.value)" style="width:110px;">
        <span id="lbl-wokwi-sl-humi" style="font-family:var(--font-code);color:#fff;min-width:45px;">${state.wokwiSimDHTHumi.toFixed(1)} %</span>
      </div>
    `;
  } else if (exp === 'ultra') {
    container.innerHTML = `
      <div style="display:flex;align-items:center;gap:0.5rem;font-size:0.74rem;">
        <span style="color:#c084fc;">ระยะทางสิ่งกีดขวาง:</span>
        <input type="range" min="2" max="400" step="1" value="${state.wokwiSimUltraDist}" oninput="updateWokwiSimSensor('dist', this.value)" style="width:180px;">
        <span id="lbl-wokwi-sl-dist" style="font-family:var(--font-code);color:#facc15;min-width:60px;font-weight:bold;">${state.wokwiSimUltraDist.toFixed(1)} cm</span>
      </div>
    `;
  } else {
    container.innerHTML = `
      <div style="display:flex;align-items:center;gap:0.4rem;font-size:0.72rem;">
        <span style="color:#fde047;">Temp:</span>
        <input type="range" min="0" max="50" step="0.5" value="${state.wokwiSimDHTTemp}" oninput="updateWokwiSimSensor('temp', this.value)" style="width:85px;">
        <span id="lbl-wokwi-sl-temp" style="font-family:var(--font-code);color:#fff;">${state.wokwiSimDHTTemp.toFixed(1)}°C</span>
      </div>
      <div style="display:flex;align-items:center;gap:0.4rem;font-size:0.72rem;">
        <span style="color:#67e8f9;">Humi:</span>
        <input type="range" min="20" max="90" step="1" value="${state.wokwiSimDHTHumi}" oninput="updateWokwiSimSensor('humi', this.value)" style="width:85px;">
        <span id="lbl-wokwi-sl-humi" style="font-family:var(--font-code);color:#fff;">${state.wokwiSimDHTHumi.toFixed(0)}%</span>
      </div>
      <div style="display:flex;align-items:center;gap:0.4rem;font-size:0.72rem;">
        <span style="color:#c084fc;">Dist:</span>
        <input type="range" min="5" max="300" step="1" value="${state.wokwiSimUltraDist}" oninput="updateWokwiSimSensor('dist', this.value)" style="width:95px;">
        <span id="lbl-wokwi-sl-dist" style="font-family:var(--font-code);color:#facc15;">${state.wokwiSimUltraDist.toFixed(0)}cm</span>
      </div>
    `;
  }
}

function updateWokwiSimSensor(sensor, val) {
  const v = parseFloat(val);
  if (sensor === 'temp') {
    state.wokwiSimDHTTemp = v;
    document.getElementById('lbl-wokwi-sl-temp').textContent = `${v.toFixed(1)} °C`;
    const dt = document.getElementById('disp-wokwi-dht-t');
    if (dt) dt.textContent = `${v.toFixed(1)} °C`;
  } else if (sensor === 'humi') {
    state.wokwiSimDHTHumi = v;
    document.getElementById('lbl-wokwi-sl-humi').textContent = `${v.toFixed(1)} %`;
    const dh = document.getElementById('disp-wokwi-dht-h');
    if (dh) dh.textContent = `${v.toFixed(1)} %RH`;
  } else if (sensor === 'dist') {
    state.wokwiSimUltraDist = v;
    document.getElementById('lbl-wokwi-sl-dist').textContent = `${v.toFixed(1)} cm`;
    const dd = document.getElementById('disp-wokwi-dist');
    if (dd) dd.textContent = `Dist: ${v.toFixed(1)} cm`;
  }
}

/**
 * 6.3 SIMULATION RUNNER & LIVE SERIAL LOG STREAM
 */
function toggleWokwiRun() {
  state.wokwiIsRunning = !state.wokwiIsRunning;
  const btn = document.getElementById('btn-wokwi-run');
  const icon = document.getElementById('icon-wokwi-run');
  const lbl = document.getElementById('lbl-wokwi-sim-status');
  const led = document.getElementById('led-wokwi-power');

  if (state.wokwiIsRunning) {
    if (btn) btn.style.background = '#eab308'; // yellow pause
    if (icon) icon.className = 'fa-solid fa-pause';
    if (lbl) { lbl.textContent = 'กำลังจำลอง (Running...)'; lbl.style.color = '#34d399'; }
    if (led) { led.style.background = '#10b981'; led.style.boxShadow = '0 0 8px #10b981'; }

    state.wokwiSimStartTime = performance.now();
    startWokwiTimers();
    appendWokwiSerialLog(`[System] Wokwi Simulator started for ${WOKWI_EXPERIMENTS[state.wokwiCurrentExp].name}\n`);
    playTone(880, 0.05);
  } else {
    if (btn) btn.style.background = '#10b981'; // green play
    if (icon) icon.className = 'fa-solid fa-play';
    if (lbl) { lbl.textContent = 'หยุดชั่วคราว (Paused)'; lbl.style.color = '#f59e0b'; }
    if (led) { led.style.background = '#ef4444'; led.style.boxShadow = 'none'; }

    stopWokwiTimers();
    appendWokwiSerialLog('[System] Simulator paused.\n');
    playTone(520, 0.05);
  }
}

function startWokwiTimers() {
  stopWokwiTimers();

  // Elapsed Timer
  state.wokwiSimTimerInterval = setInterval(() => {
    const elapsed = performance.now() - state.wokwiSimStartTime;
    const mins = Math.floor(elapsed / 60000).toString().padStart(2, '0');
    const secs = Math.floor((elapsed % 60000) / 1000).toString().padStart(2, '0');
    const ms = Math.floor(elapsed % 1000).toString().padStart(3, '0');
    const el = document.getElementById('lbl-wokwi-sim-time');
    if (el) el.textContent = `Time: ${mins}:${secs}.${ms}`;
  }, 50);

  // Serial Output Interval
  const intervalMs = state.wokwiCurrentExp === 'ultra' ? 800 : 2000;
  state.wokwiSimLogInterval = setInterval(() => {
    emitWokwiSerialLine();
  }, intervalMs);
}

function stopWokwiTimers() {
  if (state.wokwiSimTimerInterval) { clearInterval(state.wokwiSimTimerInterval); state.wokwiSimTimerInterval = null; }
  if (state.wokwiSimLogInterval) { clearInterval(state.wokwiSimLogInterval); state.wokwiSimLogInterval = null; }
}

function emitWokwiSerialLine() {
  const exp = state.wokwiCurrentExp;
  let line = '';

  if (exp === 'dht') {
    line = `[DHT22] Humidity: ${state.wokwiSimDHTHumi.toFixed(1)} % | Temperature: ${state.wokwiSimDHTTemp.toFixed(1)} °C\n`;
    playTone(1200, 0.02, 'sine', 0.03);
  } else if (exp === 'ultra') {
    const speed = 343.0; // m/s
    const duration = Math.round((2.0 * state.wokwiSimUltraDist) / (speed * 0.0001));
    line = `[HC-SR04] Echo Pulse: ${duration} us | Distance: ${state.wokwiSimUltraDist.toFixed(2)} cm\n`;
    playTone(1800, 0.02, 'triangle', 0.03);
  } else {
    const speed = 331.3 + (0.606 * state.wokwiSimDHTTemp);
    const duration = Math.round((2.0 * state.wokwiSimUltraDist) / (speed * 0.0001));
    line = `[COMBO] Temp: ${state.wokwiSimDHTTemp.toFixed(1)} °C | Humi: ${state.wokwiSimDHTHumi.toFixed(1)} % | Sound: ${speed.toFixed(1)} m/s | Echo: ${duration} us | Dist: ${state.wokwiSimUltraDist.toFixed(2)} cm\n`;
    playTone(1400, 0.02, 'sine', 0.03);
  }

  appendWokwiSerialLog(line);
}

function appendWokwiSerialLog(text) {
  const log = document.getElementById('wokwi-serial-log');
  if (log) {
    log.textContent += text;
    log.scrollTop = log.scrollHeight;
  }
}

function clearWokwiSerial() {
  const log = document.getElementById('wokwi-serial-log');
  if (log) log.textContent = '';
  playTone(450, 0.04);
}

function restartWokwiSim() {
  if (state.wokwiIsRunning) toggleWokwiRun();
  clearWokwiSerial();
  const el = document.getElementById('lbl-wokwi-sim-time');
  if (el) el.textContent = 'Time: 00:00.000';
  playTone(600, 0.05);
}

/**
 * 6.4 SVG SCHEMATIC VIEW GENERATION
 */
function renderWokwiSvgView() {
  const container = document.getElementById('wokwi-svg-container');
  const summary = document.getElementById('wokwi-pinout-summary');
  const title = document.getElementById('wokwi-svg-title');
  if (!container || !summary) return;

  const exp = state.wokwiCurrentExp;
  const expObj = WOKWI_EXPERIMENTS[exp];

  if (title) title.innerHTML = `<i class="fa-solid fa-diagram-project"></i> ผังการต่อวงจร: ${expObj.name}`;

  if (exp === 'dht') {
    container.innerHTML = `<svg viewBox="0 0 700 360" style="width:100%;max-width:720px;height:auto;display:inline-block;">
  <defs>
    <linearGradient id="svg-grad-esp-d" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1e293b"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
    <linearGradient id="svg-grad-dht-d" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#38bdf8"/>
      <stop offset="100%" stop-color="#0284c7"/>
    </linearGradient>
    <filter id="svg-shadow-d" x="-5%" y="-5%" width="110%" height="110%">
      <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#000" flood-opacity="0.5"/>
    </filter>
  </defs>

  <!-- Background Canvas -->
  <rect width="700" height="360" fill="#030712" rx="10"/>

  <!-- Grid -->
  <g stroke="rgba(56,189,248,0.05)" stroke-width="1">
    <line x1="0" y1="40" x2="700" y2="40"/><line x1="0" y1="80" x2="700" y2="80"/>
    <line x1="0" y1="120" x2="700" y2="120"/><line x1="0" y1="160" x2="700" y2="160"/>
    <line x1="0" y1="200" x2="700" y2="200"/><line x1="0" y1="240" x2="700" y2="240"/>
    <line x1="0" y1="280" x2="700" y2="280"/><line x1="0" y1="320" x2="700" y2="320"/>
  </g>

  <!-- ==================== 1. ESP32 BOARD (LEFT) ==================== -->
  <g filter="url(#svg-shadow-d)">
    <rect x="35" y="60" width="135" height="235" rx="8" fill="url(#svg-grad-esp-d)" stroke="#38bdf8" stroke-width="2"/>
    <text x="102" y="88" fill="#ffffff" font-size="12" font-weight="bold" text-anchor="middle" font-family="'JetBrains Mono', sans-serif">ESP32 DevKit</text>
    
    <rect x="52" y="102" width="100" height="42" rx="4" fill="#334155" stroke="#64748b" stroke-width="1"/>
    <text x="102" y="127" fill="#94a3b8" font-size="9" text-anchor="middle" font-family="monospace">ESP-WROOM-32</text>

    <!-- Pins -->
    <text x="156" y="164" fill="#f43f5e" font-size="9" font-family="monospace" font-weight="bold" text-anchor="end">3V3</text>
    <circle cx="170" cy="160" r="4.5" fill="#f43f5e" stroke="#fff" stroke-width="1"/>

    <text x="156" y="214" fill="#10b981" font-size="9" font-family="monospace" font-weight="bold" text-anchor="end">GPIO 4</text>
    <circle cx="170" cy="210" r="4.5" fill="#10b981" stroke="#fff" stroke-width="1"/>

    <text x="156" y="274" fill="#cbd5e1" font-size="9" font-family="monospace" font-weight="bold" text-anchor="end">GND</text>
    <circle cx="170" cy="270" r="4.5" fill="#94a3b8" stroke="#fff" stroke-width="1"/>
  </g>

  <!-- ==================== 2. DHT22 SENSOR (RIGHT) ==================== -->
  <g filter="url(#svg-shadow-d)">
    <rect x="480" y="60" width="170" height="145" rx="10" fill="url(#svg-grad-dht-d)" stroke="#7dd3fc" stroke-width="2"/>
    
    <!-- Grille Slots -->
    <rect x="500" y="75" width="130" height="45" rx="4" fill="rgba(15,23,42,0.4)" stroke="#bae6fd" stroke-width="1"/>
    <line x1="515" y1="86" x2="615" y2="86" stroke="#bae6fd" stroke-width="2"/>
    <line x1="515" y1="97" x2="615" y2="97" stroke="#bae6fd" stroke-width="2"/>
    <line x1="515" y1="108" x2="615" y2="108" stroke="#bae6fd" stroke-width="2"/>

    <text x="565" y="142" fill="#ffffff" font-size="12" font-weight="bold" text-anchor="middle" font-family="sans-serif">DHT11 / DHT22</text>
    <text x="565" y="157" fill="#e0f2fe" font-size="8.5" text-anchor="middle" font-family="monospace">Single-Wire Protocol</text>

    <!-- Pins at Bottom of Module (y=205) with clear inside labels -->
    <text x="510" y="198" fill="#fecdd3" font-size="8" font-weight="bold" text-anchor="middle" font-family="monospace">1:VCC</text>
    <line x1="510" y1="205" x2="510" y2="230" stroke="#cbd5e1" stroke-width="3"/>
    <circle cx="510" cy="230" r="3.5" fill="#f43f5e"/>

    <text x="548" y="198" fill="#a7f3d0" font-size="8" font-weight="bold" text-anchor="middle" font-family="monospace">2:SDA</text>
    <line x1="548" y1="205" x2="548" y2="230" stroke="#cbd5e1" stroke-width="3"/>
    <circle cx="548" cy="230" r="3.5" fill="#10b981"/>

    <text x="585" y="198" fill="#94a3b8" font-size="8" font-weight="bold" text-anchor="middle" font-family="monospace">3:NC</text>
    <line x1="585" y1="205" x2="585" y2="230" stroke="#cbd5e1" stroke-width="3"/>
    <circle cx="585" cy="230" r="3.5" fill="#64748b"/>

    <text x="622" y="198" fill="#cbd5e1" font-size="8" font-weight="bold" text-anchor="middle" font-family="monospace">4:GND</text>
    <line x1="622" y1="205" x2="622" y2="230" stroke="#cbd5e1" stroke-width="3"/>
    <circle cx="622" cy="230" r="3.5" fill="#94a3b8"/>
  </g>

  <!-- ==================== 3. PULL-UP RESISTOR 10k (CENTER) ==================== -->
  <g transform="translate(325, 130)">
    <rect x="-45" y="-15" width="90" height="115" rx="8" fill="rgba(15,23,42,0.85)" stroke="rgba(56,189,248,0.3)" stroke-width="1.2"/>
    <text x="0" y="2" fill="#38bdf8" font-size="9" font-weight="bold" text-anchor="middle" font-family="sans-serif">Pull-up R</text>

    <!-- Resistor Body (vertical) -->
    <rect x="-9" y="18" width="18" height="50" rx="3" fill="#d4b996" stroke="#a16207" stroke-width="1.2"/>
    <!-- Color Bands: Brown, Black, Orange, Gold -->
    <rect x="-9" y="24" width="18" height="3" fill="#854d0e"/><rect x="-9" y="32" width="18" height="3" fill="#0f172a"/>
    <rect x="-9" y="40" width="18" height="3" fill="#ea580c"/><rect x="-9" y="56" width="18" height="3" fill="#eab308"/>
    
    <text x="0" y="84" fill="#facc15" font-size="9.5" font-weight="bold" text-anchor="middle" font-family="monospace">10 k&Omega;</text>
  </g>

  <!-- ==================== 4. COMPLETELY CLEAR WIRE ROUTING ==================== -->

  <!-- WIRE 1: 3.3V (RED) - Uses Top Highway y=35, connects to R top and DHT Pin 1 -->
  <path d="M 170,160 L 220,160 L 220,35 L 510,35 L 510,230" fill="none" stroke="#f43f5e" stroke-width="2.5"/>
  <text x="365" y="28" fill="#f43f5e" font-size="9" font-weight="bold" text-anchor="middle" font-family="monospace">3.3V Power Line</text>

  <!-- Branch from Highway y=35 down to top of Pull-up R -->
  <line x1="325" y1="35" x2="325" y2="148" stroke="#f43f5e" stroke-width="2.5"/>
  <circle cx="325" cy="35" r="4" fill="#f43f5e"/>
  <circle cx="325" cy="148" r="3.5" fill="#f43f5e"/>

  <!-- WIRE 2: DATA (GREEN) - Straight line at y=210 through R bottom into Pin 2 -->
  <line x1="170" y1="210" x2="548" y2="210" stroke="#10b981" stroke-width="2.5"/>
  <line x1="548" y1="210" x2="548" y2="230" stroke="#10b981" stroke-width="2.5"/>
  
  <!-- Branch from R bottom down to DATA line -->
  <line x1="325" y1="198" x2="325" y2="210" stroke="#10b981" stroke-width="2.5"/>
  <circle cx="325" cy="210" r="4" fill="#10b981"/>
  <text x="240" y="203" fill="#10b981" font-size="9" font-weight="bold" text-anchor="middle" font-family="monospace">GPIO 4 (DATA)</text>

  <!-- PIN 3: NC (NO CONNECT) - Clearly marked with Red X and badge -->
  <line x1="580" y1="238" x2="590" y2="248" stroke="#f43f5e" stroke-width="2"/>
  <line x1="590" y1="238" x2="580" y2="248" stroke="#f43f5e" stroke-width="2"/>
  <text x="585" y="262" fill="#ef4444" font-size="8" font-family="monospace" text-anchor="middle">NC (ห้ามต่อ)</text>

  <!-- WIRE 4: COMMON GND (DASHED GRAY) - Uses Bottom Highway y=315 -->
  <path d="M 170,270 L 220,270 L 220,315 L 622,315 L 622,230" fill="none" stroke="#94a3b8" stroke-width="2.5" stroke-dasharray="6,3"/>
  <circle cx="170" cy="270" r="3.5" fill="#94a3b8"/>
  <circle cx="622" cy="230" r="3.5" fill="#94a3b8"/>
  <text x="420" y="333" fill="#94a3b8" font-size="9" font-weight="bold" text-anchor="middle" font-family="monospace">Ground Line (GND)</text>
</svg>`;
  } else if (exp === 'ultra') {
    container.innerHTML = `<svg viewBox="0 0 700 360" style="width:100%;max-width:720px;height:auto;display:inline-block;">
  <defs>
    <linearGradient id="svg-grad-esp" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1e293b"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
    <linearGradient id="svg-grad-ultra" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0284c7"/>
      <stop offset="100%" stop-color="#0369a1"/>
    </linearGradient>
    <filter id="svg-shadow" x="-5%" y="-5%" width="110%" height="110%">
      <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#000" flood-opacity="0.5"/>
    </filter>
  </defs>

  <!-- Background Canvas -->
  <rect width="700" height="360" fill="#030712" rx="10"/>

  <!-- Subtle Blueprint Grid -->
  <g stroke="rgba(56,189,248,0.05)" stroke-width="1">
    <line x1="0" y1="40" x2="700" y2="40"/><line x1="0" y1="80" x2="700" y2="80"/>
    <line x1="0" y1="120" x2="700" y2="120"/><line x1="0" y1="160" x2="700" y2="160"/>
    <line x1="0" y1="200" x2="700" y2="200"/><line x1="0" y1="240" x2="700" y2="240"/>
    <line x1="0" y1="280" x2="700" y2="280"/><line x1="0" y1="320" x2="700" y2="320"/>
    <line x1="70" y1="0" x2="70" y2="360"/><line x1="140" y1="0" x2="140" y2="360"/>
    <line x1="210" y1="0" x2="210" y2="360"/><line x1="280" y1="0" x2="280" y2="360"/>
    <line x1="350" y1="0" x2="350" y2="360"/><line x1="420" y1="0" x2="420" y2="360"/>
    <line x1="490" y1="0" x2="490" y2="360"/><line x1="560" y1="0" x2="560" y2="360"/>
    <line x1="630" y1="0" x2="630" y2="360"/>
  </g>

  <!-- ==================== 1. ESP32 BOARD (LEFT) ==================== -->
  <g filter="url(#svg-shadow)">
    <rect x="35" y="60" width="135" height="235" rx="8" fill="url(#svg-grad-esp)" stroke="#a855f7" stroke-width="2"/>
    <text x="102" y="88" fill="#ffffff" font-size="12" font-weight="bold" text-anchor="middle" font-family="'JetBrains Mono', sans-serif">ESP32 DevKit</text>
    
    <!-- Metallic SoC Shield -->
    <rect x="52" y="102" width="100" height="42" rx="4" fill="#334155" stroke="#64748b" stroke-width="1"/>
    <text x="102" y="127" fill="#94a3b8" font-size="9" text-anchor="middle" font-family="monospace">ESP-WROOM-32</text>

    <!-- Pin Headers on Right Edge (x=170) -->
    <!-- 5V (VIN) -->
    <text x="156" y="164" fill="#f43f5e" font-size="9" font-family="monospace" font-weight="bold" text-anchor="end">5V (VIN)</text>
    <circle cx="170" cy="160" r="4.5" fill="#f43f5e" stroke="#fff" stroke-width="1"/>

    <!-- GPIO 5 (TRIG) -->
    <text x="156" y="204" fill="#38bdf8" font-size="9" font-family="monospace" font-weight="bold" text-anchor="end">GPIO 5</text>
    <circle cx="170" cy="200" r="4.5" fill="#38bdf8" stroke="#fff" stroke-width="1"/>

    <!-- GPIO 18 (ECHO) -->
    <text x="156" y="244" fill="#c084fc" font-size="9" font-family="monospace" font-weight="bold" text-anchor="end">GPIO 18</text>
    <circle cx="170" cy="240" r="4.5" fill="#a855f7" stroke="#fff" stroke-width="1"/>

    <!-- GND -->
    <text x="156" y="284" fill="#cbd5e1" font-size="9" font-family="monospace" font-weight="bold" text-anchor="end">GND</text>
    <circle cx="170" cy="280" r="4.5" fill="#94a3b8" stroke="#fff" stroke-width="1"/>
  </g>

  <!-- ==================== 2. HC-SR04 SENSOR (RIGHT) ==================== -->
  <g filter="url(#svg-shadow)">
    <!-- Blue PCB -->
    <rect x="475" y="60" width="185" height="135" rx="10" fill="url(#svg-grad-ultra)" stroke="#38bdf8" stroke-width="2"/>
    
    <!-- Transducer T -->
    <circle cx="528" cy="115" r="24" fill="#334155" stroke="#cbd5e1" stroke-width="2.5"/>
    <circle cx="528" cy="115" r="16" fill="#1e293b"/>
    <text x="528" y="121" fill="#38bdf8" font-size="15" font-weight="900" text-anchor="middle" font-family="sans-serif">T</text>
    <text x="528" y="82" fill="#93c5fd" font-size="8" text-anchor="middle" font-family="monospace">Transmitter</text>

    <!-- Transducer R -->
    <circle cx="608" cy="115" r="24" fill="#334155" stroke="#cbd5e1" stroke-width="2.5"/>
    <circle cx="608" cy="115" r="16" fill="#1e293b"/>
    <text x="608" y="121" fill="#c084fc" font-size="15" font-weight="900" text-anchor="middle" font-family="sans-serif">R</text>
    <text x="608" y="82" fill="#d8b4fe" font-size="8" text-anchor="middle" font-family="monospace">Receiver</text>

    <text x="568" y="156" fill="#ffffff" font-size="11" font-weight="bold" text-anchor="middle" font-family="sans-serif">HC-SR04</text>
    <text x="568" y="170" fill="#bae6fd" font-size="8" text-anchor="middle" font-family="monospace">5V Ultrasonic Module</text>

    <!-- Pin Terminals at Bottom of Board (y=195) -->
    <!-- Pin Labels INSIDE PCB to avoid overlapping external wires -->
    <text x="505" y="188" fill="#fecdd3" font-size="8" font-weight="bold" text-anchor="middle" font-family="monospace">VCC</text>
    <line x1="505" y1="195" x2="505" y2="215" stroke="#cbd5e1" stroke-width="3"/>
    <circle cx="505" cy="215" r="3.5" fill="#f43f5e"/>

    <text x="545" y="188" fill="#bae6fd" font-size="8" font-weight="bold" text-anchor="middle" font-family="monospace">TRIG</text>
    <line x1="545" y1="195" x2="545" y2="215" stroke="#cbd5e1" stroke-width="3"/>
    <circle cx="545" cy="215" r="3.5" fill="#38bdf8"/>

    <text x="585" y="188" fill="#fde68a" font-size="8" font-weight="bold" text-anchor="middle" font-family="monospace">ECHO</text>
    <line x1="585" y1="195" x2="585" y2="215" stroke="#cbd5e1" stroke-width="3"/>
    <circle cx="585" cy="215" r="3.5" fill="#f59e0b"/>

    <text x="625" y="188" fill="#cbd5e1" font-size="8" font-weight="bold" text-anchor="middle" font-family="monospace">GND</text>
    <line x1="625" y1="195" x2="625" y2="215" stroke="#cbd5e1" stroke-width="3"/>
    <circle cx="625" cy="215" r="3.5" fill="#94a3b8"/>
  </g>

  <!-- ==================== 3. VOLTAGE DIVIDER NETWORK (CENTER) ==================== -->
  <g transform="translate(320, 140)">
    <!-- Circuit Frame Box -->
    <rect x="-65" y="-15" width="130" height="155" rx="8" fill="rgba(15,23,42,0.85)" stroke="rgba(168,85,247,0.3)" stroke-width="1.2"/>
    <text x="0" y="2" fill="#c084fc" font-size="9" font-weight="bold" text-anchor="middle" font-family="sans-serif">Voltage Divider</text>

    <!-- Resistor R1 (1k) -->
    <rect x="-10" y="20" width="20" height="38" rx="3" fill="#d4b996" stroke="#a16207" stroke-width="1.2"/>
    <rect x="-10" y="25" width="20" height="3" fill="#854d0e"/><rect x="-10" y="32" width="20" height="3" fill="#0f172a"/>
    <rect x="-10" y="39" width="20" height="3" fill="#dc2626"/><rect x="-10" y="49" width="20" height="3" fill="#eab308"/>
    <text x="18" y="42" fill="#f59e0b" font-size="9" font-weight="bold" font-family="monospace">R1: 1k&Omega;</text>

    <!-- Node Middle (Junction) -->
    <line x1="0" y1="58" x2="0" y2="76" stroke="#a855f7" stroke-width="2.5"/>
    <circle cx="0" cy="67" r="4" fill="#a855f7"/>
    
    <!-- 3.33V Badge -->
    <rect x="14" y="58" width="46" height="18" rx="4" fill="#10b981"/>
    <text x="37" y="71" fill="#ffffff" font-size="8.5" font-weight="bold" text-anchor="middle" font-family="monospace">3.33V</text>

    <!-- Resistor R2 (2k) -->
    <rect x="-10" y="76" width="20" height="38" rx="3" fill="#d4b996" stroke="#a16207" stroke-width="1.2"/>
    <rect x="-10" y="81" width="20" height="3" fill="#dc2626"/><rect x="-10" y="88" width="20" height="3" fill="#0f172a"/>
    <rect x="-10" y="95" width="20" height="3" fill="#dc2626"/><rect x="-10" y="105" width="20" height="3" fill="#eab308"/>
    <text x="18" y="98" fill="#a855f7" font-size="9" font-weight="bold" font-family="monospace">R2: 2k&Omega;</text>
  </g>

  <!-- ==================== 4. COMPLETELY CLEAR WIRE ROUTING (ZERO OVERLAP) ==================== -->

  <!-- WIRE 1: VCC 5V (RED) - Uses Top Highway y=35 completely clear of all parts -->
  <path d="M 170,160 L 205,160 L 205,35 L 505,35 L 505,215" fill="none" stroke="#f43f5e" stroke-width="2.5"/>
  <text x="350" y="28" fill="#f43f5e" font-size="9" font-weight="bold" text-anchor="middle" font-family="monospace">5.0V Power Line (VCC)</text>

  <!-- WIRE 2: TRIG (BLUE) - Uses Middle-Top Highway y=105 completely clear of R1/R2 and parts -->
  <path d="M 170,200 L 235,200 L 235,95 L 545,95 L 545,215" fill="none" stroke="#38bdf8" stroke-width="2.5"/>
  <text x="390" y="90" fill="#38bdf8" font-size="9" font-weight="bold" text-anchor="middle" font-family="monospace">GPIO 5 &rarr; TRIG (10 &mu;s Pulse)</text>

  <!-- WIRE 3: ECHO 5V OUT (ORANGE) - Exits pin, travels down and left to top of R1 -->
  <path d="M 585,215 L 585,250 L 440,250 L 440,160 L 320,160" fill="none" stroke="#f59e0b" stroke-width="2.5"/>
  <text x="490" y="262" fill="#f59e0b" font-size="8.5" font-weight="bold" text-anchor="middle" font-family="monospace">ECHO 5.0V Pulse Out</text>
  <circle cx="320" cy="160" r="3.5" fill="#f59e0b"/>

  <!-- WIRE 4: ECHO 3.33V SAFE (PURPLE) - From divider node straight left to GPIO 18 -->
  <path d="M 320,207 L 275,207 L 275,240 L 170,240" fill="none" stroke="#a855f7" stroke-width="2.5"/>
  <text x="220" y="233" fill="#c084fc" font-size="8.5" font-weight="bold" text-anchor="middle" font-family="monospace">&larr; 3.33V to GPIO 18</text>

  <!-- WIRE 5: COMMON GROUND (DASHED GRAY) - Uses Bottom Highway y=325 completely clear -->
  <!-- Connection from ESP32 GND -->
  <path d="M 170,280 L 195,280 L 195,325 L 625,325 L 625,215" fill="none" stroke="#94a3b8" stroke-width="2.5" stroke-dasharray="6,3"/>
  
  <!-- Connection from R2 Bottom down to Highway -->
  <line x1="320" y1="254" x2="320" y2="325" stroke="#94a3b8" stroke-width="2.5" stroke-dasharray="6,3"/>
  <circle cx="320" cy="325" r="4" fill="#94a3b8"/>
  <text x="410" y="342" fill="#94a3b8" font-size="9" font-weight="bold" text-anchor="middle" font-family="monospace">Common Ground Highway (GND)</text>
</svg>`;
  } else {
    // Combined
    container.innerHTML = `
      <div style="background:#030712;border-radius:8px;padding:1.5rem;text-align:center;">
        <div style="font-size:0.95rem;color:#34d399;font-weight:700;margin-bottom:1rem;">
          <i class="fa-solid fa-circle-check"></i> ผังการต่อวงจรรวม: ทั้ง DHT22 บน GPIO 4 และ HC-SR04 บน GPIO 5/18 (ผ่าน Voltage Divider)
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:1.5rem;max-width:680px;margin:0 auto;text-align:left;">
          <div style="background:rgba(15,23,42,0.8);border:1px solid rgba(56,189,248,0.3);border-radius:8px;padding:1rem;">
            <div style="color:#38bdf8;font-weight:bold;margin-bottom:0.5rem;"><i class="fa-solid fa-temperature-three-quarters"></i> สายต่อฝั่ง DHT22:</div>
            <div style="font-family:var(--font-code);font-size:0.78rem;line-height:1.7;color:#e2e8f0;">
              &bull; DHT Pin 1 (VCC) &rarr; <strong style="color:#f43f5e;">ESP32 3V3</strong><br>
              &bull; DHT Pin 2 (DATA) &rarr; <strong style="color:#10b981;">ESP32 GPIO 4</strong><br>
              &bull; R Pull-up 10k&Omega; &rarr; <strong>คร่อม 3.3V กับ DATA</strong><br>
              &bull; DHT Pin 4 (GND) &rarr; <strong style="color:#94a3b8;">ESP32 GND</strong>
            </div>
          </div>
          <div style="background:rgba(15,23,42,0.8);border:1px solid rgba(168,85,247,0.3);border-radius:8px;padding:1rem;">
            <div style="color:#c084fc;font-weight:bold;margin-bottom:0.5rem;"><i class="fa-solid fa-volume-high"></i> สายต่อฝั่ง HC-SR04:</div>
            <div style="font-family:var(--font-code);font-size:0.78rem;line-height:1.7;color:#e2e8f0;">
              &bull; HC-SR04 VCC &rarr; <strong style="color:#f43f5e;">ESP32 5V (VIN)</strong><br>
              &bull; HC-SR04 TRIG &rarr; <strong style="color:#38bdf8;">ESP32 GPIO 5</strong><br>
              &bull; HC-SR04 ECHO &rarr; <strong>R1(1k) &rarr; Node 3.33V &rarr; GPIO 18</strong><br>
              &bull; R2(2k) &rarr; <strong>Node &rarr; GND ร่วม</strong><br>
              &bull; HC-SR04 GND &rarr; <strong style="color:#94a3b8;">ESP32 GND</strong>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // Pinout Table
  let rows = '';
  expObj.pinout.forEach(p => {
    rows += `
      <tr>
        <td><strong style="color:${p.color}">${p.pin}</strong></td>
        <td><span class="chip-badge on" style="font-size:0.75rem;">${p.esp}</span></td>
        <td>${p.desc}</td>
      </tr>
    `;
  });

  summary.innerHTML = `
    <table class="compare-table" style="font-size:0.8rem;margin-top:0.6rem;">
      <thead>
        <tr>
          <th>พินเซ็นเซอร์ (Sensor Pin)</th>
          <th>พิน ESP32 (Microcontroller Pin)</th>
          <th>คำอธิบายหน้าที่การทำงาน (Function Description)</th>
        </tr>
      </thead>
      <tbody>
        ${rows}
      </tbody>
    </table>
  `;
}

function openProjectInVsCode() {
  const workspacePath = '/Users/allarmmac/myjob_folder/MyLaB/MCU_WebApps/dht_ultrasonic/vscode-wokwi-template';
  playTone(800, 0.05);
  window.location.href = `vscode://file${workspacePath}`;
  fetch('/api/open-vscode', { method: 'POST' }).catch(() => {});
}
/* ===================================================================
   7. 12-QUESTION COMPREHENSIVE QUIZ ENGINE
   =================================================================== */
const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "1. โปรโตคอลการสื่อสารของเซ็นเซอร์ DHT11 และ DHT22 เป็นแบบใด?",
    options: [
      "I2C Bus มาตรฐาน (SDA และ SCL)",
      "Single-Wire Custom แบบกึ่งสองทิศทาง (Half-Duplex) ใช้ตัวต้านทาน Pull-up",
      "Dallas 1-Wire มาตรฐานสากล (รองรับการระบุ ROM Address)",
      "SPI ความเร็วสูง 4 สายสัญญาณ"
    ],
    answer: 1,
    explanation: "DHTxx ใช้ Single-Wire Custom ที่มีไทมิ่งเฉพาะตัว ไม่ใช่ Dallas 1-Wire ของ Maxim/Dallas จึงไม่สามารถต่อหลายตัวบนบัสเดียวกันโดยอาศัย ROM Address ได้"
  },
  {
    id: 2,
    question: "2. ในขั้นตอน MCU Start Signal ของ DHT11 ไมโครคอนโทรลเลอร์จะต้องดึงสายสัญญาณลง LOW เป็นเวลาอย่างน้อยเท่าใด?",
    options: [
      "อย่างน้อย 1 ms (1,000 µs)",
      "อย่างน้อย 18 ms (18,000 µs)",
      "อย่างน้อย 80 µs",
      "อย่างน้อย 10 µs"
    ],
    answer: 1,
    explanation: "DHT11 ต้องการ Start Signal LOW อย่างน้อย 18 ms เพื่อปลุกวงจรประมวลผลภายใน ในขณะที่ DHT22 ต้องการเพียง 1–10 ms"
  },
  {
    id: 3,
    question: "3. เซ็นเซอร์ DHTxx ตัดสินบิตข้อมูลว่าเป็น '0' หรือ '1' จากสิ่งใด?",
    options: [
      "ระดับแรงดันแอมพลิจูด (0V คือบิต 0, 3.3V คือบิต 1)",
      "ความกว้างของช่วงพัลส์ HIGH (26–28 µs คือบิต 0, 70 µs คือบิต 1)",
      "ความกว้างของช่วงพัลส์ LOW ก่อนหน้า",
      "ความถี่ของสัญญาณนาฬิกาที่เซ็นเซอร์ส่งมา"
    ],
    answer: 1,
    explanation: "ทุกบิตข้อมูลจะเริ่มต้นด้วยช่วง LOW 50 µs เสมอ แล้วตัดสินจากความกว้างของช่วง HIGH: หากกว้าง ~26–28 µs คือบิต '0' หากกว้าง ~70 µs คือบิต '1'"
  },
  {
    id: 4,
    question: "4. ชุดข้อมูล (Data Packet) ที่ DHTxx ส่งกลับมายัง MCU มีความยาวรวมกี่บิต และประกอบด้วยกี่ไบต์?",
    options: [
      "16 บิต (2 ไบต์)",
      "32 บิต (4 ไบต์)",
      "40 บิต (5 ไบต์: ความชื้น 2 ไบต์, อุณหภูมิ 2 ไบต์, Checksum 1 ไบต์)",
      "48 บิต (6 ไบต์: รวม CRC16)"
    ],
    answer: 2,
    explanation: "DHTxx ส่งข้อมูล 40 บิต (5 ไบต์) แบ่งเป็น: Humidity Integral (8 บิต), Humidity Decimal (8 บิต), Temp Integral (8 บิต), Temp Decimal (8 บิต), และ Checksum (8 บิต)"
  },
  {
    id: 5,
    question: "5. หากอ่านค่าจาก DHT ได้ 4 ไบต์แรกคือ 0x3C, 0x00, 0x19, 0x05 ไบต์ที่ 5 (Checksum) ที่ถูกต้องจะต้องมีค่าเท่าใด?",
    options: [
      "0x5A",
      "0x4B",
      "0x60",
      "0x19"
    ],
    answer: 0,
    explanation: "Checksum = (0x3C + 0x00 + 0x19 + 0x05) & 0xFF = 0x5A (หรือในฐานสิบ: 60 + 0 + 25 + 5 = 90 = 0x5A)"
  },
  {
    id: 6,
    question: "6. ทำไมจึงไม่ควรอ่านค่าจาก DHT22 ด้วยความถี่สูงกว่า 0.5 Hz (มากกว่า 1 ครั้งต่อ 2 วินาที)?",
    options: [
      "จะทำให้หน่วยความจำ Flash ของ ESP32 เสียหาย",
      "ตัวตรวจวัดความชื้นต้องการเวลาคายประจุและปรับสมดุลทางเคมี และลดความร้อนสะสม (Self-heating)",
      "ขา GPIO ของ ESP32 จะร้อนจัด",
      "ตัวเก็บประจุในวงจรแบ่งแรงดันจะชาร์จไฟไม่ทัน"
    ],
    answer: 1,
    explanation: "DHT22 มีกลไกการวัดความชื้นแบบ Capacitive Polymer และอุณหภูมิที่ต้องใช้เวลาปรับสมดุล และการอ่านบ่อยเกินไปจะเกิด Self-heating ทำให้ค่าอุณหภูมิสูงกว่าความเป็นจริงและค่าไม่อัปเดต"
  },
  {
    id: 7,
    question: "7. พัลส์กระตุ้น (Trigger Pulse) ที่ส่งเข้าขา TRIG ของ HC-SR04 ต้องมีสถานะเป็น HIGH นานอย่างน้อยเท่าใด?",
    options: [
      "1 µs",
      "10 µs",
      "100 µs",
      "18 ms"
    ],
    answer: 1,
    explanation: "ผู้ผลิตกำหนดให้ส่งพัลส์ HIGH อย่างน้อย 10 µs เพื่อให้ไมโครคอนโทรลเลอร์ภายใน HC-SR04 เริ่มสร้างคลื่นเสียง 40 kHz จำนวน 8 ลูกคลื่นยิงออกไป"
  },
  {
    id: 8,
    question: "8. ความกว้างของพัลส์ HIGH บนขา ECHO ของเซ็นเซอร์ HC-SR04 สื่อถึงสิ่งใด?",
    options: [
      "ความแรงของคลื่นเสียงที่สะท้อนกลับมา",
      "เวลาที่คลื่นเสียงเดินทางไป-กลับ ระหว่างเซ็นเซอร์กับสิ่งกีดขวาง (Round-Trip Time)",
      "อุณหภูมิของอากาศรอบๆ ตัวเซ็นเซอร์",
      "ขนาดความกว้างของสิ่งกีดขวาง"
    ],
    answer: 1,
    explanation: "ขา ECHO จะยกตัวเป็น HIGH ทันทีที่คลื่นเสียงถูกปล่อย และจะตกลงเป็น LOW เมื่อได้รับคลื่นสะท้อนกลับ ดังนั้นเวลา HIGH คือเวลาการเดินทางไป-กลับ (Time of Flight)"
  },
  {
    id: 9,
    question: "9. ทำไมจึงห้ามต่อขา ECHO ของโมดูล HC-SR04 (รุ่นมาตรฐาน 5V) เข้าสู่ขา GPIO ของ ESP32 โดยตรง?",
    options: [
      "เพราะขา ECHO มีกระแสต่ำเกินไป ESP32 จะอ่านไม่ได้",
      "เพราะ HC-SR04 ส่งระดับลอจิก HIGH ที่ 5.0V ซึ่งเกินพิกัดสูงสุด 3.3V ของ ESP32 อาจทำให้ชิปพังถาวร",
      "เพราะจะทำให้คลื่นเสียงสะท้อนกลับด้าน",
      "เพราะความถี่ 40 kHz จะไปกวนสัญญาณ Wi-Fi ของ ESP32"
    ],
    answer: 1,
    explanation: "ESP32 ใช้แรงดันตรรกะ 3.3V และขา GPIO ไม่ได้ออกแบบมาให้รองรับ 5V (Not 5V Tolerant) การป้อน 5.0V จากขา ECHO ตรงๆ จะทำให้เกตออกไซด์ของทรานซิสเตอร์ภายใน ESP32 พังเสียหาย"
  },
  {
    id: 10,
    question: "10. หากใช้วงจรแบ่งแรงดัน (Voltage Divider) เพื่อแปลงสัญญาณ 5.0V ให้เหลือ 3.33V ปลอดภัยสำหรับ ESP32 ควรเลือกตัวต้านทานคู่ใด?",
    options: [
      "R1 = 10 kΩ, R2 = 10 kΩ (ได้ 2.5V)",
      "R1 = 1 kΩ (ต่อเข้า ECHO), R2 = 2 kΩ (ต่อลง GND)",
      "R1 = 2 kΩ (ต่อเข้า ECHO), R2 = 1 kΩ (ต่อลง GND)",
      "R1 = 100 Ω, R2 = 100 Ω"
    ],
    answer: 1,
    explanation: "สูตร V_out = V_in * [R2 / (R1 + R2)] = 5.0 * [2000 / (1000 + 2000)] = 5.0 * (2/3) = 3.33V พอดีและปลอดภัยสำหรับ ESP32"
  },
  {
    id: 11,
    question: "11. หากวัดความกว้างพัลส์ ECHO ได้ 2,915 µs ที่อุณหภูมิ 20 °C (ความเร็วเสียง ~343 m/s หรือ 0.0343 cm/µs) สิ่งกีดขวางอยู่ห่างเท่าใด?",
    options: [
      "100.0 cm",
      "50.0 cm",
      "25.0 cm",
      "29.1 cm"
    ],
    answer: 1,
    explanation: "Distance = (Time * Speed) / 2 = (2,915 µs * 0.0343 cm/µs) / 2 = 100.0 / 2 = 50.0 cm (หรือ 2,915 / 58.3 ≈ 50 cm)"
  },
  {
    id: 12,
    question: "12. เมื่ออุณหภูมิของอากาศสูงขึ้น ความเร็วของคลื่นเสียงในอากาศและค่าระยะทางที่คำนวณได้โดยไม่ชดเชยอุณหภูมิจะเป็นอย่างไร?",
    options: [
      "ความเร็วเสียงลดลง ทำให้ระยะทางคำนวณได้มากกว่าความเป็นจริง",
      "ความเร็วเสียงเพิ่มขึ้น (v = 331.3 + 0.606*T) ทำให้คลื่นเดินทางกลับมาเร็วขึ้น หากใช้สูตรเดิมจะคำนวณได้ระยะทางสั้นกว่าความเป็นจริง",
      "ความเร็วเสียงไม่ขึ้นกับอุณหภูมิ มีค่าคงที่ 300,000 km/s เสมอ",
      "อุณหภูมิไม่มีผลต่อคลื่นเสียง มีผลเฉพาะคลื่นแสงเท่านั้น"
    ],
    answer: 1,
    explanation: "เมื่ออุณหภูมิสูงขึ้น โมเลกุลอากาศสั่นตัวเร็วขึ้น ทำให้ความเร็วเสียงเพิ่มขึ้น คลื่นจึงสะท้อนกลับมาไวกว่าเดิม หากโปรแกรมยังใช้ค่าความเร็วคงที่ 343 m/s จะคำนวณได้ระยะทางที่สั้นกว่าความจริง การวัดที่แม่นยำจึงต้องนำอุณหภูมิจาก DHT มาชดเชย"
  }
];

function initQuiz() {
  const container = document.getElementById('quiz-container');
  if (!container) return;
  container.innerHTML = '';

  QUIZ_QUESTIONS.forEach(q => {
    const card = document.createElement('div');
    card.className = 'quiz-card';
    card.id = `quiz-card-${q.id}`;

    const qNum = document.createElement('div');
    qNum.className = 'quiz-q-num';
    qNum.textContent = `QUESTION ${q.id} OF 12`;

    const qText = document.createElement('div');
    qText.className = 'quiz-q-text';
    qText.textContent = q.question;

    const optList = document.createElement('div');
    optList.className = 'quiz-options';

    q.options.forEach((optText, optIdx) => {
      const optBtn = document.createElement('div');
      optBtn.className = 'quiz-opt';
      optBtn.id = `q${q.id}-opt${optIdx}`;
      optBtn.innerHTML = `
        <span style="display:inline-block;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,0.08);text-align:center;line-height:22px;font-size:0.75rem;font-weight:700;">
          ${String.fromCharCode(65 + optIdx)}
        </span>
        <span>${optText}</span>
      `;
      optBtn.onclick = () => selectQuizOption(q.id, optIdx);
      optList.appendChild(optBtn);
    });

    const fbBox = document.createElement('div');
    fbBox.className = 'quiz-feedback';
    fbBox.id = `q${q.id}-feedback`;

    card.appendChild(qNum);
    card.appendChild(qText);
    card.appendChild(optList);
    card.appendChild(fbBox);
    container.appendChild(card);
  });
}

function selectQuizOption(qId, optIdx) {
  state.quizAnswers[qId] = optIdx;
  const q = QUIZ_QUESTIONS.find(item => item.id === qId);
  if (!q) return;

  const isCorrect = (optIdx === q.answer);
  state.quizGraded[qId] = isCorrect;

  // Visual option highlights
  q.options.forEach((_, idx) => {
    const el = document.getElementById(`q${qId}-opt${idx}`);
    if (el) {
      el.className = 'quiz-opt';
      if (idx === optIdx) {
        if (isCorrect) {
          el.classList.add('correct');
        } else {
          el.classList.add('incorrect');
        }
      }
    }
  });

  // Strict Rule: Never reveal the correct answer on wrong attempt!
  const fb = document.getElementById(`q${qId}-feedback`);
  if (fb) {
    fb.style.display = 'block';
    if (isCorrect) {
      fb.style.background = 'rgba(16, 185, 129, 0.15)';
      fb.style.border = '1px solid rgba(16, 185, 129, 0.35)';
      fb.style.color = '#34d399';
      fb.innerHTML = `<strong><i class="fa-solid fa-check"></i> ถูกต้องสมบูรณ์!</strong><br>${q.explanation}`;
      playTone(1050, 0.08);
    } else {
      fb.style.background = 'rgba(244, 63, 94, 0.15)';
      fb.style.border = '1px solid rgba(244, 63, 94, 0.35)';
      fb.style.color = '#fb7185';
      fb.innerHTML = `<strong><i class="fa-solid fa-xmark"></i> ยังไม่ถูกต้อง!</strong> โปรดทบทวนเนื้อหาในแท็บสถาปัตยกรรม &amp; ไทมิ่งของสัญญาณ แล้วลองเลือกคำตอบใหม่อีกครั้ง`;
      playTone(330, 0.12, 'square');
    }
  }

  updateQuizSummary();
}

function updateQuizSummary() {
  let score = 0;
  let answered = 0;
  QUIZ_QUESTIONS.forEach(q => {
    if (state.quizAnswers[q.id] !== undefined) {
      answered++;
      if (state.quizGraded[q.id] === true) score++;
    }
  });

  const percent = ((score / 12) * 100).toFixed(2);
  document.getElementById('quiz-score-display').textContent = `${score} / 12`;
  document.getElementById('quiz-percent-display').textContent = `คิดเป็น ${percent} % (ตอบแล้ว ${answered}/12 ข้อ)`;
  document.getElementById('quiz-progress-badge').textContent = `ข้อ ${answered} / 12 สำเร็จ`;
}

let submissionHistory = [];

function renderHistoryTable() {
  const tbody = document.getElementById('history-tbody');
  if (!tbody) return;
  if (!submissionHistory || submissionHistory.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:#64748b;padding:8px;">ยังไม่มีประวัติการส่งคะแนน</td></tr>';
    return;
  }
  tbody.innerHTML = submissionHistory.map(item => `
    <tr style="border-bottom:1px solid rgba(255,255,255,0.06);">
      <td style="padding:5px 6px;color:#94a3b8;">${item.time}</td>
      <td style="padding:5px 6px;color:#38bdf8;font-family:var(--font-code);">${item.id}</td>
      <td style="padding:5px 6px;color:#e2e8f0;">${item.name}</td>
      <td style="padding:5px 6px;color:#34d399;font-weight:700;">${item.score}/${item.total}</td>
    </tr>
  `).join('');
}

async function copyCodeGsContent() {
  try {
    const res = await fetch('./Code.gs');
    const txt = await res.text();
    await navigator.clipboard.writeText(txt);
    playTone(880, 0.05);
    alert('📋 คัดลอกซอร์สโค้ด Code.gs ลงในคลิปบอร์ดเรียบร้อยแล้ว!\nสามารถนำไปวางใน Extensions -> Apps Script บน Google Sheets ได้ทันที');
  } catch (e) {
    alert('สามารถกดปุ่ม "โหลด Code.gs" เพื่อดาวน์โหลดไฟล์ได้โดยตรงครับ');
  }
}

async function testGasConnection() {
  const sheetsUrl = document.getElementById('sheets-url')?.value.trim();
  const btn = document.getElementById('btn-test-gas');
  const statusMsg = document.getElementById('sheets-status-msg');

  if (!sheetsUrl || !sheetsUrl.startsWith('http')) {
    alert('⚠️ กรุณาระบุ Google Sheets Web App URL (GAS) ในช่องก่อนทดสอบ');
    document.getElementById('sheets-url')?.focus();
    return;
  }

  const origText = btn ? btn.innerHTML : '';
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> กำลังทดสอบ...';
  }
  if (statusMsg) {
    statusMsg.style.display = 'block';
    statusMsg.style.color = '#38bdf8';
    statusMsg.style.background = 'rgba(56, 189, 248, 0.1)';
    statusMsg.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> กำลังส่งสัญญาณ Ping ทดสอบไปยัง Google Apps Script Web App...';
  }
  playTone(660, 0.06);

  try {
    await fetch(sheetsUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'ping', lab: 'dht_ultrasonic_esp32', timestamp: new Date().toISOString() })
    });
    if (statusMsg) {
      statusMsg.style.color = '#34d399';
      statusMsg.style.background = 'rgba(52, 211, 153, 0.1)';
      statusMsg.innerHTML = '<strong><i class="fa-solid fa-check-circle"></i> เชื่อมต่อกับ Google Apps Script Web App สำเร็จ! URL พร้อมใช้งาน</strong>';
    }
    playTone(1050, 0.08);
    alert('✅ ทดสอบการเชื่อมต่อสำเร็จ!\nระบบสามารถติดต่อกับ Google Apps Script Web App ได้เรียบร้อย พร้อมสำหรับบันทึกคะแนน');
  } catch (err) {
    if (statusMsg) {
      statusMsg.style.color = '#fb7185';
      statusMsg.style.background = 'rgba(251, 113, 133, 0.1)';
      statusMsg.innerHTML = '⚠️ ไม่สามารถเชื่อมต่อได้: ' + err.message;
    }
    alert('⚠️ การเชื่อมต่อล้มเหลว: ' + err.message + '\nกรุณาตรวจสอบว่า Deploy เป็น Web App (Who has access: Anyone) เรียบร้อยแล้ว');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = origText;
    }
  }
}

function copyStudentShareLink() {
  const gasUrl = document.getElementById('sheets-url')?.value.trim();
  const base = window.location.origin + window.location.pathname;
  const shareUrl = gasUrl ? `${base}?gas=${encodeURIComponent(gasUrl)}` : base;

  navigator.clipboard.writeText(shareUrl).then(() => {
    playTone(880, 0.06);
    alert('🔗 คัดลอกลิงก์สำหรับส่งให้นักศึกษาเรียบร้อยแล้ว!\n\n' + shareUrl + '\n\n(เมื่อนักศึกษาเปิดลิงก์นี้ ระบบจะกรอก URL บันทึก Google Sheets ให้อัตโนมัติ)');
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
  if (studentClass) localStorage.setItem('mcu_student_class', studentClass);
  localStorage.setItem('gas_url_dht_ultrasonic', sheetsUrl);

  let score = 0;
  QUIZ_QUESTIONS.forEach(q => {
    if (state.quizGraded[q.id] === true) score++;
  });

  if (statusMsg) {
    statusMsg.style.display = 'block';
    statusMsg.style.color = '#38bdf8';
    statusMsg.style.background = 'rgba(56, 189, 248, 0.1)';
    statusMsg.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> กำลังส่งคะแนนเข้า Google Sheets (GAS)...';
  }
  playTone(660, 0.05);

  const payload = {
    studentId,
    studentName,
    studentClass: studentClass || '-',
    score,
    total: 12,
    answers: state.quizAnswers,
    userAgent: navigator.userAgent
  };

  fetch(sheetsUrl, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload)
  })
    .then(() => {
      const now = new Date();
      const timeStr = now.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const percent = ((score / 12) * 100).toFixed(1);

      submissionHistory.unshift({
        time: timeStr,
        id: studentId,
        name: studentName,
        score: score,
        total: 12,
        percent: percent
      });
      renderHistoryTable();

      if (statusMsg) {
        statusMsg.style.color = '#34d399';
        statusMsg.style.background = 'rgba(52, 211, 153, 0.1)';
        statusMsg.innerHTML = '<strong><i class="fa-solid fa-check-circle"></i> บันทึกคะแนนลง Google Sheets เรียบร้อยแล้ว!</strong>';
      }
      playTone(1200, 0.15);
      alert(`🎉 บันทึกผลคะแนน (${score}/12 ข้อ) เข้า Google Sheets สำเร็จเรียบร้อยแล้ว!`);
    })
    .catch(err => {
      if (statusMsg) {
        statusMsg.style.color = '#fb7185';
        statusMsg.style.background = 'rgba(251, 113, 133, 0.1)';
        statusMsg.innerHTML = '⚠️ เกิดข้อผิดพลาดในการเชื่อมต่อ Google Sheets: ' + err.message;
      }
      alert('⚠️ ไม่สามารถส่งคะแนนได้: ' + err.message);
    });
}

/* ===================================================================
   7.5 INTERACTIVE DHT 40-BIT BINARY DECODER PLAYGROUND
   =================================================================== */
function setDhtDecodePreset(preset) {
  let b1 = '00111100', b2 = '00000000', b3 = '00011001', b4 = '00000000', b5 = '01010101';
  let type = 'DHT11';

  if (preset === 'dht11') {
    type = 'DHT11';
    b1 = '00111100'; // 60
    b2 = '00000000'; // 0
    b3 = '00011001'; // 25
    b4 = '00000000'; // 0
    b5 = '01010101'; // 85 (0x55)
  } else if (preset === 'dht22_pos') {
    type = 'DHT22';
    b1 = '00000010'; // 0x02
    b2 = '01110001'; // 0x71 -> rawH = 625 -> 62.5%
    b3 = '00000001'; // 0x01
    b4 = '00011011'; // 0x1B -> rawT = 283 -> 28.3°C
    const sum = (2 + 113 + 1 + 27) & 0xFF;
    b5 = sum.toString(2).padStart(8, '0');
  } else if (preset === 'dht22_neg') {
    type = 'DHT22';
    b1 = '00000001'; // 0x01
    b2 = '11000010'; // 0xC2 -> rawH = 450 -> 45.0%
    b3 = '10000000'; // 0x80 -> Sign bit 15 = 1 (negative)
    b4 = '01001011'; // 0x4B -> 75 -> -7.5°C
    const sum = (1 + 194 + 128 + 75) & 0xFF;
    b5 = sum.toString(2).padStart(8, '0');
  }

  const elType = document.getElementById('input-dec-type');
  if (elType) elType.value = type;
  const eb1 = document.getElementById('input-bin-b1');
  if (eb1) eb1.value = b1;
  const eb2 = document.getElementById('input-bin-b2');
  if (eb2) eb2.value = b2;
  const eb3 = document.getElementById('input-bin-b3');
  if (eb3) eb3.value = b3;
  const eb4 = document.getElementById('input-bin-b4');
  if (eb4) eb4.value = b4;
  const eb5 = document.getElementById('input-bin-b5');
  if (eb5) eb5.value = b5;

  ['dht11', 'dht22_pos', 'dht22_neg'].forEach(p => {
    document.getElementById(`btn-dec-${p}`)?.classList.toggle('active', p === preset);
  });

  decodeDhtBinaryInput();
  playTone(720, 0.04);
}

function decodeDhtBinaryInput() {
  const elType = document.getElementById('input-dec-type');
  if (!elType) return;
  const type = elType.value;
  const s1 = document.getElementById('input-bin-b1')?.value.trim() || '0';
  const s2 = document.getElementById('input-bin-b2')?.value.trim() || '0';
  const s3 = document.getElementById('input-bin-b3')?.value.trim() || '0';
  const s4 = document.getElementById('input-bin-b4')?.value.trim() || '0';
  const s5 = document.getElementById('input-bin-b5')?.value.trim() || '0';

  const b1 = parseInt(s1, 2) || 0;
  const b2 = parseInt(s2, 2) || 0;
  const b3 = parseInt(s3, 2) || 0;
  const b4 = parseInt(s4, 2) || 0;
  const b5 = parseInt(s5, 2) || 0;

  const expectedChecksum = (b1 + b2 + b3 + b4) & 0xFF;
  const isChecksumOk = (expectedChecksum === b5);

  let humiVal = 0, tempVal = 0;
  let humiFormula = '', tempFormula = '';

  if (type === 'DHT11') {
    humiVal = b1;
    tempVal = b3;
    humiFormula = `Humidity = Byte 1 = ${b1} %RH (Hex: 0x${b1.toString(16).toUpperCase()})`;
    tempFormula = `Temperature = Byte 3 = ${b3} °C (Hex: 0x${b3.toString(16).toUpperCase()})`;
  } else {
    const rawH = (b1 << 8) | b2;
    humiVal = (rawH / 10.0);
    humiFormula = `Raw Humi = (0x${b1.toString(16).toUpperCase()} << 8) | 0x${b2.toString(16).toUpperCase()} = ${rawH} &rarr; ${rawH} / 10 = ${humiVal.toFixed(1)} %RH`;

    const rawT = (b3 << 8) | b4;
    const isNeg = (rawT & 0x8000) !== 0;
    if (isNeg) {
      const mag = rawT & 0x7FFF;
      tempVal = -(mag / 10.0);
      tempFormula = `Raw Temp = 0x${rawT.toString(16).toUpperCase()} (Bit 15=1 อุณหภูมิติดลบ) &rarr; -( ${mag} / 10 ) = ${tempVal.toFixed(1)} °C`;
    } else {
      tempVal = rawT / 10.0;
      tempFormula = `Raw Temp = (0x${b3.toString(16).toUpperCase()} << 8) | 0x${b4.toString(16).toUpperCase()} = ${rawT} &rarr; ${rawT} / 10 = ${tempVal.toFixed(1)} °C`;
    }
  }

  // Update UI Elements
  const outH = document.getElementById('dec-out-humi');
  if (outH) outH.textContent = `${humiVal.toFixed(1)} %RH`;
  const outT = document.getElementById('dec-out-temp');
  if (outT) outT.textContent = `${tempVal.toFixed(1)} °C`;
  const calcH = document.getElementById('dec-calc-humi');
  if (calcH) calcH.innerHTML = humiFormula;
  const calcT = document.getElementById('dec-calc-temp');
  if (calcT) calcT.innerHTML = tempFormula;

  const chkBadge = document.getElementById('dec-out-checksum');
  if (chkBadge) {
    if (isChecksumOk) {
      chkBadge.className = 'chip-badge on';
      chkBadge.innerHTML = `<i class="fa-solid fa-check"></i> Checksum ถูกต้อง (0x${b5.toString(16).toUpperCase().padStart(2, '0')} == 0x${expectedChecksum.toString(16).toUpperCase().padStart(2, '0')})`;
    } else {
      chkBadge.className = 'chip-badge err';
      chkBadge.innerHTML = `<i class="fa-solid fa-xmark"></i> Checksum ผิดพลาด! (ได้ 0x${b5.toString(16).toUpperCase().padStart(2, '0')} แต่ผลรวมคือ 0x${expectedChecksum.toString(16).toUpperCase().padStart(2, '0')})`;
    }
  }
}

/* ===================================================================
   8. WINDOW INITIALIZATION
   =================================================================== */
window.addEventListener('DOMContentLoaded', () => {
  // Initialize Quiz
  initQuiz();

  // Restore saved student info & GAS URL from URL parameters (?gas=...) and localStorage
  const urlParams = new URLSearchParams(window.location.search);
  const gasParam = urlParams.get('gas');
  if (gasParam) {
    localStorage.setItem('gas_url_dht_ultrasonic', gasParam);
  }

  const savedGas = localStorage.getItem('gas_url_dht_ultrasonic');
  const sheetsInput = document.getElementById('sheets-url');
  if (savedGas && sheetsInput) {
    sheetsInput.value = savedGas;
  }

  const savedId = localStorage.getItem('mcu_student_id');
  const savedName = localStorage.getItem('mcu_student_name');
  const savedClass = localStorage.getItem('mcu_student_class');

  if (savedId && document.getElementById('student-id')) {
    document.getElementById('student-id').value = savedId;
  }
  if (savedName && document.getElementById('student-name')) {
    document.getElementById('student-name').value = savedName;
  }
  if (savedClass && document.getElementById('student-class')) {
    document.getElementById('student-class').value = savedClass;
  }

  // Render initial history table
  renderHistoryTable();

  // Initialize Wokwi Experiment
  selectWokwiExperiment('dht');

  // Initialize Simulations
  updateDhtSimulation();
  updateUltrasonicSimulation();
  decodeDhtBinaryInput();

  // Start 60 FPS Master Real-Time Live Animation Loop
  requestAnimationFrame(masterAnimLoop);

  console.log('ESP32 DHTxx & Ultrasonic Sensor Lab Loaded Successfully with Live Time Engine & GAS Sync');
});
