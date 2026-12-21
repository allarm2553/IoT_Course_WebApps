/* =========================================================================
   LAB 05: ESP32 VS ARDUINO UNO PWM CONTROL & FREQUENCY TUNING LAB
   60 FPS Oscilloscope, LEDC Architecture, Load Simulators & Wokwi VS Code
   ========================================================================= */

/* --- 1. WOKWI DIAGRAM OBJECT & 12-QUESTION QUIZ DATA --- */
const WOKWI_DIAGRAM_OBJ = {
  version: 1,
  author: "MCU WebApps PWM Lab (ESP32 vs Arduino Uno)",
  editor: "wokwi",
  parts: [
    { type: "board-esp32-devkit-c-v4", id: "esp", top: 0, left: 0, attrs: {} },
    { type: "wokwi-potentiometer", id: "pot1", top: 20, left: -175, attrs: { value: "2048", label: "Duty Pot (GPIO 36)" } },
    { type: "wokwi-led", id: "led1", top: -35, left: 165, attrs: { color: "cyan", label: "PWM Dimmer LED (GPIO 18)" } },
    { type: "wokwi-resistor", id: "r1", top: 20, left: 150, attrs: { value: "220" } },
    { type: "wokwi-servo", id: "servo1", top: 95, left: 165, attrs: { label: "50Hz RC Servo (GPIO 19)" } }
  ],
  connections: [
    ["esp:TX", "$serialMonitor:RX", "", []],
    ["esp:RX", "$serialMonitor:TX", "", []],
    ["pot1:VCC", "esp:3V3", "red", ["v0"]],
    ["pot1:GND", "esp:GND.1", "black", ["v0"]],
    ["pot1:SIG", "esp:36", "yellow", ["v0"]],
    ["esp:18", "r1:1", "cyan", ["v0"]],
    ["r1:2", "led1:A", "cyan", ["v0"]],
    ["led1:C", "esp:GND.2", "black", ["v0"]],
    ["esp:19", "servo1:PWM", "orange", ["v0"]],
    ["esp:5V", "servo1:V+", "red", ["v0"]],
    ["esp:GND.2", "servo1:GND", "black", ["v0"]]
  ],
  dependencies: {}
};

const QUIZ_DATA = [
  {
    q: "1. สัญญาณ PWM (Pulse Width Modulation) คืออะไร และมีประโยชน์หลักอย่างไรในระบบไมโครคอนโทรลเลอร์?",
    options: [
      "A. การปรับความกว้างของพัลส์ลอจิกดิจิทัล (ON/OFF) เพื่อควบคุมแรงดันเฉลี่ยหรือกำลังงานไฟฟ้าที่ส่งไปยังโหลด เช่น หรี่ไฟ LED หรือปรับความเร็วมอเตอร์",
      "B. การเปลี่ยนแรงดันไฟตรงเป็นแรงดันไฟสลับ 220V",
      "C. การส่งข้อมูลผ่านคลื่นเสียงความถี่สูง",
      "D. การลดความร้อนของไมโครคอนโทรลเลอร์ด้วยพัดลม"
    ],
    ans: 0
  },
  {
    q: "2. สัดส่วนเวลาทำงาน (Duty Cycle) มีสูตรการคำนวณและมีความหมายอย่างไร?",
    options: [
      "A. Duty Cycle (%) = (T_ON / T) × 100 โดย T คือ คาบเวลาทั้งหมด (T_ON + T_OFF)",
      "B. Duty Cycle (%) = (T_OFF / T_ON) × 100",
      "C. Duty Cycle (%) = Frequency × 100",
      "D. Duty Cycle (%) = Voltage × Current"
    ],
    ans: 0
  },
  {
    q: "3. หากไมโครคอนโทรลเลอร์ ESP32 จ่ายสัญญาณ PWM ที่ Duty Cycle 75% โดยมีระดับแรงดันลอจิกสูงสุด V_peak = 3.3V แรงดันเฉลี่ย (V_avg) ที่โหลดได้รับจะมีค่าเท่าใด?",
    options: [
      "A. V_avg = 3.3V × 0.75 = 2.475 V",
      "B. V_avg = 5.0V × 0.75 = 3.75 V",
      "C. V_avg = 3.3V / 2 = 1.65 V",
      "D. V_avg = 0 V เสมอ"
    ],
    ans: 0
  },
  {
    q: "4. บอร์ด Arduino Uno R3 (ATmega328P) ใช้ฟังก์ชันคำสั่งใดในการสร้างสัญญาณ PWM และมีความละเอียด (Resolution) กี่บิต?",
    options: [
      "A. ใช้คำสั่ง analogWrite(pin, value); โดยมีความละเอียดคงที่ 8-bit (ค่า 0 ถึง 255)",
      "B. ใช้คำสั่ง ledcWrite(pin, value); ความละเอียด 16-bit",
      "C. ใช้คำสั่ง digitalWrite(pin, value); ความละเอียด 10-bit",
      "D. ใช้คำสั่ง pwmWrite(pin, value); ความละเอียด 12-bit"
    ],
    ans: 0
  },
  {
    q: "5. ขาของบอร์ด Arduino Uno R3 ที่สามารถสร้างสัญญาณ PWM ได้ มีกี่ขา และสังเกตได้จากสัญลักษณ์ใดบนตัวบอร์ด?",
    options: [
      "A. มี 6 ขา ได้แก่ ขา 3, 5, 6, 9, 10, 11 โดยมีสัญลักษณ์รูปหนอน (~) กำกับอยู่ข้างหมายเลขขา",
      "B. สามารถใช้ได้ทุกขาตั้งแต่ขา 0 ถึง 13",
      "C. มีเฉพาะขา A0 ถึง A5 เท่านั้น",
      "D. มีเพียงขา 13 ขาเดียว"
    ],
    ans: 0
  },
  {
    q: "6. ความถี่มาตรฐานของสัญญาณ PWM บนบอร์ด Arduino Uno R3 ที่ขา 5, 6 (Timer0) และขา 9, 10 (Timer1) มีค่าประมาณเท่าใด?",
    options: [
      "A. ขา 5, 6 มีความถี่ ~980 Hz ส่วนขา 9, 10 มีความถี่ ~490 Hz",
      "B. ทุกขามีความถี่คงที่ 50 kHz เท่ากันหมด",
      "C. มีความถี่ 50 Hz",
      "D. มีความถี่ 20,000 Hz"
    ],
    ans: 0
  },
  {
    q: "7. โมดูลฮาร์ดแวร์สำหรับสร้างสัญญาณ PWM ภายในชิป ESP32 มีชื่อว่าอะไร และมีช่องสัญญาณ (Channels) ทั้งหมดกี่ช่อง?",
    options: [
      "A. โมดูล LEDC (LED Control) มีทั้งหมด 16 ช่องสัญญาณอิสระ (Channel 0–15) และ 4 ไทเมอร์",
      "B. โมดูล Timer0 มี 2 ช่องสัญญาณ",
      "C. โมดูล DAC มี 1 ช่องสัญญาณ",
      "D. โมดูล USART มี 3 ช่องสัญญาณ"
    ],
    ans: 0
  },
  {
    q: "8. ในบอร์ด ESP32 ขาใดบ้างที่สามารถส่งสัญญาณ PWM ออกไปควบคุมอุปกรณ์ภายนอกได้?",
    options: [
      "A. แทบทุกขา GPIO (ผ่านระบบ GPIO Matrix ภายในชิป) ยกเว้นกลุ่มขา Input-Only ได้แก่ GPIO 34–39",
      "B. เฉพาะขาที่มีสัญลักษณ์ ~ เหมือน Arduino Uno",
      "C. เฉพาะขา GPIO 2 ขาเดียวเท่านั้น",
      "D. ไม่สามารถส่งสัญญาณ PWM ได้เลย"
    ],
    ans: 0
  },
  {
    q: "9. ในการเขียนโปรแกรมควบคุม PWM บน ESP32 ด้วย Arduino Core 3.0+ (เวอร์ชันใหม่) มีคำสั่งเริ่มต้นและส่งค่า Duty Cycle อย่างไร?",
    options: [
      "A. ใช้คำสั่ง ledcAttach(pin, freq, resolution_bits); และสั่งค่าด้วย ledcWrite(pin, duty);",
      "B. ใช้คำสั่ง pinMode(pin, PWM); และ pwmWrite(pin, duty);",
      "C. ใช้คำสั่ง analogRead(pin); อย่างเดียว",
      "D. ต้องเขียนภาษาแอสเซมบลีควบคุมรีจิสเตอร์โดยตรงเท่านั้น"
    ],
    ans: 0
  },
  {
    q: "10. หากนำสัญญาณ PWM ความถี่ต่ำ เช่น 490 Hz ไปขับมอเตอร์พัดลม DC จะเกิดปัญหาใด และการเปลี่ยนไปใช้ความถี่ 20 kHz บน ESP32 ช่วยแก้ปัญหานี้ได้อย่างไร?",
    options: [
      "A. ที่ 490 Hz ขดลวดมอเตอร์จะสั่นสะเทือนเกิดเสียงฮัม/เสียงหวีด (Audible Coil Whine) ที่มนุษย์ได้ยิน แต่เมื่อปรับเป็น 20 kHz ความถี่จะพ้นย่านการได้ยินของมนุษย์ (Ultrasonic) ทำให้มอเตอร์หมุนเงียบสนิท",
      "B. ที่ 490 Hz มอเตอร์จะไม่หมุนเลย",
      "C. ที่ 20 kHz มอเตอร์จะกินไฟมากขึ้น 100 เท่า",
      "D. ไม่มีความแตกต่างใดๆ เลย"
    ],
    ans: 0
  },
  {
    q: "11. ในการควบคุมเซอร์โวมอเตอร์ (RC Servo Motor) เช่น SG90 มาตรฐานสากลกำหนดให้ใช้สัญญาณพัลส์ PWM ที่ความถี่และช่วงความกว้างพัลส์เท่าใด?",
    options: [
      "A. ความถี่คงที่ 50 Hz (คาบเวลา T = 20 ms) โดยความกว้างพัลส์ T_ON อยู่ระหว่าง 1.0 ms (0 องศา) ถึง 2.0 ms (180 องศา)",
      "B. ความถี่ 1,000 Hz ความกว้างพัลส์ 10 ms",
      "C. ความถี่ 20 kHz ความกว้างพัลส์ 0.1 ms",
      "D. ความถี่ 1 Hz ความกว้างพัลส์ 500 ms"
    ],
    ans: 0
  },
  {
    q: "12. วงจรกรองแบบ RC Low-Pass Filter (ตัวต้านทาน R อนุกรม และตัวเก็บประจุ C ขนานลงกราวด์) นำมาต่อกับขา PWM เพื่อจุดประสงค์ใด?",
    options: [
      "A. เพื่อกรองพัลส์สี่เหลี่ยมความถี่สูงออก เหลือเฉพาะแรงดันไฟตรงเฉลี่ยที่ราบเรียบ (PWM to Analog Voltage Converter / DAC จำลอง)",
      "B. เพื่อเพิ่มกระแสขับมอเตอร์เป็น 10 แอมป์",
      "C. เพื่อแปลงสัญญาณไฟตรงเป็นสัญญาณ Wi-Fi",
      "D. เพื่อป้องกันไฟฟ้าลัดวงจร"
    ],
    ans: 0
  }
];

