/* =========================================================================
   LAB 04: ESP32 ANALOG INPUT (POTENTIOMETER, LDR & SOIL MOISTURE)
   Complete Interactive Physics, 60 FPS Oscilloscope & Wokwi Engine
   ========================================================================= */

/* --- 1. WOKWI DIAGRAM OBJECT & 12-QUESTION QUIZ DATA --- */
const WOKWI_DIAGRAM_OBJ = {
  version: 1,
  author: "ESP32 Analog Sensors Lab (Pot, LDR, Soil Moisture) - Wokwi VS Code",
  editor: "wokwi",
  parts: [
    { type: "board-esp32-devkit-c-v4", id: "esp", top: 0, left: 0, attrs: {} },
    { type: "wokwi-potentiometer", id: "pot1", top: 30, left: -180, attrs: { value: "2048", label: "Potentiometer (GPIO36)" } },
    { type: "wokwi-photoresistor-sensor", id: "ldr1", top: 160, left: -190, attrs: { label: "LDR Module (LM393)" } },
    { type: "wokwi-led", id: "led1", top: -25, left: 175, attrs: { color: "cyan", label: "PWM Output (GPIO18)" } },
    { type: "wokwi-resistor", id: "r1", top: 30, left: 165, attrs: { value: "220" } },
    { type: "wokwi-relay-module", id: "relay1", top: 100, left: 175, attrs: { label: "Actuator Relay (GPIO23)" } }
  ],
  connections: [
    ["esp:TX", "$serialMonitor:RX", "", []],
    ["esp:RX", "$serialMonitor:TX", "", []],
    ["pot1:VCC", "esp:3V3", "red", ["v0"]],
    ["pot1:GND", "esp:GND.1", "black", ["v0"]],
    ["pot1:SIG", "esp:36", "yellow", ["v0"]],
    ["ldr1:VCC", "esp:3V3", "red", ["v0"]],
    ["ldr1:GND", "esp:GND.1", "black", ["v0"]],
    ["ldr1:AO", "esp:39", "orange", ["v0"]],
    ["ldr1:DO", "esp:34", "purple", ["v0"]],
    ["esp:18", "r1:1", "cyan", ["v0"]],
    ["r1:2", "led1:A", "cyan", ["v0"]],
    ["led1:C", "esp:GND.2", "black", ["v0"]],
    ["esp:3V3", "relay1:VCC", "red", ["v0"]],
    ["esp:GND.2", "relay1:GND", "black", ["v0"]],
    ["esp:23", "relay1:IN", "orange", ["v0"]]
  ],
  dependencies: {}
};

const QUIZ_DATA = [
  {
    q: "1. ตัวต้านทานปรับค่าได้ (Potentiometer) เมื่อนำมาต่อกับไมโครคอนโทรลเลอร์เพื่อรับค่าแอนะล็อก จะทำหน้าที่เป็นวงจรอิเล็กทรอนิกส์พื้นฐานชนิดใด?",
    options: [
      "ก. วงจรเรียงกระแสครึ่งคลื่น (Half-Wave Rectifier)",
      "ข. วงจรแบ่งแรงดันไฟฟ้า (Voltage Divider) ที่ปรับสัดส่วน R1 และ R2 ได้ตามมุมหมุนของขา Wiper",
      "ค. วงจรขยายสัญญาณกระแสตรง (DC Current Amplifier)",
      "ง. วงจรกำเนิดสัญญาณพัลส์ความถี่สูง (High-Frequency Oscillator)"
    ],
    answer: 1
  },
  {
    q: "2. วงจรแปลงสัญญาณแอนะล็อกเป็นดิจิทัล (SAR ADC) ของชิป ESP32 มีความละเอียดมาตรฐาน (Default Resolution) กี่บิต และให้ค่าตัวเลขดิจิทัลอยู่ในช่วงใด?",
    options: [
      "ก. 8-bit ให้ค่าระหว่าง 0 ถึง 255",
      "ข. 10-bit ให้ค่าระหว่าง 0 ถึง 1023",
      "ค. 12-bit ให้ค่าระหว่าง 0 ถึง 4095 (แบ่งละเอียด 4,096 ระดับ)",
      "ง. 16-bit ให้ค่าระหว่าง 0 ถึง 65535"
    ],
    answer: 2
  },
  {
    q: "3. หากต่อขาริมของ Potentiometer 10 kΩ เข้ากับไฟ 3.3V และ GND แล้วหมุนแกนไปที่ตำแหน่งกึ่งกลาง (50%) พอดี แรงดันที่ขา Wiper และค่าที่อ่านได้จาก analogRead() ของ ESP32 จะมีค่าประมาณเท่าใด?",
    options: [
      "ก. แรงดันประมาณ 1.65 V และอ่านค่า ADC ได้ประมาณ 2048",
      "ข. แรงดันประมาณ 2.50 V และอ่านค่า ADC ได้ประมาณ 512",
      "ค. แรงดันประมาณ 3.30 V และอ่านค่า ADC ได้ประมาณ 4095",
      "ง. แรงดันประมาณ 0.82 V และอ่านค่า ADC ได้ประมาณ 1024"
    ],
    answer: 0
  },
  {
    q: "4. เหตุใดในการออกแบบวงจรรับค่าจากเซ็นเซอร์แอนะล็อกบน ESP32 จึงนิยมเลือกใช้ขาในกลุ่ม ADC1 (GPIO 32–39) แทนที่จะใช้ขาในกลุ่ม ADC2?",
    options: [
      "ก. เพราะกลุ่มขา ADC2 รองรับแรงดันได้สูงสุดเพียง 0.5V เท่านั้น",
      "ข. เพราะวงจร ADC2 ถูกใช้งานร่วมกับไดรเวอร์ Wi-Fi ของ ESP32 เมื่อเปิดใช้งาน Wi-Fi จะทำให้ไม่สามารถใช้คำสั่ง analogRead() บนขา ADC2 ได้",
      "ค. เพราะกลุ่มขา ADC1 สามารถจ่ายไฟกระแสสูงขับมอเตอร์ได้โดยตรง",
      "ง. เพราะกลุ่มขา ADC2 มีความละเอียดเพียง 4-bit"
    ],
    answer: 1
  },
  {
    q: "5. ขา GPIO 34, 35, 36 (VP) และ 39 (VN) ของบอร์ด ESP32 มีคุณสมบัติและข้อจำกัดทางฮาร์ดแวร์ที่สำคัญอย่างไร?",
    options: [
      "ก. เป็นขา Input-Only (รับสัญญาณเข้าได้อย่างเดียว) ไม่มีวงจร Output Drive และไม่มี Internal Pull-Up/Pull-Down",
      "ข. สามารถใช้เป็นขาเอาต์พุตขับรีเลย์ได้เท่านั้น",
      "ค. ต้องป้อนแรงดันไฟฟ้ากระแสสลับ 220V AC เท่านั้น",
      "ง. ห้ามต่อกับตัวต้านทานที่มีค่าเกิน 100 Ω"
    ],
    answer: 0
  },
  {
    q: "6. เซ็นเซอร์วัดความเข้มแสง LDR (Light Dependent Resistor / Photoresistor) มีคุณสมบัติทางไฟฟ้าเมื่อได้รับแสงสว่างเพิ่มขึ้นอย่างไร?",
    options: [
      "ก. ค่าความต้านทานจะเพิ่มขึ้นเป็นเมกะโอห์ม",
      "ข. ค่าความต้านทานจะลดลง (เช่น จากมืดสนิท ~1 MΩ ลดลงเหลือ ~500 Ω เมื่อสว่างจ้า)",
      "ค. ผลิตกระแสไฟฟ้ากระแสสลับความถี่ 50 Hz ออกมา",
      "ง. ค่าความเหนี่ยวนำแม่เหล็กจะเพิ่มขึ้น 10 เท่า"
    ],
    answer: 1
  },
  {
    q: "7. โมดูลเซ็นเซอร์แสง LDR สำเร็จรูปที่ใช้ไอซี LM393 มีขา AO (Analog Output) และ DO (Digital Output) แตกต่างกันอย่างไร?",
    options: [
      "ก. ขา AO ให้แรงดันแอนะล็อกต่อเนื่องตามความสว่าง ส่วนขา DO ให้สัญญาณดิจิทัล HIGH/LOW โดยเปรียบเทียบกับ Trimpot บนบอร์ด",
      "ข. ขา AO ใช้ต่อกับไฟบ้าน 220V ส่วนขา DO ใช้ต่อกราวด์",
      "ค. ขา AO ใช้งานไม่ได้ เป็นขาสำรอง",
      "ง. ขา DO ส่งสัญญาณเสียงดนตรี ส่วนขา AO ส่งสัญญาณภาพ"
    ],
    answer: 0
  },
  {
    q: "8. เซ็นเซอร์วัดความชื้นในดินแบบ Capacitive v1.2 มีข้อได้เปรียบสำคัญที่สุดเหนือกว่าเซ็นเซอร์วัดความชื้นแบบความต้านทาน (Resistive) รุ่นเก่าอย่างไร?",
    options: [
      "ก. แบบ Capacitive ราคาแพงกว่า 1,000 เท่า",
      "ข. แบบ Capacitive ใช้วิธีวัดการเปลี่ยนแปลงความจุไฟฟ้า (Dielectric) ไม่มีกระแสตรงไหลผ่านหน้าสัมผัสดิน จึงไม่เกิดการกัดกร่อนเป็นสนิม (Anti-Corrosion) ใช้งานได้ยาวนาน",
      "ค. แบบ Resistive สามารถใช้วัดอุณหภูมิน้ำได้",
      "ง. แบบ Capacitive ต้องเสียบปลั๊กไฟบ้านตลอดเวลา"
    ],
    answer: 1
  },
  {
    q: "9. ในการใช้งานเซ็นเซอร์วัดความชื้นดินแบบ Capacitive v1.2 ค่า ADC ที่อ่านได้มีลักษณะความสัมพันธ์อย่างไร และทำไมจึงเรียกว่า Inverted Characteristic?",
    options: [
      "ก. ยิ่งดินเปียกชุ่ม ค่า ADC จะยิ่งสูงขึ้นถึง 10000",
      "ข. เมื่อดินแห้ง (อากาศ) ค่าไดอิเล็กทริกต่ำ ค่า ADC จะสูง (~3500) แต่เมื่อดินเปียกชุ่ม ค่าไดอิเล็กทริกสูง ค่า ADC จะลดต่ำลง (~1450)",
      "ค. ค่า ADC จะคงที่เท่ากับ 2048 ตลอดเวลาไม่ว่าจะแห้งหรือเปียก",
      "ง. เมื่อจุ่มน้ำ ค่า ADC จะกลายเป็นค่าติดลบเสมอ"
    ],
    answer: 1
  },
  {
    q: "10. หากต้องการแปลงค่าเซ็นเซอร์ความชื้นดินจากค่าดิบ 12-bit (เช่น DRY_VAL=3500, WET_VAL=1450) ให้กลายเป็นเปอร์เซ็นต์ความชื้น 0–100% คำสั่งภาษา C++ ข้อใดถูกต้องและปลอดภัยที่สุด?",
    options: [
      "ก. int pct = map(raw, 3500, 1450, 0, 100); pct = constrain(pct, 0, 100);",
      "ข. int pct = raw / 100;",
      "ค. int pct = digitalRead(raw);",
      "ง. int pct = analogWrite(3500, 1450);"
    ],
    answer: 0
  },
  {
    q: "11. เทคนิค Moving Average Filter (ตัวกรองค่าเฉลี่ยเคลื่อนที่ N ค่า) ช่วยแก้ปัญหาใดในการอ่านค่าเซ็นเซอร์แอนะล็อก?",
    options: [
      "ก. ช่วยลดและกรองสัญญาณรบกวน (Analog Noise) ที่เกิดจากสายไฟยาวหรือการกระเพื่อมของแหล่งจ่าย ทำให้ค่านิ่งเสถียรขึ้น",
      "ข. ช่วยเพิ่มความเร็วซีพียูเป็น 2 เท่า",
      "ค. ช่วยเชื่อมต่อ Wi-Fi อัตโนมัติ",
      "ง. ช่วยให้หลอดไฟสว่างขึ้นโดยไม่ต้องจ่ายไฟ"
    ],
    answer: 0
  },
  {
    q: "12. ในระบบควบคุมปั๊มรดน้ำ หรือไฟถนนอัตโนมัติ การนำหลักการ Hysteresis (เกณฑ์เปิดและเกณฑ์ปิดแยกห่างจากกัน เช่น เปิดเมื่อชื้น <= 30%, ปิดเมื่อชื้น >= 65%) มีประโยชน์สำคัญอย่างไร?",
    options: [
      "ก. ช่วยป้องกันไม่ให้รีเลย์หรือปั๊มน้ำเกิดอาการตัดต่อสลับไปมาถี่ๆ ผิดพลาด (Anti-Chatter) เมื่อความชื้นหรือแสงแกว่งอยู่ใกล้จุดเกณฑ์",
      "ข. ช่วยประหยัดเนื้อที่หน่วยความจำ Flash",
      "ค. ช่วยให้ใช้สายไฟขนาดเล็กลงได้",
      "ง. ช่วยเปลี่ยนแรงดันไฟฟ้าจาก 3.3V เป็น 5V"
    ],
    answer: 0
  }
];

