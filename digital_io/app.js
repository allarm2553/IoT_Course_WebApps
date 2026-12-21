/* ===================================================================
   LAB 03: ESP32 DIGITAL I/O & WOKWI LAB
   Interactive Physics, Active-HIGH / Active-LOW Switch & Relay Modules,
   60 FPS Logic Analyzer, Wokwi VS Code & Google Sheets
   =================================================================== */

/* --- 1. CONSTANTS, QUIZ DATA (12 QUESTIONS) & WOKWI DIAGRAM --- */
const WOKWI_DIAGRAM_OBJ = {
  version: 1,
  author: "MCU WebApps Digital I/O Lab",
  editor: "wokwi",
  parts: [
    { type: "board-esp32-devkit-c-v4", id: "esp", top: 0, left: 0, attrs: {} },
    { type: "wokwi-pushbutton", id: "btn1", top: 40, left: -155, attrs: { color: "green", label: "SW1 (GPIO 0)" } },
    { type: "wokwi-pushbutton", id: "btn2", top: 125, left: -155, attrs: { color: "blue", label: "SW2 (GPIO 15)" } },
    { type: "wokwi-led", id: "led1", top: -40, left: 165, attrs: { color: "red", label: "LED1 (GPIO 18)" } },
    { type: "wokwi-resistor", id: "r1", top: 15, left: 150, attrs: { value: "220" } },
    { type: "wokwi-led", id: "led2", top: -40, left: 240, attrs: { color: "cyan", label: "LED2 (GPIO 19)" } },
    { type: "wokwi-resistor", id: "r2", top: 15, left: 225, attrs: { value: "220" } },
    { type: "wokwi-relay-module", id: "relay1", top: 95, left: 180, attrs: { label: "Relay (GPIO 23)" } }
  ],
  connections: [
    ["esp:TX", "$serialMonitor:RX", "", []],
    ["esp:RX", "$serialMonitor:TX", "", []],
    ["esp:0", "btn1:1.l", "green", ["h-35", "v0"]],
    ["esp:GND.1", "btn1:2.l", "black", ["h-35", "v0"]],
    ["esp:15", "btn2:1.l", "blue", ["h-35", "v0"]],
    ["esp:GND.1", "btn2:2.l", "black", ["h-35", "v0"]],
    ["esp:18", "r1:1", "red", ["v0"]],
    ["r1:2", "led1:A", "red", ["v0"]],
    ["led1:C", "esp:GND.2", "black", ["v0"]],
    ["esp:19", "r2:1", "cyan", ["v0"]],
    ["r2:2", "led2:A", "cyan", ["v0"]],
    ["led2:C", "esp:GND.2", "black", ["v0"]],
    ["esp:23", "relay1:IN", "orange", ["h40", "v0"]],
    ["esp:5V", "relay1:VCC", "red", ["h20", "v0"]],
    ["esp:GND.2", "relay1:GND", "black", ["h30", "v0"]]
  ]
};

const QUIZ_DATA = [
  {
    q: "1. เมื่อตั้งค่าขาอินพุตของ ESP32 ด้วยคำสั่ง pinMode(0, INPUT_PULLUP); แล้วต่อสวิตช์ปุ่มกดระหว่างขา GPIO 0 กับ GND ขณะที่ยังไม่ได้กดปุ่ม คำสั่ง digitalRead(0) จะอ่านค่าได้เท่าใด?",
    options: [
      "A. อ่านค่าได้ LOW (0) เพราะต่อลงกราวด์ไว้",
      "B. อ่านค่าได้ HIGH (1) เพราะตัวต้านทาน Pull-Up ภายใน (~45 kΩ) ดึงแรงดันที่ขาไว้ที่ 3.3V",
      "C. อ่านค่าได้ 4095",
      "D. ค่าแกว่งไปมาระหว่าง 0 กับ 1 ตลอดเวลา"
    ],
    ans: 1
  },
  {
    q: "2. จากข้อ 1 เมื่อผู้ใช้งานกดปุ่มสวิตช์ลง (หน้าสัมผัสสวิตช์ต่อถึงกัน) แรงดันที่ขา GPIO 0 และค่าที่อ่านได้จาก digitalRead(0) จะเปลี่ยนเป็นข้อใด?",
    options: [
      "A. แรงดันเป็น 0V และอ่านค่าได้ LOW (0) — เรียกว่าวงจรสวิตช์แบบ Active-LOW",
      "B. แรงดันเป็น 5.0V และอ่านค่าได้ HIGH (1)",
      "C. เกิดการลัดวงจรทำให้บอร์ด ESP32 พังทันที",
      "D. แรงดันเป็น 3.3V เท่าเดิม"
    ],
    ans: 0
  },
  {
    q: "3. โมดูลสวิตช์ปุ่มกดแบบ Active-HIGH แตกต่างจากแบบ Active-LOW อย่างไรในการต่อวงจรและเขียนโปรแกรม?",
    options: [
      "A. แบบ Active-HIGH สวิตช์จะต่อเข้ากับไฟ 3.3V และมีตัวต้านทาน Pull-Down ดึงลง GND เมื่อกดปุ่มจะได้ค่า HIGH (1) และเมื่อปล่อยจะได้ค่า LOW (0)",
      "B. แบบ Active-HIGH ใช้งานได้เฉพาะกับไฟ 220V AC เท่านั้น",
      "C. แบบ Active-HIGH ไม่ต้องต่อสายกราวด์เลย",
      "D. แบบ Active-HIGH จะส่งสัญญาณเป็นคลื่นวิทยุ FM"
    ],
    ans: 0
  },
  {
    q: "4. หากต่อสวิตช์ปุ่มกดเข้ากับขา GPIO แล้วตั้งโหมดเป็น pinMode(pin, INPUT); เฉยๆ โดยไม่ต่อตัวต้านทาน Pull-Up หรือ Pull-Down เลย จะเกิดปัญหาใดเมื่อปล่อยปุ่ม?",
    options: [
      "A. ขาอินพุตจะประหยัดพลังงานสูงสุดและทำงานแม่นยำ 100%",
      "B. เกิดสภาวะอินพุตลอย (Floating Input) ทำให้ขาไวต่อสัญญาณรบกวนแม่เหล็กไฟฟ้าในอากาศและอ่านค่าสลับไปมาระหว่าง HIGH/LOW เองอย่างผิดพลาด",
      "C. หลอดไฟ LED จะสว่างขึ้น 2 เท่า",
      "D. ชิป ESP32 จะเปลี่ยนไปใช้โหมด Bluetooth อัตโนมัติ"
    ],
    ans: 1
  },
  {
    q: "5. ขากลุ่มใดของบอร์ด ESP32 ที่เป็นขา Input-Only (ห้ามสั่ง pinMode เป็น OUTPUT เด็ดขาด) และไม่มีตัวต้านทาน Pull-Up / Pull-Down ภายในชิป?",
    options: [
      "A. ขา GPIO 18, 19, 21, 22, 23",
      "B. ขา GPIO 34, 35, 36 (VP), และ 39 (VN)",
      "C. ขา GPIO 2 และ GPIO 4",
      "D. ขา GPIO 0 และ GPIO 15"
    ],
    ans: 1
  },
  {
    q: "6. ในการต่อหลอดไฟ LED สีแดง (Vf = 1.9V) เข้ากับขา GPIO (HIGH = 3.3V) ผ่านตัวต้านทานจำกัดกระแส R = 220 Ω กระแสที่ไหลผ่านหลอด LED มีค่าประมาณเท่าใด?",
    options: [
      "A. I = (3.3V - 1.9V) / 220 Ω ≈ 6.36 mA (อยู่ในเกณฑ์ปลอดภัยของพอร์ต)",
      "B. I = 3.3V / 220 Ω = 15.0 mA",
      "C. I = (5.0V - 1.9V) / 220 Ω = 14.1 mA",
      "D. I = 220 mA"
    ],
    ans: 0
  },
  {
    q: "7. โมดูลรีเลย์แบบมีออปโต้คัปเปลอร์ (Optocoupler Isolated Relay Module) ส่วนใหญ่ในท้องตลาดที่ระบุว่าเป็น 'Active-LOW' มีหลักการทำงานอย่างไร?",
    options: [
      "A. ต้องส่งคำสั่ง digitalWrite(RELAY_PIN, LOW); เพื่อดึงกระแส (Sink Current) ผ่าน LED ในออปโต้ลงกราวด์ ทำให้คอยล์รีเลย์ดูดหน้าสัมผัสทำงาน (ON)",
      "B. ต้องป้อนไฟลบ -12V เข้าที่ขา IN",
      "C. รีเลย์จะทำงานเฉพาะตอนที่ถอดสายไฟออกเท่านั้น",
      "D. เมื่อสั่ง HIGH รีเลย์จึงจะเปิด"
    ],
    ans: 0
  },
  {
    q: "8. โมดูลรีเลย์แบบ 'Active-HIGH' มีพฤติกรรมการควบคุมด้วยไมโครคอนโทรลเลอร์อย่างไร?",
    options: [
      "A. ทำงานตรงไปตรงมา: สั่ง digitalWrite(pin, HIGH); รีเลย์เปิด (ON) และสั่ง digitalWrite(pin, LOW); รีเลย์ปิด (OFF)",
      "B. สั่ง HIGH เพื่อปิด และสั่ง LOW เพื่อเปิด",
      "C. ต้องกดปุ่มบนตัวรีเลย์ด้วยมือเท่านั้น",
      "D. สั่งงานผ่านสายอากาศโดยไม่ต้องต่อสายไฟ"
    ],
    ans: 0
  },
  {
    q: "9. ในการใช้งานโมดูลรีเลย์แบบ Active-LOW กับ ESP32 ทำไมบางครั้งจึงพบว่ารีเลย์เกิดอาการกระตุกดูดหน้าสัมผัสแวบหนึ่ง (Boot Glitch) ตอนเปิดสวิตช์เครื่องหรือกดรีเซ็ต?",
    options: [
      "A. เพราะช่วงที่ชิปกำลังบูต ขา GPIO ยังไม่มีไฟเลี้ยง ขาจึงมีศักย์ 0V เสมือนเป็น LOW ทำให้รีเลย์ Active-LOW ทำงานแวบหนึ่งก่อนที่โปรแกรม setup() จะเริ่มรัน",
      "B. เพราะรีเลย์เสีย",
      "C. เพราะสาย USB สั้นเกินไป",
      "D. เพราะคอยล์รีเลย์ทำงานด้วยคลื่นเสียง"
    ],
    ans: 0
  },
  {
    q: "10. วิธีการเขียนโค้ดภาษา C++ ที่ถูกต้องเพื่อป้องกันปัญหาการกระตุก (Boot Glitch) ของโมดูลรีเลย์แบบ Active-LOW คือข้อใด?",
    options: [
      "A. สั่ง digitalWrite(RELAY_PIN, HIGH); เพื่อกำหนดสถานะปิดไว้ก่อน แล้วจึงค่อยสั่ง pinMode(RELAY_PIN, OUTPUT);",
      "B. สั่ง pinMode(RELAY_PIN, INPUT); ค้างไว้ตลอดกาล",
      "C. ใช้คำสั่ง delay(60000); ก่อนบรรทัดแรก",
      "D. ถอดขาต่อรีเลย์ทิ้ง"
    ],
    ans: 0
  },
  {
    q: "11. ปรากฏการณ์ Contact Bounce (หน้าสัมผัสสวิตช์กระเด้ง) คืออะไร และส่งผลกระทบอย่างไรต่อวงจรสลับสถานะ (Toggle)?",
    options: [
      "A. หน้าสัมผัสโลหะภายในสวิตช์กระทบและกระดอนกันหลายครั้งในช่วง 5–30 ms แรกที่กด ทำให้ MCU นับว่ามีการกดปุ่มซ้ำหลายครั้งและสั่งงานรีเลย์สลับสถานะรัวผิดพลาด",
      "B. ปุ่มกดพลาสติกหลุดออกจากแผงวงจร",
      "C. แรงดันไฟเลี้ยง USB เพิ่มขึ้นเป็น 12V",
      "D. ความถี่ Wi-Fi ลดลงเหลือ 1 Hz"
    ],
    ans: 0
  },
  {
    q: "12. หน้าสัมผัสของรีเลย์ 3 ขาประกอบด้วย COM, NO, และ NC คำว่า 'NO' (Normally Open) และ 'NC' (Normally Closed) มีความหมายอย่างไร?",
    options: [
      "A. NO คือ ปกติเปิด (ไม่ต่อถึง COM เมื่อคอยล์ยังไม่ทำงาน) ส่วน NC คือ ปกติปิด (ต่อถึง COM ตลอดเวลาเมื่อคอยล์ยังไม่ทำงาน)",
      "B. NO คือ ไม่มีกระแส ส่วน NC คือ มีกระแสคงที่",
      "C. NO คือ ต่อกับขั้วบวก ส่วน NC คือ ต่อกับขั้วลบ",
      "D. NO และ NC ทำหน้าที่เหมือนกันทุกประการ"
    ],
    ans: 0
  }
];

/* --- 2. APPLICATION STATE --- */
const state = {
  activeTab: 'tab-theory-circuit',
  circuitMode: 'sw_active_low', // 'sw_active_low', 'sw_active_high', 'output_source', 'output_sink', 'relay_active_low', 'relay_active_high', 'floating'
  simSwPressed: false,
  simSwLatched: false,
  relayPinOutputState: false, // For relay mode toggle
  outputDrivePinState: true,  // For output_source (HIGH=ON) and output_sink (LOW=ON)
  outputDriveVcc: 3.3,        // 3.3 or 5.0 V for sinking load
  outputDriveCap: 2,          // 0: 5mA, 1: 10mA, 2: 20mA (default), 3: 40mA
  ledVf: 1.9,
  rLimit: 220,

  // Tab 2 Plotter State
  plotterPaused: false,
  plotterSwMode: 'active_low',   // 'active_low' (press=0) or 'active_high' (press=1)
  plotterRelayMode: 'active_low', // 'active_low' (0=ON) or 'active_high' (1=ON)
  enableDebounce: true,
  debounceMs: 50,
  bounceDurationMs: 25,
  sw1PhysicalPressed: false,
  sw2PhysicalState: 1, // 1=Released, 0=Pressed
  rawSw1Bit: 1,
  debouncedSw1Bit: 1,
  led1Bit: 0,
  led2Bit: 0,
  relayBit: 0,
  relayToggleCount: 0,
  glitchCount: 0,
  bounceQueue: [],
  lastRawBit: 1,
  lastToggleTick: 0,
  historyLen: 220,
  tracks: {
    rawSw1: new Array(220).fill(1),
    debSw1: new Array(220).fill(1),
    sw2: new Array(220).fill(1),
    led1: new Array(220).fill(0),
    relay: new Array(220).fill(0)
  },

  // Audio & Animation
  audioEnabled: true,
  audioCtx: null,
  animTick: 0
};