/* --- 2. GLOBAL STATE --- */
const state = {
  activeTab: 'tab-pwm-theory',
  theoTopic: 'esp', // 'esp' | 'uno' | 'rc'

  // Oscilloscope Params
  boardMode: 'esp',       // 'esp' (3.3V) | 'uno' (5.0V)
  loadMode: 'led',        // 'led' | 'motor' | 'servo' | 'filter'
  dutyPercent: 50.0,
  frequencyHz: 5000,
  resBits: 12,
  timebaseMsPerDiv: 0.5,
  scopePaused: false,
  phase: 0,

  // Audio & Animation
  audioEnabled: true,
  audioCtx: null
};

/* --- 3. WEB AUDIO SYNTHESIZER --- */
function playLabTone(freq, dur) {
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
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, state.audioCtx.currentTime);
    gain.gain.setValueAtTime(0.04, state.audioCtx.currentTime);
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
  playLabTone(700, 0.04);
}

/* =========================================================================
   4. TAB 1: PWM THEORY & ARCHITECTURE VISUALIZER
   ========================================================================= */
function switchTheoryTopic(topic) {
  state.theoTopic = topic;
  ['esp', 'uno', 'rc'].forEach(t => {
    const btn = document.getElementById(`btn-theo-${t}`);
    const card = document.getElementById(`card-theo-${t}`);
    if (btn) btn.classList.toggle('active', t === topic);
    if (card) card.style.display = t === topic ? 'block' : 'none';
  });

  const titleEl = document.getElementById('theo-canvas-title');
  if (titleEl) {
    if (topic === 'esp') titleEl.textContent = 'แผนภาพสถาปัตยกรรมฮาร์ดแวร์ ESP32 LEDC Module (16 Channels)';
    else if (topic === 'uno') titleEl.textContent = 'แผนภาพสถาปัตยกรรมไทเมอร์ Arduino Uno R3 (ATmega328P Timer0/1/2)';
    else if (topic === 'rc') titleEl.textContent = 'วงจรกรองพาสความถี่ต่ำ RC Low-Pass Filter (PWM to Analog DC Converter)';
  }

  updateTheoryTelemetry();
  playLabTone(620, 0.04);
}