/* --- 2. AUDIO SYNTHESIZER --- */
let audioEnabled = true;
let audioCtx = null;

function playLabSound(type) {
  if (!audioEnabled) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    const now = audioCtx.currentTime;

    if (type === 'tick') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(640, now);
      gain.gain.setValueAtTime(0.03, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
      osc.start(now);
      osc.stop(now + 0.04);
    } else if (type === 'relay_on') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.setValueAtTime(880, now + 0.04);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.start(now);
      osc.stop(now + 0.12);
    } else if (type === 'relay_off') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(680, now);
      osc.frequency.setValueAtTime(360, now + 0.04);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.11);
    } else if (type === 'success') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(587.33, now);
      osc.frequency.setValueAtTime(880, now + 0.08);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.start(now);
      osc.stop(now + 0.26);
    }
  } catch (e) {}
}

function toggleAudio() {
  audioEnabled = !audioEnabled;
  const btn = document.getElementById('btn-audio-toggle');
  if (btn) {
    btn.innerHTML = audioEnabled
      ? '<i class="fa-solid fa-volume-high"></i> <span>เสียง: เปิด</span>'
      : '<i class="fa-solid fa-volume-xmark"></i> <span>เสียง: ปิด</span>';
  }
}

function switchLabTab(tabId, btnEl) {
  document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-tab-btn').forEach(b => b.classList.remove('active'));
  const target = document.getElementById(tabId);
  if (target) target.classList.add('active');
  if (btnEl) btnEl.classList.add('active');
  playLabSound('tick');
}

/* =========================================================================
   3. TAB 1: SENSOR PHYSICS ENGINES (POTENTIOMETER, LDR, SOIL MOISTURE)
   ========================================================================= */
let currentSensorPhysMode = 'pot'; // 'pot' | 'ldr' | 'soil'

const potPhysState = {
  pct: 50.0,
  rTotalK: 10,
  bits: 12,
  maxCount: 4095,
  nonLinear: false,
  vIdeal: 1.65,
  adcVal: 2048,
  r1K: 5.0,
  r2K: 5.0,
  angleDeg: 135
};

const ldrPhysState = {
  lux: 300,
  rLdrK: 6.8, // in kOhms
  topology: 'ldr_gnd', // 'ldr_gnd' or 'ldr_vcc'
  rFixedK: 10.0,
  vAo: 1.33,
  adcVal: 1650,
  threshPct: 50.0,
  vThresh: 1.65,
  doLogicHigh: false
};

const soilPhysState = {
  moisturePct: 35.0,
  dryVal: 3500,
  wetVal: 1450,
  rawAdc: 2783,
  vAo: 2.24
};

function computeEsp32AdcCount(vInput, maxCount, nonLinear) {
  if (!nonLinear) {
    return Math.round(Math.max(0, Math.min(maxCount, (vInput / 3.3) * maxCount)));
  }
  if (vInput <= 0.10) return 0;
  if (vInput >= 3.10) return maxCount;
  const norm = (vInput - 0.10) / (3.10 - 0.10);
  return Math.round(Math.max(0, Math.min(maxCount, norm * maxCount)));
}

function switchSensorPhysicsMode(mode) {
  currentSensorPhysMode = mode;
  ['pot', 'ldr', 'soil'].forEach(m => {
    const btn = document.getElementById(`btn-phys-${m}`);
    const card = document.getElementById(`card-ctrl-${m}`);
    if (btn) btn.classList.toggle('active', m === mode);
    if (card) card.style.display = m === mode ? 'block' : 'none';
  });

  const titleEl = document.getElementById('phys-canvas-title');
  if (titleEl) {
    if (mode === 'pot') titleEl.textContent = 'โครงสร้างภายใน Potentiometer (Voltage Divider) & วงจร 12-Bit SAR ADC';
    else if (mode === 'ldr') titleEl.textContent = 'โมดูลเซ็นเซอร์แสง LDR (Photoresistor Divider + LM393 Comparator)';
    else if (mode === 'soil') titleEl.textContent = 'เซ็นเซอร์วัดความชื้นในดิน Capacitive Soil Moisture v1.2 & Inverted ADC Curve';
  }

  if (mode === 'pot') updatePotPhysics();
  else if (mode === 'ldr') updateLdrPhysics();
  else if (mode === 'soil') updateSoilPhysics();
  playLabSound('tick');
}

/* --- Sensor 1: Potentiometer Physics --- */
function updatePotPhysics() {
  const pct = parseFloat(document.getElementById('slider-pot-pct')?.value || '50');
  const rTotalK = parseFloat(document.getElementById('sel-pot-rtotal')?.value || '10');
  const bits = parseInt(document.getElementById('sel-adc-bits')?.value || '12', 10);
  const nonLinear = !!document.getElementById('chk-esp-nonlin')?.checked;

  const maxCount = (1 << bits) - 1;
  const r2K = rTotalK * (pct / 100.0);
  const r1K = rTotalK - r2K;
  const vIdeal = 3.3 * (pct / 100.0);
  const adcVal = computeEsp32AdcCount(vIdeal, maxCount, nonLinear);
  const angleDeg = Math.round((pct / 100.0) * 270);

  potPhysState.pct = pct;
  potPhysState.rTotalK = rTotalK;
  potPhysState.bits = bits;
  potPhysState.maxCount = maxCount;
  potPhysState.nonLinear = nonLinear;
  potPhysState.vIdeal = vIdeal;
  potPhysState.adcVal = adcVal;
  potPhysState.r1K = r1K;
  potPhysState.r2K = r2K;
  potPhysState.angleDeg = angleDeg;

  document.getElementById('lbl-pot-pct').textContent = `${pct.toFixed(1)} %`;
  document.getElementById('lbl-pot-rtotal').textContent = `${rTotalK} kΩ (B${rTotalK}K)`;
  document.getElementById('lbl-adc-bits').textContent = `${bits}-bit (0–${maxCount})`;
  document.getElementById('badge-phys-volt').textContent = `V_in = ${vIdeal.toFixed(2)} V`;
  document.getElementById('badge-phys-raw').textContent = `ADC = ${adcVal} / ${maxCount}`;

  // Update telemetry bar
  const tBar = document.getElementById('phys-telemetry-bar');
  if (tBar && currentSensorPhysMode === 'pot') {
    tBar.innerHTML = `
      <div class="telemetry-chip">
        <span class="chip-label">มุมหมุนแกน (Angle θ)</span>
        <span class="chip-value">${angleDeg}° / 270°</span>
      </div>
      <div class="telemetry-chip">
        <span class="chip-label">ความต้านทาน R1 / R2</span>
        <span class="chip-value">${r1K.toFixed(1)}k / ${r2K.toFixed(1)}k Ω</span>
      </div>
      <div class="telemetry-chip">
        <span class="chip-label">ค่าดิจิทัล ADC</span>
        <span class="chip-value" style="color:var(--accent-cyan);">${adcVal}</span>
      </div>
      <div class="telemetry-chip">
        <span class="chip-label">เลขฐานสอง (Binary)</span>
        <span class="chip-value" style="color:var(--accent-amber);font-size:0.82rem;">${adcVal.toString(2).padStart(bits, '0')}₂</span>
      </div>
    `;
  }

  const solverEl = document.getElementById('pot-solver-box');
  if (solverEl) {
    solverEl.innerHTML = `
      <div class="solver-box">
        <div class="solver-header">
          <span>สมการแบ่งแรงดัน Potentiometer &amp; แปลงค่า ${bits}-Bit SAR ADC</span>
          <span class="badge badge-cyan">1 LSB = ${(3300 / maxCount).toFixed(2)} mV</span>
        </div>
        <div class="solver-steps">
          • ความต้านทาน R1: <strong>${r1K.toFixed(2)} kΩ</strong> | R2 (Wiper to GND): <strong>${r2K.toFixed(2)} kΩ</strong><br>
          • แรงดันที่ขา Wiper: <strong>V<sub>wiper</sub> = 3.3V × (R<sub>2</sub> / R<sub>total</sub>) = <span style="color:#38bdf8;">${vIdeal.toFixed(3)} V</span></strong><br>
          • ค่าดิจิทัล ADC: <strong>analogRead(36) = <span style="color:#facc15;">${adcVal}</span> / ${maxCount}</strong>
        </div>
      </div>`;
  }
}