/* --- 3. AUDIO SYNTHESIZER --- */
function playClickTone(freq, dur) {
  if (!state.audioEnabled) return;
  try {
    if (!state.audioCtx) {
      state.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (state.audioCtx.state === 'suspended') state.audioCtx.resume();
    const osc = state.audioCtx.createOscillator();
    const gain = state.audioCtx.createGain();
    osc.connect(gain);
    gain.connect(state.audioCtx.destination);
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, state.audioCtx.currentTime);
    gain.gain.setValueAtTime(0.06, state.audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, state.audioCtx.currentTime + dur);
    osc.start();
    osc.stop(state.audioCtx.currentTime + dur);
  } catch (e) {}
}

function toggleAudio() {
  state.audioEnabled = !state.audioEnabled;
  const btn = document.getElementById('btn-audio-toggle');
  if (btn) {
    btn.innerHTML = state.audioEnabled
      ? '<i class="fa-solid fa-volume-high"></i> <span>เสียง: เปิด</span>'
      : '<i class="fa-solid fa-volume-xmark"></i> <span>เสียง: ปิด</span>';
  }
}

function switchLabTab(tabId, btnEl) {
  state.activeTab = tabId;
  document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-tab-btn').forEach(b => b.classList.remove('active'));
  const target = document.getElementById(tabId);
  if (target) target.classList.add('active');
  if (btnEl) btnEl.classList.add('active');
  playClickTone(760, 0.05);
  refreshAllViews();
}

function refreshAllViews() {
  if (state.activeTab === 'tab-theory-circuit') {
    updateCircuitTab();
  }
}

/* ===================================================================
   4. TAB 1: CIRCUIT SCHEMATICS & MATH SOLVER
   (SWITCH ACTIVE-LOW/HIGH, RELAY ACTIVE-LOW/HIGH & OUTPUT SINK/SOURCE)
   =================================================================== */
function setOutputDrivePinState(isHigh) {
  state.outputDrivePinState = isHigh;
  playClickTone(isHigh ? 880 : 440, 0.05);
  document.getElementById('btn-out-high')?.classList.toggle('active', isHigh);
  document.getElementById('btn-out-low')?.classList.toggle('active', !isHigh);
  const lbl = document.getElementById('lbl-out-drive-state');
  if (lbl) {
    lbl.textContent = isHigh ? 'digitalWrite(18, HIGH)' : 'digitalWrite(18, LOW)';
    lbl.style.color = isHigh ? '#38bdf8' : '#94a3b8';
  }
  updateCircuitTab();
}

function updateOutVcc(vcc) {
  state.outputDriveVcc = parseFloat(vcc);
  playClickTone(700, 0.04);
  const lbl = document.getElementById('lbl-out-vcc');
  if (lbl) lbl.textContent = `${state.outputDriveVcc.toFixed(1)} V`;
  updateCircuitTab();
}

function updateDriveCap(cap) {
  state.outputDriveCap = parseInt(cap, 10);
  playClickTone(750, 0.04);
  const caps = ['CAP_0 (~5 mA)', 'CAP_1 (~10 mA)', 'CAP_2 (~20 mA - Default)', 'CAP_3 (~40 mA - Max)'];
  const lbl = document.getElementById('lbl-drive-cap');
  if (lbl) lbl.textContent = caps[state.outputDriveCap] || 'CAP_2';
  updateCircuitTab();
}

function selectCircuitMode(mode, btnEl) {
  state.circuitMode = mode;
  if (btnEl) {
    btnEl.parentElement.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btnEl.classList.add('active');
  }

  // Adjust right-hand control panel visibility
  const isRelay = mode.startsWith('relay_');
  const isOutputDrive = mode.startsWith('output_');
  const isSink = mode === 'output_sink';

  const ledGroup = document.getElementById('group-led-params');
  const relayGroup = document.getElementById('group-relay-params');
  const outDriveGroup = document.getElementById('group-output-drive-params');
  const ctrlVcc = document.getElementById('ctrl-group-vcc');
  const btnSim = document.getElementById('btn-press-sim');
  const btnLatch = document.getElementById('lbl-latch-btn');

  if (ledGroup) ledGroup.style.display = isRelay ? 'none' : 'block';
  if (relayGroup) relayGroup.style.display = isRelay ? 'block' : 'none';
  if (outDriveGroup) outDriveGroup.style.display = isOutputDrive ? 'block' : 'none';
  if (ctrlVcc) ctrlVcc.style.display = isSink ? 'block' : 'none';

  if (btnSim) {
    if (isRelay) {
      btnSim.innerHTML = '<i class="fa-solid fa-bolt"></i> สั่งสลับเอาต์พุต GPIO 23 (HIGH/LOW)';
    } else if (isOutputDrive) {
      btnSim.innerHTML = '<i class="fa-solid fa-power-off"></i> สลับสถานะเอาต์พุต GPIO 18 (HIGH/LOW)';
    } else {
      btnSim.innerHTML = '<i class="fa-solid fa-hand-pointer"></i> กดสวิตช์ค้างไว้ (Push Button SW1)';
    }
  }
  if (btnLatch && btnLatch.parentElement) {
    btnLatch.parentElement.style.display = (isRelay || isOutputDrive) ? 'none' : 'inline-flex';
  }

  playClickTone(640, 0.05);
  updateCircuitTab();
}

function setSimSwitchPressed(isDown) {
  if (state.circuitMode.startsWith('relay_')) {
    if (isDown) {
      state.relayPinOutputState = !state.relayPinOutputState;
      playClickTone(state.relayPinOutputState ? 880 : 440, 0.06);
    }
  } else if (state.circuitMode.startsWith('output_')) {
    if (isDown) {
      setOutputDrivePinState(!state.outputDrivePinState);
    }
  } else {
    state.simSwPressed = isDown;
    const btn = document.getElementById('btn-press-sim');
    if (btn) btn.classList.toggle('pressed', isDown || state.simSwLatched);
    if (isDown) playClickTone(820, 0.04);
  }
  updateCircuitTab();
}

function toggleSimSwitchLatch() {
  state.simSwLatched = !state.simSwLatched;
  document.getElementById('lbl-latch-btn').textContent = state.simSwLatched ? 'ปลดล็อกสวิตช์ค้าง (Unlatch)' : 'สลับสถานะค้าง (Toggle Latch)';
  setSimSwitchPressed(false);
}