function updateTheoryTelemetry() {
  const tBar = document.getElementById('theo-telemetry-bar');
  if (!tBar) return;

  if (state.theoTopic === 'esp') {
    tBar.innerHTML = `
      <div class="telemetry-chip">
        <span class="chip-label">ฐานเวลานาฬิกา (Base Clock)</span>
        <span class="chip-value" style="color:#38bdf8;">80 MHz (APB)</span>
      </div>
      <div class="telemetry-chip">
        <span class="chip-label">จำนวนช่องสัญญาณ (Channels)</span>
        <span class="chip-value" style="color:#6ee7b7;">16 ช่องอิสระ</span>
      </div>
      <div class="telemetry-chip">
        <span class="chip-label">ความละเอียดสูงสุด (Max Bits)</span>
        <span class="chip-value" style="color:#c084fc;">16-bit (65,536 ระดับ)</span>
      </div>
      <div class="telemetry-chip">
        <span class="chip-label">ช่วงความถี่ที่รองรับ</span>
        <span class="chip-value" style="color:#facc15;">1 Hz – 40 MHz</span>
      </div>
    `;
  } else if (state.theoTopic === 'uno') {
    tBar.innerHTML = `
      <div class="telemetry-chip">
        <span class="chip-label">ความถี่สัญญาณนาฬิกา (XTAL)</span>
        <span class="chip-value" style="color:#38bdf8;">16 MHz</span>
      </div>
      <div class="telemetry-chip">
        <span class="chip-label">ขาที่รองรับ PWM (Pins ~)</span>
        <span class="chip-value" style="color:#facc15;">6 ขา (3, 5, 6, 9, 10, 11)</span>
      </div>
      <div class="telemetry-chip">
        <span class="chip-label">ความละเอียด (Resolution)</span>
        <span class="chip-value" style="color:#6ee7b7;">8-bit คงที่ (0–255)</span>
      </div>
      <div class="telemetry-chip">
        <span class="chip-label">ความถี่ Timer0 / Timer1,2</span>
        <span class="chip-value" style="color:#fb7185;">980 Hz / 490 Hz</span>
      </div>
    `;
  } else if (state.theoTopic === 'rc') {
    tBar.innerHTML = `
      <div class="telemetry-chip">
        <span class="chip-label">ตัวต้านทานกรอง (R)</span>
        <span class="chip-value">1.0 kΩ</span>
      </div>
      <div class="telemetry-chip">
        <span class="chip-label">ตัวเก็บประจุ (C)</span>
        <span class="chip-value">10.0 µF</span>
      </div>
      <div class="telemetry-chip">
        <span class="chip-label">ความถี่ตัด (Cutoff Freq fc)</span>
        <span class="chip-value" style="color:#38bdf8;">15.92 Hz</span>
      </div>
      <div class="telemetry-chip">
        <span class="chip-label">แรงดันไฟตรงที่กรองได้ (V_DC)</span>
        <span class="chip-value" style="color:#10b981;">V_peak × Duty%</span>
      </div>
    `;
  }
}

function drawTheoryCanvas() {
  const canvas = document.getElementById('canvas-pwm-theory');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#030712';
  ctx.fillRect(0, 0, w, h);

  // Background Grid
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.05)';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 30) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
  for (let y = 0; y < h; y += 30) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

  if (state.theoTopic === 'esp') {
    // 1. ESP32 LEDC Architecture Diagram
    drawEsp32LedcDiagram(ctx, w, h);
  } else if (state.theoTopic === 'uno') {
    // 2. Arduino Uno Timers Diagram
    drawUnoTimersDiagram(ctx, w, h);
  } else if (state.theoTopic === 'rc') {
    // 3. RC Low-Pass Filter Diagram
    drawRcFilterDiagram(ctx, w, h);
  }
}