/* --- Sensor 2: LDR Photoresistor Physics --- */
function updateLdrPhysics() {
  const lux = parseFloat(document.getElementById('slider-ldr-lux')?.value || '300');
  const topo = document.getElementById('sel-ldr-topo')?.value || 'ldr_gnd';
  const threshPct = parseFloat(document.getElementById('slider-ldr-thresh')?.value || '50');

  // Estimate LDR resistance: R_ldr ~ 500 * (10 / Lux)^0.7 in kOhms (approx CdS photoresistor)
  // Dark (~1 lux) -> 500-1000 kOhms, 300 lux -> ~6.5 kOhms, 1000 lux -> ~2.8 kOhms
  const rLdrK = Math.max(0.4, Math.min(1000, 500 / Math.pow(Math.max(0.5, lux), 0.72)));
  const rFixedK = 10.0;

  let vAo = 0;
  if (topo === 'ldr_gnd') {
    // V_AO = 3.3 * (R_ldr / (R_fixed + R_ldr))
    vAo = 3.3 * (rLdrK / (rFixedK + rLdrK));
  } else {
    // V_AO = 3.3 * (R_fixed / (R_fixed + rLdrK))
    vAo = 3.3 * (rFixedK / (rFixedK + rLdrK));
  }

  const adcVal = Math.round((vAo / 3.3) * 4095);
  const vThresh = 3.3 * (threshPct / 100.0);
  // LM393 inverts output: if V_AO > V_Thresh -> DO LOW
  const doLogicHigh = vAo < vThresh;

  ldrPhysState.lux = lux;
  ldrPhysState.rLdrK = rLdrK;
  ldrPhysState.topology = topo;
  ldrPhysState.rFixedK = rFixedK;
  ldrPhysState.vAo = vAo;
  ldrPhysState.adcVal = adcVal;
  ldrPhysState.threshPct = threshPct;
  ldrPhysState.vThresh = vThresh;
  ldrPhysState.doLogicHigh = doLogicHigh;

  let luxDesc = 'แสงปกติ';
  if (lux < 10) luxDesc = '🌙 มืดมิด (กลางคืน)';
  else if (lux < 100) luxDesc = '🛋️ ห้องสลัว';
  else if (lux < 500) luxDesc = '💡 โต๊ะทำงาน';
  else luxDesc = '☀️ กลางแดดจ้า';

  document.getElementById('lbl-ldr-lux').textContent = `${Math.round(lux)} Lux (${luxDesc})`;
  document.getElementById('lbl-ldr-thresh').textContent = `Threshold ${threshPct.toFixed(0)}% (${vThresh.toFixed(2)} V)`;
  document.getElementById('badge-phys-volt').textContent = `V_AO = ${vAo.toFixed(2)} V`;
  document.getElementById('badge-phys-raw').textContent = `ADC = ${adcVal} / 4095`;

  const tBar = document.getElementById('phys-telemetry-bar');
  if (tBar && currentSensorPhysMode === 'ldr') {
    tBar.innerHTML = `
      <div class="telemetry-chip">
        <span class="chip-label">ความเข้มแสง (Illuminance)</span>
        <span class="chip-value" style="color:#facc15;">${Math.round(lux)} Lux</span>
      </div>
      <div class="telemetry-chip">
        <span class="chip-label">ความต้านทาน R_LDR</span>
        <span class="chip-value">${rLdrK < 10 ? rLdrK.toFixed(2) + ' kΩ' : Math.round(rLdrK) + ' kΩ'}</span>
      </div>
      <div class="telemetry-chip">
        <span class="chip-label">แรงดันแอนะล็อกขา AO</span>
        <span class="chip-value" style="color:var(--accent-cyan);">${vAo.toFixed(2)} V (${adcVal})</span>
      </div>
      <div class="telemetry-chip">
        <span class="chip-label">สถานะดิจิทัลขา DO</span>
        <span class="chip-value" style="color:${doLogicHigh ? '#10b981' : '#f43f5e'};font-size:0.95rem;">${doLogicHigh ? 'HIGH (ไฟดับ)' : 'LOW (ไฟติด)'}</span>
      </div>
    `;
  }

  const solverEl = document.getElementById('ldr-solver-box');
  if (solverEl) {
    solverEl.innerHTML = `
      <div class="solver-box">
        <div class="solver-header">
          <span>วิเคราะห์วงจร LDR Divider &amp; ตัวเปรียบเทียบ LM393 Comparator</span>
          <span class="badge ${doLogicHigh ? 'badge-green' : 'badge-amber'}">DO Output: ${doLogicHigh ? 'HIGH (1)' : 'LOW (0)'}</span>
        </div>
        <div class="solver-steps">
          • ความเข้มแสง: <strong>${Math.round(lux)} Lux</strong> → ความต้านทาน LDR: <strong>R<sub>LDR</sub> = ${rLdrK.toFixed(2)} kΩ</strong> (มืดความต้านทานสูง แสงมากความต้านทานต่ำ)<br>
          • แรงดันที่ขา AO (Analog Out): <strong>V<sub>AO</sub> = 3.3V × [${rLdrK.toFixed(1)}k / (${rFixedK}k + ${rLdrK.toFixed(1)}k)] = <span style="color:#38bdf8;">${vAo.toFixed(3)} V</span></strong><br>
          • ค่าอ่าน ADC 12-bit (GPIO 36): <strong>analogRead(36) = <span style="color:#facc15;">${adcVal}</span></strong> | ขา DO: <strong>digitalRead(34) = ${doLogicHigh ? 'HIGH' : 'LOW'}</strong>
        </div>
      </div>`;
  }
}

function setLdrLux(val) {
  const slider = document.getElementById('slider-ldr-lux');
  if (slider) slider.value = val;
  updateLdrPhysics();
  playLabSound('tick');
}

/* --- Sensor 3: Capacitive Soil Moisture Physics --- */
function updateSoilPhysics() {
  const moisturePct = parseFloat(document.getElementById('slider-soil-pct')?.value || '35');
  const dryVal = parseInt(document.getElementById('input-dry-val')?.value || '3500', 10);
  const wetVal = parseInt(document.getElementById('input-wet-val')?.value || '1450', 10);

  // Inverted mapping: 0% moisture -> dryVal (high voltage ~2.82V), 100% moisture -> wetVal (~1.17V)
  const rawAdc = Math.round(dryVal - (moisturePct / 100.0) * (dryVal - wetVal));
  const vAo = (rawAdc / 4095.0) * 3.3;

  soilPhysState.moisturePct = moisturePct;
  soilPhysState.dryVal = dryVal;
  soilPhysState.wetVal = wetVal;
  soilPhysState.rawAdc = rawAdc;
  soilPhysState.vAo = vAo;

  let desc = 'ดินชื้นพอดี';
  if (moisturePct < 15) desc = '🌵 แห้งแล้งจัด (พืชเหี่ยวเฉา)';
  else if (moisturePct < 35) desc = '🪴 ดินเริ่มแห้ง (ต้องการน้ำ)';
  else if (moisturePct <= 75) desc = '🌱 ดินชุ่มชื้นเหมาะสม';
  else desc = '💧 ชุ่มน้ำเต็มที่ / น้ำท่วมขัง';

  document.getElementById('lbl-soil-pct').textContent = `${moisturePct.toFixed(1)} % (${desc})`;
  document.getElementById('lbl-soil-calib').textContent = `Dry: ${dryVal} | Wet: ${wetVal}`;
  document.getElementById('badge-phys-volt').textContent = `V_soil = ${vAo.toFixed(2)} V`;
  document.getElementById('badge-phys-raw').textContent = `ADC = ${rawAdc} / 4095`;

  const tBar = document.getElementById('phys-telemetry-bar');
  if (tBar && currentSensorPhysMode === 'soil') {
    tBar.innerHTML = `
      <div class="telemetry-chip">
        <span class="chip-label">ความชื้นดินจริง (Moisture)</span>
        <span class="chip-value" style="color:#34d399;">${moisturePct.toFixed(1)} %</span>
      </div>
      <div class="telemetry-chip">
        <span class="chip-label">ค่าดิจิทัลดิบ (Raw ADC)</span>
        <span class="chip-value" style="color:var(--accent-amber);">${rawAdc}</span>
      </div>
      <div class="telemetry-chip">
        <span class="chip-label">แรงดันแอนะล็อกขาออก</span>
        <span class="chip-value" style="color:var(--accent-cyan);">${vAo.toFixed(2)} V</span>
      </div>
      <div class="telemetry-chip">
        <span class="chip-label">สูตร Calibrated Map</span>
        <span class="chip-value" style="font-size:0.85rem;color:#fff;">map(raw, ${dryVal}, ${wetVal}, 0, 100)</span>
      </div>
    `;
  }

  const solverEl = document.getElementById('soil-solver-box');
  if (solverEl) {
    solverEl.innerHTML = `
      <div class="solver-box">
        <div class="solver-header">
          <span>สมการแปลงค่าความชื้นแบบผกผัน (Inverted Linear Calibration)</span>
          <span class="badge badge-green">Capacitive Sensing v1.2</span>
        </div>
        <div class="solver-steps">
          • น้ำมีค่าไดอิเล็กทริกสูง (κ ≈ 80) เทียบกับอากาศ (κ ≈ 1) → เมื่อดินเปียก ความจุไฟฟ้า C สูง → แรงดันเอาต์พุตลดต่ำลง<br>
          • ค่าอ่านในอากาศ (แห้งสุด): <strong>DRY_VAL = ${dryVal}</strong> | ค่าอ่านในน้ำ (เปียกสุด): <strong>WET_VAL = ${wetVal}</strong><br>
          • ค่า ADC ที่อ่านได้ขณะนี้: <strong>analogRead(36) = <span style="color:#facc15;">${rawAdc}</span> (${vAo.toFixed(2)}V)</strong><br>
          • คำนวณเป็นเปอร์เซ็นต์: <strong>moisturePct = map(${rawAdc}, ${dryVal}, ${wetVal}, 0, 100) = <span style="color:#34d399;">${moisturePct.toFixed(1)}%</span></strong>
        </div>
      </div>`;
  }
}

function setSoilPct(val) {
  const slider = document.getElementById('slider-soil-pct');
  if (slider) slider.value = val;
  updateSoilPhysics();
  playLabSound('tick');
}

/* =========================================================================
   CANVAS DRAWING ROUTINES FOR TAB 1 (POTENTIOMETER / LDR / SOIL)
   ========================================================================= */
function drawSensorPhysicsCanvas() {
  const canvas = document.getElementById('canvas-sensor-physics');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  // Background Grid
  ctx.strokeStyle = 'rgba(148,163,184,0.06)';
  ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 25) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let y = 0; y < H; y += 25) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  if (currentSensorPhysMode === 'pot') {
    drawPotentiometerGraphic(ctx, W, H);
  } else if (currentSensorPhysMode === 'ldr') {
    drawLdrSensorGraphic(ctx, W, H);
  } else if (currentSensorPhysMode === 'soil') {
    drawSoilMoistureGraphic(ctx, W, H);
  }
}