function updateCircuitTab() {
  const swClosed = state.simSwPressed || state.simSwLatched;
  state.ledVf = parseFloat(document.getElementById('sel-led-color')?.value || '1.9');
  state.rLimit = parseInt(document.getElementById('slider-r-limit')?.value || '220', 10);

  const vfEl = document.getElementById('lbl-led-vf');
  if (vfEl) vfEl.textContent = `Vf = ${state.ledVf.toFixed(1)} V`;
  const rLimEl = document.getElementById('lbl-r-limit');
  if (rLimEl) rLimEl.textContent = `${state.rLimit} Ω`;

  const titles = {
    sw_active_low: 'โมดูลสวิตช์แบบ Active-LOW (ต่อตัวต้านทาน Pull-Up ภายนอก 10kΩ: ปล่อย=3.3V, กด=0V)',
    sw_active_high: 'โมดูลสวิตช์แบบ Active-HIGH (ต่อตัวต้านทาน Pull-Down ภายนอก 10kΩ: ปล่อย=0V, กด=3.3V)',
    output_source: 'ภาคขับเอาต์พุต Current Sourcing (Active-HIGH Drive: จ่ายกระแสขับโหลดลง GND)',
    output_sink: 'ภาคขับเอาต์พุต Current Sinking (Active-LOW Drive: ดึงกระแสจาก VCC เข้าขาชิปลง GND)',
    relay_active_low: 'โมดูลรีเลย์แบบ Active-LOW (Optocoupler Sinking: สั่ง 0V=ON, 3.3V=OFF)',
    relay_active_high: 'โมดูลรีเลย์แบบ Active-HIGH (Optocoupler/NPN Sourcing: สั่ง 3.3V=ON, 0V=OFF)',
    floating: 'สภาวะอินพุตลอย (Floating Input): ไม่มีตัวต้านทานดึงขา สัญญาณแกว่งผิดพลาด!'
  };
  const modeTitleEl = document.getElementById('circuit-mode-title');
  if (modeTitleEl) modeTitleEl.textContent = titles[state.circuitMode] || 'วงจร Digital I/O';

  // Calculate logic levels
  let pinLogic = 1;
  let relayActive = false;
  let ledActive = false;

  if (state.circuitMode === 'sw_active_low') {
    pinLogic = swClosed ? 0 : 1;
    ledActive = (pinLogic === 0);
  } else if (state.circuitMode === 'sw_active_high') {
    pinLogic = swClosed ? 1 : 0;
    ledActive = (pinLogic === 1);
  } else if (state.circuitMode === 'output_source') {
    pinLogic = state.outputDrivePinState ? 1 : 0;
    ledActive = (pinLogic === 1);
  } else if (state.circuitMode === 'output_sink') {
    pinLogic = state.outputDrivePinState ? 1 : 0;
    ledActive = (pinLogic === 0); // Active-LOW: LOW turns ON
  } else if (state.circuitMode === 'relay_active_low') {
    pinLogic = state.relayPinOutputState ? 0 : 1; // When toggled ON, pin sends LOW
    relayActive = (pinLogic === 0);
    ledActive = relayActive;
  } else if (state.circuitMode === 'relay_active_high') {
    pinLogic = state.relayPinOutputState ? 1 : 0; // When toggled ON, pin sends HIGH
    relayActive = (pinLogic === 1);
    ledActive = relayActive;
  } else if (state.circuitMode === 'floating') {
    pinLogic = swClosed ? 0 : (state.animTick % 16 < 8 ? 1 : 0);
    ledActive = (pinLogic === 0);
  }

  // Calculate current (mA)
  let currentMa = 0;
  if (state.circuitMode === 'output_source') {
    currentMa = ledActive ? Math.max(0, ((3.3 - state.ledVf) / state.rLimit) * 1000) : 0;
  } else if (state.circuitMode === 'output_sink') {
    const vcc = state.outputDriveVcc || 3.3;
    currentMa = ledActive ? Math.max(0, ((vcc - state.ledVf - 0.1) / state.rLimit) * 1000) : 0;
  } else {
    currentMa = ledActive ? Math.max(0, ((3.3 - state.ledVf) / state.rLimit) * 1000) : 0;
  }

  // Update badges
  const logicBadge = document.getElementById('badge-pin-logic');
  const ledBadge = document.getElementById('badge-led-state');

  if (state.circuitMode.startsWith('relay_')) {
    if (logicBadge) {
      logicBadge.textContent = `GPIO 23 Output: ${pinLogic === 1 ? 'HIGH (3.3V)' : 'LOW (0.0V)'}`;
      logicBadge.className = pinLogic === 1 ? 'badge badge-cyan' : 'badge badge-amber';
    }
    if (ledBadge) {
      ledBadge.textContent = `Relay Contact: ${relayActive ? 'ON (ดูดหน้าสัมผัส COM-NO)' : 'OFF (COM-NC)'}`;
      ledBadge.className = relayActive ? 'badge badge-green' : 'badge badge-rose';
    }
  } else if (state.circuitMode.startsWith('output_')) {
    if (logicBadge) {
      logicBadge.textContent = `GPIO 18 Output: ${pinLogic === 1 ? 'HIGH (3.3V)' : 'LOW (0.0V)'}`;
      logicBadge.className = pinLogic === 1 ? 'badge badge-cyan' : 'badge badge-amber';
    }
    if (ledBadge) {
      ledBadge.textContent = `โหลด LED: ${ledActive ? `ON ติดสว่าง (${currentMa.toFixed(1)} mA)` : 'OFF ดับสนิท (0 mA)'}`;
      ledBadge.className = ledActive ? 'badge badge-green' : 'badge badge-rose';
    }
  } else {
    if (logicBadge) {
      logicBadge.textContent = state.circuitMode === 'floating' && !swClosed
        ? 'Logic: FLOATING (?)'
        : `GPIO 0 Input: ${pinLogic === 1 ? 'HIGH (3.3V)' : 'LOW (0.0V)'}`;
      logicBadge.className = pinLogic === 1 ? 'badge badge-cyan' : 'badge badge-amber';
    }
    if (ledBadge) {
      ledBadge.textContent = `LED1 (GPIO 18): ${ledActive ? 'ON (ติดสว่าง)' : 'OFF (ดับ)'}`;
      ledBadge.className = ledActive ? 'badge badge-green' : 'badge badge-rose';
    }
  }

  // Solver Box
  const solverBox = document.getElementById('circuit-math-solver');
  if (solverBox) {
    if (state.circuitMode === 'output_source') {
      const pR = (currentMa / 1000) ** 2 * state.rLimit * 1000;
      const pLed = (currentMa / 1000) * state.ledVf * 1000;
      solverBox.innerHTML = `
        <div class="solver-step">
          <div class="solver-step-title">
            <span>วิเคราะห์ภาคขับเอาต์พุต Current Sourcing (Active-HIGH Drive)</span>
            <span class="badge badge-cyan">จ่ายกระแสออกจากขา</span>
          </div>
          <div class="code-box">
• <strong>โครงสร้างภายใน:</strong> เมื่อสั่ง <code>digitalWrite(18, HIGH);</code> ทรานซิสเตอร์ High-Side P-MOSFET จะนำกระแส จ่ายแรงดัน VDD (3.3V) สู่ขา GPIO 18
• <strong>ทิศทางกระแส:</strong> กระแสไหล <strong>ออกจากขา GPIO 18</strong> ผ่าน R_limit (${state.rLimit}Ω) → Anode หลอด LED → Cathode → GND (0V)
• <strong>คำนวณกระแสขับโหลด (Ohm's Law):</strong>
  I_SOURCE = (V_OH - V_F) / R_limit
  = (3.3V - ${state.ledVf.toFixed(1)}V) / ${state.rLimit}Ω = <strong>${currentMa.toFixed(2)} mA</strong>
• <strong>กำลังไฟฟ้าสูญเสีย:</strong>
  - ที่ตัวต้านทาน: P_R = I² × R = <strong>${pR.toFixed(1)} mW</strong>
  - ที่หลอด LED: P_LED = I × V_F = <strong>${pLed.toFixed(1)} mW</strong>
• <strong>การประเมินความปลอดภัยพิกัดกระแส ESP32:</strong>
  ${currentMa <= 12 ? '<span style="color:#6ee7b7;">🟢 กระแสอยู่ในเกณฑ์ปลอดภัยสูง (≤ 12 mA) ยืดอายุการใช้งานซิลิคอน</span>' : (currentMa <= 20 ? '<span style="color:#fde047;">🟡 กระแสปานกลาง (12-20 mA) อยู่ในพิกัดปกติ</span>' : '<span style="color:#f43f5e;">🔴 คำเตือน: กระแสเกิน 20 mA เสี่ยงทำให้แรงดันตกและเกิดความร้อนสะสม!</span>')}</div>
        </div>
      `;
    } else if (state.circuitMode === 'output_sink') {
      const vcc = state.outputDriveVcc || 3.3;
      const pR = (currentMa / 1000) ** 2 * state.rLimit * 1000;
      const pLed = (currentMa / 1000) * state.ledVf * 1000;
      solverBox.innerHTML = `
        <div class="solver-step">
          <div class="solver-step-title">
            <span>วิเคราะห์ภาคขับเอาต์พุต Current Sinking (Active-LOW Drive)</span>
            <span class="badge badge-green">ดึงกระแสเข้าสู่ขาลง GND</span>
          </div>
          <div class="code-box">
• <strong>โครงสร้างภายใน:</strong> เมื่อสั่ง <code>digitalWrite(18, LOW);</code> ทรานซิสเตอร์ Low-Side N-MOSFET จะนำกระแส ดึงแรงดันขา GPIO 18 ลงสู่กราวด์ (V_OL ≈ 0.1V)
• <strong>ทิศทางกระแส:</strong> กระแสไหลจาก <strong>แหล่งจ่ายภายนอก VCC (${vcc.toFixed(1)}V)</strong> ผ่าน Anode LED → Cathode → R_limit (${state.rLimit}Ω) → <strong>ไหลเข้าสู่ขา GPIO 18</strong> → N-MOSFET → GND
• <strong>คำนวณกระแสดูดลงกราวด์ (Sink Current):</strong>
  I_SINK = (V_CC - V_F - V_OL) / R_limit
  = (${vcc.toFixed(1)}V - ${state.ledVf.toFixed(1)}V - 0.1V) / ${state.rLimit}Ω = <strong>${currentMa.toFixed(2)} mA</strong>
• <strong>ข้อดีของ N-MOSFET:</strong> มีความต้านทาน R_DS(on) ต่ำกว่า P-MOSFET ประมาณ 2.5 เท่า จึงนำกระแสได้สูงกว่าและเกิดความร้อนน้อยกว่า
• <strong>การประเมินความปลอดภัยพิกัดกระแส ESP32:</strong>
  ${currentMa <= 12 ? '<span style="color:#6ee7b7;">🟢 กระแสอยู่ในเกณฑ์ปลอดภัยสูง (≤ 12 mA)</span>' : (currentMa <= 20 ? '<span style="color:#fde047;">🟡 กระแสปานกลาง (12-20 mA)</span>' : '<span style="color:#f43f5e;">🔴 คำเตือน: กระแสสูงเกิน 20 mA ควรเพิ่มค่า R_limit!</span>')}</div>
        </div>
      `;
    } else if (state.circuitMode === 'sw_active_low') {
      solverBox.innerHTML = `
        <div class="solver-step">
          <div class="solver-step-title">
            <span>วิเคราะห์การทำงานโมดูลสวิตช์ Active-LOW (External Pull-Up 10kΩ)</span>
            <span class="badge badge-green">มาตรฐานอุตสาหกรรม</span>
          </div>
          <div class="code-box">
• <strong>โครงสร้างวงจร:</strong> ต่อตัวต้านทาน <strong>R_pullup (10kΩ) ภายนอก</strong> ระหว่างขา GPIO 0 กับไฟเลี้ยง +3.3V (VCC) และต่อปุ่มกดระหว่างขา GPIO 0 กับ GND
• <strong>ขณะปล่อยปุ่ม (Released):</strong> R_pullup ดึงแรงดันขา GPIO 0 ให้คงที่อยู่ที่ 3.3V → digitalRead(0) = <strong>HIGH (1)</strong>
• <strong>ขณะกดปุ่ม (Pressed):</strong> หน้าสัมผัสสวิตช์ต่อขา GPIO 0 ลงกราวด์ตรงๆ (0V) → digitalRead(0) = <strong>LOW (0)</strong>
• <strong>ข้อดีของ Active-LOW:</strong> ปลอดภัยสูง สวิตช์ภายนอกต่อลงกราวด์เท่านั้น หากสายไฟหลุดแตะตัวถังโลหะจะไม่เกิดไฟลัดวงจร!
• 💡 <em>หมายเหตุ: ESP32 มีตัวต้านทาน Pull-Up ภายในชิป (~45kΩ) ให้เลือกใช้ผ่านคำสั่ง <code>pinMode(0, INPUT_PULLUP);</code> ได้เช่นกัน</em></div>
        </div>
      `;
    } else if (state.circuitMode === 'sw_active_high') {
      solverBox.innerHTML = `
        <div class="solver-step">
          <div class="solver-step-title">
            <span>วิเคราะห์การทำงานโมดูลสวิตช์ Active-HIGH (External Pull-Down 10kΩ)</span>
            <span class="badge badge-amber">ตรงตามตรรกะปกติ</span>
          </div>
          <div class="code-box">
• <strong>โครงสร้างวงจร:</strong> ต่อตัวต้านทาน <strong>R_pulldown (10kΩ) ภายนอก</strong> ระหว่างขา GPIO 0 กับกราวด์ (GND) และต่อปุ่มกดระหว่างขา GPIO 0 กับ +3.3V (VCC)
• <strong>ขณะปล่อยปุ่ม (Released):</strong> R_pulldown ดึงแรงดันขา GPIO 0 ให้คงที่อยู่ที่กราวด์ (0V) → digitalRead(0) = <strong>LOW (0)</strong>
• <strong>ขณะกดปุ่ม (Pressed):</strong> สวิตช์ต่อไฟเลี้ยง 3.3V เข้าขา GPIO 0 ตรงๆ → digitalRead(0) = <strong>HIGH (1)</strong>
• <strong>ข้อควรระวัง:</strong> ต้องเดินสายไฟเลี้ยง 3.3V ไปที่ปุ่มกด หากสายถลอกแตะโครงเครื่องกราวด์ อาจทำให้ไฟ 3.3V ลัดวงจรได้!
• 💡 <em>หมายเหตุ: ESP32 มีตัวต้านทาน Pull-Down ภายในชิป (~45kΩ) เรียกใช้ได้ด้วย <code>pinMode(0, INPUT_PULLDOWN);</code></em></div>
        </div>
      `;
    } else if (state.circuitMode === 'relay_active_low') {
      solverBox.innerHTML = `
        <div class="solver-step">
          <div class="solver-step-title">
            <span>วงจรโมดูลรีเลย์แบบ Active-LOW (Optocoupler Sinking Driver)</span>
            <span class="badge badge-cyan">โมดูลยอดนิยม 90% ในตลาด</span>
          </div>
          <div class="code-box">
• <strong>โครงสร้างภายใน:</strong> ขา Anode ของ LED ใน Optocoupler (PC817) ต่อไฟเลี้ยง VCC (5V/3.3V) ไว้ ขา Cathode ต่อมารับลอจิกจากขา IN
• <strong>เมื่อสั่ง LOW (0V):</strong> เกิดความต่างศักย์ กระแสไหลจาก VCC ผ่าน LED ในออปโต้ลงขา GPIO (Sink Current ~2mA) → Opto ทำงาน → <strong>รีเลย์ดูดหน้าสัมผัส (ON)</strong>
• <strong>เมื่อสั่ง HIGH (3.3V):</strong> ศักย์ไฟฟ้าเท่ากัน ไม่มีกระแสไหล → <strong>รีเลย์ตัด (OFF)</strong>
• ⚠️ <strong>ปัญหา Boot Glitch:</strong> ตอนเปิดเครื่อง ESP32 ขา GPIO จะมีพัลส์ชั่วขณะ ทำให้รีเลย์ Active-LOW กระตุกดูดหน้าสัมผัสแวบหนึ่ง!
  <strong>วิธีแก้ในโค้ด:</strong> สั่ง <code>digitalWrite(RELAY_PIN, HIGH);</code> ก่อน <code>pinMode(RELAY_PIN, OUTPUT);</code></div>
        </div>
      `;
    } else if (state.circuitMode === 'relay_active_high') {
      solverBox.innerHTML = `
        <div class="solver-step">
          <div class="solver-step-title">
            <span>วงจรโมดูลรีเลย์แบบ Active-HIGH (Optocoupler/Transistor Sourcing)</span>
            <span class="badge badge-green">เข้าใจง่ายตามสามัญสำนึก</span>
          </div>
          <div class="code-box">
• <strong>โครงสร้างภายใน:</strong> ขา Cathode ต่อลงกราวด์ ขา Anode หรือ Base ของทรานซิสเตอร์ต่อรับไฟจากขา IN
• <strong>เมื่อสั่ง HIGH (3.3V):</strong> ขา GPIO จ่ายกระแส (Source Current) ขับทรานซิสเตอร์นำกระแส → <strong>รีเลย์ดูดหน้าสัมผัส (ON)</strong>
• <strong>เมื่อสั่ง LOW (0V):</strong> ไม่มีกระแสจ่าย → <strong>รีเลย์ตัด (OFF)</strong>
• <strong>ข้อดี:</strong> เข้าใจง่าย HIGH = เปิด, LOW = ปิด และไม่มีปัญหารีเลย์กระตุกตอนเปิดเครื่อง (เพราะเริ่มต้นตอนบูตขาเป็น 0V รีเลย์จะไม่ทำงาน)</div>
        </div>
      `;
    } else if (state.circuitMode === 'floating') {
      solverBox.innerHTML = `
        <div class="solver-step">
          <div class="solver-step-title">
            <span style="color:#f43f5e;">อันตราย: สภาวะอินพุตลอย (Floating Input Pin)</span>
            <span class="badge badge-rose">ห้ามใช้ในงานจริง!</span>
          </div>
          <div class="code-box">
• เมื่อตั้ง pinMode(pin, INPUT); โดยไม่มีตัวต้านทาน Pull-Up หรือ Pull-Down
• ขา CMOS Input จะมีอิมพีแดนซ์สูงมาก (>100 MΩ) ทำหน้าที่เสมือนเสาอากาศรับสัญญาณรบกวน 50Hz ในอากาศ ทำให้ค่า digitalRead() แกว่งไปมาระหว่าง 0 กับ 1 เองตลอดเวลา!</div>
        </div>
      `;
    }
  }

  drawIoCircuitCanvas(swClosed, pinLogic, ledActive, relayActive, currentMa);
}

/* --- 5. CANVAS DRAWING (SCHEMATICS FOR SWITCH & RELAY MODULES) --- */
function drawIoCircuitCanvas(swClosed, pinLogic, ledActive, relayActive, iLedMa) {
  const canvas = document.getElementById('canvas-io-circuit');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#040811';
  ctx.fillRect(0, 0, w, h);

  // Background Grid
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.05)';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 30) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
  for (let y = 0; y < h; y += 30) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

  // If in Output Sourcing or Sinking mode, render dedicated Output Driver view
  if (state.circuitMode.startsWith('output_')) {
    drawOutputDriveModeCanvas(ctx, w, h, state.circuitMode === 'output_source', pinLogic, ledActive, iLedMa);
    return;
  }

  // Center Block: ESP32 Microcontroller Chip
  const cx = 275, cy = 65, cw = 190, ch = 270;
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#06b6d4';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(cx, cy, cw, ch, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 14px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ESP32-WROOM-32', cx + cw / 2, cy + 28);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText('GPIO Matrix (3.3V CMOS)', cx + cw / 2, cy + 45);

  const pinInY = cy + 135;
  const pinOutY = cy + 135;

  if (!state.circuitMode.startsWith('relay_')) {
    // --- DRAW SWITCH SCHEMATICS ON LEFT SIDE ---
    drawSwitchModuleSide(ctx, cx, pinInY, cy, swClosed, pinLogic);

    // Right Side: Simple LED
    drawLedOutputSide(ctx, cx + cw, pinOutY, ledActive, iLedMa);
  } else {
    // --- DRAW RELAY MODULE SCHEMATICS ON RIGHT SIDE ---
    // Left side: Simple GPIO Drive Label
    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 12px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('โหมดทดสอบโมดูลรีเลย์', cx / 2, cy + 80);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px "Sarabun", sans-serif';
    ctx.fillText('กดปุ่มด้านล่างเพื่อสลับคำสั่ง', cx / 2, cy + 110);
    ctx.fillText('digitalWrite(23, HIGH/LOW)', cx / 2, cy + 130);

    drawRelayModuleSide(ctx, cx + cw, pinOutY, cy, pinLogic, relayActive);
  }
}