function drawEsp32LedcDiagram(ctx, w, h) {
  // Clock Source Box (Left)
  ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(40, 80, 130, 80, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 12px "Chakra Petch", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('APB Clock Source', 105, 115);
  ctx.fillStyle = '#facc15'; ctx.font = 'bold 13px "JetBrains Mono", monospace';
  ctx.fillText('80 MHz', 105, 140);

  // Arrow to Timers
  ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(170, 120); ctx.lineTo(230, 120); ctx.stroke();

  // 4 Timers Box (Center-Left)
  ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#a855f7';
  ctx.beginPath(); ctx.roundRect(230, 50, 150, 140, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#c084fc'; ctx.font = 'bold 12px "Chakra Petch", sans-serif';
  ctx.fillText('4 Hardware Timers', 305, 80);
  ctx.fillStyle = '#94a3b8'; ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText('Timer 0, 1, 2, 3', 305, 105);
  ctx.fillStyle = '#34d399';
  ctx.fillText('Freq: 1Hz–40MHz', 305, 130);
  ctx.fillText('Bits: 1–16 bits', 305, 155);

  // Arrow to 16 Channels
  ctx.strokeStyle = '#a855f7';
  ctx.beginPath(); ctx.moveTo(380, 120); ctx.lineTo(440, 120); ctx.stroke();

  // 16 Channels Box (Center-Right)
  ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#10b981';
  ctx.beginPath(); ctx.roundRect(440, 50, 150, 140, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#6ee7b7'; ctx.font = 'bold 12px "Chakra Petch", sans-serif';
  ctx.fillText('16 PWM Channels', 515, 80);
  ctx.fillStyle = '#94a3b8'; ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText('Channel 0 – 15', 515, 105);
  ctx.fillStyle = '#facc15';
  ctx.fillText('Duty Comparator', 515, 130);
  ctx.fillText('Auto Fade Engine', 515, 155);

  // Arrow to GPIO Matrix
  ctx.strokeStyle = '#10b981';
  ctx.beginPath(); ctx.moveTo(590, 120); ctx.lineTo(645, 120); ctx.stroke();

  // GPIO Matrix Output (Right)
  ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#f59e0b';
  ctx.beginPath(); ctx.roundRect(645, 65, 85, 110, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#facc15'; ctx.font = 'bold 11px "Chakra Petch", sans-serif';
  ctx.fillText('GPIO Matrix', 687, 100);
  ctx.fillStyle = '#e2e8f0'; ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText('Any Pin!', 687, 125);
  ctx.fillText('(Excl 34-39)', 687, 145);

  // Bottom explanation banner
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
  ctx.beginPath(); ctx.roundRect(40, 230, 690, 160, 10); ctx.fill(); ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 13px "Chakra Petch", sans-serif';
  ctx.fillText('💡 ข้อได้เปรียบทางวิศวกรรมของ ESP32 LEDC Module:', 60, 260);

  ctx.fillStyle = '#cbd5e1'; ctx.font = '12px "Sarabun", sans-serif';
  ctx.fillText('1. ไม่ใช้รอบซีพียูในการสร้างสัญญาณพัลส์ (Zero CPU Overhead) ฮาร์ดแวร์ LEDC ทำงานแบบอะซิงโครนัสเบื้องหลัง', 60, 290);
  ctx.fillText('2. ปรับความถี่ได้ถึง 20 kHz สำหรับมอเตอร์ DC โดยไม่มีเสียงหวีด (Whine) รบกวน และปรับเป็น 50 Hz สำหรับ Servo ได้ในชิปเดียว', 60, 318);
  ctx.fillText('3. ฟังก์ชันฮาร์ดแวร์ Fade ในตัว (ledc_fade_func_install) สามารถทำเอฟเฟกต์ไฟหายใจ (Breathing LED) ได้อย่างราบรื่น', 60, 346);
  ctx.fillText('4. ความละเอียด 12-bit (4,096 ระดับ) ให้ความเนียนละเอียดของการหรี่แสงสูงกว่า 8-bit ของ Uno ถึง 16 เท่า!', 60, 374);
}

function drawUnoTimersDiagram(ctx, w, h) {
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 14px "Chakra Petch", sans-serif';
  ctx.fillText('การจัดสรรขา PWM ตามฮาร์ดแวร์ไทเมอร์บน Arduino Uno R3 (ATmega328P)', w / 2, 45);

  const timers = [
    { name: 'Timer0 (8-bit)', freq: '~980 Hz', pins: 'D5, D6', warn: '⚠️ แชร์กับฟังก์ชัน millis() และ delay() ห้ามแก้ Prescaler!', col: '#f43f5e', x: 70 },
    { name: 'Timer1 (16-bit Timer)', freq: '~490 Hz', pins: 'D9, D10', warn: '✅ มักใช้กับ Servo Library หรือหรี่แสง LED', col: '#10b981', x: 285 },
    { name: 'Timer2 (8-bit)', freq: '~490 Hz', pins: 'D3, D11', warn: '✅ มักใช้กับฟังก์ชัน tone() สำหรับสร้างเสียง', col: '#38bdf8', x: 500 }
  ];

  timers.forEach(tm => {
    ctx.fillStyle = '#0f172a'; ctx.strokeStyle = tm.col; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(tm.x, 80, 190, 240, 10); ctx.fill(); ctx.stroke();

    ctx.fillStyle = tm.col; ctx.font = 'bold 14px "Chakra Petch", sans-serif';
    ctx.fillText(tm.name, tm.x + 95, 115);

    ctx.fillStyle = '#facc15'; ctx.font = 'bold 15px "JetBrains Mono", monospace';
    ctx.fillText(tm.freq, tm.x + 95, 150);

    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 12px "JetBrains Mono", monospace';
    ctx.fillText(`ขา PWM: ${tm.pins}`, tm.x + 95, 185);

    ctx.fillStyle = '#94a3b8'; ctx.font = '11px "Sarabun", sans-serif';
    wrapText(ctx, tm.warn, tm.x + 95, 225, 170, 18);
  });

  ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 12px "Sarabun", sans-serif';
  ctx.fillText('คำสั่งมาตรฐาน: analogWrite(pin, 0..255); — ส่งค่าได้ 256 ระดับ และปรับความถี่อิสระไม่ได้เหมือน ESP32', w / 2, 365);
}

function drawRcFilterDiagram(ctx, w, h) {
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 14px "Chakra Petch", sans-serif';
  ctx.fillText('วงจรกรอง Low-Pass Filter (PWM to Analog DC Converter)', w / 2, 40);

  // Circuit Schematic: Input PWM -> Resistor R -> Output V_out / Capacitor C to GND
  const sx = 120, sy = 120;
  ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 100, sy); ctx.stroke();
  ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 12px "JetBrains Mono", monospace';
  ctx.fillText('PWM In (GPIO)', sx + 45, sy - 15);

  // Resistor R = 1k
  const rx = sx + 100, ry = sy;
  ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#facc15';
  ctx.beginPath(); ctx.roundRect(rx, ry - 14, 80, 28, 4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#facc15'; ctx.fillText('R = 1 kΩ', rx + 40, ry + 5);

  // Node after resistor
  const nx = rx + 80;
  ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(nx, ry); ctx.lineTo(nx + 100, ry); ctx.stroke();

  // Capacitor C to GND
  const cx = nx + 50;
  ctx.beginPath(); ctx.moveTo(cx, ry); ctx.lineTo(cx, ry + 40); ctx.stroke();
  // Cap plates
  ctx.strokeStyle = '#10b981'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx - 18, ry + 40); ctx.lineTo(cx + 18, ry + 40); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - 18, ry + 50); ctx.lineTo(cx + 18, ry + 50); ctx.stroke();
  ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx, ry + 50); ctx.lineTo(cx, ry + 85); ctx.stroke();
  ctx.fillStyle = '#10b981'; ctx.font = 'bold 11px "JetBrains Mono", monospace';
  ctx.fillText('C = 10 µF', cx + 45, ry + 48);

  // Ground symbol
  drawGroundSymbol(ctx, cx, ry + 85);

  // Output terminal V_out
  const ox = nx + 100;
  ctx.fillStyle = '#6ee7b7'; ctx.beginPath(); ctx.arc(ox, ry, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillText('V_out (Analog DC)', ox + 70, ry - 12);

  // Waveform comparison graph below
  const gx = 100, gy = 230, gw = 560, gh = 150;
  ctx.fillStyle = '#0f172a'; ctx.strokeStyle = 'rgba(56,189,248,0.2)';
  ctx.beginPath(); ctx.roundRect(gx, gy, gw, gh, 8); ctx.fill(); ctx.stroke();

  // Draw Raw PWM square wave in background (Yellow)
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.4)'; ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < gw; i++) {
    const high = (i % 50) < 25;
    const y = high ? (gy + 25) : (gy + gh - 25);
    if (i === 0) ctx.moveTo(gx + i, y);
    else ctx.lineTo(gx + i, y);
  }
  ctx.stroke();

  // Draw Smooth Filtered DC Line (Green)
  ctx.strokeStyle = '#10b981'; ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < gw; i++) {
    const ripple = Math.sin(i * 0.12) * 4; // slight ripple
    const y = gy + gh / 2 + ripple;
    if (i === 0) ctx.moveTo(gx + i, y);
    else ctx.lineTo(gx + i, y);
  }
  ctx.stroke();

  ctx.fillStyle = '#facc15'; ctx.font = 'bold 10px "JetBrains Mono", monospace';
  ctx.fillText('— สัญญาณ PWM ดิบ (Square Wave)', gx + 115, gy + 18);
  ctx.fillStyle = '#10b981';
  ctx.fillText('— แรงดันไฟตรงที่กรองได้ (V_DC ราบเรียบ)', gx + 355, gy + 18);
}

function drawGroundSymbol(ctx, x, y) {
  ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 14, y); ctx.lineTo(x + 14, y);
  ctx.moveTo(x - 9, y + 5); ctx.lineTo(x + 9, y + 5);
  ctx.moveTo(x - 4, y + 10); ctx.lineTo(x + 4, y + 10);
  ctx.stroke();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && n > 0) {
      ctx.fillText(line, x, y);
      line = words[n] + ' ';
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line, x, y);
}

/* =========================================================================
   5. TAB 2: REAL-TIME 60 FPS PWM OSCILLOSCOPE & DUTY CALCULATOR
   ========================================================================= */
const FREQ_PRESETS = [50, 200, 490, 980, 5000, 20000, 50000];

function setScopeBoardMode(mode) {
  state.boardMode = mode;
  document.getElementById('btn-scope-esp')?.classList.toggle('active', mode === 'esp');
  document.getElementById('btn-scope-uno')?.classList.toggle('active', mode === 'uno');

  const bitsGroup = document.getElementById('group-scope-bits');
  if (bitsGroup) bitsGroup.style.display = mode === 'esp' ? 'block' : 'none';

  if (mode === 'uno') {
    state.resBits = 8;
    state.frequencyHz = 490; // Default Arduino Uno Timer1
  } else {
    state.resBits = 12;
    state.frequencyHz = 5000; // Default ESP32
  }

  updateScopeControls();
  playLabTone(650, 0.04);
}

function setScopeLoad(load) {
  state.loadMode = load;
  ['led', 'motor', 'servo', 'filter'].forEach(l => {
    document.getElementById(`btn-load-${l}`)?.classList.toggle('active', l === load);
  });

  if (load === 'servo') {
    state.frequencyHz = 50; // Standard RC Servo 50Hz (20ms Period)
    const freqSlider = document.getElementById('slider-scope-freq');
    if (freqSlider) freqSlider.value = 1;
    state.timebaseMsPerDiv = 5.0; // 5ms per div to see 20ms period
  }
  updateScopeControls();
  playLabTone(720, 0.04);
}

function onScopeDutyInput(val) {
  state.dutyPercent = parseFloat(val);
  const lbl = document.getElementById('lbl-scope-duty');
  if (lbl) lbl.textContent = `${state.dutyPercent.toFixed(1)} %`;
  updateScopeTelemetry();
}