/* --- Canvas 1: Potentiometer --- */
function drawPotentiometerGraphic(ctx, W, H) {
  const cx = 195, cy = 195, rTrack = 95;
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(35, 30, 320, 360, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 13px "Chakra Petch", sans-serif';
  ctx.fillText(`โครงสร้างภายใน Potentiometer (B${potPhysState.rTotalK}K)`, 55, 56);

  const startRad = (135 * Math.PI) / 180;
  const endRad = (405 * Math.PI) / 180;
  const wiperRad = ((135 + (potPhysState.pct / 100) * 270) * Math.PI) / 180;

  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 22;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy, rTrack, startRad, endRad);
  ctx.stroke();

  // R2 Segment
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.arc(cx, cy, rTrack, startRad, wiperRad);
  ctx.stroke();

  // R1 Segment
  ctx.strokeStyle = '#ea580c';
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.arc(cx, cy, rTrack, wiperRad, endRad);
  ctx.stroke();

  // Wiper Arm
  const wx = cx + Math.cos(wiperRad) * (rTrack - 2);
  const wy = cy + Math.sin(wiperRad) * (rTrack - 2);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(wx, wy);
  ctx.stroke();

  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(wx, wy, 7, 0, Math.PI * 2);
  ctx.fill();

  // Center Knob
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 12px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`${potPhysState.pct.toFixed(0)}%`, cx, cy + 4);

  // 3 Pins
  const pin1X = 115, pin2X = 195, pin3X = 275;
  ctx.fillStyle = '#94a3b8'; ctx.fillRect(pin1X - 6, 290, 12, 50);
  ctx.fillText('1: GND', pin1X, 360);
  ctx.fillStyle = '#facc15'; ctx.fillRect(pin2X - 6, 290, 12, 50);
  ctx.fillText('2: Wiper', pin2X, 360);
  ctx.fillStyle = '#ef4444'; ctx.fillRect(pin3X - 6, 290, 12, 50);
  ctx.fillText('3: 3V3', pin3X, 360);

  ctx.textAlign = 'left';
  // Connecting Wire from Wiper to ADC Box
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(pin2X, 315);
  ctx.lineTo(395, 315);
  ctx.lineTo(395, 155);
  ctx.lineTo(430, 155);
  ctx.stroke();

  // Draw ESP32 ADC Box on the right
  drawEsp32AdcSideBox(ctx, potPhysState.vIdeal, potPhysState.adcVal, potPhysState.maxCount, potPhysState.nonLinear);
}

/* --- Canvas 2: LDR Photoresistor Module Graphic --- */
function drawLdrSensorGraphic(ctx, W, H) {
  // LDR Module Board (Left Side)
  const mx = 45, my = 35, mw = 320, mh = 355;
  ctx.fillStyle = '#064e3b'; // PCB Green
  ctx.strokeStyle = '#059669';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(mx, my, mw, mh, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#6ee7b7';
  ctx.font = 'bold 13px "Chakra Petch", sans-serif';
  ctx.fillText('โมดูลเซ็นเซอร์แสง LDR (LM393 Photoresistor)', mx + 16, my + 26);

  // LDR Head at top
  const lx = mx + 60, ly = my + 75;
  ctx.fillStyle = '#b45309';
  ctx.beginPath();
  ctx.arc(lx, ly, 22, 0, Math.PI * 2);
  ctx.fill();
  // Wavy track on LDR face
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(lx - 12, ly - 8);
  ctx.lineTo(lx - 4, ly + 8);
  ctx.lineTo(lx + 4, ly - 8);
  ctx.lineTo(lx + 12, ly + 8);
  ctx.stroke();

  // Incoming photon light rays
  const rayAlpha = Math.min(1, ldrPhysState.lux / 500);
  ctx.strokeStyle = `rgba(250, 204, 21, ${rayAlpha})`;
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(lx - 45, ly - 35 + i * 16);
    ctx.lineTo(lx - 25, ly - 15 + i * 16);
    ctx.stroke();
  }
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 11px "JetBrains Mono", monospace';
  ctx.fillText(`${Math.round(ldrPhysState.lux)} Lux`, lx - 18, ly + 36);

  // Blue Multi-turn Trimpot for Threshold
  const tx = mx + 205, ty = my + 60;
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(tx, ty, 58, 52);
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.arc(tx + 29, ty + 26, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(tx + 18, ty + 26); ctx.lineTo(tx + 40, ty + 26);
  ctx.stroke();
  ctx.fillStyle = '#94a3b8';
  ctx.font = '10px "Sarabun", sans-serif';
  ctx.fillText('Trimpot 10k', tx + 2, ty + 66);

  // LM393 Dual Comparator IC
  const icx = mx + 115, icy = my + 155;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(icx, icy, 85, 45);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 11px "JetBrains Mono", monospace';
  ctx.fillText('LM393', icx + 22, icy + 26);

  // Status LEDs on Module
  // 1. Power LED (Red)
  ctx.fillStyle = '#ef4444';
  ctx.beginPath(); ctx.arc(mx + 85, my + 235, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#94a3b8'; ctx.font = '10px "Sarabun", sans-serif'; ctx.fillText('PWR (Red)', mx + 60, my + 256);

  // 2. DO Output Indicator LED (Green)
  const doLedLit = !ldrPhysState.doLogicHigh; // Low triggers LED ON
  ctx.save();
  if (doLedLit) {
    ctx.shadowColor = '#10b981';
    ctx.shadowBlur = 18;
  }
  ctx.fillStyle = doLedLit ? '#10b981' : '#334155';
  ctx.beginPath(); ctx.arc(mx + 225, my + 235, 7, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = doLedLit ? '#6ee7b7' : '#94a3b8';
  ctx.fillText('DO Trigger', mx + 198, my + 256);

  // 4 Pin Header at bottom of module
  const pins = [
    { name: 'VCC (3.3V)', color: '#ef4444', x: mx + 45 },
    { name: 'GND', color: '#94a3b8', x: mx + 115 },
    { name: 'DO', color: '#a855f7', x: mx + 185 },
    { name: 'AO (Analog)', color: '#38bdf8', x: mx + 255 }
  ];
  pins.forEach(p => {
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - 5, my + mh - 45, 10, 30);
    ctx.font = 'bold 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(p.name, p.x, my + mh - 5);
  });
  ctx.textAlign = 'left';

  // Wire from AO (Pin 4) to ESP32 Box
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(mx + 255, my + mh - 30);
  ctx.lineTo(395, my + mh - 30);
  ctx.lineTo(395, 155);
  ctx.lineTo(430, 155);
  ctx.stroke();

  // Draw ESP32 ADC Box on the right
  drawEsp32AdcSideBox(ctx, ldrPhysState.vAo, ldrPhysState.adcVal, 4095, false);
}

/* --- Canvas 3: Capacitive Soil Moisture Sensor Graphic --- */
function drawSoilMoistureGraphic(ctx, W, H) {
  // Soil Probe Blade (Left Side)
  const px = 100, py = 40, pw = 160, ph = 345;

  // Upper Electronics section
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(px, py, pw, 100, 10);
  ctx.fill();
  ctx.stroke();

  // 3-Pin Header at top
  const pins = [
    { label: 'VCC', col: '#ef4444', x: px + 35 },
    { label: 'GND', col: '#94a3b8', x: px + 80 },
    { label: 'AOUT', col: '#34d399', x: px + 125 }
  ];
  pins.forEach(p => {
    ctx.fillStyle = p.col;
    ctx.fillRect(p.x - 4, py - 18, 8, 20);
    ctx.font = 'bold 9px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(p.label, p.x, py + 14);
  });

  // NE555 Timer Chip & Voltage Regulator
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 45, py + 36, 70, 36);
  ctx.fillStyle = '#34d399';
  ctx.font = 'bold 10px "JetBrains Mono", monospace';
  ctx.fillText('NE555 / TLC555', px + 80, py + 58);
  ctx.textAlign = 'left';

  // White Warning Water Depth Limit Line
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(px - 15, py + 105);
  ctx.lineTo(px + pw + 15, py + 105);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#fda4af';
  ctx.font = 'bold 10px "Sarabun", sans-serif';
  ctx.fillText('⚠️ ห้ามจุ่มน้ำลึกเกินขอบนี้ (Water Limit)', px - 10, py + 122);

  // Lower PCB Blade (Capacitive Sensing Area)
  ctx.fillStyle = '#064e3b';
  ctx.beginPath();
  ctx.moveTo(px + 15, py + 130);
  ctx.lineTo(px + pw - 15, py + 130);
  ctx.lineTo(px + pw - 25, py + ph - 15);
  ctx.lineTo(px + pw / 2, py + ph);
  ctx.lineTo(px + 25, py + ph - 15);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#059669';
  ctx.stroke();

  // Internal Copper Electrodes (Isolated under solder mask)
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(px + 45, py + 150); ctx.lineTo(px + 45, py + ph - 35);
  ctx.moveTo(px + pw - 45, py + 150); ctx.lineTo(px + pw - 45, py + ph - 35);
  ctx.stroke();

  // Moisture Water Level overlay
  const moistH = (soilPhysState.moisturePct / 100.0) * (ph - 160);
  if (moistH > 5) {
    ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
    ctx.fillRect(px + 10, py + ph - moistH, pw - 20, moistH);
  }

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 12px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`ความชื้น: ${soilPhysState.moisturePct.toFixed(0)}%`, px + pw / 2, py + 240);
  ctx.textAlign = 'left';

  // Wire from AOUT to ESP32 Box
  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(px + 125, py - 18);
  ctx.lineTo(px + 125, py - 28);
  ctx.lineTo(395, py - 28);
  ctx.lineTo(395, 155);
  ctx.lineTo(430, 155);
  ctx.stroke();

  // Draw ESP32 ADC Box on the right
  drawEsp32AdcSideBox(ctx, soilPhysState.vAo, soilPhysState.rawAdc, 4095, false);
}