function drawOutputDriveModeCanvas(ctx, w, h, isSource, pinLogic, ledActive, currentMa) {
  // Center-Left: ESP32 Chip with Internal Totem-Pole Stage
  const cx = 80, cy = 45, cw = 250, ch = 310;
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = isSource ? '#38bdf8' : '#34d399';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(cx, cy, cw, ch, 12);
  ctx.fill();
  ctx.stroke();

  // Header inside chip
  ctx.fillStyle = isSource ? '#38bdf8' : '#34d399';
  ctx.font = 'bold 13px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ESP32 GPIO 18 Output Driver', cx + cw / 2, cy + 26);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '9.5px "JetBrains Mono", monospace';
  ctx.fillText(isSource ? 'Totem-Pole [Current Sourcing]' : 'Totem-Pole [Current Sinking]', cx + cw / 2, cy + 42);

  // VDD Rail (3.3V)
  const railY1 = cy + 70;
  ctx.strokeStyle = '#f43f5e';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(cx + 40, railY1);
  ctx.lineTo(cx + 210, railY1);
  ctx.stroke();
  ctx.fillStyle = '#f43f5e';
  ctx.font = 'bold 9.5px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('+3.3V (VDD)', cx + 40, railY1 - 6);

  // High-Side P-FET Block
  const pfetX = cx + 85, pfetY = cy + 90, pfetW = 80, pfetH = 34;
  const pfetOn = isSource && pinLogic === 1;
  ctx.fillStyle = pfetOn ? '#0284c7' : '#1e293b';
  ctx.strokeStyle = pfetOn ? '#38bdf8' : '#475569';
  ctx.lineWidth = pfetOn ? 2 : 1.2;
  ctx.beginPath(); ctx.roundRect(pfetX, pfetY, pfetW, pfetH, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = pfetOn ? '#ffffff' : '#94a3b8';
  ctx.font = 'bold 9.5px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('P-MOSFET', pfetX + pfetW / 2, pfetY + 15);
  ctx.fillStyle = pfetOn ? '#fde047' : '#64748b';
  ctx.font = 'bold 8px "JetBrains Mono", monospace';
  ctx.fillText(pfetOn ? '[ON - จ่ายไฟ]' : '[OFF]', pfetX + pfetW / 2, pfetY + 27);

  // Wire from VDD to P-FET
  ctx.strokeStyle = pfetOn ? '#f43f5e' : '#475569';
  ctx.lineWidth = pfetOn ? 2.5 : 1.5;
  ctx.beginPath(); ctx.moveTo(pfetX + pfetW / 2, railY1); ctx.lineTo(pfetX + pfetW / 2, pfetY); ctx.stroke();

  // Pin GPIO 18 Node
  const pinX = cx + cw, pinY = cy + 160;
  const nfetX = cx + 85, nfetY = cy + 200, nfetW = 80, nfetH = 34;
  const nfetOn = (!isSource && pinLogic === 0) || (isSource && pinLogic === 0);

  // Wire P-FET to Node
  ctx.strokeStyle = pfetOn ? '#38bdf8' : '#475569';
  ctx.lineWidth = pfetOn ? 2.5 : 1.5;
  ctx.beginPath();
  ctx.moveTo(pfetX + pfetW / 2, pfetY + pfetH);
  ctx.lineTo(pfetX + pfetW / 2, pinY);
  ctx.lineTo(pinX, pinY);
  ctx.stroke();

  // Low-Side N-FET Block
  ctx.fillStyle = nfetOn ? '#047857' : '#1e293b';
  ctx.strokeStyle = nfetOn ? '#34d399' : '#475569';
  ctx.lineWidth = nfetOn ? 2 : 1.2;
  ctx.beginPath(); ctx.roundRect(nfetX, nfetY, nfetW, nfetH, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = nfetOn ? '#ffffff' : '#94a3b8';
  ctx.font = 'bold 9.5px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('N-MOSFET', nfetX + nfetW / 2, nfetY + 15);
  ctx.fillStyle = nfetOn ? '#fde047' : '#64748b';
  ctx.font = 'bold 8px "JetBrains Mono", monospace';
  ctx.fillText(nfetOn ? (isSource ? '[PULL GND]' : '[ON - ดูดลง GND]') : '[OFF]', nfetX + nfetW / 2, nfetY + 27);

  // Wire Node to N-FET
  ctx.strokeStyle = nfetOn ? '#34d399' : '#475569';
  ctx.lineWidth = nfetOn ? 2.5 : 1.5;
  ctx.beginPath();
  ctx.moveTo(pinX - 40, pinY);
  ctx.lineTo(nfetX + nfetW / 2, pinY);
  ctx.lineTo(nfetX + nfetW / 2, nfetY);
  ctx.stroke();

  // GND Rail (0V)
  const railY2 = cy + 275;
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(cx + 40, railY2); ctx.lineTo(cx + 210, railY2); ctx.stroke();
  ctx.fillStyle = '#94a3b8'; ctx.font = 'bold 9.5px "JetBrains Mono", monospace';
  ctx.textAlign = 'left'; ctx.fillText('GND (0V)', cx + 40, railY2 + 16);

  // Wire N-FET to GND
  ctx.strokeStyle = nfetOn ? '#34d399' : '#475569';
  ctx.lineWidth = nfetOn ? 2.5 : 1.5;
  ctx.beginPath(); ctx.moveTo(nfetX + nfetW / 2, nfetY + nfetH); ctx.lineTo(nfetX + nfetW / 2, railY2); ctx.stroke();

  // Pin Output dot
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath(); ctx.arc(pinX, pinY, 6.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 11px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText('GPIO 18', pinX - 12, pinY - 8);
  ctx.fillStyle = pinLogic === 1 ? '#38bdf8' : '#f59e0b';
  ctx.font = 'bold 9.5px "JetBrains Mono", monospace';
  ctx.fillText(pinLogic === 1 ? 'HIGH (3.3V)' : 'LOW (0.0V)', pinX - 12, pinY + 16);

  // --- RIGHT SIDE: LOAD CIRCUITRY ---
  if (isSource) {
    // Current Sourcing: Pin 18 -> Resistor -> LED Anode -> Cathode -> GND
    const rX = 410, rY = pinY, rW = 60, rH = 26;
    const ledX = 550, ledY = pinY;
    const gndX = 660, gndY = pinY;

    // Wire Pin to Resistor
    ctx.strokeStyle = ledActive ? '#38bdf8' : '#475569';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(pinX, pinY); ctx.lineTo(rX, rY); ctx.stroke();

    // Resistor Box
    ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(rX, rY - rH / 2, rW, rH, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fde047'; ctx.font = 'bold 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center'; ctx.fillText(`${state.rLimit} Ω`, rX + rW / 2, rY + 4);

    // Wire Resistor to LED
    ctx.strokeStyle = ledActive ? '#38bdf8' : '#475569';
    ctx.beginPath(); ctx.moveTo(rX + rW, rY); ctx.lineTo(ledX - 16, ledY); ctx.stroke();

    // LED
    if (ledActive) {
      ctx.save();
      ctx.shadowColor = '#f43f5e';
      ctx.shadowBlur = 25;
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath(); ctx.arc(ledX, ledY, 16, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else {
      ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(ledX, ledY, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    // LED diode symbol inside
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(ledX - 8, ledY - 9); ctx.lineTo(ledX - 8, ledY + 9); ctx.lineTo(ledX + 6, ledY); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(ledX + 7, ledY - 9); ctx.lineTo(ledX + 7, ledY + 9); ctx.stroke();

    // Wire LED to GND
    ctx.strokeStyle = ledActive ? '#94a3b8' : '#475569';
    ctx.beginPath(); ctx.moveTo(ledX + 16, ledY); ctx.lineTo(gndX, gndY); ctx.stroke();
    // GND symbol
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(gndX, gndY - 14); ctx.lineTo(gndX, gndY + 14);
    ctx.moveTo(gndX + 6, gndY - 9); ctx.lineTo(gndX + 6, gndY + 9);
    ctx.moveTo(gndX + 12, gndY - 5); ctx.lineTo(gndX + 12, gndY + 5);
    ctx.stroke();
    ctx.fillStyle = '#94a3b8'; ctx.font = 'bold 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'left'; ctx.fillText('GND (0V)', gndX + 18, gndY + 4);

    // Animated Current Dots (flowing OUT)
    if (ledActive) {
      const offset = (state.animTick * 3) % 40;
      ctx.fillStyle = '#38bdf8';
      for (let dotX = pinX + offset; dotX < gndX; dotX += 40) {
        if (dotX > rX && dotX < rX + rW) continue;
        if (dotX > ledX - 16 && dotX < ledX + 16) continue;
        ctx.beginPath(); ctx.arc(dotX, pinY, 3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 12px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`⚡ กระแส ISOURCE = ${currentMa.toFixed(1)} mA (จ่ายออกจากขา)`, (pinX + gndX) / 2, pinY - 32);
    } else {
      ctx.fillStyle = '#64748b';
      ctx.font = '11px "Sarabun", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('โหลดดับ (Output LOW = 0V ไม่มีกระแสไหล)', (pinX + gndX) / 2, pinY - 32);
    }
  } else {
    // Current Sinking: VCC -> Resistor -> LED Anode -> Cathode -> Pin 18 (into chip to GND)
    const vccX = 670, vccY = pinY;
    const rX = 540, rY = pinY, rW = 60, rH = 26;
    const ledX = 430, ledY = pinY;

    // VCC Power Source
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath(); ctx.arc(vccX, vccY, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'left'; ctx.fillText(`+VCC (${state.outputDriveVcc.toFixed(1)}V)`, vccX + 12, vccY + 4);

    // Wire VCC to Resistor
    ctx.strokeStyle = ledActive ? '#34d399' : '#475569';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(vccX, vccY); ctx.lineTo(rX + rW, rY); ctx.stroke();

    // Resistor Box
    ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(rX, rY - rH / 2, rW, rH, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#34d399'; ctx.font = 'bold 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center'; ctx.fillText(`${state.rLimit} Ω`, rX + rW / 2, rY + 4);

    // Wire Resistor to LED (Anode is on right, Cathode on left toward Pin)
    ctx.strokeStyle = ledActive ? '#34d399' : '#475569';
    ctx.beginPath(); ctx.moveTo(rX, rY); ctx.lineTo(ledX + 16, ledY); ctx.stroke();

    // LED (Anode at right, Cathode at left)
    if (ledActive) {
      ctx.save();
      ctx.shadowColor = '#10b981';
      ctx.shadowBlur = 25;
      ctx.fillStyle = '#10b981';
      ctx.beginPath(); ctx.arc(ledX, ledY, 16, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else {
      ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(ledX, ledY, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    // LED diode symbol pointing left (toward Pin 18)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(ledX + 8, ledY - 9); ctx.lineTo(ledX + 8, ledY + 9); ctx.lineTo(ledX - 6, ledY); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(ledX - 7, ledY - 9); ctx.lineTo(ledX - 7, ledY + 9); ctx.stroke();

    // Wire LED Cathode into Pin 18
    ctx.strokeStyle = ledActive ? '#34d399' : '#475569';
    ctx.beginPath(); ctx.moveTo(ledX - 16, ledY); ctx.lineTo(pinX, pinY); ctx.stroke();

    // Animated Current Dots (flowing INTO pin)
    if (ledActive) {
      const offset = (state.animTick * 3) % 40;
      ctx.fillStyle = '#34d399';
      for (let dotX = vccX - offset; dotX > pinX; dotX -= 40) {
        if (dotX > rX && dotX < rX + rW) continue;
        if (dotX > ledX - 16 && dotX < ledX + 16) continue;
        ctx.beginPath(); ctx.arc(dotX, pinY, 3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 12px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`⚡ กระแส ISINK = ${currentMa.toFixed(1)} mA (ดึงเข้าสู่ขาลง GND)`, (pinX + vccX) / 2, pinY - 32);
    } else {
      ctx.fillStyle = '#64748b';
      ctx.font = '11px "Sarabun", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('โหลดดับ (Output HIGH = 3.3V แรงดันเท่ากัน ไม่มีกระแสไหล)', (pinX + vccX) / 2, pinY - 32);
    }
  }
}

function drawSwitchModuleSide(ctx, cx, pinInY, cy, swClosed, pinLogic) {
  // 1. Inside ESP32: Clean Internal Logic Layout (NO OVERLAPPING TEXT)
  // Input Pin dot at cx, pinInY
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath(); ctx.arc(cx, pinInY, 5.5, 0, Math.PI * 2); ctx.fill();

  // Pin Label above the pin: GPIO 0 (IN)
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 10px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('GPIO 0', cx + 10, pinInY - 12);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '8.5px "JetBrains Mono", monospace';
  ctx.fillText('(IN)', cx + 10, pinInY - 2);

  // Wire inside MCU to Center
  const centerBusX = cx + 95; // cx = 275 -> 370
  ctx.strokeStyle = pinLogic === 1 ? '#38bdf8' : '#10b981';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, pinInY);
  ctx.lineTo(centerBusX - 35, pinInY);
  ctx.stroke();

  // Central Status Pill Badge inside MCU (x = 370, y = 200)
  const pillW = 70, pillH = 22;
  const pillX = centerBusX - pillW / 2, pillY = pinInY - pillH / 2;
  ctx.fillStyle = pinLogic === 1 ? 'rgba(56, 189, 248, 0.2)' : 'rgba(245, 158, 11, 0.2)';
  ctx.strokeStyle = pinLogic === 1 ? '#38bdf8' : '#f59e0b';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(pillX, pillY, pillW, pillH, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = pinLogic === 1 ? '#38bdf8' : '#fcd34d';
  ctx.font = 'bold 9.5px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`read: ${pinLogic === 1 ? 'HIGH' : 'LOW'}`, centerBusX, pinInY + 3.5);

  ctx.fillStyle = '#64748b';
  ctx.font = '8px "JetBrains Mono", monospace';
  ctx.fillText('CPU Matrix', centerBusX, pinInY + 22);

  // Wire from Center to Output Pin (cx + cw = 465)
  const rxStart = cx + 190;
  ctx.strokeStyle = pinLogic === 1 ? '#38bdf8' : '#475569';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(centerBusX + 35, pinInY);
  ctx.lineTo(rxStart, pinInY);
  ctx.stroke();

  // Arrow head pointing to output
  ctx.fillStyle = pinLogic === 1 ? '#38bdf8' : '#475569';
  ctx.beginPath();
  ctx.moveTo(centerBusX + 48, pinInY - 4);
  ctx.lineTo(centerBusX + 55, pinInY);
  ctx.lineTo(centerBusX + 48, pinInY + 4);
  ctx.closePath();
  ctx.fill();

  // =========================================================================
  // 2. OUTSIDE ESP32: EXTERNAL RESISTOR & PUSH BUTTON SWITCH
  // =========================================================================
  const nodeX = 195, nodeY = pinInY; // Junction node outside MCU

  // Main input wire from ESP32 Pin to Junction Node
  ctx.strokeStyle = pinLogic === 1 ? '#38bdf8' : '#10b981';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(cx, pinInY);
  ctx.lineTo(nodeX, nodeY);
  ctx.stroke();

  // Junction node dot
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath(); ctx.arc(nodeX, nodeY, 4.5, 0, Math.PI * 2); ctx.fill();

  // --- A. EXTERNAL PULL-UP / PULL-DOWN RESISTOR ---
  if (state.circuitMode === 'sw_active_low') {
    // External Pull-Up Resistor connected to +3.3V (VCC)
    const rY = nodeY - 60; // centered at y = 140
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    // Wire from junction UP to resistor
    ctx.beginPath();
    ctx.moveTo(nodeX, nodeY);
    ctx.lineTo(nodeX, rY + 18);
    ctx.stroke();

    // Resistor Box (Vertical)
    ctx.fillStyle = '#020617';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(nodeX - 12, rY - 18, 24, 36, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 9px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('10 kΩ', nodeX, rY + 3);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText('R_pullup', nodeX - 16, rY + 3);

    // Wire from top of resistor UP to +3.3V rail
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(nodeX, rY - 18);
    ctx.lineTo(nodeX, cy + 18);
    ctx.stroke();

    // +3.3V Terminal
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath(); ctx.arc(nodeX, cy + 18, 5, 0, Math.PI * 2); ctx.fill();
    ctx.font = 'bold 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('+3.3V (VCC)', nodeX, cy + 6);

    // Badge indicator: External Component
    ctx.fillStyle = 'rgba(56, 189, 248, 0.15)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(nodeX - 55, rY - 33, 110, 15, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#67e8f9';
    ctx.font = 'bold 8.5px "Sarabun", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ตัวต้านทานภายนอก (External)', nodeX, rY - 22);

  } else if (state.circuitMode === 'sw_active_high') {
    // External Pull-Down Resistor connected to GND
    const rY = nodeY + 60; // centered at y = 260
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    // Wire from junction DOWN to resistor
    ctx.beginPath();
    ctx.moveTo(nodeX, nodeY);
    ctx.lineTo(nodeX, rY - 18);
    ctx.stroke();

    // Resistor Box (Vertical)
    ctx.fillStyle = '#020617';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(nodeX - 12, rY - 18, 24, 36, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 9px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('10 kΩ', nodeX, rY + 3);

    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText('R_pulldown', nodeX - 16, rY + 3);

    // Wire from bottom of resistor DOWN to GND
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(nodeX, rY + 18);
    ctx.lineTo(nodeX, cy + 245);
    ctx.stroke();

    // GND Symbol
    const gndY = cy + 245;
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(nodeX - 12, gndY); ctx.lineTo(nodeX + 12, gndY);
    ctx.moveTo(nodeX - 7, gndY + 4); ctx.lineTo(nodeX + 7, gndY + 4);
    ctx.moveTo(nodeX - 3, gndY + 8); ctx.lineTo(nodeX + 3, gndY + 8);
    ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('GND (0V)', nodeX, gndY + 18);

    // Badge indicator: External Component
    ctx.fillStyle = 'rgba(245, 158, 11, 0.15)';
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(nodeX - 55, rY + 22, 110, 15, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fcd34d';
    ctx.font = 'bold 8.5px "Sarabun", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ตัวต้านทานภายนอก (External)', nodeX, rY + 33);

  } else if (state.circuitMode === 'floating') {
    // Floating pin: No resistor! Draw warning wavy noise
    ctx.fillStyle = '#f43f5e';
    ctx.font = 'bold 10px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('⚠️ ลอย (ไม่มีตัวต้านทาน R)', nodeX, nodeY - 30);
    // Draw antenna waves
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(nodeX, nodeY - 12, 8, Math.PI, 0);
    ctx.arc(nodeX, nodeY - 12, 14, Math.PI, 0);
    ctx.stroke();
  }

  // --- B. PUSH BUTTON SWITCH (on left: x = 80 to 140) ---
  const swRightX = 140, swLeftX = 80;

  // Wire from junction node to right contact of switch
  ctx.strokeStyle = pinLogic === 1 ? '#38bdf8' : '#10b981';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(nodeX, nodeY);
  ctx.lineTo(swRightX, nodeY);
  ctx.stroke();

  // Switch contacts
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath(); ctx.arc(swRightX, nodeY, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(swLeftX, nodeY, 4.5, 0, Math.PI * 2); ctx.fill();

  // Switch blade
  ctx.strokeStyle = swClosed ? '#10b981' : '#f59e0b';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(swRightX, nodeY);
  if (swClosed) {
    ctx.lineTo(swLeftX, nodeY);
  } else {
    ctx.lineTo(swLeftX + 5, nodeY - 24);
  }
  ctx.stroke();

  ctx.fillStyle = swClosed ? '#6ee7b7' : '#fcd34d';
  ctx.font = 'bold 11px "Sarabun", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(swClosed ? 'กดปุ่ม (Closed)' : 'ปล่อยปุ่ม (Open)', (swLeftX + swRightX) / 2, nodeY - 30);

  // Return wire from switch left contact:
  // For Active-LOW: to GND (0V)
  // For Active-HIGH: to +3.3V (VCC)
  const isHigh = state.circuitMode === 'sw_active_high';
  ctx.strokeStyle = isHigh ? '#f43f5e' : '#94a3b8';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(swLeftX, nodeY);
  ctx.lineTo(35, nodeY);
  ctx.lineTo(35, isHigh ? nodeY - 65 : nodeY + 65);
  ctx.stroke();

  if (isHigh) {
    // 3.3V Terminal for Active-HIGH switch
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath(); ctx.arc(35, nodeY - 65, 5, 0, Math.PI * 2); ctx.fill();
    ctx.font = 'bold 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('+3.3V VCC', 35, nodeY - 75);
  } else {
    // GND Symbol for Active-LOW switch
    const gndY = nodeY + 65;
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(23, gndY); ctx.lineTo(47, gndY);
    ctx.moveTo(28, gndY + 4); ctx.lineTo(42, gndY + 4);
    ctx.moveTo(32, gndY + 8); ctx.lineTo(38, gndY + 8);
    ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('GND (0V)', 35, gndY + 20);
  }
}

function drawLedOutputSide(ctx, rxStart, pinOutY, ledActive, iLedMa) {
  // Output pin dot
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath(); ctx.arc(rxStart, pinOutY, 5.5, 0, Math.PI * 2); ctx.fill();

  // Pin label on inside of chip (above the pin, aligned right)
  ctx.fillStyle = '#f59e0b';
  ctx.font = 'bold 10px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText('GPIO 18', rxStart - 10, pinOutY - 12);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '8.5px "JetBrains Mono", monospace';
  ctx.fillText('(OUT)', rxStart - 10, pinOutY - 2);

  // Wire exiting pin to resistor
  ctx.strokeStyle = ledActive ? '#10b981' : '#475569';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(rxStart, pinOutY);
  ctx.lineTo(rxStart + 45, pinOutY);
  ctx.stroke();

  // Resistor Box
  ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(rxStart + 45, pinOutY - 12, 65, 24, 4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#facc15'; ctx.font = 'bold 10px "JetBrains Mono", monospace';
  ctx.textAlign = 'center'; ctx.fillText(`${state.rLimit} Ω`, rxStart + 77, pinOutY + 4);

  // Wire to LED
  ctx.strokeStyle = ledActive ? '#10b981' : '#475569';
  ctx.beginPath();
  ctx.moveTo(rxStart + 110, pinOutY);
  ctx.lineTo(rxStart + 160, pinOutY);
  ctx.lineTo(rxStart + 160, pinOutY + 30);
  ctx.stroke();

  // LED Circle
  const ledX = rxStart + 160, ledY = pinOutY + 50;
  if (ledActive) {
    ctx.save();
    ctx.shadowColor = '#f43f5e';
    ctx.shadowBlur = 24;
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath(); ctx.arc(ledX, ledY, 15, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(ledX, ledY, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 10px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(ledActive ? `LED ON (${iLedMa.toFixed(1)}mA)` : 'LED OFF', ledX, ledY - 20);

  // Ground
  ctx.strokeStyle = '#94a3b8';
  ctx.beginPath(); ctx.moveTo(ledX, ledY + 15); ctx.lineTo(ledX, ledY + 45); ctx.stroke();
  ctx.fillStyle = '#94a3b8'; ctx.fillText('GND', ledX, ledY + 58);
}

function drawRelayModuleSide(ctx, rxStart, pinOutY, cy, pinLogic, relayActive) {
  // Output pin on ESP32 (GPIO 23)
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath(); ctx.arc(rxStart, pinOutY, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f8fafc'; ctx.textAlign = 'right';
  ctx.fillText('GPIO 23 (OUT)', rxStart - 12, pinOutY + 4);

  // Wire to Relay Module
  const rModX = rxStart + 40, rModY = cy + 10, rModW = 225, rModH = 250;
  ctx.strokeStyle = pinLogic === 1 ? '#38bdf8' : '#10b981';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(rxStart, pinOutY);
  ctx.lineTo(rModX, pinOutY);
  ctx.stroke();

  // Relay Module PCB Frame
  ctx.fillStyle = '#064e3b';
  ctx.strokeStyle = relayActive ? '#10b981' : '#059669';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(rModX, rModY, rModW, rModH, 10);
  ctx.fill();
  ctx.stroke();

  const isLowTrigger = state.circuitMode === 'relay_active_low';
  ctx.fillStyle = '#6ee7b7';
  ctx.font = 'bold 11px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(isLowTrigger ? 'โมดูลรีเลย์ (Active-LOW Opto)' : 'โมดูลรีเลย์ (Active-HIGH Opto)', rModX + rModW / 2, rModY + 22);

  // Optocoupler PC817 Box
  const optX = rModX + 25, optY = rModY + 45, optW = 60, optH = 75;
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = relayActive ? '#10b981' : '#334155';
  ctx.beginPath(); ctx.roundRect(optX, optY, optW, optH, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 9px "JetBrains Mono", monospace';
  ctx.fillText('PC817', optX + optW / 2, optY + 16);

  // Opto LED symbol inside
  ctx.strokeStyle = relayActive ? '#10b981' : '#64748b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(optX + 15, optY + 30); ctx.lineTo(optX + 15, optY + 55);
  ctx.stroke();
  if (relayActive) {
    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 9px "JetBrains Mono", monospace';
    ctx.fillText('⚡ON', optX + optW / 2, optY + 45);
  }

  // Blue Relay Box on right of module
  const rbxX = rModX + 115, rbxY = rModY + 40, rbxW = 90, rbxH = 110;
  ctx.fillStyle = relayActive ? '#1d4ed8' : '#1e3a8a';
  ctx.strokeStyle = relayActive ? '#60a5fa' : '#3b82f6';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(rbxX, rbxY, rbxW, rbxH, 8); ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 11px "JetBrains Mono", monospace';
  ctx.fillText('SONGLE', rbxX + rbxW / 2, rbxY + 24);
  ctx.font = '9px "JetBrains Mono", monospace';
  ctx.fillText('10A 250VAC', rbxX + rbxW / 2, rbxY + 40);

  // Relay Contacts (COM, NO, NC)
  const comX = rbxX + 15, noX = rbxX + 75, ncX = rbxX + 75;
  const contY = rbxY + 75;
  ctx.fillStyle = '#facc15';
  ctx.beginPath(); ctx.arc(comX, contY, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(noX, contY - 14, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(ncX, contY + 14, 4, 0, Math.PI * 2); ctx.fill();

  // Armature contact blade
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(comX, contY);
  if (relayActive) ctx.lineTo(noX, contY - 14); // Connected to NO
  else ctx.lineTo(ncX, contY + 14);             // Connected to NC
  ctx.stroke();

  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 9px "JetBrains Mono", monospace';
  ctx.fillText('COM', comX, contY + 18);
  ctx.fillText('NO', noX, contY - 22);
  ctx.fillText('NC', ncX, contY + 28);

  // Status banner at bottom of relay module
  ctx.fillStyle = relayActive ? 'rgba(16,185,129,0.2)' : 'rgba(148,163,184,0.15)';
  ctx.fillRect(rModX + 15, rModY + rModH - 45, rModW - 30, 32);
  ctx.fillStyle = relayActive ? '#6ee7b7' : '#94a3b8';
  ctx.font = 'bold 11px "Chakra Petch", sans-serif';
  ctx.fillText(relayActive ? '✓ รีเลย์ทำงาน (COM ต่อ NO)' : '✗ รีเลย์ไม่ทำงาน (COM ต่อ NC)', rModX + rModW / 2, rModY + rModH - 25);
}

/* ===================================================================
   6. TAB 2: LOGIC ANALYZER WITH ACTIVE-HIGH / ACTIVE-LOW MODES
   =================================================================== */
function setPlotterSwMode(mode) {
  state.plotterSwMode = mode;
  document.getElementById('btn-sw-mode-low')?.classList.toggle('active', mode === 'active_low');
  document.getElementById('btn-sw-mode-high')?.classList.toggle('active', mode === 'active_high');
  clearPlotterBuffer();
  playClickTone(620, 0.04);
}

function setPlotterRelayMode(mode) {
  state.plotterRelayMode = mode;
  document.getElementById('btn-relay-mode-low')?.classList.toggle('active', mode === 'active_low');
  document.getElementById('btn-relay-mode-high')?.classList.toggle('active', mode === 'active_high');
  clearPlotterBuffer();
  playClickTone(620, 0.04);
}

function togglePlotterPause() {
  state.plotterPaused = !state.plotterPaused;
  const btn = document.getElementById('btn-pause-plotter');
  if (btn) {
    btn.innerHTML = state.plotterPaused
      ? '<i class="fa-solid fa-play"></i> <span>เล่นกราฟต่อ</span>'
      : '<i class="fa-solid fa-pause"></i> <span>หยุดกราฟชั่วคราว</span>';
  }
}

function clearPlotterBuffer() {
  state.relayToggleCount = 0;
  state.glitchCount = 0;
  const idleLevel = (state.plotterSwMode === 'active_low' ? 1 : 0);
  for (let i = 0; i < state.historyLen; i++) {
    state.tracks.rawSw1[i] = idleLevel;
    state.tracks.debSw1[i] = idleLevel;
    state.tracks.sw2[i] = state.sw2PhysicalState;
    state.tracks.led1[i] = 0;
    state.tracks.relay[i] = 0;
  }
  state.rawSw1Bit = idleLevel;
  state.debouncedSw1Bit = idleLevel;
  state.lastRawBit = idleLevel;
  state.lastToggleTick = state.animTick;
  state.bounceQueue = [];
  state.sw1PhysicalPressed = false;
  state.led1Bit = 0;
  state.relayBit = 0;
  updatePlotterControls();
  drawIoPlotterCanvas();
}

function plotterPressSw1(isPressed) {
  const activeLevel = (state.plotterSwMode === 'active_low' ? 0 : 1);
  const idleLevel = (state.plotterSwMode === 'active_low' ? 1 : 0);
  const btn = document.getElementById('btn-plotter-sw1');

  if (isPressed) {
    state.sw1PhysicalPressed = true;
    if (btn) btn.classList.add('pressed');

    const bounceFrames = Math.max(2, Math.round(state.bounceDurationMs / 8));
    state.bounceQueue = [];
    // 1. Initial contact bounce oscillations
    for (let i = 0; i < bounceFrames; i++) {
      state.bounceQueue.push(i % 2 === 0 ? activeLevel : idleLevel);
    }
    // 2. Minimum human press hold duration (24 frames = ~400ms)
    // Ensures debouncer algorithm has ample steady-state time to confirm the press!
    for (let h = 0; h < 24; h++) {
      state.bounceQueue.push(activeLevel);
    }
    playClickTone(850, 0.04);
  } else {
    state.sw1PhysicalPressed = false;
    if (btn) btn.classList.remove('pressed');

    const bounceFrames = Math.max(2, Math.round(state.bounceDurationMs / 8));
    // DO NOT erase existing press queue if user released mouse quickly!
    // Instead append the release contact bounce and idle level
    for (let i = 0; i < bounceFrames; i++) {
      state.bounceQueue.push(i % 2 === 0 ? idleLevel : activeLevel);
    }
    for (let h = 0; h < 8; h++) {
      state.bounceQueue.push(idleLevel);
    }
  }
}

function plotterToggleSw2() {
  state.sw2PhysicalState = state.sw2PhysicalState === 1 ? 0 : 1;
  const isPressed = (state.sw2PhysicalState === 0);
  const lbl = document.getElementById('lbl-sw2-state');
  if (lbl) lbl.textContent = isPressed ? 'LOW (กดค้าง - โหมดไฟกระพริบ)' : 'HIGH (ปล่อย - โหมดปกติ)';

  const chipSw2 = document.getElementById('chip-sw2');
  const badgeSw2 = document.getElementById('badge-sw2');
  if (chipSw2) chipSw2.textContent = isPressed ? 'LOW (0.0V)' : 'HIGH (3.3V)';
  if (badgeSw2) {
    badgeSw2.textContent = isPressed ? 'Pressed / Blink (0)' : 'Normal Mode (1)';
    badgeSw2.className = isPressed ? 'chip-badge on' : 'chip-badge off';
  }
  if (state.plotterPaused) {
    state.tracks.sw2[state.tracks.sw2.length - 1] = state.sw2PhysicalState;
    drawIoPlotterCanvas();
  }
  playClickTone(660, 0.05);
}

function triggerPlotterPulse(scenario) {
  state.plotterPaused = false;
  state.bounceQueue = [];
  const activeLevel = (state.plotterSwMode === 'active_low' ? 0 : 1);
  const idleLevel = (state.plotterSwMode === 'active_low' ? 1 : 0);

  if (scenario === 'clean') {
    // Clean press without bounce: 24 frames active (~400ms), 8 frames idle
    for (let i = 0; i < 24; i++) state.bounceQueue.push(activeLevel);
    for (let i = 0; i < 8; i++) state.bounceQueue.push(idleLevel);
  } else if (scenario === 'heavy_bounce') {
    // Severe contact bounce: 8 oscillation frames on press (~130ms), 26 frames steady pressed (~430ms), 6 oscillation frames on release
    state.bounceQueue.push(
      activeLevel, idleLevel, activeLevel, idleLevel,
      activeLevel, idleLevel, activeLevel, idleLevel
    );
    for (let i = 0; i < 26; i++) state.bounceQueue.push(activeLevel);
    state.bounceQueue.push(
      idleLevel, activeLevel, idleLevel, activeLevel,
      idleLevel, activeLevel
    );
    for (let i = 0; i < 8; i++) state.bounceQueue.push(idleLevel);
  } else if (scenario === 'double_click') {
    // First click with brief bounce
    state.bounceQueue.push(activeLevel, idleLevel, activeLevel);
    for (let i = 0; i < 14; i++) state.bounceQueue.push(activeLevel);
    // Gap between clicks (10 frames idle ~160ms)
    for (let i = 0; i < 10; i++) state.bounceQueue.push(idleLevel);
    // Second click with brief bounce
    state.bounceQueue.push(activeLevel, idleLevel, activeLevel);
    for (let i = 0; i < 14; i++) state.bounceQueue.push(activeLevel);
    for (let i = 0; i < 8; i++) state.bounceQueue.push(idleLevel);
  } else if (scenario === 'emi_noise') {
    // EMI spike: high frequency narrow noise spikes (< 16ms each) that debouncer will reject completely
    state.bounceQueue.push(
      idleLevel, activeLevel, idleLevel, idleLevel,
      activeLevel, idleLevel, activeLevel, idleLevel
    );
  }
  playClickTone(920, 0.06);
}

function updatePlotterControls() {
  state.enableDebounce = !!document.getElementById('chk-enable-debounce')?.checked;
  state.debounceMs = parseInt(document.getElementById('slider-deb-ms')?.value || '50', 10);
  state.bounceDurationMs = parseInt(document.getElementById('slider-bounce-ms')?.value || '25', 10);

  const debLbl = document.getElementById('lbl-deb-ms');
  if (debLbl) debLbl.textContent = `${state.debounceMs} ms`;
  const bncLbl = document.getElementById('lbl-bounce-ms');
  if (bncLbl) bncLbl.textContent = `${state.bounceDurationMs} ms`;

  // Update Real-time Debounce Criterion Card
  const critTbounce = document.getElementById('crit-tbounce');
  if (critTbounce) critTbounce.textContent = `${state.bounceDurationMs} ms`;
  const critTdeb = document.getElementById('crit-tdeb');
  if (critTdeb) critTdeb.textContent = `${state.debounceMs} ms`;

  const badgeCrit = document.getElementById('badge-criterion');
  const critDesc = document.getElementById('crit-desc');
  const boxCrit = document.getElementById('box-criterion');

  if (badgeCrit && critDesc) {
    if (!state.enableDebounce) {
      badgeCrit.className = 'chip-badge off';
      badgeCrit.style.background = 'rgba(239, 68, 68, 0.2)';
      badgeCrit.style.color = '#f87171';
      badgeCrit.innerHTML = '<i class="fa-solid fa-xmark"></i> ปิดระบบกรอง';
      critDesc.innerHTML = '⚠️ <strong>ไม่เปิดใช้ Debounce:</strong> สัญญาณหน้าสัมผัสกระเด้งเชิงกลจะทะลุเข้าสู่ระบบทุกระลอก ทำให้ Relay สลับสถานะรัวผิดพลาด (Contact Chatter)';
      if (boxCrit) boxCrit.style.borderColor = 'rgba(239, 68, 68, 0.5)';
    } else if (state.debounceMs > state.bounceDurationMs) {
      badgeCrit.className = 'chip-badge on';
      badgeCrit.style.background = 'rgba(16, 185, 129, 0.2)';
      badgeCrit.style.color = '#34d399';
      badgeCrit.innerHTML = '<i class="fa-solid fa-check"></i> กรองสมบูรณ์';
      critDesc.innerHTML = 'เงื่อนไขเสถียรภาพ: <code>t_debounce &gt; t_bounce</code> → <strong style="color:#34d399;">ผ่านเกณฑ์!</strong> สัญญาณกระเด้งถูกกรองทิ้งทั้งหมด CH2 ได้พัลส์สะอาดบริสุทธิ์ เอาต์พุต Relay สลับสถานะแม่นยำ 1 ครั้งต่อการกด 1 ครั้ง';
      if (boxCrit) boxCrit.style.borderColor = 'rgba(16, 185, 129, 0.5)';
    } else {
      badgeCrit.className = 'chip-badge warn';
      badgeCrit.style.background = 'rgba(245, 158, 11, 0.2)';
      badgeCrit.style.color = '#fbbf24';
      badgeCrit.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> สัญญาณกระเด้งรั่วไหล';
      critDesc.innerHTML = '⚠️ เงื่อนไขไม่ปลอดภัย: <code>t_debounce &le; t_bounce</code> เวลาหน่วงน้อยกว่าเวลาสวิตช์กระเด้ง! สัญญาณรบกวนจะหลุดรอดไปทำให้ Relay สลับสถานะผิดพลาด แนะนำให้ปรับ <code>debounceDelay</code> ให้สูงกว่า <code>t_bounce</code>';
      if (boxCrit) boxCrit.style.borderColor = 'rgba(245, 158, 11, 0.5)';
    }
  }
}

function stepIoPlotterSimulation() {
  if (state.plotterPaused) return;

  const idleLevel = (state.plotterSwMode === 'active_low' ? 1 : 0);
  const activeLevel = (state.plotterSwMode === 'active_low' ? 0 : 1);

  if (state.bounceQueue.length > 0) {
    state.rawSw1Bit = state.bounceQueue.shift();
  } else {
    state.rawSw1Bit = state.sw1PhysicalPressed ? activeLevel : idleLevel;
  }

  // Count glitches
  if (state.rawSw1Bit !== state.lastRawBit) {
    state.glitchCount++;
    state.lastRawBit = state.rawSw1Bit;
  }

  // Software Debounce
  const nowTick = state.animTick;
  const framesRequired = Math.max(1, Math.round(state.debounceMs / 16));

  if (state.enableDebounce) {
    if (state.rawSw1Bit !== state.debouncedSw1Bit) {
      if (nowTick - state.lastToggleTick >= framesRequired) {
        state.debouncedSw1Bit = state.rawSw1Bit;
        state.lastToggleTick = nowTick;
        if (state.debouncedSw1Bit === activeLevel) {
          state.relayBit = state.relayBit === 1 ? 0 : 1;
          state.relayToggleCount++;
          playClickTone(state.relayBit ? 880 : 540, 0.05);
        }
      }
    } else {
      state.lastToggleTick = nowTick;
    }
  } else {
    if (state.rawSw1Bit !== state.debouncedSw1Bit) {
      state.debouncedSw1Bit = state.rawSw1Bit;
      if (state.debouncedSw1Bit === activeLevel) {
        state.relayBit = state.relayBit === 1 ? 0 : 1;
        state.relayToggleCount++;
      }
    }
  }

  // LED1 Logic
  const sw2Pressed = (state.sw2PhysicalState === 0);
  if (sw2Pressed) {
    state.led1Bit = (nowTick % 16 < 8) ? 1 : 0;
  } else {
    state.led1Bit = state.debouncedSw1Bit === activeLevel ? 1 : 0;
  }

  // Push into tracks
  state.tracks.rawSw1.push(state.rawSw1Bit); state.tracks.rawSw1.shift();
  state.tracks.debSw1.push(state.debouncedSw1Bit); state.tracks.debSw1.shift();
  state.tracks.sw2.push(state.sw2PhysicalState); state.tracks.sw2.shift();
  state.tracks.led1.push(state.led1Bit); state.tracks.led1.shift();

  // If relay is active low, the pin output is inverted
  const relayPinLevel = (state.plotterRelayMode === 'active_low') ? (state.relayBit === 1 ? 0 : 1) : state.relayBit;
  state.tracks.relay.push(relayPinLevel); state.tracks.relay.shift();

  // Update telemetry
  const isSw1Active = state.rawSw1Bit === activeLevel;
  document.getElementById('chip-sw1').textContent = state.rawSw1Bit === 1 ? 'HIGH (3.3V)' : 'LOW (0V)';
  document.getElementById('badge-sw1').textContent = isSw1Active ? 'Active (กด)' : 'Idle (ปล่อย)';

  document.getElementById('chip-deb').textContent = state.debouncedSw1Bit === 1 ? 'HIGH (Clean)' : 'LOW (Clean)';
  document.getElementById('chip-led1').textContent = state.led1Bit === 1 ? 'HIGH (ON)' : 'LOW (OFF)';
  document.getElementById('chip-relay').textContent = state.relayBit === 1 ? 'ON (Active)' : 'OFF';
  document.getElementById('badge-relay').textContent = `Toggles: ${state.relayToggleCount}`;
  document.getElementById('chip-glitch').textContent = `${state.glitchCount} ครั้ง`;
}

function drawIoPlotterCanvas() {
  const canvas = document.getElementById('canvas-io-plotter');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#050b14';
  ctx.fillRect(0, 0, w, h);

  const channels = [
    { name: `CH1: SW1 Raw (${state.plotterSwMode === 'active_low' ? 'Act-LOW' : 'Act-HIGH'})`, data: state.tracks.rawSw1, color: '#38bdf8' },
    { name: 'CH2: SW1 Debounced', data: state.tracks.debSw1, color: '#a855f7' },
    { name: 'CH3: SW2 Mode (GPIO 15)', data: state.tracks.sw2, color: '#10b981' },
    { name: 'CH4: LED1 Out (GPIO 18)', data: state.tracks.led1, color: '#f43f5e' },
    { name: `CH5: Relay Out (${state.plotterRelayMode === 'active_low' ? 'Act-LOW' : 'Act-HIGH'})`, data: state.tracks.relay, color: '#f59e0b' }
  ];

  const padLeft = 175;
  const padRight = 64;
  const chH = 66;
  const plotW = w - padLeft - padRight;

  channels.forEach((ch, idx) => {
    const yTop = 16 + idx * chH;
    const yHigh = yTop + 14;
    const yLow = yTop + 46;
    const latestVal = ch.data[state.historyLen - 1] ?? 0;

    // Track frame
    ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
    ctx.fillRect(padLeft, yTop, plotW, chH - 8);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    ctx.strokeRect(padLeft, yTop, plotW, chH - 8);

    // Reference Guide Lines: HIGH (1 / 3.3V) & 0V Baseline (LOW / 0)
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 4]);
    ctx.beginPath();
    ctx.moveTo(padLeft, yHigh);
    ctx.lineTo(padLeft + plotW, yHigh);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.48)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(padLeft, yLow);
    ctx.lineTo(padLeft + plotW, yLow);
    ctx.stroke();
    ctx.setLineDash([]);

    // Left Axis Level Labels (1 / 0)
    ctx.font = 'bold 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(203, 213, 225, 0.75)';
    ctx.fillText('1', padLeft - 6, yHigh + 3);
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('0V', padLeft - 6, yLow + 3);

    // Channel Name Label & Current State Sub-label
    ctx.fillStyle = ch.color;
    ctx.font = 'bold 10.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(ch.name, 10, yTop + 22);

    ctx.font = 'bold 9.5px "JetBrains Mono", monospace';
    ctx.fillStyle = latestVal === 1 ? ch.color : '#64748b';
    ctx.fillText(latestVal === 1 ? '● HIGH (3.3V)' : '○ LOW  (0.0V)', 10, yTop + 39);

    // Shaded area fill under HIGH signal down to 0V baseline
    ctx.fillStyle = ch.color + '1c';
    ctx.beginPath();
    ctx.moveTo(padLeft, yLow);
    for (let i = 0; i < state.historyLen; i++) {
      const val = ch.data[i];
      const px = padLeft + (i / (state.historyLen - 1)) * plotW;
      const py = val === 1 ? yHigh : yLow;
      if (i === 0) {
        ctx.lineTo(px, py);
      } else {
        const prevVal = ch.data[i - 1];
        const prevPy = prevVal === 1 ? yHigh : yLow;
        if (prevPy !== py) ctx.lineTo(px, prevPy);
        ctx.lineTo(px, py);
      }
    }
    ctx.lineTo(padLeft + plotW, yLow);
    ctx.closePath();
    ctx.fill();

    // Waveform Trace
    ctx.strokeStyle = ch.color;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i < state.historyLen; i++) {
      const val = ch.data[i];
      const px = padLeft + (i / (state.historyLen - 1)) * plotW;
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

    // Right-side Live State Badge
    const badgeX = padLeft + plotW + 6;
    const badgeY = latestVal === 1 ? yHigh : yLow;
    ctx.fillStyle = latestVal === 1 ? ch.color : '#64748b';
    ctx.beginPath();
    ctx.arc(padLeft + plotW, badgeY, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = 'bold 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(latestVal === 1 ? 'HIGH' : 'LOW', badgeX + 2, badgeY + 3.5);
  });
}

/* ===================================================================
   7. TAB 3: WOKWI ON VS CODE SIMULATION & CODE EXERCISES
   =================================================================== */
function switchWokwiFile(fileKey, btnEl) {
  ['main_low', 'main_high', 'boot_glitch', 'diagram', 'toml'].forEach(k => {
    const el = document.getElementById(`wokwi-file-${k}`);
    if (el) el.style.display = k === fileKey ? 'block' : 'none';
  });
  if (btnEl && btnEl.parentElement) {
    btnEl.parentElement.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btnEl.classList.add('active');
  }
}

function copyWokwiDiagramJson() {
  navigator.clipboard.writeText(JSON.stringify(WOKWI_DIAGRAM_OBJ, null, 2));
  playClickTone(800, 0.05);
  alert('คัดลอก diagram.json สำหรับ Wokwi เรียบร้อยแล้ว!');
}

function openProjectInVsCode() {
  const workspacePath = '/Users/allarmmac/myjob_folder/MyLaB/MCU_WebApps/digital_io/vscode-wokwi-template';
  window.location.href = `vscode://file${workspacePath}`;
}

function checkCodeBlanks(pane) {
  let rules = [];
  let statusEl = null;

  if (pane === 'low') {
    rules = [
      { id: 'blank-low-1', valid: ['INPUT_PULLUP'] },
      { id: 'blank-low-2', valid: ['OUTPUT'] },
      { id: 'blank-low-3', valid: ['digitalRead'] },
      { id: 'blank-low-4', valid: ['LOW'] },
      { id: 'blank-low-5', valid: ['LOW'] }
    ];
    statusEl = document.getElementById('code-blank-status-low');
  } else if (pane === 'high') {
    rules = [
      { id: 'blank-high-1', valid: ['INPUT_PULLDOWN'] },
      { id: 'blank-high-2', valid: ['OUTPUT'] },
      { id: 'blank-high-3', valid: ['HIGH'] },
      { id: 'blank-high-4', valid: ['HIGH'] }
    ];
    statusEl = document.getElementById('code-blank-status-high');
  }

  let correctCount = 0;
  rules.forEach(r => {
    const el = document.getElementById(r.id);
    if (!el) return;
    if (r.valid.includes(el.value.trim())) {
      el.classList.remove('wrong');
      el.classList.add('correct');
      correctCount++;
    } else {
      el.classList.remove('correct');
      el.classList.add('wrong');
    }
  });

  if (statusEl) {
    if (correctCount === rules.length) {
      statusEl.style.color = '#10b981';
      statusEl.textContent = `🎉 ยอดเยี่ยม! ถูกต้องครบทั้ง ${correctCount}/${rules.length} จุด`;
      playClickTone(880, 0.08);
    } else {
      statusEl.style.color = '#fbbf24';
      statusEl.textContent = `ตรวจแล้ว: ถูกต้อง ${correctCount}/${rules.length} จุด (ลองทบทวนช่องสีแดง)`;
      playClickTone(440, 0.05);
    }
  }
}

/* ===================================================================
   8. TAB 4: WEB SERIAL API (REAL ESP32 HARDWARE BRIDGE)
   =================================================================== */
let serialPort = null;
let serialReader = null;

function appendSerialLog(msg) {
  const box = document.getElementById('serial-terminal-box');
  if (!box) return;
  box.textContent += '\n' + msg;
  box.scrollTop = box.scrollHeight;
}

async function toggleWebSerial() {
  if (!('serial' in navigator)) {
    alert('เบราว์เซอร์นี้ไม่รองรับ Web Serial API (กรุณาใช้งานบน Chrome หรือ Edge)');
    return;
  }
  if (serialPort) {
    try {
      if (serialReader) await serialReader.cancel();
      await serialPort.close();
    } catch (e) {}
    serialPort = null;
    document.getElementById('lbl-connect-serial').textContent = 'เชื่อมต่อบอร์ดจริง (USB)';
    appendSerialLog('[Disconnected from USB Serial]');
    return;
  }
  try {
    serialPort = await navigator.serial.requestPort();
    const baud = parseInt(document.getElementById('serial-baud')?.value || '115200', 10);
    await serialPort.open({ baudRate: baud });
    document.getElementById('lbl-connect-serial').textContent = 'ตัดการเชื่อมต่อ USB';
    appendSerialLog(`[Connected to ESP32 @ ${baud} baud]`);

    // DTR/RTS pulse to unlock auto-reset
    await serialPort.setSignals({ dataTerminalReady: false, requestToSend: false });

    const decoder = new TextDecoderStream();
    serialPort.readable.pipeTo(decoder.writable);
    serialReader = decoder.readable.getReader();
    let buffer = '';
    while (true) {
      const { value, done } = await serialReader.read();
      if (done) break;
      if (value) {
        buffer += value;
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop();
        lines.forEach(line => {
          if (line.trim()) appendSerialLog(line.trim());
        });
      }
    }
  } catch (err) {
    appendSerialLog('[Serial Notice]: ' + err.message);
    serialPort = null;
  }
}

async function pulseEsp32Reset() {
  if (!serialPort) {
    appendSerialLog('[Sim Reset]: บันทึกการรีเซ็ตสถานะจำลองเรียบร้อย');
    return;
  }
  try {
    await serialPort.setSignals({ dataTerminalReady: false, requestToSend: true });
    await new Promise(r => setTimeout(r, 120));
    await serialPort.setSignals({ dataTerminalReady: false, requestToSend: false });
    appendSerialLog('[ESP32 Hardware EN Pulse Sent]');
  } catch (e) {}
}

async function sendSerialCommand() {
  const input = document.getElementById('serial-tx-input');
  if (!input || !input.value.trim()) return;
  const cmd = input.value.trim();
  appendSerialLog('> TX: ' + cmd);
  if (serialPort && serialPort.writable) {
    try {
      const writer = serialPort.writable.getWriter();
      await writer.write(new TextEncoder().encode(cmd + '\n'));
      writer.releaseLock();
    } catch (e) {}
  }
  input.value = '';
}

/* ===================================================================
   9. TAB 5: QUIZ (12 QUESTIONS) & GOOGLE SHEETS
   (STRICT: NEVER REVEAL CORRECT ANSWER ON ERROR)
   =================================================================== */
let userAnswers = new Array(QUIZ_DATA.length).fill(null);
let currentQuizScore = 0;
const sessionHistory = [];

function renderQuiz() {
  const container = document.getElementById('quiz-container');
  if (!container) return;
  container.innerHTML = QUIZ_DATA.map((item, qIdx) => `
    <div class="quiz-item" id="quiz-item-${qIdx}">
      <div class="quiz-q">${item.q}</div>
      <div class="quiz-options">
        ${item.options.map((opt, oIdx) => `
          <label class="quiz-opt" id="quiz-opt-${qIdx}-${oIdx}" onclick="selectQuizOption(${qIdx}, ${oIdx})">
            <input type="radio" name="q_${qIdx}" value="${oIdx}" style="accent-color:var(--accent-cyan);">
            <span>${opt}</span>
          </label>
        `).join('')}
      </div>
      <div id="quiz-fb-${qIdx}" style="margin-top:0.5rem;font-size:0.82rem;font-weight:600;display:none;"></div>
    </div>
  `).join('');
}

function selectQuizOption(qIdx, oIdx) {
  userAnswers[qIdx] = oIdx;
  QUIZ_DATA[qIdx].options.forEach((_, idx) => {
    const el = document.getElementById(`quiz-opt-${qIdx}-${idx}`);
    if (el) {
      el.classList.remove('selected', 'correct', 'wrong');
      if (idx === oIdx) el.classList.add('selected');
    }
  });
  playClickTone(700, 0.04);
}

function checkQuizScore() {
  let score = 0;
  const wrongNumbers = [];

  QUIZ_DATA.forEach((item, qIdx) => {
    const chosen = userAnswers[qIdx];
    const fbEl = document.getElementById(`quiz-fb-${qIdx}`);
    item.options.forEach((_, oIdx) => {
      const el = document.getElementById(`quiz-opt-${qIdx}-${oIdx}`);
      if (el) el.classList.remove('correct', 'wrong');
    });

    if (chosen === item.ans) {
      score++;
      const chosenEl = document.getElementById(`quiz-opt-${qIdx}-${chosen}`);
      if (chosenEl) chosenEl.classList.add('correct');
      if (fbEl) {
        fbEl.style.display = 'block';
        fbEl.style.color = '#10b981';
        fbEl.textContent = '✓ ตอบถูกต้อง!';
      }
    } else {
      wrongNumbers.push(qIdx + 1);
      if (chosen !== null) {
        const chosenEl = document.getElementById(`quiz-opt-${qIdx}-${chosen}`);
        if (chosenEl) chosenEl.classList.add('wrong');
      }
      if (fbEl) {
        fbEl.style.display = 'block';
        fbEl.style.color = '#f43f5e';
        fbEl.textContent = chosen === null
          ? '✗ ยังไม่ได้เลือกคำตอบในข้อนี้'
          : '✗ คำตอบที่เลือกยังไม่ถูกต้อง ลองทบทวนเนื้อหาแล้วเลือกใหม่อีกครั้ง';
      }
    }
  });

  currentQuizScore = score;
  const scoreEl = document.getElementById('quiz-score');
  if (scoreEl) scoreEl.textContent = score;
  playClickTone(880, 0.08);

  if (wrongNumbers.length === 0) {
    alert(`🎉 ยอดเยี่ยมมาก! คุณทำแบบทดสอบได้เต็ม ${score} / ${QUIZ_DATA.length} คะแนน`);
  } else {
    alert(`ตรวจคำตอบเรียบร้อย: ได้ ${score} / ${QUIZ_DATA.length} คะแนน\nข้อที่ควรทบทวนใหม่: ข้อ ${wrongNumbers.join(', ')}`);
  }
}

function resetQuiz() {
  userAnswers = new Array(QUIZ_DATA.length).fill(null);
  currentQuizScore = 0;
  const scoreEl = document.getElementById('quiz-score');
  if (scoreEl) scoreEl.textContent = '0';
  renderQuiz();
  playClickTone(550, 0.04);
}

function exportQuizCSV() {
  const sid = document.getElementById('input-student-id')?.value.trim() || 'N/A';
  const sname = document.getElementById('input-student-name')?.value.trim() || 'ไม่ระบุชื่อ';
  const sclass = document.getElementById('input-student-class')?.value.trim() || 'N/A';
  const ts = new Date().toLocaleString('th-TH');

  const rows = [
    ['Timestamp', 'Student_ID', 'Student_Name', 'Class', 'Module', 'Score', 'Total'],
    [ts, sid, sname, sclass, 'digital_io_esp32_active_low_high', currentQuizScore, QUIZ_DATA.length]
  ];
  const csvContent = '\uFEFF' + rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `digital_io_score_${sid}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function renderHistoryTable() {
  const tbody = document.getElementById('history-tbody');
  if (!tbody || !sessionHistory.length) return;
  tbody.innerHTML = sessionHistory.map(h => `
    <tr>
      <td>${h.time}</td>
      <td>${h.name} (${h.id})</td>
      <td>${h.module}</td>
      <td><span class="badge badge-green">${h.score} / ${h.total}</span></td>
    </tr>
  `).join('');
}

async function submitQuizToSheets() {
  checkQuizScore();
  const sid = document.getElementById('input-student-id')?.value.trim() || '';
  const sname = document.getElementById('input-student-name')?.value.trim() || '';
  const sclass = document.getElementById('input-student-class')?.value.trim() || '';
  const gasUrl = document.getElementById('gas-url')?.value.trim() || '';

  if (!sid || !sname) {
    alert('กรุณากรอก รหัสประจำตัวนักเรียน และ ชื่อ-นามสกุล ก่อนส่งคะแนน');
    return;
  }

  localStorage.setItem('mcu_student_id', sid);
  localStorage.setItem('mcu_student_name', sname);
  localStorage.setItem('mcu_student_class', sclass);
  if (gasUrl) localStorage.setItem('gas_url_digital_io', gasUrl);

  sessionHistory.unshift({
    time: new Date().toLocaleTimeString('th-TH'),
    id: sid,
    name: sname,
    module: 'ESP32 Digital I/O (Active-HIGH/LOW Switch & Relay)',
    score: currentQuizScore,
    total: QUIZ_DATA.length
  });
  renderHistoryTable();

  if (!gasUrl) {
    alert(`บันทึกคะแนนในหน้าเว็บเรียบร้อย (${currentQuizScore}/${QUIZ_DATA.length})\nหากต้องการส่งเข้า Google Sheets กรุณาวาง Web App URL ในช่องตั้งค่า`);
    return;
  }

  try {
    await fetch(gasUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        studentId: sid,
        studentName: sname,
        studentClass: sclass,
        module: 'digital_io_esp32',
        score: currentQuizScore,
        total: QUIZ_DATA.length,
        details: `SwitchMode=${state.plotterSwMode}, RelayMode=${state.plotterRelayMode}, Debounce=${state.enableDebounce}`
      })
    });
    alert(`✅ ส่งผลคะแนน (${currentQuizScore}/${QUIZ_DATA.length}) ไปยัง Google Sheets เรียบร้อยแล้ว!`);
  } catch (err) {
    alert('เกิดข้อผิดพลาดในการส่งข้อมูล: ' + err.message);
  }
}

async function copyCodeGsContent() {
  try {
    const res = await fetch('./Code.gs');
    const txt = await res.text();
    await navigator.clipboard.writeText(txt);
    alert('คัดลอกโค้ด Code.gs ลงในคลิปบอร์ดเรียบร้อยแล้ว!');
  } catch (e) {
    alert('กดปุ่ม "โหลด Code.gs" เพื่อดาวน์โหลดไฟล์ได้โดยตรง');
  }
}

async function testGasConnection() {
  const gasUrl = document.getElementById('gas-url')?.value.trim();
  if (!gasUrl) {
    alert('กรุณาวาง Google Apps Script Web App URL ก่อนทดสอบ');
    return;
  }
  try {
    await fetch(gasUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'ping', module: 'digital_io_esp32' })
    });
    alert('✅ ส่งสัญญาณทดสอบไปยัง Google Apps Script Web App สำเร็จ!');
  } catch (e) {
    alert('ไม่สามารถเชื่อมต่อได้: ' + e.message);
  }
}

function copyStudentShareLink(appKey) {
  const gasUrl = document.getElementById('gas-url')?.value.trim();
  const base = window.location.origin + window.location.pathname;
  const shareUrl = gasUrl ? `${base}?gas=${encodeURIComponent(gasUrl)}` : base;
  navigator.clipboard.writeText(shareUrl).then(() => {
    alert('🔗 คัดลอกลิงก์สำหรับส่งให้นักเรียนเรียบร้อยแล้ว!\n\n' + shareUrl);
  }).catch(() => {
    prompt('กรุณาคัดลอกลิงก์ด้านล่างนี้:', shareUrl);
  });
}

function openQrCodeModal() {
  const gasUrl = document.getElementById('gas-url')?.value.trim();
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
}

function closeQrCodeModal() {
  const modal = document.getElementById('qr-modal');
  if (modal) modal.style.display = 'none';
}

/* ===================================================================
   10. INITIALIZATION & 60 FPS ANIMATION LOOP
   =================================================================== */
window.addEventListener('DOMContentLoaded', () => {
  const boxDiagram = document.getElementById('box-diagram-json');
  if (boxDiagram) boxDiagram.textContent = JSON.stringify(WOKWI_DIAGRAM_OBJ, null, 2);

  // Restore saved student info & GAS URL
  const params = new URLSearchParams(window.location.search);
  const gasParam = params.get('gas');
  if (gasParam) localStorage.setItem('gas_url_digital_io', gasParam);

  const savedGas = localStorage.getItem('gas_url_digital_io');
  if (savedGas && document.getElementById('gas-url')) {
    document.getElementById('gas-url').value = savedGas;
  }
  if (localStorage.getItem('mcu_student_id')) {
    document.getElementById('input-student-id').value = localStorage.getItem('mcu_student_id');
  }
  if (localStorage.getItem('mcu_student_name')) {
    document.getElementById('input-student-name').value = localStorage.getItem('mcu_student_name');
  }
  if (localStorage.getItem('mcu_student_class')) {
    document.getElementById('input-student-class').value = localStorage.getItem('mcu_student_class');
  }

  // Init
  selectCircuitMode('sw_active_low');
  updatePlotterControls();
  renderQuiz();
  loadLabSheet();

  function animateLoop() {
    state.animTick++;
    stepIoPlotterSimulation();
    drawIoPlotterCanvas();
    requestAnimationFrame(animateLoop);
  }
  requestAnimationFrame(animateLoop);
});

/* ===================================================================
   11. LAB 03 SHEET (TAB 6) — AUTO-GRADE 100% (20 POINTS)
   =================================================================== */
const LABSHEET_STORAGE_KEY = 'mcu_labsheet_digital_io_v1';

function syncLabSheetStudentInfo() {
  [['ls-student-id', 'input-student-id'], ['ls-student-name', 'input-student-name'], ['ls-student-class', 'input-student-class']].forEach(([lsId, qId]) => {
    const v = document.getElementById(lsId)?.value || '';
    const qEl = document.getElementById(qId);
    if (qEl && v) qEl.value = v;
  });
}

function collectLabSheetData() {
  const data = {};
  document.querySelectorAll('.ls-field').forEach(el => {
    if (!el.id) return;
    data[el.id] = el.type === 'checkbox' ? el.checked : el.value;
  });
  return data;
}

function updateLabSheetProgress() {
  const fields = Array.from(document.querySelectorAll('.ls-field'));
  if (fields.length === 0) return 0;
  let filled = 0;
  fields.forEach(el => {
    if (el.type === 'checkbox') { if (el.checked) filled++; }
    else if (el.value.trim().length > 0) filled++;
  });
  const pct = Math.round((filled / fields.length) * 100);
  const badge = document.getElementById('ls-progress-badge');
  if (badge) badge.textContent = `ความคืบหน้า: ${pct}%`;
  return pct;
}

function computeLabSheetRubric(applyHighlight = false) {
  function mark(el, ok) {
    if (!el || !applyHighlight) return;
    el.style.borderColor = ok ? '#10b981' : '#f43f5e';
    el.style.background = ok ? 'rgba(16, 185, 129, 0.14)' : 'rgba(244, 63, 94, 0.12)';
  }

  // Part 1 (2 pts)
  const hasInfo = !!(document.getElementById('ls-student-id')?.value.trim() && document.getElementById('ls-student-name')?.value.trim());
  let chkCount = 0;
  for (let i = 1; i <= 4; i++) {
    if (document.getElementById(`ls-chk-${i}`)?.checked) chkCount++;
  }
  const p1Score = (hasInfo && chkCount === 4) ? 2.0 : (hasInfo || chkCount > 0 ? 1.0 : 0.0);

  // Part 2.1 (6 pts — 12 truth table cells)
  const p21Rules = [
    { id: 'ls-swl-mode', ans: 'INPUT_PULLUP' },
    { id: 'ls-swl-idle', ans: 'HIGH' },
    { id: 'ls-swl-act',  ans: 'LOW' },
    { id: 'ls-swh-mode', ans: 'INPUT_PULLDOWN' },
    { id: 'ls-swh-idle', ans: 'LOW' },
    { id: 'ls-swh-act',  ans: 'HIGH' },
    { id: 'ls-rell-mode', ans: 'OUTPUT' },
    { id: 'ls-rell-off',  ans: 'HIGH' },
    { id: 'ls-rell-on',   ans: 'LOW' },
    { id: 'ls-relh-mode', ans: 'OUTPUT' },
    { id: 'ls-relh-off',  ans: 'LOW' },
    { id: 'ls-relh-on',   ans: 'HIGH' }
  ];
  let correct = 0;
  p21Rules.forEach(r => {
    const el = document.getElementById(r.id);
    const ok = el?.value === r.ans;
    if (ok) correct++;
    mark(el, ok);
  });
  const p21Score = Number(((correct / p21Rules.length) * 6).toFixed(1));

  // Part 2.2 (6 pts — 3 experiments x 2 pts)
  let p22Score = 0;
  const aValEl = document.getElementById('ls-exp-a-val');
  const aNum = parseFloat((aValEl?.value || '').replace(/[^0-9.\-]/g, ''));
  const aValOk = !isNaN(aNum) && aNum > 25 && aNum <= 250;
  if (aValOk) p22Score += 1.0; mark(aValEl, aValOk);
  const aObsEl = document.getElementById('ls-exp-a-obs');
  const aObsOk = aObsEl?.value === 'bounce_err';
  if (aObsOk) p22Score += 1.0; mark(aObsEl, aObsOk);

  const bValEl = document.getElementById('ls-exp-b-val');
  const bNum = parseFloat((bValEl?.value || '').replace(/[^0-9.\-]/g, ''));
  const bValOk = !isNaN(bNum) && Math.abs(bNum - 3.3) <= 0.15;
  if (bValOk) p22Score += 1.0; mark(bValEl, bValOk);
  const bObsEl = document.getElementById('ls-exp-b-obs');
  const bObsOk = bObsEl?.value === 'rel_low';
  if (bObsOk) p22Score += 1.0; mark(bObsEl, bObsOk);

  const cValEl = document.getElementById('ls-exp-c-val');
  const cNum = parseFloat((cValEl?.value || '').replace(/[^0-9.\-]/g, ''));
  const cValOk = !isNaN(cNum) && cNum >= 120 && cNum <= 220;
  if (cValOk) p22Score += 1.0; mark(cValEl, cValOk);
  const cObsEl = document.getElementById('ls-exp-c-obs');
  const cObsOk = cObsEl?.value === 'iso';
  if (cObsOk) p22Score += 1.0; mark(cObsEl, cObsOk);

  // Part 3 (6 pts — 3 questions x (1 select + 1 keyword explanation))
  let p3Score = 0;
  const qRules = [
    { sel: 'ls-q1-sel', ans: 'float_noise', txt: 'ls-q1', kw: ['รบกวน', 'noise', 'แกว่ง', 'สุ่ม', 'ลอย', 'floating', 'เสาอากาศ', 'pull', 'high', 'low'] },
    { sel: 'ls-q2-sel', ans: 'nonblock',    txt: 'ls-q2', kw: ['non-blocking', 'ไม่หยุด', 'cpu', 'millis', 'delay', 'พร้อมกัน', 'ค้าง', 'เวลา', 'ทำงาน'] },
    { sel: 'ls-q3-sel', ans: 'high_first',  txt: 'ls-q3', kw: ['high', 'ก่อน', 'pinmode', 'digitalwrite', 'boot', 'glitch', 'ปิด', 'setup', 'รีเลย์'] }
  ];
  qRules.forEach(qr => {
    const sEl = document.getElementById(qr.sel);
    const sOk = sEl?.value === qr.ans;
    if (sOk) p3Score += 1.0; mark(sEl, sOk);

    const tEl = document.getElementById(qr.txt);
    const rawT = (tEl?.value || '').trim().toLowerCase();
    const tOk = rawT.length >= 12 && qr.kw.some(k => rawT.includes(k));
    if (tOk) p3Score += 1.0; mark(tEl, tOk);
  });

  const totalScore = Number((p1Score + p21Score + p22Score + p3Score).toFixed(1));
  const gradeLabel = totalScore >= 16 ? '🏆 ดีมาก (Excellent ≥ 80%)' : totalScore >= 12 ? '✅ ผ่านเกณฑ์ (Pass ≥ 60%)' : '📝 ยังไม่ถึงเกณฑ์ผ่าน (< 60%)';

  const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  setTxt('ls-rubric-p1', `${p1Score.toFixed(1)} / 2`);
  setTxt('ls-rubric-p21', `${p21Score.toFixed(1)} / 6`);
  setTxt('ls-rubric-p22', `${p22Score.toFixed(1)} / 6`);
  setTxt('ls-rubric-p3', `${p3Score.toFixed(1)} / 6`);
  setTxt('ls-rubric-total', `${totalScore.toFixed(1)} / 20`);
  setTxt('ls-rubric-grade-label', `ผลการประเมิน: ${gradeLabel}`);
  setTxt('ls-rubric-summary-badge', `คะแนนรวมอัตโนมัติ: ${totalScore.toFixed(1)} / 20 คะแนน (${Math.round((totalScore / 20) * 100)}%)`);

  return { p1Score, p21Score, p22Score, p3Score, totalScore, gradeLabel, correct, total: p21Rules.length };
}

function saveLabSheet() {
  try {
    localStorage.setItem(LABSHEET_STORAGE_KEY, JSON.stringify(collectLabSheetData()));
    const pct = updateLabSheetProgress();
    computeLabSheetRubric(false);
    const badge = document.getElementById('ls-autosave-badge');
    if (badge) badge.textContent = `💾 บันทึกอัตโนมัติแล้ว (${new Date().toLocaleTimeString('th-TH')})`;
    return pct;
  } catch (e) { return 0; }
}

function loadLabSheet() {
  try {
    const raw = localStorage.getItem(LABSHEET_STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      Object.keys(saved).forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        if (el.type === 'checkbox') el.checked = !!saved[id];
        else el.value = saved[id];
      });
    }
    [['ls-student-id', 'input-student-id'], ['ls-student-name', 'input-student-name'], ['ls-student-class', 'input-student-class']].forEach(([lsId, qId]) => {
      const lsEl = document.getElementById(lsId);
      const qEl = document.getElementById(qId);
      if (lsEl && qEl && !lsEl.value && qEl.value) lsEl.value = qEl.value;
    });
    updateLabSheetProgress();
    computeLabSheetRubric(false);
  } catch (e) {}
}

function autoCheckLabSheetTable() {
  const r = computeLabSheetRubric(true);
  const resEl = document.getElementById('ls-autocheck-result');
  if (resEl) {
    resEl.style.display = 'block';
    resEl.style.background = r.totalScore >= 16 ? 'rgba(16,185,129,0.18)' : 'rgba(234,179,8,0.16)';
    resEl.style.color = r.totalScore >= 16 ? '#34d399' : '#fde047';
    resEl.innerHTML = `🔍 ตรวจครบทุกส่วนแล้ว: ได้คะแนนรวม <strong>${r.totalScore.toFixed(1)} / 20 คะแนน</strong> (${r.gradeLabel}) — ช่องกรอบสีแดงสามารถปรับแก้แล้วตรวจใหม่ได้`;
  }
  if (typeof playClickTone === 'function') playClickTone(r.totalScore >= 12 ? 960 : 600, 0.08);
  return r;
}

function printLabSheet() {
  if (typeof playClickTone === 'function') playClickTone(800, 0.05);
  window.print();
}

function resetLabSheet() {
  if (!confirm('ต้องการล้างข้อมูลที่กรอกในใบงานปฏิบัติการ LAB 03 ทั้งหมดหรือไม่?')) return;
  document.querySelectorAll('.ls-field').forEach(el => {
    if (el.type === 'checkbox') el.checked = false;
    else el.value = '';
    el.style.borderColor = '';
    el.style.background = '';
  });
  localStorage.removeItem(LABSHEET_STORAGE_KEY);
  const resEl = document.getElementById('ls-autocheck-result');
  if (resEl) resEl.style.display = 'none';
  updateLabSheetProgress();
  computeLabSheetRubric(false);
}

async function submitLabSheetToSheets() {
  syncLabSheetStudentInfo();
  const studentId = document.getElementById('ls-student-id')?.value.trim() || '-';
  const studentName = document.getElementById('ls-student-name')?.value.trim() || '';
  const studentClass = document.getElementById('ls-student-class')?.value.trim() || '-';
  const gasUrl = document.getElementById('gas-url')?.value.trim() || localStorage.getItem('gas_url_digital_io') || localStorage.getItem('mcu_gas_url') || '';
  const statusEl = document.getElementById('ls-submit-status');

  if (!studentName) {
    alert('กรุณากรอกชื่อ-นามสกุลผู้ปฏิบัติการในส่วนที่ 1 ก่อนส่งใบงานครับ');
    document.getElementById('ls-student-name')?.focus();
    return;
  }

  const check = autoCheckLabSheetTable();
  const pct = updateLabSheetProgress();
  const sheetData = collectLabSheetData();

  if (!gasUrl || !gasUrl.startsWith('https://script.google.com')) {
    if (statusEl) {
      statusEl.style.display = 'block';
      statusEl.style.background = 'rgba(234, 179, 8, 0.18)';
      statusEl.style.color = '#fde047';
      statusEl.textContent = `⚠️ บันทึกใบงานในเครื่องแล้ว (คะแนน ${check.totalScore.toFixed(1)}/20) — กรุณาวาง GAS URL ในแทป 5 เพื่อส่งขึ้น Google Sheets หรือกด "พิมพ์ / บันทึก PDF"`;
    }
    return;
  }

  const payload = {
    action: 'submitLabSheet',
    labId: 'digital_io',
    studentId,
    student: studentName,
    studentName,
    class: studentClass,
    studentClass,
    activity: 'LAB 03 Interactive Lab Sheet (Auto-Grade 20)',
    result: `${check.totalScore.toFixed(1)} / 20 (${Math.round((check.totalScore / 20) * 100)}%)`,
    completionPct: pct,
    p1Score: check.p1Score,
    p21Score: check.p21Score,
    p22Score: check.p22Score,
    p3Score: check.p3Score,
    totalScore: check.totalScore,
    sheetData
  };

  try {
    await fetch(gasUrl, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if (statusEl) {
      statusEl.style.display = 'block';
      statusEl.style.background = 'rgba(16, 185, 129, 0.2)';
      statusEl.style.color = '#34d399';
      statusEl.textContent = `✅ ส่งใบงานปฏิบัติการ LAB 03 ของ ${studentName} (คะแนนอัตโนมัติ ${check.totalScore.toFixed(1)} / 20) เข้า Google Sheets เรียบร้อยแล้ว!`;
    }
    if (typeof playClickTone === 'function') playClickTone(1040, 0.12);
  } catch (err) {
    if (statusEl) {
      statusEl.style.display = 'block';
      statusEl.style.background = 'rgba(244, 63, 94, 0.2)';
      statusEl.style.color = '#fda4af';
      statusEl.textContent = '❌ ส่งใบงานไม่สำเร็จ: ' + err.message;
    }
  }
}