function applyDutyPreset(pct) {
  state.dutyPercent = pct;
  const slider = document.getElementById('slider-scope-duty');
  if (slider) slider.value = pct;
  const lbl = document.getElementById('lbl-scope-duty');
  if (lbl) lbl.textContent = `${pct.toFixed(1)} %`;
  updateScopeTelemetry();
  playLabTone(680, 0.04);
}

function onScopeFreqInput(idxVal) {
  const idx = Math.max(0, Math.min(FREQ_PRESETS.length - 1, parseInt(idxVal, 10) - 1));
  state.frequencyHz = FREQ_PRESETS[idx];
  updateScopeControls();
}

function setFreqValue(hz) {
  state.frequencyHz = hz;
  updateScopeControls();
  playLabTone(680, 0.04);
}

function onScopeBitsChange() {
  state.resBits = parseInt(document.getElementById('sel-scope-bits')?.value || '12', 10);
  updateScopeControls();
}

function onScopeTimebaseInput(tbVal) {
  const timebases = [0.05, 0.1, 0.2, 0.5, 1.0, 5.0];
  const idx = Math.max(0, Math.min(timebases.length - 1, parseInt(tbVal, 10) - 1));
  state.timebaseMsPerDiv = timebases[idx];
  const lbl = document.getElementById('lbl-scope-timebase');
  if (lbl) lbl.textContent = `${state.timebaseMsPerDiv} ms / Div`;
}

function toggleScopePause() {
  state.scopePaused = !state.scopePaused;
  const btn = document.getElementById('btn-pause-scope');
  if (btn) {
    btn.innerHTML = state.scopePaused
      ? '<i class="fa-solid fa-play"></i> <span>เล่นคลื่นต่อ</span>'
      : '<i class="fa-solid fa-pause"></i> <span>หยุดคลื่นชั่วคราว</span>';
  }
}

function resetScopeParams() {
  state.dutyPercent = 50.0;
  state.frequencyHz = state.boardMode === 'esp' ? 5000 : 490;
  state.resBits = state.boardMode === 'esp' ? 12 : 8;
  state.timebaseMsPerDiv = 0.5;

  document.getElementById('slider-scope-duty').value = 50;
  updateScopeControls();
}

function updateScopeControls() {
  const freqLbl = document.getElementById('lbl-scope-freq');
  if (freqLbl) {
    if (state.frequencyHz >= 1000) freqLbl.textContent = `${(state.frequencyHz / 1000).toFixed(1)} kHz (${state.frequencyHz} Hz)`;
    else freqLbl.textContent = `${state.frequencyHz} Hz`;
  }
  const bitsLbl = document.getElementById('lbl-scope-bits');
  const maxVal = (1 << state.resBits) - 1;
  if (bitsLbl) bitsLbl.textContent = `${state.resBits}-bit (0–${maxVal})`;

  updateScopeTelemetry();
}

function updateScopeTelemetry() {
  const maxVal = (1 << state.resBits) - 1;
  const digitalVal = Math.round((state.dutyPercent / 100.0) * maxVal);
  const periodMs = (1.0 / state.frequencyHz) * 1000.0;
  const tOnMs = periodMs * (state.dutyPercent / 100.0);
  const tOffMs = periodMs - tOnMs;
  const vPeak = state.boardMode === 'esp' ? 3.30 : 5.00;
  const vAvg = vPeak * (state.dutyPercent / 100.0);

  // Update chips
  document.getElementById('chip-duty-pct').textContent = `${state.dutyPercent.toFixed(1)} %`;
  document.getElementById('chip-duty-val').textContent = `Duty: ${digitalVal} / ${maxVal}`;
  document.getElementById('chip-period-t').textContent = `${periodMs.toFixed(3)} ms`;
  document.getElementById('chip-freq-val').textContent = `Freq: ${state.frequencyHz.toLocaleString()} Hz`;
  document.getElementById('chip-ton-toff').textContent = `${tOnMs.toFixed(3)} / ${tOffMs.toFixed(3)} ms`;
  document.getElementById('chip-v-avg').textContent = `${vAvg.toFixed(2)} V`;
  document.getElementById('chip-v-peak').textContent = `V_peak: ${vPeak.toFixed(2)}V`;
  document.getElementById('chip-res-bits').textContent = `${state.resBits}-bit`;
  document.getElementById('chip-res-levels').textContent = `${(maxVal + 1).toLocaleString()} ระดับ`;

  // Motor Whine telemetry
  const whineChip = document.getElementById('chip-motor-whine');
  const whineBadge = document.getElementById('badge-motor-whine');
  if (whineChip && whineBadge) {
    if (state.frequencyHz >= 18000) {
      whineChip.textContent = 'เงียบสนิท (Ultrasonic)';
      whineChip.style.color = '#34d399';
      whineBadge.textContent = 'พ้นย่านหูมนุษย์ (Silent)';
      whineBadge.className = 'chip-badge on';
    } else if (state.frequencyHz >= 400 && state.frequencyHz <= 3000) {
      whineChip.textContent = `เสียงหวีดชัดเจน (~${state.frequencyHz}Hz)`;
      whineChip.style.color = '#f43f5e';
      whineBadge.textContent = '⚠️ มอเตอร์สั่นเสียงดัง';
      whineBadge.className = 'chip-badge warn';
    } else {
      whineChip.textContent = 'เสียงความถี่ต่ำ / ปานกลาง';
      whineChip.style.color = '#fbbf24';
      whineBadge.textContent = 'พอได้ยิน';
      whineBadge.className = 'chip-badge off';
    }
  }

  // Update Solver Box
  const solverBox = document.getElementById('pwm-math-solver-box');
  if (solverBox) {
    const fMaxEsp = Math.round(80000000 / Math.pow(2, state.resBits));
    solverBox.innerHTML = `
      <div class="solver-box">
        <div class="solver-header">
          <span>สมการวิเคราะห์รูปคลื่น PWM (${state.boardMode.toUpperCase()} • ${state.resBits}-Bit)</span>
          <span class="badge badge-cyan">Period T = ${periodMs.toFixed(3)} ms</span>
        </div>
        <div class="solver-steps">
          • คาบเวลาทั้งหมด: <strong>T = 1 / f = 1 / ${state.frequencyHz} Hz = <span style="color:#38bdf8;">${periodMs.toFixed(4)} ms</span></strong><br>
          • เวลาสถานะ HIGH: <strong>T<sub>ON</sub> = T × (${state.dutyPercent.toFixed(1)} / 100) = <span style="color:#10b981;">${tOnMs.toFixed(4)} ms</span></strong> (T<sub>OFF</sub> = ${tOffMs.toFixed(4)} ms)<br>
          • ค่าดิจิทัลที่เขียนในโค้ด: <strong>Duty Val = ${digitalVal} / ${maxVal}</strong> (เทียบเท่า ${state.boardMode === 'esp' ? 'ledcWrite' : 'analogWrite'})<br>
          • แรงดันเอาต์พุตเฉลี่ย: <strong>V<sub>avg</sub> = ${vPeak.toFixed(1)}V × ${state.dutyPercent.toFixed(1)}% = <span style="color:#facc15;">${vAvg.toFixed(2)} V</span></strong><br>
          • ความถี่สูงสุดที่ ESP32 ทำได้ที่ ${state.resBits}-bit: <strong>f<sub>max</sub> = 80MHz / 2<sup>${state.resBits}</sup> = ${fMaxEsp.toLocaleString()} Hz</strong>
        </div>
      </div>
    `;
  }
}