/* --- Common Right Side: ESP32 SAR ADC & Transfer Curve Box --- */
function drawEsp32AdcSideBox(ctx, vInput, adcVal, maxCount, nonLinear) {
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = 'rgba(56,189,248,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(430, 30, 300, 360, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 13px "Chakra Petch", sans-serif';
  ctx.fillText('ESP32 ADC1_CH0 (GPIO 36 / VP)', 450, 56);

  // Meter display
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.roundRect(450, 75, 260, 60, 8);
  ctx.fill();

  ctx.fillStyle = '#94a3b8';
  ctx.font = '11px "Sarabun", sans-serif';
  ctx.fillText('แรงดันแอนะล็อกขาเข้า (Analog Input Voltage):', 462, 95);
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 20px "JetBrains Mono", monospace';
  ctx.fillText(`${vInput.toFixed(2)} V / 3.30 V`, 462, 122);

  // Graph of Transfer Curve
  const gx = 465, gy = 158, gw = 230, gh = 135;
  ctx.fillStyle = '#020617';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(gx, gy, gw, gh, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#94a3b8';
  ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText(`ADC (${maxCount})`, gx + 6, gy + 14);
  ctx.fillText('0V', gx + 6, gy + gh - 6);
  ctx.fillText('3.3V', gx + gw - 30, gy + gh - 6);

  // Dashed ideal line
  ctx.strokeStyle = 'rgba(148,163,184,0.3)';
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(gx + 20, gy + gh - 18);
  ctx.lineTo(gx + gw - 15, gy + 18);
  ctx.stroke();
  ctx.setLineDash([]);

  // Transfer curve
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  for (let i = 0; i <= 60; i++) {
    const v = (i / 60) * 3.3;
    const c = computeEsp32AdcCount(v, maxCount, nonLinear);
    const px = gx + 20 + (v / 3.3) * (gw - 35);
    const py = (gy + gh - 18) - (c / maxCount) * (gh - 36);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Operating dot
  const opX = gx + 20 + (vInput / 3.3) * (gw - 35);
  const opY = (gy + gh - 18) - (adcVal / maxCount) * (gh - 36);
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(opX, opY, 6, 0, Math.PI * 2);
  ctx.fill();

  // Bottom digital output box
  ctx.fillStyle = 'rgba(16,185,129,0.12)';
  ctx.strokeStyle = 'rgba(16,185,129,0.4)';
  ctx.beginPath();
  ctx.roundRect(450, 315, 260, 56, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#6ee7b7';
  ctx.font = 'bold 12px "JetBrains Mono", monospace';
  ctx.fillText(`analogRead(36) = ${adcVal}`, 464, 337);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '11px "JetBrains Mono", monospace';
  ctx.fillText(`BIN: ${adcVal.toString(2).padStart(12, '0')}`, 464, 357);
}

/* =========================================================================
   4. TAB 2: REAL-TIME 60 FPS OSCILLOSCOPE, MOVING AVG & HYSTERESIS
   ========================================================================= */
const PLOT_BUF_LEN = 220;
let plotSource = 'pot'; // 'pot' | 'ldr' | 'soil'

const analogPlotState = {
  paused: false,
  autoSweep: false,
  sweepPhase: 0,
  inputPct: 50.0,
  noiseLsb: 40,
  filterN: 8,
  useHysteresis: true,
  rawAdc: 2048,
  filtAdc: 2048,
  pwmDuty: 128,
  relayOn: false,
  relayToggleCount: 0,
  recentSamples: [],
  bufRaw: new Array(PLOT_BUF_LEN).fill(2048),
  bufFilt: new Array(PLOT_BUF_LEN).fill(2048),
  bufPwm: new Array(PLOT_BUF_LEN).fill(128),
  bufRelay: new Array(PLOT_BUF_LEN).fill(0)
};

function setPlotterSource(src) {
  plotSource = src;
  ['pot', 'ldr', 'soil'].forEach(s => {
    const btn = document.getElementById(`btn-plot-${s}`);
    if (btn) btn.classList.toggle('active', s === src);
  });

  const titleEl = document.getElementById('lbl-plot-input-title');
  const presetsBar = document.getElementById('plotter-presets-bar');
  const chipRawLbl = document.getElementById('chip-raw-lbl');
  const chipPwmLbl = document.getElementById('chip-pwm-lbl');
  const chipActLbl = document.getElementById('chip-actuator-lbl');

  if (src === 'pot') {
    if (titleEl) titleEl.textContent = '1. หมุนปรับค่า Potentiometer ทดสอบบนกราฟ (0–100%):';
    if (chipRawLbl) chipRawLbl.innerHTML = '<i class="fa-solid fa-sliders" style="color:#facc15;"></i> CH1: Raw ADC (GPIO 36)';
    if (chipPwmLbl) chipPwmLbl.innerHTML = '<i class="fa-solid fa-sun" style="color:#c084fc;"></i> LED Dimmer PWM (GPIO 18)';
    if (chipActLbl) chipActLbl.innerHTML = '<i class="fa-solid fa-bolt" style="color:#10b981;"></i> Relay Out (GPIO 23)';
    if (presetsBar) {
      presetsBar.innerHTML = `
        <span style="font-size:0.78rem;color:var(--text-muted);align-self:center;">จำลองเหตุการณ์:</span>
        <button class="filter-btn" onclick="applyPlotPreset(25)">🔉 หมุนต่ำ (25%)</button>
        <button class="filter-btn" onclick="applyPlotPreset(82)">🔥 หมุนสูงเกินเกณฑ์ (82% Relay ON)</button>
        <button class="filter-btn" onclick="applyPlotPreset(65)">⚖️ ทดสอบช่วง Hysteresis (65%)</button>
        <button class="filter-btn" onclick="applyPlotPreset('sweep')">🌊 กวาดขึ้น-ลงอัตโนมัติ (Auto Sweep)</button>
      `;
    }
  } else if (src === 'ldr') {
    if (titleEl) titleEl.textContent = '1. ปรับระดับความสว่างแสงตกกระทบ LDR (0–100%):';
    if (chipRawLbl) chipRawLbl.innerHTML = '<i class="fa-solid fa-sun" style="color:#facc15;"></i> CH1: LDR Light ADC (GPIO 36)';
    if (chipPwmLbl) chipPwmLbl.innerHTML = '<i class="fa-solid fa-lightbulb" style="color:#c084fc;"></i> ไฟถนนหรี่แสง PWM (GPIO 18)';
    if (chipActLbl) chipActLbl.innerHTML = '<i class="fa-solid fa-bolt" style="color:#10b981;"></i> ไฟสปอร์ตไลท์ส่องสว่าง (GPIO 23)';
    if (presetsBar) {
      presetsBar.innerHTML = `
        <span style="font-size:0.78rem;color:var(--text-muted);align-self:center;">จำลองเหตุการณ์ LDR:</span>
        <button class="filter-btn" onclick="applyPlotPreset(90)">☀️ กลางวันแดดจ้า (ไฟปิด)</button>
        <button class="filter-btn" onclick="applyPlotPreset(50)">⛅ แสงร่มรื่นยามเย็น</button>
        <button class="filter-btn" onclick="applyPlotPreset(15)">🌙 มืดค่ำสนิท (ไฟถนนเปิดเต็มที่)</button>
        <button class="filter-btn" onclick="applyPlotPreset('sweep')">🌅 จำลองพระอาทิตย์ขึ้น-ตก</button>
      `;
    }
  } else if (src === 'soil') {
    if (titleEl) titleEl.textContent = '1. ปรับระดับความชื้นในดินจริง (0–100%):';
    if (chipRawLbl) chipRawLbl.innerHTML = '<i class="fa-solid fa-seedling" style="color:#facc15;"></i> CH1: Soil Raw ADC (GPIO 36)';
    if (chipPwmLbl) chipPwmLbl.innerHTML = '<i class="fa-solid fa-fan" style="color:#c084fc;"></i> มอเตอร์พัดลมระบาย (GPIO 18)';
    if (chipActLbl) chipActLbl.innerHTML = '<i class="fa-solid fa-faucet" style="color:#10b981;"></i> ปั๊มน้ำรดต้นไม้ (GPIO 23)';
    if (presetsBar) {
      presetsBar.innerHTML = `
        <span style="font-size:0.78rem;color:var(--text-muted);align-self:center;">จำลองเหตุการณ์ Soil:</span>
        <button class="filter-btn" onclick="applyPlotPreset(18)">🌵 ดินแห้งแล้ง (ปั๊มน้ำเริ่มทำงาน)</button>
        <button class="filter-btn" onclick="applyPlotPreset(55)">🪴 ดินชื้นพอดี (ปั๊มน้ำยังทำงาน)</button>
        <button class="filter-btn" onclick="applyPlotPreset(80)">💧 ดินชุ่มฉ่ำ (ปั๊มน้ำหยุดทำงาน)</button>
        <button class="filter-btn" onclick="applyPlotPreset('sweep')">🌧️ รดน้ำจนชุ่มแล้วค่อยๆ แห้ง</button>
      `;
    }
  }

  updatePlotterSolverBox();
  playLabSound('tick');
}

function onPlotInputSlider(val) {
  analogPlotState.autoSweep = false;
  analogPlotState.inputPct = parseFloat(val);
  const v = (analogPlotState.inputPct / 100) * 3.3;
  const lbl = document.getElementById('lbl-plot-input-val');
  if (lbl) lbl.textContent = `${analogPlotState.inputPct.toFixed(1)} % (${v.toFixed(2)} V)`;
  updatePlotterSolverBox();
}

function updatePlotterConfig() {
  analogPlotState.noiseLsb = parseInt(document.getElementById('slider-noise-lsb')?.value || '40', 10);
  analogPlotState.filterN = parseInt(document.getElementById('slider-filter-n')?.value || '8', 10);
  analogPlotState.useHysteresis = !!document.getElementById('chk-hysteresis')?.checked;

  document.getElementById('lbl-noise-lsb').textContent = `±${analogPlotState.noiseLsb} LSB`;
  document.getElementById('lbl-filter-n').textContent = `N = ${analogPlotState.filterN} ตัวอย่าง`;
  updatePlotterSolverBox();
}

function updatePlotterSolverBox() {
  const box = document.getElementById('analog-plotter-solver');
  if (!box) return;
  const hystBadge = analogPlotState.useHysteresis
    ? '<span class="badge badge-green">เปิด Hysteresis (ป้องกันสั่นรัว)</span>'
    : '<span class="badge badge-rose">ปิด Hysteresis (จุดตัดเดียว — เสี่ยงสั่นรัว!)</span>';

  let appNote = '';
  if (plotSource === 'pot') {
    appNote = `แอปพลิเคชัน: <strong>หรี่แสง LED & ตัดต่อรีเลย์</strong> (เกณฑ์เปิด ≥ 70%, ปิด ≤ 60%)`;
  } else if (plotSource === 'ldr') {
    appNote = `แอปพลิเคชัน: <strong>ไฟถนนอัตโนมัติ</strong> (เปิดเมื่อมืด ≤ 35%, ปิดเมื่อสว่าง ≥ 50%)`;
  } else if (plotSource === 'soil') {
    appNote = `แอปพลิเคชัน: <strong>ปั๊มรดน้ำอัตโนมัติ</strong> (เปิดปั๊มเมื่อดินแห้ง ≤ 30%, ปิดเมื่อดินชุ่ม ≥ 65%)`;
  }

  box.innerHTML = `
    <div class="solver-box">
      <div class="solver-header">
        <span>วิเคราะห์ตัวกรองเฉลี่ยเคลื่อนที่ (Moving Average) &amp; Hysteresis</span>
        ${hystBadge}
      </div>
      <div class="solver-steps">
        • ${appNote}<br>
        • สัญญาณดิบ: <strong>Raw = ${analogPlotState.rawAdc}</strong> (Noise: ±${analogPlotState.noiseLsb} LSB)<br>
        • หลังกรอง: <strong>Filtered = ${analogPlotState.filtAdc} (${((analogPlotState.filtAdc / 4095) * 100).toFixed(1)}%)</strong><br>
        • PWM เอาต์พุต: <strong>Duty = ${analogPlotState.pwmDuty} / 255</strong> | รีเลย์เอาต์พุต: <strong>${analogPlotState.relayOn ? 'ON (HIGH)' : 'OFF (LOW)'}</strong>
      </div>
    </div>`;
}

function applyPlotPreset(val) {
  if (val === 'sweep') {
    analogPlotState.autoSweep = true;
  } else {
    analogPlotState.autoSweep = false;
    const slider = document.getElementById('slider-plot-input');
    if (slider) slider.value = val;
    onPlotInputSlider(val);
  }
  playLabSound('tick');
}

function togglePlotterPause() {
  analogPlotState.paused = !analogPlotState.paused;
  const btn = document.getElementById('btn-pause-plotter');
  if (btn) {
    btn.innerHTML = analogPlotState.paused
      ? '<i class="fa-solid fa-play"></i> <span>เล่นกราฟต่อ</span>'
      : '<i class="fa-solid fa-pause"></i> <span>หยุดกราฟชั่วคราว</span>';
  }
}

function clearPlotterData() {
  analogPlotState.bufRaw.fill(analogPlotState.rawAdc);
  analogPlotState.bufFilt.fill(analogPlotState.filtAdc);
  analogPlotState.bufPwm.fill(analogPlotState.pwmDuty);
  analogPlotState.bufRelay.fill(analogPlotState.relayOn ? 1 : 0);
  analogPlotState.relayToggleCount = 0;
  playLabSound('tick');
}

function stepAnalogPlotter() {
  if (analogPlotState.paused) return;

  if (analogPlotState.autoSweep) {
    analogPlotState.sweepPhase += 0.025;
    analogPlotState.inputPct = 50 + 40 * Math.sin(analogPlotState.sweepPhase);
    const slider = document.getElementById('slider-plot-input');
    if (slider) slider.value = analogPlotState.inputPct.toFixed(1);
    const v = (analogPlotState.inputPct / 100) * 3.3;
    const lbl = document.getElementById('lbl-plot-input-val');
    if (lbl) lbl.textContent = `${analogPlotState.inputPct.toFixed(1)} % (${v.toFixed(2)} V)`;
  }

  let baseAdc = 0;
  if (plotSource === 'pot') {
    baseAdc = Math.round((analogPlotState.inputPct / 100.0) * 4095);
  } else if (plotSource === 'ldr') {
    // Light: 0% light -> Dark (ADC 3600), 100% light -> Bright (ADC 400)
    baseAdc = Math.round(3600 - (analogPlotState.inputPct / 100.0) * 3200);
  } else if (plotSource === 'soil') {
    // Soil: 0% moisture -> Dry (ADC 3500), 100% moisture -> Wet (ADC 1450)
    baseAdc = Math.round(3500 - (analogPlotState.inputPct / 100.0) * (3500 - 1450));
  }

  const noise = (Math.random() * 2 - 1) * analogPlotState.noiseLsb;
  const raw = Math.max(0, Math.min(4095, Math.round(baseAdc + noise)));
  analogPlotState.rawAdc = raw;

  // Filter
  analogPlotState.recentSamples.push(raw);
  while (analogPlotState.recentSamples.length > analogPlotState.filterN) {
    analogPlotState.recentSamples.shift();
  }
  const sum = analogPlotState.recentSamples.reduce((a, b) => a + b, 0);
  const filt = Math.round(sum / analogPlotState.recentSamples.length);
  analogPlotState.filtAdc = filt;

  // Compute PWM and Relay logic based on active mode
  const filtPct = (filt / 4095) * 100.0;
  const prevRelay = analogPlotState.relayOn;

  if (plotSource === 'pot') {
    analogPlotState.pwmDuty = Math.round((filt / 4095) * 255);
    if (analogPlotState.useHysteresis) {
      if (!analogPlotState.relayOn && filtPct >= 70.0) analogPlotState.relayOn = true;
      else if (analogPlotState.relayOn && filtPct <= 60.0) analogPlotState.relayOn = false;
    } else {
      analogPlotState.relayOn = filtPct >= 70.0;
    }
  } else if (plotSource === 'ldr') {
    // Invert for street light: darker -> higher PWM duty
    analogPlotState.pwmDuty = Math.round(((4095 - filt) / 4095) * 255);
    // Dark: ADC high -> Turn on street light
    if (analogPlotState.useHysteresis) {
      if (!analogPlotState.relayOn && filt >= 2700) analogPlotState.relayOn = true;
      else if (analogPlotState.relayOn && filt <= 1800) analogPlotState.relayOn = false;
    } else {
      analogPlotState.relayOn = filt >= 2300;
    }
  } else if (plotSource === 'soil') {
    // Soil moisture: 0-100% mapped
    const mPct = Math.max(0, Math.min(100, Math.round(((3500 - filt) / (3500 - 1450)) * 100)));
    analogPlotState.pwmDuty = Math.round((mPct / 100) * 255);
    // Soil dry -> Turn ON water pump
    if (analogPlotState.useHysteresis) {
      if (!analogPlotState.relayOn && mPct <= 30) analogPlotState.relayOn = true;
      else if (analogPlotState.relayOn && mPct >= 65) analogPlotState.relayOn = false;
    } else {
      analogPlotState.relayOn = mPct <= 45;
    }
  }

  if (analogPlotState.relayOn !== prevRelay) {
    analogPlotState.relayToggleCount++;
    playLabSound(analogPlotState.relayOn ? 'relay_on' : 'relay_off');
  }

  // Push buffers
  analogPlotState.bufRaw.push(raw); analogPlotState.bufRaw.shift();
  analogPlotState.bufFilt.push(filt); analogPlotState.bufFilt.shift();
  analogPlotState.bufPwm.push(analogPlotState.pwmDuty); analogPlotState.bufPwm.shift();
  analogPlotState.bufRelay.push(analogPlotState.relayOn ? 1 : 0); analogPlotState.bufRelay.shift();

  // Update Telemetry
  const vRaw = ((raw / 4095) * 3.3).toFixed(2);
  document.getElementById('chip-raw-adc').textContent = `${raw} (${vRaw}V)`;
  document.getElementById('badge-raw-noise').textContent = `Noise: ±${analogPlotState.noiseLsb} LSB`;

  document.getElementById('chip-filt-adc').textContent = `${filt} (${filtPct.toFixed(1)}%)`;
  document.getElementById('badge-filt-win').textContent = `Window N = ${analogPlotState.filterN}`;

  const pwmPct = Math.round((analogPlotState.pwmDuty / 255) * 100);
  document.getElementById('chip-pwm-out').textContent = `Duty: ${analogPlotState.pwmDuty} / 255`;
  document.getElementById('badge-pwm-pct').textContent = `Intensity ${pwmPct}%`;

  const relayChip = document.getElementById('chip-relay-out');
  if (relayChip) {
    relayChip.textContent = analogPlotState.relayOn ? 'ON (HIGH)' : 'OFF (LOW)';
    relayChip.style.color = analogPlotState.relayOn ? '#10b981' : '#94a3b8';
  }

  document.getElementById('chip-deadband').textContent = analogPlotState.useHysteresis ? 'ใช้งานปกติ' : 'ปิดใช้งาน';
  document.getElementById('chip-relay-count').textContent = `${analogPlotState.relayToggleCount} ครั้ง`;
}

function drawAnalogPlotterCanvas() {
  const canvas = document.getElementById('canvas-analog-plotter');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  const padL = 135, padR = 20, topH = 215, topY = 18;
  const plotW = W - padL - padR;

  // Top Analog Scope Frame
  ctx.fillStyle = '#050b16';
  ctx.strokeStyle = 'rgba(148,163,184,0.16)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(padL, topY, plotW, topH, 6);
  ctx.fill();
  ctx.stroke();

  // Scale labels
  const yLevels = [
    { pct: 100, label: '4095 (3.3V)' },
    { pct: 70,  label: '2867 (70%)', color: '#10b981' },
    { pct: 60,  label: '2457 (60%)', color: '#f59e0b' },
    { pct: 0,   label: '0 (0.0V)' }
  ];

  yLevels.forEach(lv => {
    const y = topY + topH - (lv.pct / 100) * topH;
    const isZero = lv.pct === 0;
    ctx.strokeStyle = lv.color ? lv.color : (isZero ? 'rgba(148,163,184,0.55)' : 'rgba(148,163,184,0.18)');
    ctx.lineWidth = isZero ? 1.5 : 1;
    ctx.setLineDash((lv.color || isZero) ? [5, 4] : []);
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(padL + plotW, y);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = lv.color || (isZero ? '#cbd5e1' : '#94a3b8');
    ctx.font = 'bold 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(isZero ? '0 (0.0V GND)' : lv.label, 12, y + 4);
  });

  // Shaded area fill under Filtered Curve down to 0V baseline
  ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
  ctx.beginPath();
  ctx.moveTo(padL, topY + topH);
  for (let i = 0; i < PLOT_BUF_LEN; i++) {
    const x = padL + (i / (PLOT_BUF_LEN - 1)) * plotW;
    const y = topY + topH - (analogPlotState.bufFilt[i] / 4095) * topH;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(padL + plotW, topY + topH);
  ctx.closePath();
  ctx.fill();

  // Plot CH1 Raw (Yellow)
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let i = 0; i < PLOT_BUF_LEN; i++) {
    const x = padL + (i / (PLOT_BUF_LEN - 1)) * plotW;
    const y = topY + topH - (analogPlotState.bufRaw[i] / 4095) * topH;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Plot CH2 Filtered (Cyan, Thick)
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let i = 0; i < PLOT_BUF_LEN; i++) {
    const x = padL + (i / (PLOT_BUF_LEN - 1)) * plotW;
    const y = topY + topH - (analogPlotState.bufFilt[i] / 4095) * topH;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Legend
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 11px "JetBrains Mono", monospace';
  ctx.fillText('— CH1: Raw ADC + Noise', padL + 12, topY + 18);
  ctx.fillStyle = '#38bdf8';
  ctx.fillText(`— CH2: Filtered Moving Avg (N=${analogPlotState.filterN})`, padL + 195, topY + 18);

  // Sub-track 1: PWM Duty (GPIO 18)
  const pwmY = 248, pwmH = 46;
  const pwmYHigh = pwmY + 6, pwmYLow = pwmY + pwmH - 6;
  ctx.fillStyle = '#050b16';
  ctx.strokeStyle = 'rgba(148,163,184,0.16)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.roundRect(padL, pwmY, plotW, pwmH, 5); ctx.fill(); ctx.stroke();

  // PWM Reference Lines (255 & 0)
  ctx.strokeStyle = 'rgba(148,163,184,0.18)';
  ctx.setLineDash([2, 4]);
  ctx.beginPath(); ctx.moveTo(padL, pwmYHigh); ctx.lineTo(padL + plotW, pwmYHigh); ctx.stroke();
  ctx.strokeStyle = 'rgba(148,163,184,0.5)';
  ctx.setLineDash([5, 4]);
  ctx.beginPath(); ctx.moveTo(padL, pwmYLow); ctx.lineTo(padL + plotW, pwmYLow); ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#c084fc';
  ctx.font = 'bold 11px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('PWM Out (GPIO 18)', 12, pwmY + 20);
  ctx.fillStyle = '#64748b';
  ctx.font = '10px "Sarabun", sans-serif';
  ctx.fillText('8-bit (0–255)', 12, pwmY + 35);

  // Axis scale labels 255 / 0
  ctx.font = 'bold 9px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('255', padL - 6, pwmYHigh + 3);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText('0', padL - 6, pwmYLow + 3);
  ctx.textAlign = 'left';

  // PWM Shaded Fill
  ctx.fillStyle = 'rgba(192, 132, 252, 0.14)';
  ctx.beginPath();
  ctx.moveTo(padL, pwmYLow);
  for (let i = 0; i < PLOT_BUF_LEN; i++) {
    const x = padL + (i / (PLOT_BUF_LEN - 1)) * plotW;
    const y = pwmYLow - (analogPlotState.bufPwm[i] / 255) * (pwmYLow - pwmYHigh);
    ctx.lineTo(x, y);
  }
  ctx.lineTo(padL + plotW, pwmYLow);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#c084fc';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < PLOT_BUF_LEN; i++) {
    const x = padL + (i / (PLOT_BUF_LEN - 1)) * plotW;
    const y = pwmYLow - (analogPlotState.bufPwm[i] / 255) * (pwmYLow - pwmYHigh);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Sub-track 2: Relay Switch Output (GPIO 23)
  const relY = 306, relH = 48;
  const relYHigh = relY + 10, relYLow = relY + relH - 10;
  const latestRel = analogPlotState.bufRelay[PLOT_BUF_LEN - 1] || 0;
  ctx.fillStyle = '#050b16';
  ctx.strokeStyle = 'rgba(148,163,184,0.16)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.roundRect(padL, relY, plotW, relH, 5); ctx.fill(); ctx.stroke();

  // Relay Reference Lines (1 & 0V)
  ctx.strokeStyle = 'rgba(148,163,184,0.18)';
  ctx.setLineDash([2, 4]);
  ctx.beginPath(); ctx.moveTo(padL, relYHigh); ctx.lineTo(padL + plotW, relYHigh); ctx.stroke();
  ctx.strokeStyle = 'rgba(148,163,184,0.5)';
  ctx.setLineDash([5, 4]);
  ctx.beginPath(); ctx.moveTo(padL, relYLow); ctx.lineTo(padL + plotW, relYLow); ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#10b981';
  ctx.font = 'bold 11px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('Relay (GPIO 23)', 12, relY + 20);
  ctx.fillStyle = latestRel ? '#10b981' : '#64748b';
  ctx.font = 'bold 9.5px "JetBrains Mono", monospace';
  ctx.fillText(latestRel ? '● ON  (HIGH=1)' : '○ OFF (LOW=0)', 12, relY + 36);

  // Axis scale labels 1 / 0V
  ctx.font = 'bold 9px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('1', padL - 6, relYHigh + 3);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText('0V', padL - 6, relYLow + 3);
  ctx.textAlign = 'left';

  // Relay Shaded Fill
  ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
  ctx.beginPath();
  ctx.moveTo(padL, relYLow);
  for (let i = 0; i < PLOT_BUF_LEN; i++) {
    const x = padL + (i / (PLOT_BUF_LEN - 1)) * plotW;
    const val = analogPlotState.bufRelay[i];
    const y = val ? relYHigh : relYLow;
    if (i === 0) ctx.lineTo(x, y);
    else {
      const prevVal = analogPlotState.bufRelay[i - 1];
      const prevY = prevVal ? relYHigh : relYLow;
      if (prevY !== y) ctx.lineTo(x, prevY);
      ctx.lineTo(x, y);
    }
  }
  ctx.lineTo(padL + plotW, relYLow);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  for (let i = 0; i < PLOT_BUF_LEN; i++) {
    const x = padL + (i / (PLOT_BUF_LEN - 1)) * plotW;
    const val = analogPlotState.bufRelay[i];
    const y = val ? relYHigh : relYLow;
    if (i === 0) ctx.moveTo(x, y);
    else {
      const prevVal = analogPlotState.bufRelay[i - 1];
      const prevY = prevVal ? relYHigh : relYLow;
      if (prevY !== y) ctx.lineTo(x, prevY);
      ctx.lineTo(x, y);
    }
  }
  ctx.stroke();
}

/* =========================================================================
   5. TAB 3: WOKWI ON VS CODE INTERACTIVE BOARD & CODE EXERCISES
   ========================================================================= */
const wokwiSimState = {
  potPct: 50.0,
  potAdc: 2048,
  ldrLux: 300,
  ldrAdc: 1650,
  soilPct: 35.0,
  soilAdc: 2783,
  activeComponent: 'pot', // 'pot' | 'ldr'
  dragging: false,
  knobCx: 135,
  knobCy: 165,
  knobR: 44
};

function initWokwiBoardEvents() {
  const canvas = document.getElementById('canvas-wokwi-pot');
  if (!canvas) return;

  function handlePointer(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const mx = (e.clientX - rect.left) * scaleX;
    const my = (e.clientY - rect.top) * scaleY;

    // Check if clicked near Potentiometer Knob
    const dx = mx - wokwiSimState.knobCx;
    const dy = my - wokwiSimState.knobCy;
    const dist = Math.hypot(dx, dy);

    if (e.type === 'mousedown' && dist <= wokwiSimState.knobR + 25) {
      wokwiSimState.dragging = true;
    }

    if (wokwiSimState.dragging || (e.type === 'mousedown' && dist <= wokwiSimState.knobR + 25)) {
      let deg = (Math.atan2(dy, dx) * 180) / Math.PI;
      if (deg < 0) deg += 360;
      let rel = deg - 135;
      if (rel < 0) rel += 360;
      if (rel > 270) rel = rel > 315 ? 0 : 270;
      const pct = (rel / 270) * 100;
      updateWokwiSimFromPot(pct);
    }
  }

  canvas.addEventListener('mousedown', handlePointer);
  window.addEventListener('mousemove', e => {
    if (wokwiSimState.dragging) handlePointer(e);
  });
  window.addEventListener('mouseup', () => {
    wokwiSimState.dragging = false;
  });
}

function updateWokwiSimFromPot(pct) {
  wokwiSimState.potPct = Math.max(0, Math.min(100, pct));
  wokwiSimState.potAdc = Math.round((wokwiSimState.potPct / 100) * 4095);
  const pwm = Math.round((wokwiSimState.potAdc / 4095) * 255);
  const relay = wokwiSimState.potPct >= 70;

  const sumEl = document.getElementById('wokwi-pot-summary');
  if (sumEl) sumEl.textContent = `ADC: ${wokwiSimState.potAdc} | PWM: ${pwm} | Relay: ${relay ? 'ON' : 'OFF'}`;

  const logEl = document.getElementById('wokwi-serial-log');
  if (logEl) {
    const v = ((wokwiSimState.potAdc / 4095) * 3.3).toFixed(2);
    logEl.innerHTML =
      `<div>[ESP32] PotRaw:${wokwiSimState.potAdc} (${v}V) | Pct:${wokwiSimState.potPct.toFixed(1)}% | PWM:${pwm} | Relay:${relay ? 'ON' : 'OFF'}</div>` +
      logEl.innerHTML.split('</div>').slice(0, 2).join('</div>');
  }
}

function drawWokwiBoardCanvas() {
  const canvas = document.getElementById('canvas-wokwi-pot');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  // 1. Wokwi Potentiometer Module (Top Left)
  const kx = wokwiSimState.knobCx, ky = wokwiSimState.knobCy, kr = wokwiSimState.knobR;
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(35, 45, 200, 240, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 12px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('wokwi-potentiometer (GPIO36)', kx, 70);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '10px "Sarabun", sans-serif';
  ctx.fillText('คลิกค้างเพื่อหมุนปรับค่า!', kx, 86);

  // Knob Arc
  const startRad = (135 * Math.PI) / 180;
  const endRad = (405 * Math.PI) / 180;
  const curRad = ((135 + (wokwiSimState.potPct / 100) * 270) * Math.PI) / 180;

  ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(kx, ky, kr + 8, startRad, endRad); ctx.stroke();
  ctx.strokeStyle = '#38bdf8';
  ctx.beginPath(); ctx.arc(kx, ky, kr + 8, startRad, curRad); ctx.stroke();

  // Knob
  ctx.fillStyle = '#0284c7'; ctx.strokeStyle = '#bae6fd'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(kx, ky, kr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Indicator
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(kx, ky);
  ctx.lineTo(kx + Math.cos(curRad) * (kr - 5), ky + Math.sin(curRad) * (kr - 5));
  ctx.stroke();

  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 11px "JetBrains Mono", monospace';
  ctx.fillText(`${wokwiSimState.potAdc} (${wokwiSimState.potPct.toFixed(0)}%)`, kx, 248);

  // Mini LDR module representation (Bottom Left)
  ctx.fillStyle = '#064e3b';
  ctx.strokeStyle = '#10b981';
  ctx.beginPath();
  ctx.roundRect(35, 300, 200, 85, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#6ee7b7';
  ctx.font = 'bold 11px "Chakra Petch", sans-serif';
  ctx.fillText('wokwi-photoresistor-sensor (GPIO39/34)', kx, 324);
  ctx.fillStyle = '#facc15';
  ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText('AO: GPIO 39 | DO: GPIO 34', kx, 348);

  // 2. ESP32 DevKit Board (Center)
  const bx = 285, by = 45, bw = 185, bh = 320;
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(bx + 25, by + 25, bw - 50, 110);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 13px "JetBrains Mono", monospace';
  ctx.fillText('ESP32-WROOM', bx + bw / 2, by + 75);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText('12-Bit SAR ADC1', bx + bw / 2, by + 98);

  // Connecting Wires
  ctx.textAlign = 'left';
  // Pot Wiper Wire (Yellow)
  ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(235, 165); ctx.lineTo(bx, 165); ctx.stroke();
  ctx.fillStyle = '#facc15'; ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText('GPIO 36', bx + 8, 169);

  // LDR Wire (Orange)
  ctx.strokeStyle = '#fb923c';
  ctx.beginPath(); ctx.moveTo(235, 345); ctx.lineTo(bx, 345); ctx.stroke();
  ctx.fillStyle = '#fb923c'; ctx.fillText('GPIO 39', bx + 8, 349);

  // 3. Output 1: PWM LED on GPIO 18 (Top Right)
  const lx = 540, ly = 55;
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#334155';
  ctx.beginPath(); ctx.roundRect(lx, ly, 185, 130, 12); ctx.fill(); ctx.stroke();

  // Wire GPIO 18
  ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(bx + bw, 120); ctx.lineTo(lx, 120); ctx.stroke();
  ctx.fillStyle = '#38bdf8'; ctx.fillText('GPIO 18', bx + bw - 60, 124);

  const pwmVal = Math.round((wokwiSimState.potAdc / 4095) * 255);
  const ledAlpha = Math.max(0.12, pwmVal / 255);
  ctx.save();
  ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 28 * ledAlpha;
  ctx.fillStyle = `rgba(56, 189, 248, ${ledAlpha})`;
  ctx.beginPath(); ctx.arc(lx + 92, ly + 56, 22, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 11px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`PWM LED: ${pwmVal} / 255`, lx + 92, ly + 108);

  // 4. Output 2: Relay Module on GPIO 23 (Bottom Right)
  const rx = 540, ry = 215;
  const relayOn = wokwiSimState.potPct >= 70;
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = relayOn ? '#10b981' : '#334155';
  ctx.beginPath(); ctx.roundRect(rx, ry, 185, 130, 12); ctx.fill(); ctx.stroke();

  // Wire GPIO 23
  ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(bx + bw, 280); ctx.lineTo(rx, 280); ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fb923c'; ctx.fillText('GPIO 23', bx + bw - 60, 284);

  ctx.textAlign = 'center';
  ctx.fillStyle = relayOn ? '#10b981' : '#64748b';
  ctx.font = 'bold 14px "JetBrains Mono", monospace';
  ctx.fillText(relayOn ? 'RELAY: ON (HIGH)' : 'RELAY: OFF (LOW)', rx + 92, ry + 65);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '11px "Sarabun", sans-serif';
  ctx.fillText('Actuator (ปั๊มน้ำ / สปอร์ตไลท์)', rx + 92, ry + 95);
  ctx.textAlign = 'left';
}

function switchWokwiCodeTab(tab, btnEl) {
  ['pot', 'ldr', 'soil', 'diagram'].forEach(t => {
    const pane = document.getElementById(`wokwi-pane-${t}`);
    if (pane) pane.style.display = t === tab ? 'block' : 'none';
  });
  if (btnEl && btnEl.parentElement) {
    btnEl.parentElement.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btnEl.classList.add('active');
  }
}

function copyWokwiDiagramJson() {
  navigator.clipboard.writeText(JSON.stringify(WOKWI_DIAGRAM_OBJ, null, 2));
  playLabSound('success');
  alert('คัดลอก diagram.json สำหรับ Wokwi เรียบร้อยแล้ว!');
}

function openProjectInVsCode() {
  const workspacePath = '/Users/allarmmac/myjob_folder/MyLaB/MCU_WebApps/analog_input/vscode-wokwi-template';
  window.location.href = `vscode://file${workspacePath}`;
}

function checkCodeBlanks(sensor) {
  let rules = [];
  let statusEl = null;

  if (sensor === 'pot') {
    rules = [
      { id: 'blank-pot-1', valid: ['analogRead'] },
      { id: 'blank-pot-2', valid: ['map'] },
      { id: 'blank-pot-3', valid: ['4095.0', '4095', '4095.0f'] }
    ];
    statusEl = document.getElementById('blank-status-pot');
  } else if (sensor === 'ldr') {
    rules = [
      { id: 'blank-ldr-1', valid: ['analogRead'] },
      { id: 'blank-ldr-2', valid: ['2800'] },
      { id: 'blank-ldr-3', valid: ['HIGH'] }
    ];
    statusEl = document.getElementById('blank-status-ldr');
  } else if (sensor === 'soil') {
    rules = [
      { id: 'blank-soil-1', valid: ['map'] },
      { id: 'blank-soil-2', valid: ['constrain'] },
      { id: 'blank-soil-3', valid: ['30'] }
    ];
    statusEl = document.getElementById('blank-status-soil');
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
      statusEl.textContent = `🎉 ถูกต้องครบทั้ง ${correctCount}/${rules.length} จุด!`;
      playLabSound('success');
    } else {
      statusEl.style.color = '#fbbf24';
      statusEl.textContent = `ถูกต้อง ${correctCount}/${rules.length} จุด (ลองทบทวนช่องสีแดง)`;
      playLabSound('tick');
    }
  }
}

/* =========================================================================
   6. TAB 4: WEB SERIAL API (REAL ESP32 HARDWARE STREAM)
   ========================================================================= */
let serialPort = null;
let serialReader = null;

function appendSerialLog(msg) {
  const box = document.getElementById('serial-terminal-box');
  if (!box) return;
  box.textContent += '\n' + msg;
  box.scrollTop = box.scrollHeight;
}

function parseHardwareAdcLine(line) {
  const m = line.match(/Raw\s*:\s*(\d+)/i) || line.match(/^(\d{1,4})$/);
  if (m) {
    const val = Math.max(0, Math.min(4095, parseInt(m[1], 10)));
    const pct = (val / 4095) * 100.0;
    analogPlotState.inputPct = pct;
    const slider = document.getElementById('slider-plot-input');
    if (slider) slider.value = pct.toFixed(1);
    updateWokwiSimFromPot(pct);
  }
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
          if (line.trim()) {
            appendSerialLog(line.trim());
            parseHardwareAdcLine(line.trim());
          }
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
    appendSerialLog('[Sim Reset]: รีเซ็ตสถานะจำลองเรียบร้อย');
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
  parseHardwareAdcLine(cmd);
  if (serialPort && serialPort.writable) {
    try {
      const writer = serialPort.writable.getWriter();
      await writer.write(new TextEncoder().encode(cmd + '\n'));
      writer.releaseLock();
    } catch (e) {}
  }
  input.value = '';
}

/* =========================================================================
   7. TAB 5: 12-QUESTION QUIZ & GOOGLE SHEETS INTEGRATION
   (STRICT: NEVER REVEAL CORRECT ANSWER WHEN USER IS WRONG)
   ========================================================================= */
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
  playLabSound('tick');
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

    if (chosen === item.answer) {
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
  playLabSound('success');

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
  playLabSound('tick');
}

function exportQuizCSV() {
  const sid = document.getElementById('input-student-id')?.value.trim() || 'N/A';
  const sname = document.getElementById('input-student-name')?.value.trim() || 'ไม่ระบุชื่อ';
  const sclass = document.getElementById('input-student-class')?.value.trim() || 'N/A';
  const ts = new Date().toLocaleString('th-TH');

  const rows = [
    ['Timestamp', 'Student_ID', 'Student_Name', 'Class', 'Module', 'Score', 'Total'],
    [ts, sid, sname, sclass, 'analog_input_sensors_esp32', currentQuizScore, QUIZ_DATA.length]
  ];
  const csvContent = '\uFEFF' + rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `analog_sensors_score_${sid}.csv`;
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
  if (gasUrl) localStorage.setItem('gas_url_analog_input', gasUrl);

  sessionHistory.unshift({
    time: new Date().toLocaleTimeString('th-TH'),
    id: sid,
    name: sname,
    module: 'ESP32 Analog Sensors (Pot, LDR, Soil)',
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
        module: 'analog_sensors_esp32',
        score: currentQuizScore,
        total: QUIZ_DATA.length,
        details: `Sensors: Pot, LDR, Soil Moisture | FilterN=${analogPlotState.filterN}, Hysteresis=${analogPlotState.useHysteresis}`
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
      body: JSON.stringify({ action: 'ping', module: 'analog_sensors_esp32' })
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

/* =========================================================================
   8. INITIALIZATION & 60 FPS ANIMATION LOOP
   ========================================================================= */
window.addEventListener('DOMContentLoaded', () => {
  const boxDiagram = document.getElementById('box-diagram-json');
  if (boxDiagram) boxDiagram.textContent = JSON.stringify(WOKWI_DIAGRAM_OBJ, null, 2);

  // Restore saved student info & GAS URL
  const params = new URLSearchParams(window.location.search);
  const gasParam = params.get('gas');
  if (gasParam) localStorage.setItem('gas_url_analog_input', gasParam);

  const savedGas = localStorage.getItem('gas_url_analog_input');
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

  // Init modules
  switchSensorPhysicsMode('pot');
  setPlotterSource('pot');
  updatePlotterConfig();
  updateWokwiSimFromPot(50);
  initWokwiBoardEvents();
  renderQuiz();
  loadLabSheet();

  // 60 FPS Loop
  function animateLoop() {
    drawSensorPhysicsCanvas();
    stepAnalogPlotter();
    drawAnalogPlotterCanvas();
    drawWokwiBoardCanvas();
    requestAnimationFrame(animateLoop);
  }
  requestAnimationFrame(animateLoop);
});

/* =========================================================================
   9. LAB 04 SHEET (TAB 6) — AUTO-GRADE 100% (20 POINTS)
   ========================================================================= */
const LABSHEET_STORAGE_KEY = 'mcu_labsheet_analog_input_v1';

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

  // Part 2.1 (6 pts — 12 numeric scaling cells)
  const p21Rules = [
    { id: 'ls-p0-v',    val: 0.00, tol: 0.05 },
    { id: 'ls-p0-adc',  val: 0,    tol: 5 },
    { id: 'ls-p0-pwm',  val: 0,    tol: 2 },
    { id: 'ls-p25-v',   val: 0.83, tol: 0.05 },
    { id: 'ls-p25-adc', val: 1024, tol: 20 },
    { id: 'ls-p25-pwm', val: 64,   tol: 3 },
    { id: 'ls-p50-v',   val: 1.65, tol: 0.05 },
    { id: 'ls-p50-adc', val: 2048, tol: 20 },
    { id: 'ls-p50-pwm', val: 128,  tol: 3 },
    { id: 'ls-p100-v',  val: 3.30, tol: 0.05 },
    { id: 'ls-p100-adc',val: 4095, tol: 10 },
    { id: 'ls-p100-pwm',val: 255,  tol: 2 }
  ];
  let correct = 0;
  p21Rules.forEach(r => {
    const el = document.getElementById(r.id);
    const num = parseFloat((el?.value || '').replace(/[^0-9.\-]/g, ''));
    const ok = !isNaN(num) && Math.abs(num - r.val) <= r.tol;
    if (ok) correct++;
    mark(el, ok);
  });
  const p21Score = Number(((correct / p21Rules.length) * 6).toFixed(1));

  // Part 2.2 (6 pts — 3 experiments x 2 pts)
  let p22Score = 0;
  const aValEl = document.getElementById('ls-exp-a-val');
  const aNum = parseFloat((aValEl?.value || '').replace(/[^0-9.\-]/g, ''));
  const aValOk = !isNaN(aNum) && Math.abs(aNum - 0.81) <= 0.06;
  if (aValOk) p22Score += 1.0; mark(aValEl, aValOk);
  const aObsEl = document.getElementById('ls-exp-a-obs');
  const aObsOk = aObsEl?.value === 'adc1';
  if (aObsOk) p22Score += 1.0; mark(aObsEl, aObsOk);

  const bValEl = document.getElementById('ls-exp-b-val');
  const bNum = parseFloat((bValEl?.value || '').replace(/[^0-9.\-]/g, ''));
  const bValOk = !isNaN(bNum) && Math.abs(bNum - 2867) <= 20;
  if (bValOk) p22Score += 1.0; mark(bValEl, bValOk);
  const bObsEl = document.getElementById('ls-exp-b-obs');
  const bObsOk = bObsEl?.value === 'smooth_lag';
  if (bObsOk) p22Score += 1.0; mark(bObsEl, bObsOk);

  const cValEl = document.getElementById('ls-exp-c-val');
  const cNum = parseFloat((cValEl?.value || '').replace(/[^0-9.\-]/g, ''));
  const cValOk = !isNaN(cNum) && Math.abs(cNum - 2457) <= 20;
  if (cValOk) p22Score += 1.0; mark(cValEl, cValOk);
  const cObsEl = document.getElementById('ls-exp-c-obs');
  const cObsOk = cObsEl?.value === 'no_chatter';
  if (cObsOk) p22Score += 1.0; mark(cObsEl, cObsOk);

  // Part 3 (6 pts — 3 questions x (1 select + 1 keyword explanation))
  let p3Score = 0;
  const qRules = [
    { sel: 'ls-q1-sel', ans: 'r_to_v',   txt: 'ls-q1', kw: ['แรงดัน', 'voltage', 'ความต้านทาน', 'divider', 'แบ่งแรงดัน', 'adc', 'แปลง', 'โวลต์'] },
    { sel: 'ls-q2-sel', ans: 'att_33',   txt: 'ls-q2', kw: ['3.3', 'ช่วง', 'ขยาย', '1.1', 'ลดทอน', 'attenuation', 'แรงดัน', 'เต็มสเกล'] },
    { sel: 'ls-q3-sel', ans: 'calib_ok', txt: 'ls-q3', kw: ['คลาดเคลื่อน', 'แม่นยำ', 'จริง', 'เชิงเส้น', 'non-linear', 'คาลิเบรต', 'ต่ำสุด', 'สูงสุด', 'map'] }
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
  if (!confirm('ต้องการล้างข้อมูลที่กรอกในใบงานปฏิบัติการ LAB 04 ทั้งหมดหรือไม่?')) return;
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
  const gasUrl = document.getElementById('gas-url')?.value.trim() || localStorage.getItem('gas_url_analog_input') || localStorage.getItem('mcu_gas_url') || '';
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
    labId: 'analog_input',
    studentId,
    student: studentName,
    studentName,
    class: studentClass,
    studentClass,
    activity: 'LAB 04 Interactive Lab Sheet (Auto-Grade 20)',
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
      statusEl.textContent = `✅ ส่งใบงานปฏิบัติการ LAB 04 ของ ${studentName} (คะแนนอัตโนมัติ ${check.totalScore.toFixed(1)} / 20) เข้า Google Sheets เรียบร้อยแล้ว!`;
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