function drawOscilloscopeCanvas() {
  const canvas = document.getElementById('canvas-pwm-oscilloscope');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#030712';
  ctx.fillRect(0, 0, w, h);

  const padLeft = 70, padRight = 160, padTop = 30, padBottom = 40;
  const plotW = w - padLeft - padRight;
  const plotH = h - padTop - padBottom;

  // Grid background
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
  ctx.lineWidth = 1;
  const numDivX = 10;
  const numDivY = 8;
  for (let i = 0; i <= numDivX; i++) {
    const x = padLeft + (i / numDivX) * plotW;
    ctx.beginPath(); ctx.moveTo(x, padTop); ctx.lineTo(x, padTop + plotH); ctx.stroke();
  }
  for (let j = 0; j <= numDivY; j++) {
    const y = padTop + (j / numDivY) * plotH;
    ctx.beginPath(); ctx.moveTo(padLeft, y); ctx.lineTo(padLeft + plotW, y); ctx.stroke();
  }

  const yHigh = padTop + 8;
  const yLow = padTop + plotH - 8;

  // Reference Baselines (V_peak HIGH & 0.0V GND LOW)
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 4]);
  ctx.beginPath(); ctx.moveTo(padLeft, yHigh); ctx.lineTo(padLeft + plotW, yHigh); ctx.stroke();

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.58)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 4]);
  ctx.beginPath(); ctx.moveTo(padLeft, yLow); ctx.lineTo(padLeft + plotW, yLow); ctx.stroke();
  ctx.setLineDash([]);

  // Y-axis Scale Labels aligned with yHigh and yLow
  const vPeak = state.boardMode === 'esp' ? 3.30 : 5.00;
  ctx.font = 'bold 10px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#38bdf8';
  ctx.fillText(`${vPeak.toFixed(1)}V (1)`, padLeft - 6, yHigh + 3);
  ctx.fillStyle = '#94a3b8';
  ctx.fillText(`${(vPeak / 2).toFixed(1)}V`, padLeft - 6, (yHigh + yLow) / 2 + 3);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText('0.0V (0)', padLeft - 6, yLow + 3);

  // Time calculations for wave
  const periodMs = (1.0 / state.frequencyHz) * 1000.0;
  const totalMsOnScreen = numDivX * state.timebaseMsPerDiv;
  const dutyRatio = state.dutyPercent / 100.0;

  if (!state.scopePaused) {
    // Continuous smooth animation phase
    state.phase += (periodMs / 100.0);
  }

  // Draw Dashed Average Voltage Line V_avg (Amber)
  const vAvg = vPeak * dutyRatio;
  const yAvg = yLow - (vAvg / vPeak) * (yLow - yHigh);
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.85)';
  ctx.lineWidth = 1.8;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.moveTo(padLeft, yAvg);
  ctx.lineTo(padLeft + plotW, yAvg);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#fbbf24';
  ctx.textAlign = 'left';
  ctx.fillText(`V_avg = ${vAvg.toFixed(2)}V`, padLeft + 12, Math.max(padTop + 14, yAvg - 6));

  // Shaded fill under PWM HIGH pulses down to 0.0V baseline
  ctx.fillStyle = 'rgba(56, 189, 248, 0.11)';
  ctx.beginPath();
  ctx.moveTo(padLeft, yLow);
  for (let px = 0; px <= plotW; px++) {
    const tMs = (px / plotW) * totalMsOnScreen + state.phase;
    const cyclePos = (tMs % periodMs) / periodMs;
    const isHigh = cyclePos < dutyRatio;
    const py = isHigh ? yHigh : yLow;
    ctx.lineTo(padLeft + px, py);
  }
  ctx.lineTo(padLeft + plotW, yLow);
  ctx.closePath();
  ctx.fill();

  // Draw Square Wave (Cyan, Glowing)

  ctx.save();
  ctx.shadowColor = '#38bdf8';
  ctx.shadowBlur = 12;
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.8;
  ctx.beginPath();

  for (let px = 0; px <= plotW; px++) {
    const tMs = (px / plotW) * totalMsOnScreen + state.phase;
    const cyclePos = (tMs % periodMs) / periodMs;
    const isHigh = cyclePos < dutyRatio;
    const py = isHigh ? yHigh : yLow;

    const actualX = padLeft + px;
    if (px === 0) {
      ctx.moveTo(actualX, py);
    } else {
      const prevTMs = ((px - 1) / plotW) * totalMsOnScreen + state.phase;
      const prevPos = (prevTMs % periodMs) / periodMs;
      const prevHigh = prevPos < dutyRatio;
      const prevPy = prevHigh ? yHigh : yLow;
      if (prevPy !== py) ctx.lineTo(actualX, prevPy);
      ctx.lineTo(actualX, py);
    }
  }
  ctx.stroke();
  ctx.restore();

  // If Load is 'filter', draw smooth RC Low-Pass Wave alongside
  if (state.loadMode === 'filter') {
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let px = 0; px <= plotW; px++) {
      const tMs = (px / plotW) * totalMsOnScreen;
      const rippleAmp = Math.max(0.01, Math.min(0.25, 12.0 / state.frequencyHz));
      const py = yAvg + Math.sin(tMs * (2 * Math.PI / periodMs)) * (rippleAmp * plotH);
      if (px === 0) ctx.moveTo(padLeft + px, py);
      else ctx.lineTo(padLeft + px, py);
    }
    ctx.stroke();
    ctx.fillStyle = '#10b981';
    ctx.fillText('〰️ RC Filtered DC (Smooth)', padLeft + plotW - 170, yAvg + 18);
  }

  // Draw Load Simulator on Right Side of Scope (x = w - padRight .. w)
  drawScopeLoadPreview(ctx, w - padRight + 10, padTop, padRight - 20, plotH);
}

function drawScopeLoadPreview(ctx, x, y, width, height) {
  // Container Box for Load Preview
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 11px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('จำลองโหลดจริง', x + width / 2, y + 22);

  const dutyRatio = state.dutyPercent / 100.0;
  const cx = x + width / 2;
  const cy = y + height / 2;

  if (state.loadMode === 'led') {
    // 💡 LED Dimmer Simulation
    ctx.save();
    const glowRad = 8 + dutyRatio * 32;
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = glowRad;
    ctx.fillStyle = `rgba(56, 189, 248, ${Math.max(0.1, dutyRatio)})`;
    ctx.beginPath(); ctx.arc(cx, cy - 10, 26, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px "JetBrains Mono", monospace';
    ctx.fillText(`สว่าง ${(dutyRatio * 100).toFixed(0)}%`, cx, cy + 45);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px "Sarabun", sans-serif';
    ctx.fillText('LED PWM Dimmer', cx, cy + 62);

  } else if (state.loadMode === 'motor') {
    // 🌀 DC Motor / Fan Simulation
    const motorSpeed = dutyRatio * 4500; // RPM
    const angle = (Date.now() * 0.005 * dutyRatio) % (Math.PI * 2);

    // Motor Hub
    ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy - 10, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // 4 Fan Blades
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4;
    for (let b = 0; b < 4; b++) {
      const a = angle + (b * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 10);
      ctx.lineTo(cx + Math.cos(a) * 30, cy - 10 + Math.sin(a) * 30);
      ctx.stroke();
    }

    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 12px "JetBrains Mono", monospace';
    ctx.fillText(`${Math.round(motorSpeed)} RPM`, cx, cy + 45);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px "Sarabun", sans-serif';
    ctx.fillText(state.frequencyHz >= 18000 ? '🔊 เงียบสนิท' : '🔊 มีเสียงฮัม', cx, cy + 62);

  } else if (state.loadMode === 'servo') {
    // 🤖 RC Servo Simulation (50Hz, 1.0ms to 2.0ms -> 0 to 180 deg)
    // 50Hz = 20ms period. 1ms = 5% duty, 1.5ms = 7.5% duty, 2.0ms = 10% duty
    let servoDeg = Math.round((dutyRatio / 0.12) * 180);
    servoDeg = Math.max(0, Math.min(180, servoDeg));

    // Servo casing
    ctx.fillStyle = '#0284c7';
    ctx.beginPath(); ctx.roundRect(cx - 30, cy - 25, 60, 45, 6); ctx.fill();

    // Servo Horn
    const hornAngle = ((servoDeg - 90) * Math.PI) / 180;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 2);
    ctx.lineTo(cx + Math.cos(hornAngle) * 28, cy - 2 + Math.sin(hornAngle) * 28);
    ctx.stroke();

    ctx.fillStyle = '#6ee7b7';
    ctx.font = 'bold 12px "JetBrains Mono", monospace';
    ctx.fillText(`${servoDeg}° / 180°`, cx, cy + 45);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px "Sarabun", sans-serif';
    ctx.fillText('RC Servo 50Hz', cx, cy + 62);

  } else if (state.loadMode === 'filter') {
    // 〰️ RC Low-Pass Filtered Voltage Meter
    const vPeak = state.boardMode === 'esp' ? 3.30 : 5.00;
    const vAvg = vPeak * dutyRatio;
    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 18px "JetBrains Mono", monospace';
    ctx.fillText(`${vAvg.toFixed(2)} V`, cx, cy - 5);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '11px "Sarabun", sans-serif';
    ctx.fillText('แรงดันไฟตรง DAC', cx, cy + 18);
    ctx.fillStyle = '#64748b';
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillText(`fc ≈ 15.9 Hz`, cx, cy + 40);
  }
}

/* =========================================================================
   6. TAB 3: WOKWI ON VS CODE INTERACTIVE SIMULATION & CODE EXERCISE
   ========================================================================= */
const wokwiSimState = {
  dutyPercent: 50.0,
  potAngle: 135,
  dragging: false,
  knobCx: 145,
  knobCy: 185,
  knobR: 44
};

function initWokwiEvents() {
  const canvas = document.getElementById('canvas-wokwi-pwm');
  if (!canvas) return;

  function handlePointer(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const mx = (e.clientX - rect.left) * scaleX;
    const my = (e.clientY - rect.top) * scaleY;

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
      updateWokwiDuty(pct);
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

function updateWokwiDuty(pct) {
  wokwiSimState.dutyPercent = Math.max(0, Math.min(100, pct));
  const dutyVal = Math.round((wokwiSimState.dutyPercent / 100.0) * 4095);
  const vAvg = (wokwiSimState.dutyPercent / 100.0) * 3.3;

  const sumEl = document.getElementById('wokwi-pwm-summary');
  if (sumEl) sumEl.textContent = `Duty: ${wokwiSimState.dutyPercent.toFixed(1)}% | V_avg: ${vAvg.toFixed(2)}V`;

  const logEl = document.getElementById('wokwi-serial-log');
  if (logEl) {
    logEl.innerHTML =
      `<div>[ESP32 PWM] Pot:${dutyVal} | Duty:${wokwiSimState.dutyPercent.toFixed(1)}% | V_avg:${vAvg.toFixed(2)}V | Freq:5000Hz</div>` +
      logEl.innerHTML.split('</div>').slice(0, 2).join('</div>');
  }
}

function drawWokwiSimulationCanvas() {
  const canvas = document.getElementById('canvas-wokwi-pwm');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#050b14';
  ctx.fillRect(0, 0, w, h);

  // 1. Potentiometer (Left)
  const kx = wokwiSimState.knobCx, ky = wokwiSimState.knobCy, kr = wokwiSimState.knobR;
  ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(45, 60, 200, 250, 14); ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 12px "Chakra Petch", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('wokwi-potentiometer (GPIO36)', kx, 85);
  ctx.fillStyle = '#94a3b8'; ctx.font = '10px "Sarabun", sans-serif';
  ctx.fillText('คลิกค้างเพื่อหมุนปรับ Duty Cycle!', kx, 102);

  const startRad = (135 * Math.PI) / 180;
  const endRad = (405 * Math.PI) / 180;
  const curRad = ((135 + (wokwiSimState.dutyPercent / 100) * 270) * Math.PI) / 180;

  ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(kx, ky, kr + 8, startRad, endRad); ctx.stroke();
  ctx.strokeStyle = '#38bdf8';
  ctx.beginPath(); ctx.arc(kx, ky, kr + 8, startRad, curRad); ctx.stroke();

  // Knob Body
  ctx.fillStyle = '#0284c7'; ctx.strokeStyle = '#bae6fd'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(kx, ky, kr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Indicator
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(kx, ky);
  ctx.lineTo(kx + Math.cos(curRad) * (kr - 5), ky + Math.sin(curRad) * (kr - 5));
  ctx.stroke();

  ctx.fillStyle = '#facc15'; ctx.font = 'bold 12px "JetBrains Mono", monospace';
  ctx.fillText(`Duty: ${wokwiSimState.dutyPercent.toFixed(0)}%`, kx, 268);

  // 2. ESP32 Board (Center)
  const bx = 295, by = 55, bw = 185, bh = 290;
  ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#475569'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 12); ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(bx + 25, by + 25, bw - 50, 100);
  ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 13px "JetBrains Mono", monospace';
  ctx.fillText('ESP32-LEDC', bx + bw / 2, by + 70);
  ctx.fillStyle = '#94a3b8'; ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText('5 kHz PWM Generator', bx + bw / 2, by + 92);

  // Wire from Pot to ESP32
  ctx.textAlign = 'left';
  ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(245, 185); ctx.lineTo(bx, 185); ctx.stroke();
  ctx.fillStyle = '#facc15'; ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText('GPIO 36', bx + 8, 189);

  // 3. Output: PWM LED on GPIO 18 (Top Right)
  const lx = 545, ly = 65, lw = 175, lh = 120;
  ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#334155';
  ctx.beginPath(); ctx.roundRect(lx, ly, lw, lh, 10); ctx.fill(); ctx.stroke();

  // Wire GPIO 18
  ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(bx + bw, 120); ctx.lineTo(lx, 120); ctx.stroke();
  ctx.fillStyle = '#38bdf8'; ctx.fillText('GPIO 18', bx + bw - 58, 124);

  const glowAlpha = Math.max(0.1, wokwiSimState.dutyPercent / 100.0);
  ctx.save();
  ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 30 * glowAlpha;
  ctx.fillStyle = `rgba(56, 189, 248, ${glowAlpha})`;
  ctx.beginPath(); ctx.arc(lx + 88, ly + 52, 22, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 11px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`LED Dimmer (${wokwiSimState.dutyPercent.toFixed(0)}%)`, lx + 88, ly + 102);

  // 4. Output: Servo on GPIO 19 (Bottom Right)
  const sx = 545, sy = 210, sw = 175, sh = 135;
  ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#334155';
  ctx.beginPath(); ctx.roundRect(sx, sy, sw, sh, 10); ctx.fill(); ctx.stroke();

  // Wire GPIO 19
  ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(bx + bw, 275); ctx.lineTo(sx, 275); ctx.stroke();
  ctx.textAlign = 'left'; ctx.fillStyle = '#fb923c';
  ctx.fillText('GPIO 19', bx + bw - 58, 279);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fb923c'; ctx.font = 'bold 11px "JetBrains Mono", monospace';
  ctx.fillText('wokwi-servo (50Hz PWM)', sx + sw / 2, sy + 30);

  const sDeg = Math.round((wokwiSimState.dutyPercent / 100.0) * 180);
  ctx.fillStyle = '#34d399'; ctx.font = 'bold 14px "JetBrains Mono", monospace';
  ctx.fillText(`หมุน: ${sDeg} องศา`, sx + sw / 2, sy + 75);
  ctx.fillStyle = '#94a3b8'; ctx.font = '10px "Sarabun", sans-serif';
  ctx.fillText('พัลส์ 1.0ms–2.0ms', sx + sw / 2, sy + 100);
}

function switchWokwiCodeTab(tab, btnEl) {
  ['esp3', 'esp2', 'uno', 'diagram'].forEach(t => {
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
  playLabTone(800, 0.05);
  alert('คัดลอก diagram.json เรียบร้อยแล้ว!');
}

function openProjectInVsCode() {
  const workspacePath = '/Users/allarmmac/myjob_folder/MyLaB/MCU_WebApps/basic_pwm/vscode-wokwi-template';
  window.location.href = `vscode://file${workspacePath}`;
}

function checkCodeBlanks(tab) {
  let rules = [];
  let statusEl = null;

  if (tab === 'esp3') {
    rules = [
      { id: 'blank-esp3-1', valid: ['ledcAttach'] },
      { id: 'blank-esp3-2', valid: ['ledcWrite', 'analogWrite'] }
    ];
    statusEl = document.getElementById('blank-status-esp3');
  } else if (tab === 'esp2') {
    rules = [
      { id: 'blank-esp2-1', valid: ['ledcSetup'] },
      { id: 'blank-esp2-2', valid: ['ledcAttachPin'] },
      { id: 'blank-esp2-3', valid: ['ledcWrite'] }
    ];
    statusEl = document.getElementById('blank-status-esp2');
  } else if (tab === 'uno') {
    rules = [
      { id: 'blank-uno-1', valid: ['map'] },
      { id: 'blank-uno-2', valid: ['analogWrite'] }
    ];
    statusEl = document.getElementById('blank-status-uno');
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
      playLabTone(880, 0.08);
    } else {
      statusEl.style.color = '#fbbf24';
      statusEl.textContent = `ถูกต้อง ${correctCount}/${rules.length} จุด (ลองทบทวนช่องสีแดง)`;
      playLabTone(440, 0.05);
    }
  }
}

/* =========================================================================
   7. TAB 4: WEB SERIAL API (REAL HARDWARE TELEMETRY)
   ========================================================================= */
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
    alert('เบราว์เซอร์นี้ไม่รองรับ Web Serial API (กรุณาใช้งานบน Google Chrome หรือ Edge)');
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
    appendSerialLog(`[Connected to MCU @ ${baud} baud]`);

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
            parseHardwarePwmLine(line.trim());
          }
        });
      }
    }
  } catch (err) {
    appendSerialLog('[Serial Notice]: ' + err.message);
    serialPort = null;
  }
}

function parseHardwarePwmLine(line) {
  // Matches Duty:75.0% or similar telemetry
  const mDuty = line.match(/Duty\s*:\s*([\d\.]+)%/i);
  if (mDuty) {
    const pct = parseFloat(mDuty[1]);
    state.dutyPercent = pct;
    const slider = document.getElementById('slider-scope-duty');
    if (slider) slider.value = pct;
    updateScopeTelemetry();
  }
  const mFreq = line.match(/Freq\s*:\s*(\d+)Hz/i);
  if (mFreq) {
    state.frequencyHz = parseInt(mFreq[1], 10);
    updateScopeControls();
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
    appendSerialLog('[Hardware Reset Pulse Sent]');
  } catch (e) {}
}

async function sendSerialCommand() {
  const input = document.getElementById('serial-tx-input');
  if (!input || !input.value.trim()) return;
  const cmd = input.value.trim();
  appendSerialLog('> TX: ' + cmd);
  parseHardwarePwmLine(cmd);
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
   8. TAB 5: 12-QUESTION QUIZ & GOOGLE SHEETS INTEGRATION
   (STRICT: NEVER REVEAL CORRECT ANSWER ON ERROR)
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
  playLabTone(680, 0.04);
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
  playLabTone(880, 0.08);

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
  playLabTone(550, 0.04);
}

function exportQuizCSV() {
  const sid = document.getElementById('input-student-id')?.value.trim() || 'N/A';
  const sname = document.getElementById('input-student-name')?.value.trim() || 'ไม่ระบุชื่อ';
  const sclass = document.getElementById('input-student-class')?.value.trim() || 'N/A';
  const ts = new Date().toLocaleString('th-TH');

  const rows = [
    ['Timestamp', 'Student_ID', 'Student_Name', 'Class', 'Module', 'Score', 'Total'],
    [ts, sid, sname, sclass, 'pwm_esp32_vs_uno_lab', currentQuizScore, QUIZ_DATA.length]
  ];
  const csvContent = '\uFEFF' + rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `pwm_score_${sid}.csv`;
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
  if (gasUrl) localStorage.setItem('gas_url_basic_pwm', gasUrl);

  sessionHistory.unshift({
    time: new Date().toLocaleTimeString('th-TH'),
    id: sid,
    name: sname,
    module: 'PWM Control (ESP32 vs Uno R3)',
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
        module: 'basic_pwm_lab',
        score: currentQuizScore,
        total: QUIZ_DATA.length,
        details: `Duty=${state.dutyPercent.toFixed(1)}%, Freq=${state.frequencyHz}Hz, Bits=${state.resBits}, Board=${state.boardMode}`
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
      body: JSON.stringify({ action: 'ping', module: 'basic_pwm_lab' })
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
   9. INITIALIZATION & 60 FPS ANIMATION LOOP
   ========================================================================= */
window.addEventListener('DOMContentLoaded', () => {
  const boxDiagram = document.getElementById('box-diagram-json');
  if (boxDiagram) boxDiagram.textContent = JSON.stringify(WOKWI_DIAGRAM_OBJ, null, 2);

  // Restore saved student info & GAS URL
  const params = new URLSearchParams(window.location.search);
  const gasParam = params.get('gas');
  if (gasParam) localStorage.setItem('gas_url_basic_pwm', gasParam);

  const savedGas = localStorage.getItem('gas_url_basic_pwm');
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
  switchTheoryTopic('esp');
  updateScopeControls();
  updateWokwiDuty(50);
  initWokwiEvents();
  renderQuiz();

  // 60 FPS Loop
  function animateLoop() {
    drawTheoryCanvas();
    drawOscilloscopeCanvas();
    drawWokwiSimulationCanvas();
    requestAnimationFrame(animateLoop);
  }
  requestAnimationFrame(animateLoop);
});
