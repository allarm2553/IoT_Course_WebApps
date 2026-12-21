/**
 * ===================================================================
 * ESP32 I2C Display Lab: OLED SSD1306 & LCD1602 Interactive WebApp
 * 60 FPS Dual-Channel Logic Analyzer, Virtual Display Emulators & Quiz
 * ===================================================================
 */

/* ===================================================================
   1. GLOBAL STATE & WEB AUDIO SYNTHESIZER
   =================================================================== */
let audioCtx = null;
let soundEnabled = true;

const state = {
  activeTab: 'tab-arch',
  audioEnabled: true,

  // Logic Analyzer State
  logicPaused: false,
  logicSpeed: 1.0,
  logicZoom: 'macro', // 'macro', 'addr', 'bit'
  simTarget: 'oled',  // 'oled' (0x3C), 'lcd' (0x27)
  logicTime: 0,
  stepRequested: false,

  // Virtual Displays State
  oledMode: 'dash', // 'dash', 'chart', 'shapes', 'cursor'
  oledContrast: 1.0,
  oledCursorX: 16,
  oledCursorY: 24,
  oledTextSize: 1,
  oledShowCrosshair: true,
  oledCursorText: 'Hello ESP32!',

  lcdBacklight: true,
  lcdTheme: 'green', // 'green', 'blue'
  lcdCursorCol: 0,
  lcdCursorRow: 0,
  lcdCursorText: 'ESP32 LCD',
  displayTick: 0,

  // Wokwi Experiment
  wokwiExp: 'oled', // 'oled', 'lcd', 'dual'

  // Quiz State
  quizAnswers: {},
  quizGraded: {}
};

function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

function playTone(freq, duration = 0.05, type = 'sine', gainVal = 0.08) {
  if (!soundEnabled) return;
  try {
    initAudio();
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

function toggleAudio() {
  soundEnabled = !soundEnabled;
  const statusEl = document.getElementById('sound-status-text');
  const btn = document.getElementById('btn-sound-toggle');
  if (soundEnabled) {
    if (statusEl) statusEl.textContent = 'เสียง: เปิด';
    if (btn) btn.innerHTML = '<i class="fa-solid fa-volume-high"></i> <span>เสียง: เปิด</span>';
    playTone(720, 0.05);
  } else {
    if (statusEl) statusEl.textContent = 'เสียง: ปิด';
    if (btn) btn.innerHTML = '<i class="fa-solid fa-volume-xmark"></i> <span>เสียง: ปิด</span>';
  }
}

/* ===================================================================
   2. TAB NAVIGATION
   =================================================================== */
function switchTab(tabId) {
  state.activeTab = tabId;
  playTone(800, 0.04);

  document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.nav-tab').forEach(el => el.classList.remove('active'));

  const targetTab = document.getElementById(tabId);
  if (targetTab) targetTab.classList.add('active');

  const tabBtns = document.querySelectorAll('.nav-tab');
  const tabMap = {
    'tab-arch': 0,
    'tab-logic': 1,
    'tab-virtual': 2,
    'tab-wokwi': 3,
    'tab-quiz': 4,
    'tab-labsheet': 5
  };
  if (tabMap[tabId] !== undefined && tabBtns[tabMap[tabId]]) {
    tabBtns[tabMap[tabId]].classList.add('active');
  }

  if (tabId === 'tab-arch') {
    renderSvgWiring();
  }
  if (tabId === 'tab-wokwi') {
    renderWokwiSvgView();
  }
}

/* ===================================================================
   3. ZERO-COLLISION VECTOR SVG WIRING SCHEMATICS
   =================================================================== */
function getCleanOledSvg() {
  return `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 380" style="width:100%;max-width:880px;height:auto;display:inline-block;">
    <defs>
      <linearGradient id="oled-grad-esp" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#1e1b4b"/>
        <stop offset="100%" stop-color="#0f172a"/>
      </linearGradient>
      <linearGradient id="oled-grad-screen" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#020617"/>
        <stop offset="100%" stop-color="#000000"/>
      </linearGradient>
      <filter id="oled-shadow" x="-5%" y="-5%" width="110%" height="110%">
        <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#000" flood-opacity="0.6"/>
      </filter>
    </defs>

    <!-- Background Canvas -->
    <rect width="880" height="380" fill="#030712" rx="10"/>

    <!-- Subtle Grid Lines -->
    <g stroke="rgba(56,189,248,0.04)" stroke-width="1">
      <line x1="0" y1="50" x2="880" y2="50"/><line x1="0" y1="100" x2="880" y2="100"/>
      <line x1="0" y1="150" x2="880" y2="150"/><line x1="0" y1="200" x2="880" y2="200"/>
      <line x1="0" y1="250" x2="880" y2="250"/><line x1="0" y1="300" x2="880" y2="300"/>
      <line x1="0" y1="350" x2="880" y2="350"/>
    </g>

    <!-- ==================== 1. ESP32 DevKit Board (Left) ==================== -->
    <g filter="url(#oled-shadow)">
      <rect x="50" y="40" width="180" height="300" rx="10" fill="url(#oled-grad-esp)" stroke="#6366f1" stroke-width="2"/>
      <text x="140" y="70" fill="#ffffff" font-family="'Orbitron', sans-serif" font-size="14" font-weight="800" text-anchor="middle">ESP32 DevKit</text>
      
      <!-- MCU Chip Shield -->
      <rect x="75" y="85" width="130" height="50" rx="4" fill="#312e81" stroke="#818cf8" stroke-width="1"/>
      <text x="140" y="115" fill="#c7d2fe" font-family="'JetBrains Mono', monospace" font-size="10" text-anchor="middle">ESP-WROOM-32</text>

      <!-- Pin Ports on Right Side (x=230) -->
      <!-- 3.3V (VCC) -->
      <circle cx="230" cy="165" r="5" fill="#f43f5e"/>
      <text x="218" y="169" fill="#f43f5e" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" text-anchor="end">3.3V (3V3)</text>

      <!-- GND -->
      <circle cx="230" cy="210" r="5" fill="#94a3b8"/>
      <text x="218" y="214" fill="#94a3b8" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" text-anchor="end">GND</text>

      <!-- GPIO 21 (SDA) -->
      <circle cx="230" cy="255" r="5" fill="#38bdf8"/>
      <text x="218" y="259" fill="#38bdf8" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" text-anchor="end">GPIO 21 (SDA)</text>

      <!-- GPIO 22 (SCL) -->
      <circle cx="230" cy="300" r="5" fill="#fde047"/>
      <text x="218" y="304" fill="#fde047" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" text-anchor="end">GPIO 22 (SCL)</text>
    </g>

    <!-- ==================== 2. OLED SSD1306 Module (Right) ==================== -->
    <g filter="url(#oled-shadow)">
      <rect x="560" y="45" width="270" height="290" rx="10" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
      
      <!-- Module Header -->
      <text x="695" y="75" fill="#38bdf8" font-family="'Orbitron', sans-serif" font-size="14" font-weight="700" text-anchor="middle">OLED SSD1306</text>
      <text x="695" y="95" fill="#94a3b8" font-family="'JetBrains Mono', monospace" font-size="11" text-anchor="middle">128x64 Graphic (I2C: 0x3C)</text>

      <!-- OLED Display Glass Area -->
      <rect x="585" y="110" width="220" height="95" rx="6" fill="url(#oled-grad-screen)" stroke="#0284c7" stroke-width="1.5"/>
      <text x="695" y="138" fill="#38bdf8" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" text-anchor="middle">ESP32 OLED LAB</text>
      <text x="695" y="158" fill="#38bdf8" font-family="'JetBrains Mono', monospace" font-size="10" text-anchor="middle">Address: 0x3C (7-bit)</text>
      <text x="695" y="180" fill="#34d399" font-family="'JetBrains Mono', monospace" font-size="10" text-anchor="middle">&gt; Display Active_</text>

      <!-- Pins on Left Side of OLED (x=560) -->
      <!-- VCC -->
      <circle cx="560" cy="165" r="5" fill="#f43f5e"/>
      <text x="572" y="169" fill="#f43f5e" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" text-anchor="start">VCC (3.3V)</text>

      <!-- GND -->
      <circle cx="560" cy="210" r="5" fill="#94a3b8"/>
      <text x="572" y="214" fill="#cbd5e1" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" text-anchor="start">GND</text>

      <!-- SDA -->
      <circle cx="560" cy="255" r="5" fill="#38bdf8"/>
      <text x="572" y="259" fill="#38bdf8" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" text-anchor="start">SDA</text>

      <!-- SCL -->
      <circle cx="560" cy="300" r="5" fill="#fde047"/>
      <text x="572" y="304" fill="#fde047" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" text-anchor="start">SCL</text>
    </g>

    <!-- ==================== 3. DIRECT ZERO-COLLISION WIRE TRACES ==================== -->
    <!-- Wire 1: 3.3V Power Line (Red) -->
    <line x1="230" y1="165" x2="560" y2="165" stroke="#f43f5e" stroke-width="2.5"/>
    <rect x="335" y="152" width="130" height="24" rx="4" fill="#1e1b4b" stroke="#f43f5e" stroke-width="1"/>
    <text x="400" y="168" fill="#f43f5e" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="700" text-anchor="middle">3.3V Power (VCC)</text>

    <!-- Wire 2: GND Common Ground (Slate) -->
    <line x1="230" y1="210" x2="560" y2="210" stroke="#94a3b8" stroke-width="2.5"/>
    <rect x="335" y="198" width="130" height="24" rx="4" fill="#1e1b4b" stroke="#94a3b8" stroke-width="1"/>
    <text x="400" y="214" fill="#cbd5e1" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="700" text-anchor="middle">Common GND</text>

    <!-- Wire 3: SDA Data Line (Cyan) -->
    <line x1="230" y1="255" x2="560" y2="255" stroke="#38bdf8" stroke-width="2.5"/>
    <rect x="335" y="243" width="130" height="24" rx="4" fill="#1e1b4b" stroke="#38bdf8" stroke-width="1"/>
    <text x="400" y="259" fill="#38bdf8" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="700" text-anchor="middle">SDA (GPIO 21)</text>

    <!-- Wire 4: SCL Clock Line (Yellow) -->
    <line x1="230" y1="300" x2="560" y2="300" stroke="#fde047" stroke-width="2.5"/>
    <rect x="335" y="288" width="130" height="24" rx="4" fill="#1e1b4b" stroke="#fde047" stroke-width="1"/>
    <text x="400" y="304" fill="#fde047" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="700" text-anchor="middle">SCL (GPIO 22)</text>
  </svg>
  `;
}

function getCleanLcdSvg() {
  return `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 380" style="width:100%;max-width:880px;height:auto;display:inline-block;">
    <defs>
      <linearGradient id="lcd-grad-esp" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#1e1b4b"/>
        <stop offset="100%" stop-color="#0f172a"/>
      </linearGradient>
      <linearGradient id="lcd-grad-screen" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#14532d"/>
        <stop offset="100%" stop-color="#052e16"/>
      </linearGradient>
      <filter id="lcd-shadow" x="-5%" y="-5%" width="110%" height="110%">
        <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#000" flood-opacity="0.6"/>
      </filter>
    </defs>

    <!-- Background Canvas -->
    <rect width="880" height="380" fill="#030712" rx="10"/>

    <!-- Subtle Grid Lines -->
    <g stroke="rgba(34,197,94,0.05)" stroke-width="1">
      <line x1="0" y1="50" x2="880" y2="50"/><line x1="0" y1="100" x2="880" y2="100"/>
      <line x1="0" y1="150" x2="880" y2="150"/><line x1="0" y1="200" x2="880" y2="200"/>
      <line x1="0" y1="250" x2="880" y2="250"/><line x1="0" y1="300" x2="880" y2="300"/>
      <line x1="0" y1="350" x2="880" y2="350"/>
    </g>

    <!-- ==================== 1. ESP32 DevKit Board (Left) ==================== -->
    <g filter="url(#lcd-shadow)">
      <rect x="50" y="40" width="180" height="300" rx="10" fill="url(#lcd-grad-esp)" stroke="#6366f1" stroke-width="2"/>
      <text x="140" y="70" fill="#ffffff" font-family="'Orbitron', sans-serif" font-size="14" font-weight="800" text-anchor="middle">ESP32 DevKit</text>
      
      <!-- MCU Chip Shield -->
      <rect x="75" y="85" width="130" height="50" rx="4" fill="#312e81" stroke="#818cf8" stroke-width="1"/>
      <text x="140" y="115" fill="#c7d2fe" font-family="'JetBrains Mono', monospace" font-size="10" text-anchor="middle">ESP-WROOM-32</text>

      <!-- Pin Ports on Right Side (x=230) -->
      <!-- 5V (VIN) -->
      <circle cx="230" cy="165" r="5" fill="#fb923c"/>
      <text x="218" y="169" fill="#fb923c" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" text-anchor="end">5V (VIN)</text>

      <!-- GND -->
      <circle cx="230" cy="210" r="5" fill="#94a3b8"/>
      <text x="218" y="214" fill="#94a3b8" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" text-anchor="end">GND</text>

      <!-- GPIO 21 (SDA) -->
      <circle cx="230" cy="255" r="5" fill="#38bdf8"/>
      <text x="218" y="259" fill="#38bdf8" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" text-anchor="end">GPIO 21 (SDA)</text>

      <!-- GPIO 22 (SCL) -->
      <circle cx="230" cy="300" r="5" fill="#fde047"/>
      <text x="218" y="304" fill="#fde047" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" text-anchor="end">GPIO 22 (SCL)</text>
    </g>

    <!-- ==================== 2. LCD 1602 I2C Module (Right) ==================== -->
    <g filter="url(#lcd-shadow)">
      <rect x="540" y="45" width="300" height="290" rx="10" fill="#064e3b" stroke="#22c55e" stroke-width="2"/>
      
      <!-- Module Header -->
      <text x="690" y="75" fill="#86efac" font-family="'JetBrains Mono', monospace" font-size="14" font-weight="700" text-anchor="middle">LCD 1602 I2C (PCF8574)</text>
      <text x="690" y="95" fill="#a7f3d0" font-family="'JetBrains Mono', monospace" font-size="11" text-anchor="middle">16x2 Character Display (I2C: 0x27)</text>

      <!-- LCD 16x2 Display Area -->
      <rect x="565" y="110" width="250" height="95" rx="6" fill="url(#lcd-grad-screen)" stroke="#4ade80" stroke-width="1.5"/>
      <text x="690" y="145" fill="#86efac" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="bold" text-anchor="middle">ESP32 LCD1602</text>
      <text x="690" y="175" fill="#86efac" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="bold" text-anchor="middle">I2C 0x27 Ready</text>

      <!-- Pins on Left Side of LCD (x=540) -->
      <!-- VCC (5V) -->
      <circle cx="540" cy="165" r="5" fill="#fb923c"/>
      <text x="552" y="169" fill="#fb923c" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" text-anchor="start">VCC (5V)</text>

      <!-- GND -->
      <circle cx="540" cy="210" r="5" fill="#94a3b8"/>
      <text x="552" y="214" fill="#cbd5e1" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" text-anchor="start">GND</text>

      <!-- SDA -->
      <circle cx="540" cy="255" r="5" fill="#38bdf8"/>
      <text x="552" y="259" fill="#38bdf8" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" text-anchor="start">SDA</text>

      <!-- SCL -->
      <circle cx="540" cy="300" r="5" fill="#fde047"/>
      <text x="552" y="304" fill="#fde047" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" text-anchor="start">SCL</text>
    </g>

    <!-- ==================== 3. DIRECT ZERO-COLLISION WIRE TRACES ==================== -->
    <!-- Wire 1: 5V Power Line (Orange) -->
    <line x1="230" y1="165" x2="540" y2="165" stroke="#fb923c" stroke-width="2.5"/>
    <rect x="335" y="152" width="130" height="24" rx="4" fill="#1e1b4b" stroke="#fb923c" stroke-width="1"/>
    <text x="400" y="168" fill="#fb923c" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="700" text-anchor="middle">5.0V Power (VIN)</text>

    <!-- Wire 2: GND Common Ground (Slate) -->
    <line x1="230" y1="210" x2="540" y2="210" stroke="#94a3b8" stroke-width="2.5"/>
    <rect x="335" y="198" width="130" height="24" rx="4" fill="#1e1b4b" stroke="#94a3b8" stroke-width="1"/>
    <text x="400" y="214" fill="#cbd5e1" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="700" text-anchor="middle">Common GND</text>

    <!-- Wire 3: SDA Data Line (Cyan) -->
    <line x1="230" y1="255" x2="540" y2="255" stroke="#38bdf8" stroke-width="2.5"/>
    <rect x="335" y="243" width="130" height="24" rx="4" fill="#1e1b4b" stroke="#38bdf8" stroke-width="1"/>
    <text x="400" y="259" fill="#38bdf8" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="700" text-anchor="middle">SDA (GPIO 21)</text>

    <!-- Wire 4: SCL Clock Line (Yellow) -->
    <line x1="230" y1="300" x2="540" y2="300" stroke="#fde047" stroke-width="2.5"/>
    <rect x="335" y="288" width="130" height="24" rx="4" fill="#1e1b4b" stroke="#fde047" stroke-width="1"/>
    <text x="400" y="304" fill="#fde047" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="700" text-anchor="middle">SCL (GPIO 22)</text>
  </svg>
  `;
}

function getCleanDualSvg() {
  return `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 940 440" style="width:100%;max-width:940px;height:auto;display:inline-block;">
    <defs>
      <linearGradient id="dual-grad-esp" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#1e1b4b"/>
        <stop offset="100%" stop-color="#0f172a"/>
      </linearGradient>
      <filter id="dual-shadow" x="-5%" y="-5%" width="110%" height="110%">
        <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#000" flood-opacity="0.6"/>
      </filter>
    </defs>

    <!-- Background Canvas -->
    <rect width="940" height="440" fill="#030712" rx="10"/>

    <!-- Grid -->
    <g stroke="rgba(255,255,255,0.03)" stroke-width="1">
      <line x1="0" y1="60" x2="940" y2="60"/><line x1="0" y1="120" x2="940" y2="120"/>
      <line x1="0" y1="180" x2="940" y2="180"/><line x1="0" y1="240" x2="940" y2="240"/>
      <line x1="0" y1="300" x2="940" y2="300"/><line x1="0" y1="360" x2="940" y2="360"/>
    </g>

    <!-- ==================== 1. ESP32 DevKit Board (Left) ==================== -->
    <g filter="url(#dual-shadow)">
      <rect x="50" y="50" width="180" height="340" rx="10" fill="url(#dual-grad-esp)" stroke="#6366f1" stroke-width="2"/>
      <text x="140" y="82" fill="#ffffff" font-family="'Orbitron', sans-serif" font-size="14" font-weight="800" text-anchor="middle">ESP32 DevKit</text>
      
      <rect x="75" y="98" width="130" height="50" rx="4" fill="#312e81" stroke="#818cf8" stroke-width="1"/>
      <text x="140" y="128" fill="#c7d2fe" font-family="'JetBrains Mono', monospace" font-size="10" text-anchor="middle">ESP-WROOM-32</text>

      <!-- Pins (x=230) -->
      <!-- 3.3V (VCC) -->
      <circle cx="230" cy="170" r="5" fill="#f43f5e"/>
      <text x="218" y="174" fill="#f43f5e" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" text-anchor="end">3.3V (3V3)</text>

      <!-- 5V (VIN) -->
      <circle cx="230" cy="215" r="5" fill="#fb923c"/>
      <text x="218" y="219" fill="#fb923c" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" text-anchor="end">5V (VIN)</text>

      <!-- GND -->
      <circle cx="230" cy="260" r="5" fill="#94a3b8"/>
      <text x="218" y="264" fill="#94a3b8" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" text-anchor="end">GND</text>

      <!-- GPIO 21 (SDA) -->
      <circle cx="230" cy="310" r="5" fill="#38bdf8"/>
      <text x="218" y="314" fill="#38bdf8" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" text-anchor="end">GPIO 21 (SDA)</text>

      <!-- GPIO 22 (SCL) -->
      <circle cx="230" cy="355" r="5" fill="#fde047"/>
      <text x="218" y="359" fill="#fde047" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" text-anchor="end">GPIO 22 (SCL)</text>
    </g>

    <!-- ==================== 2. OLED SSD1306 (Top Right) ==================== -->
    <g filter="url(#dual-shadow)">
      <rect x="620" y="35" width="280" height="175" rx="10" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
      <text x="760" y="62" fill="#38bdf8" font-family="'Orbitron', sans-serif" font-size="13" font-weight="700" text-anchor="middle">OLED SSD1306 (0x3C)</text>

      <rect x="645" y="75" width="230" height="60" rx="4" fill="#000000" stroke="#0284c7" stroke-width="1.2"/>
      <text x="760" y="100" fill="#38bdf8" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" text-anchor="middle">OLED 128x64</text>
      <text x="760" y="120" fill="#34d399" font-family="'JetBrains Mono', monospace" font-size="10" text-anchor="middle">I2C Addr: 0x3C</text>

      <!-- OLED Pins (x=620) -->
      <circle cx="620" cy="65" r="4.5" fill="#f43f5e"/>
      <text x="632" y="69" fill="#f43f5e" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="700" text-anchor="start">VCC (3.3V)</text>

      <circle cx="620" cy="95" r="4.5" fill="#94a3b8"/>
      <text x="632" y="99" fill="#cbd5e1" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="700" text-anchor="start">GND</text>

      <circle cx="620" cy="150" r="4.5" fill="#38bdf8"/>
      <text x="632" y="154" fill="#38bdf8" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="700" text-anchor="start">SDA</text>

      <circle cx="620" cy="185" r="4.5" fill="#fde047"/>
      <text x="632" y="189" fill="#fde047" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="700" text-anchor="start">SCL</text>
    </g>

    <!-- ==================== 3. LCD 1602 I2C (Bottom Right) ==================== -->
    <g filter="url(#dual-shadow)">
      <rect x="620" y="235" width="280" height="175" rx="10" fill="#064e3b" stroke="#22c55e" stroke-width="2"/>
      <text x="760" y="262" fill="#86efac" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="700" text-anchor="middle">LCD 1602 I2C (0x27)</text>

      <rect x="645" y="275" width="230" height="60" rx="4" fill="#14532d" stroke="#4ade80" stroke-width="1.2"/>
      <text x="760" y="300" fill="#86efac" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="bold" text-anchor="middle">LCD1602 PCF8574</text>
      <text x="760" y="320" fill="#86efac" font-family="'JetBrains Mono', monospace" font-size="10" text-anchor="middle">I2C Addr: 0x27</text>

      <!-- LCD Pins (x=620) -->
      <circle cx="620" cy="265" r="4.5" fill="#fb923c"/>
      <text x="632" y="269" fill="#fb923c" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="700" text-anchor="start">VCC (5V)</text>

      <circle cx="620" cy="300" r="4.5" fill="#94a3b8"/>
      <text x="632" y="304" fill="#cbd5e1" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="700" text-anchor="start">GND</text>

      <circle cx="620" cy="350" r="4.5" fill="#38bdf8"/>
      <text x="632" y="354" fill="#38bdf8" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="700" text-anchor="start">SDA</text>

      <circle cx="620" cy="385" r="4.5" fill="#fde047"/>
      <text x="632" y="389" fill="#fde047" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="700" text-anchor="start">SCL</text>
    </g>

    <!-- ==================== 4. COMPLETELY NON-OVERLAPPING DUAL-BUS ROUTING ==================== -->
    
    <!-- 1. 3.3V Trace (Dedicated to OLED only, Red) -->
    <path d="M 230 170 L 270 170 L 270 65 L 620 65" fill="none" stroke="#f43f5e" stroke-width="2.2"/>
    <rect x="360" y="53" width="115" height="22" rx="4" fill="#1e1b4b" stroke="#f43f5e" stroke-width="1"/>
    <text x="417" y="68" fill="#f43f5e" font-family="'JetBrains Mono', monospace" font-size="9.5" font-weight="700" text-anchor="middle">3.3V (OLED Only)</text>

    <!-- 2. 5V Trace (Dedicated to LCD only, Orange) -->
    <path d="M 230 215 L 305 215 L 305 265 L 620 265" fill="none" stroke="#fb923c" stroke-width="2.2"/>
    <rect x="360" y="253" width="115" height="22" rx="4" fill="#1e1b4b" stroke="#fb923c" stroke-width="1"/>
    <text x="417" y="268" fill="#fb923c" font-family="'JetBrains Mono', monospace" font-size="9.5" font-weight="700" text-anchor="middle">5.0V (LCD Only)</text>

    <!-- 3. Common GND (Slate, Highway at x=340) -->
    <path d="M 230 260 L 340 260" fill="none" stroke="#94a3b8" stroke-width="2.2"/>
    <circle cx="340" cy="260" r="4.5" fill="#94a3b8"/>
    <!-- GND Branch up to OLED -->
    <path d="M 340 260 L 340 95 L 620 95" fill="none" stroke="#94a3b8" stroke-width="2.2"/>
    <!-- GND Branch down to LCD -->
    <path d="M 340 260 L 340 300 L 620 300" fill="none" stroke="#94a3b8" stroke-width="2.2"/>
    <circle cx="620" cy="95" r="3.5" fill="#94a3b8"/>
    <circle cx="620" cy="300" r="3.5" fill="#94a3b8"/>
    <rect x="360" y="83" width="105" height="22" rx="4" fill="#1e1b4b" stroke="#94a3b8" stroke-width="1"/>
    <text x="412" y="98" fill="#cbd5e1" font-family="'JetBrains Mono', monospace" font-size="9.5" font-weight="700" text-anchor="middle">Common GND</text>

    <!-- 4. Shared SDA (Cyan, Highway at x=490) -->
    <path d="M 230 310 L 490 310" fill="none" stroke="#38bdf8" stroke-width="2.2"/>
    <circle cx="490" cy="310" r="4.5" fill="#38bdf8"/>
    <!-- SDA Branch up to OLED -->
    <path d="M 490 310 L 490 150 L 620 150" fill="none" stroke="#38bdf8" stroke-width="2.2"/>
    <!-- SDA Branch down to LCD -->
    <path d="M 490 310 L 490 350 L 620 350" fill="none" stroke="#38bdf8" stroke-width="2.2"/>
    <circle cx="620" cy="150" r="3.5" fill="#38bdf8"/>
    <circle cx="620" cy="350" r="3.5" fill="#38bdf8"/>
    <rect x="340" y="298" width="115" height="22" rx="4" fill="#1e1b4b" stroke="#38bdf8" stroke-width="1"/>
    <text x="397" y="313" fill="#38bdf8" font-family="'JetBrains Mono', monospace" font-size="9.5" font-weight="700" text-anchor="middle">SDA (GPIO 21)</text>

    <!-- 5. Shared SCL (Yellow, Highway at x=540) -->
    <path d="M 230 355 L 540 355" fill="none" stroke="#fde047" stroke-width="2.2"/>
    <circle cx="540" cy="355" r="4.5" fill="#fde047"/>
    <!-- SCL Branch up to OLED -->
    <path d="M 540 355 L 540 185 L 620 185" fill="none" stroke="#fde047" stroke-width="2.2"/>
    <!-- SCL Branch down to LCD -->
    <path d="M 540 355 L 540 385 L 620 385" fill="none" stroke="#fde047" stroke-width="2.2"/>
    <circle cx="620" cy="185" r="3.5" fill="#fde047"/>
    <circle cx="620" cy="385" r="3.5" fill="#fde047"/>
    <rect x="340" y="343" width="115" height="22" rx="4" fill="#1e1b4b" stroke="#fde047" stroke-width="1"/>
    <text x="397" y="358" fill="#fde047" font-family="'JetBrains Mono', monospace" font-size="9.5" font-weight="700" text-anchor="middle">SCL (GPIO 22)</text>
  </svg>
  `;
}

function getI2cCircuitSvg() {
  return getCleanDualSvg();
}

function renderSvgWiring() {
  const container = document.getElementById('svg-wiring-container');
  if (container) container.innerHTML = getI2cCircuitSvg();
  const detailBox = document.getElementById('circuit-svg-detail-box');
  if (detailBox) detailBox.innerHTML = getI2cCircuitSvg();
}

/* ===================================================================
   4. I2C SCANNER PLAYGROUND
   =================================================================== */
function runVirtualI2cScanner() {
  playTone(880, 0.06);
  const term = document.getElementById('i2c-scanner-terminal');
  if (!term) return;

  term.innerHTML = '<span style="color:#fde047;"><i class="fa-solid fa-spinner fa-spin"></i> กำลังส่งสัญญาณค้นหาอุปกรณ์บนบัส I2C (Address 0x01 - 0x7E)...</span><br>';

  setTimeout(() => {
    let output = '';
    output += '<span style="color:#94a3b8;">[SCAN] Scanning 7-bit I2C addresses on Wire (SDA=21, SCL=22)...</span><br>';
    output += '<span style="color:#34d399;">  [✓] 0x27 : ตรวจพบชิป PCF8574T I/O Expander (LCD1602 Display)</span><br>';
    output += '<span style="color:#38bdf8;">  [✓] 0x3C : ตรวจพบไดรเวอร์ SSD1306 (OLED 128x64 Graphic Display)</span><br>';
    output += '<span style="color:#cbd5e1;">[RESULT] ค้นพบอุปกรณ์ที่ตอบรับ ACK จำนวน 2 อุปกรณ์บนบัสเดียวกันเรียบร้อย!</span>';
    term.innerHTML = output;
    playTone(1050, 0.08);
  }, 450);
}

/* ===================================================================
   5. REAL-TIME 60 FPS LOGIC ANALYZER (SCL & SDA)
   =================================================================== */
function setLogicZoom(zoom) {
  state.logicZoom = zoom;
  playTone(850, 0.03);
  document.querySelectorAll('#tab-logic .scope-btn-group .scope-btn').forEach(b => b.classList.remove('active'));
  const btn = document.getElementById(`btn-zoom-${zoom}`);
  if (btn) btn.classList.add('active');
}

function setLogicSpeed(spd) {
  state.logicSpeed = spd;
  playTone(750, 0.03);
  document.querySelectorAll('#btn-speed-slow, #btn-speed-normal, #btn-speed-fast').forEach(b => b.classList.remove('active'));
  if (spd === 0.25) document.getElementById('btn-speed-slow')?.classList.add('active');
  if (spd === 1.0) document.getElementById('btn-speed-normal')?.classList.add('active');
  if (spd === 2.0) document.getElementById('btn-speed-fast')?.classList.add('active');
}

function toggleLogicPause() {
  state.logicPaused = !state.logicPaused;
  playTone(state.logicPaused ? 520 : 820, 0.05);
  const txt = document.getElementById('logic-pause-text');
  const btn = document.getElementById('btn-logic-playpause');
  if (state.logicPaused) {
    if (txt) txt.textContent = 'เล่นต่อ (Resume)';
    if (btn) btn.innerHTML = '<i class="fa-solid fa-play"></i> <span id="logic-pause-text">เล่นต่อ (Resume)</span>';
  } else {
    if (txt) txt.textContent = 'หยุดภาพ (Freeze)';
    if (btn) btn.innerHTML = '<i class="fa-solid fa-pause"></i> <span id="logic-pause-text">หยุดภาพ (Freeze)</span>';
  }
}

function stepSingleI2cPacket() {
  playTone(950, 0.04);
  state.stepRequested = true;
  state.logicPaused = false;
}

function setSimulationTarget(target) {
  state.simTarget = target;
  playTone(880, 0.04);
  document.getElementById('btn-target-oled')?.classList.toggle('active', target === 'oled');
  document.getElementById('btn-target-lcd')?.classList.toggle('active', target === 'lcd');

  const nameEl = document.getElementById('pkt-target-name');
  const addrEl = document.getElementById('pkt-addr-bin');
  const ctrlEl = document.getElementById('pkt-ctrl-byte');

  if (target === 'oled') {
    if (nameEl) nameEl.textContent = 'OLED SSD1306 (0x3C)';
    if (addrEl) addrEl.textContent = '0111100 (0x3C)';
    if (ctrlEl) ctrlEl.textContent = '0x40 (Co=0, D/C=1 Data)';
  } else {
    if (nameEl) nameEl.textContent = 'LCD1602 PCF8574 (0x27)';
    if (addrEl) addrEl.textContent = '0100111 (0x27)';
    if (ctrlEl) ctrlEl.textContent = '0x09 (En=1, Rs=1, Data)';
  }
}

function drawLogicAnalyzer() {
  const canvas = document.getElementById('canvas-i2c-logic');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;

  // Background Grid
  ctx.fillStyle = '#020617';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.07)';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Channel Separator
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.beginPath();
  ctx.moveTo(0, h / 2);
  ctx.lineTo(w, h / 2);
  ctx.stroke();

  // Channel Labels
  ctx.font = 'bold 12px "JetBrains Mono", monospace';
  ctx.fillStyle = '#fde047';
  ctx.fillText('CH1: SCL Clock (400kHz)', 16, 32);

  ctx.fillStyle = '#38bdf8';
  ctx.fillText('CH2: SDA Data Line', 16, h / 2 + 32);

  // Time Parameter & Bit Sequence Generator
  const t = state.logicTime;
  const isOled = state.simTarget === 'oled';
  // Target 7-bit addr: 0x3C = [0,1,1,1,1,0,0], 0x27 = [0,1,0,0,1,1,1]
  const addrBits = isOled ? [0, 1, 1, 1, 1, 0, 0] : [0, 1, 0, 0, 1, 1, 1];
  const rwBit = 0;  // Write
  const ackBit = 0; // ACK pulled low by slave
  const dataBits = isOled ? [0, 1, 0, 0, 0, 0, 0, 0] : [1, 1, 0, 0, 1, 0, 0, 1]; // Data byte

  // Total Sequence: START, 7 Addr, RW, ACK, 8 Data, ACK, STOP
  const bitStream = [
    { type: 'start', sda: 0, scl: 1, label: 'START' },
    ...addrBits.map((b, i) => ({ type: 'addr', sda: b, scl: 1, label: `A${6 - i}` })),
    { type: 'rw', sda: rwBit, scl: 1, label: 'R/W' },
    { type: 'ack', sda: ackBit, scl: 1, label: 'ACK' },
    ...dataBits.map((b, i) => ({ type: 'data', sda: b, scl: 1, label: `D${7 - i}` })),
    { type: 'ack2', sda: ackBit, scl: 1, label: 'ACK' },
    { type: 'stop', sda: 1, scl: 1, label: 'STOP' }
  ];

  // Draw Waveforms
  const clockTopY = 50;
  const clockBotY = 120;
  const dataTopY = h / 2 + 50;
  const dataBotY = h / 2 + 120;

  // Reference Guide Lines (3.3V HIGH & 0V LOW Baseline) for CH1 & CH2
  [
    { topY: clockTopY, botY: clockBotY, color: 'rgba(253, 224, 71, 0.2)' },
    { topY: dataTopY, botY: dataBotY, color: 'rgba(56, 189, 248, 0.2)' }
  ].forEach(tr => {
    ctx.strokeStyle = tr.color;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 4]);
    ctx.beginPath(); ctx.moveTo(58, tr.topY); ctx.lineTo(w, tr.topY); ctx.stroke();

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
    ctx.lineWidth = 1.3;
    ctx.setLineDash([6, 4]);
    ctx.beginPath(); ctx.moveTo(58, tr.botY); ctx.lineTo(w, tr.botY); ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = 'bold 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('3.3V(1)', 54, tr.topY + 3);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText('0.0V(0)', 54, tr.botY + 3);
    ctx.textAlign = 'left';
  });

  const bitWidth = state.logicZoom === 'macro' ? 36 : state.logicZoom === 'addr' ? 58 : 90;
  const offsetX = 100 - (t % (bitStream.length * bitWidth));

  // Clip waveform area so scrolling trace does not overlap left 3.3V/0.0V labels
  ctx.save();
  ctx.beginPath();
  ctx.rect(58, 0, w - 58, h);
  ctx.clip();

  // CH1: SCL Waveform
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = 0; i < bitStream.length + 6; i++) {
    const idx = i % bitStream.length;
    const bx = offsetX + i * bitWidth;
    const midX = bx + bitWidth / 2;

    if (i === 0) ctx.moveTo(bx, clockTopY);
    ctx.lineTo(bx, clockBotY);
    ctx.lineTo(midX, clockBotY);
    ctx.lineTo(midX, clockTopY);
    ctx.lineTo(bx + bitWidth, clockTopY);
  }
  ctx.stroke();

  // CH2: SDA Waveform & Annotations
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  let prevY = dataTopY;

  for (let i = 0; i < bitStream.length + 6; i++) {
    const item = bitStream[i % bitStream.length];
    const bx = offsetX + i * bitWidth;
    const curY = item.sda === 1 ? dataTopY : dataBotY;

    if (i === 0) ctx.moveTo(bx, curY);
    else {
      ctx.lineTo(bx, prevY);
      ctx.lineTo(bx, curY);
    }
    ctx.lineTo(bx + bitWidth, curY);
    prevY = curY;

    // Bit Label
    if (bx >= 58 && bx < w - 40) {
      ctx.fillStyle = item.type === 'start' ? '#34d399' : item.type === 'stop' ? '#fb7185' : item.type.includes('ack') ? '#a7f3d0' : '#cbd5e1';
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(item.label, bx + bitWidth / 2, h / 2 + 30);
      ctx.fillText(item.sda.toString(), bx + bitWidth / 2, curY === dataTopY ? curY - 6 : curY + 16);
    }
  }
  ctx.stroke();
  ctx.restore();
}

/* ===================================================================
   6. VIRTUAL OLED & LCD SIMULATOR
   =================================================================== */
function setOledDemoMode(mode) {
  state.oledMode = mode;
  playTone(850, 0.03);
  document.querySelectorAll('#btn-oled-mode-dash, #btn-oled-mode-chart, #btn-oled-mode-shapes, #btn-oled-mode-cursor').forEach(b => b.classList.remove('active'));
  const btn = document.getElementById(`btn-oled-mode-${mode}`);
  if (btn) btn.classList.add('active');
  updateOledCodeSnippet();
}

function setOledCursorX(val) {
  state.oledCursorX = parseInt(val, 10);
  const txt = document.getElementById('txt-oled-x');
  const badge = document.getElementById('badge-oled-cursor-pos');
  if (txt) txt.textContent = `${state.oledCursorX} px`;
  if (badge) badge.textContent = `X: ${state.oledCursorX} | Y: ${state.oledCursorY}`;
  if (state.oledMode !== 'cursor') setOledDemoMode('cursor');
  updateOledCodeSnippet();
  drawVirtualOled();
}

function setOledCursorY(val) {
  state.oledCursorY = parseInt(val, 10);
  const txt = document.getElementById('txt-oled-y');
  const badge = document.getElementById('badge-oled-cursor-pos');
  if (txt) txt.textContent = `${state.oledCursorY} px`;
  if (badge) badge.textContent = `X: ${state.oledCursorX} | Y: ${state.oledCursorY}`;
  if (state.oledMode !== 'cursor') setOledDemoMode('cursor');
  updateOledCodeSnippet();
  drawVirtualOled();
}

function updateOledCursorText(val) {
  state.oledCursorText = val;
  if (state.oledMode !== 'cursor') setOledDemoMode('cursor');
  updateOledCodeSnippet();
  drawVirtualOled();
}

function setOledTextSize(sz) {
  state.oledTextSize = sz;
  playTone(850, 0.03);
  document.getElementById('btn-oled-size-1')?.classList.toggle('active', sz === 1);
  document.getElementById('btn-oled-size-2')?.classList.toggle('active', sz === 2);
  updateOledCodeSnippet();
  drawVirtualOled();
}

function toggleOledCrosshair() {
  state.oledShowCrosshair = !state.oledShowCrosshair;
  playTone(720, 0.03);
  const btn = document.getElementById('btn-oled-crosshair');
  if (btn) {
    btn.classList.toggle('active', state.oledShowCrosshair);
    btn.innerHTML = `<i class="fa-solid fa-crosshairs"></i> เส้นเล็ง: ${state.oledShowCrosshair ? 'เปิด' : 'ปิด'}`;
  }
  drawVirtualOled();
}

function updateOledContrast(val) {
  state.oledContrast = val / 100.0;
  const lbl = document.getElementById('oled-contrast-val');
  if (lbl) lbl.textContent = `${val}%`;
  drawVirtualOled();
}

function toggleLcdBacklight() {
  state.lcdBacklight = !state.lcdBacklight;
  playTone(state.lcdBacklight ? 750 : 450, 0.04);
  const txt = document.getElementById('lcd-backlight-text');
  const box = document.getElementById('lcd-screen-box');
  if (txt) txt.textContent = `Backlight: ${state.lcdBacklight ? 'เปิด' : 'ปิด'}`;
  if (box) {
    box.style.filter = state.lcdBacklight ? 'brightness(1)' : 'brightness(0.35)';
  }
}

function toggleLcdColorTheme() {
  state.lcdTheme = state.lcdTheme === 'green' ? 'blue' : 'green';
  playTone(680, 0.04);
  const box = document.getElementById('lcd-screen-box');
  if (box) {
    if (state.lcdTheme === 'blue') {
      box.classList.add('blue-theme');
    } else {
      box.classList.remove('blue-theme');
    }
  }
}

function applyLcdPositionLive() {
  const col = state.lcdCursorCol;
  const row = state.lcdCursorRow;
  const txt = state.lcdCursorText !== undefined ? state.lcdCursorText : 'ESP32 LCD';

  // Construct new row text shifted to column `col`
  const newRowText = (' '.repeat(col) + txt).padEnd(16, ' ').substring(0, 16);

  const inputRow = document.getElementById(row === 0 ? 'lcd-input-row0' : 'lcd-input-row1');
  if (inputRow) {
    inputRow.value = newRowText;
  }

  updateLcdPositionDisplay();
  updateVirtualDisplays();
}

function setLcdCursorRow(row) {
  state.lcdCursorRow = row;
  playTone(720, 0.03);
  document.getElementById('btn-lcd-row-0')?.classList.toggle('active', row === 0);
  document.getElementById('btn-lcd-row-1')?.classList.toggle('active', row === 1);
  applyLcdPositionLive();
}

function setLcdCursorCol(col) {
  state.lcdCursorCol = parseInt(col, 10);
  applyLcdPositionLive();
}

function updateLcdPosText(val) {
  state.lcdCursorText = val;
  applyLcdPositionLive();
}

function updateLcdPositionDisplay() {
  const col = state.lcdCursorCol;
  const row = state.lcdCursorRow;
  const ddram = (row === 0 ? col : 0x40 + col).toString(16).toUpperCase().padStart(2, '0');
  
  const badge = document.getElementById('badge-lcd-cursor-pos');
  if (badge) badge.textContent = `Col: ${col} | Row: ${row} (DDRAM: 0x${ddram})`;
  
  const txt = document.getElementById('txt-lcd-col');
  if (txt) txt.textContent = `Col: ${col} (DDRAM: 0x${ddram})`;

  updateLcdCodeSnippet();
}

function printTextAtLcdCursor() {
  playTone(950, 0.04);
  applyLcdPositionLive();
}

function drawVirtualOled() {
  const canvas = document.getElementById('canvas-virtual-oled');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;

  // Clear Screen
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, w, h);

  // Apply Contrast
  ctx.globalAlpha = state.oledContrast;

  const line1 = document.getElementById('oled-input-line1')?.value || 'ESP32 IoT Lab';

  if (state.oledMode === 'dash') {
    // Header Bar
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(4, 4, w - 8, 22);

    ctx.fillStyle = '#000000';
    ctx.font = 'bold 13px "JetBrains Mono", monospace';
    ctx.fillText(line1.substring(0, 18), 10, 20);

    // Temp & Counter
    ctx.fillStyle = '#38bdf8';
    ctx.font = '12px "JetBrains Mono", monospace';
    const temp = (25.4 + Math.sin(state.displayTick * 0.05) * 2.5).toFixed(1);
    ctx.fillText(`Temp: ${temp} C`, 10, 48);
    ctx.fillText(`Packet: #${state.displayTick}`, 10, 68);

    // Animated Progress Bar
    const prog = (state.displayTick * 3) % 100;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 86, w - 20, 20);

    ctx.fillStyle = '#38bdf8';
    const fillW = ((w - 24) * prog) / 100;
    ctx.fillRect(12, 88, fillW, 16);
  } else if (state.oledMode === 'chart') {
    // Live Moving Sine Wave Graph
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x < w; x += 3) {
      const y = h / 2 + Math.sin((x + state.displayTick * 4) * 0.06) * 35;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    ctx.font = '11px "JetBrains Mono", monospace';
    ctx.fillText('LIVE SINE WAVE PLOTTER', 12, 22);
    ctx.fillText('Resolution: 128x64 px', 12, h - 14);
  } else if (state.oledMode === 'shapes') {
    // Geometric Shapes
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.strokeRect(12, 16, 60, 44);
    ctx.strokeCircle = function(cx, cy, r) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    };
    ctx.strokeCircle(120, 40, 22);
    ctx.strokeCircle(200, 40, 26);

    ctx.beginPath();
    ctx.moveTo(12, 80);
    ctx.lineTo(w - 12, 110);
    ctx.moveTo(12, 110);
    ctx.lineTo(w - 12, 80);
    ctx.stroke();
  } else if (state.oledMode === 'cursor') {
    // Interactive Coordinate Playground
    // 1. Page guide lines (8 pages -> 16px each on canvas)
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
    ctx.lineWidth = 1;
    for (let py = 16; py < h; py += 16) {
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.lineTo(w, py);
      ctx.stroke();
    }
    for (let px = 32; px < w; px += 32) {
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, h);
      ctx.stroke();
    }

    const curX = state.oledCursorX * 2; // scaled 2x on canvas
    const curY = state.oledCursorY * 2; // scaled 2x on canvas

    // 2. Crosshairs
    if (state.oledShowCrosshair) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(curX, 0);
      ctx.lineTo(curX, h);
      ctx.moveTo(0, curY);
      ctx.lineTo(w, curY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Target circle
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(curX, curY, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Text rendering at (curX, curY)
    const txt = state.oledCursorText || 'Hello ESP32!';
    const fontSize = state.oledTextSize === 2 ? 18 : 11;
    ctx.font = `${fontSize}px "JetBrains Mono", monospace`;
    ctx.fillStyle = '#38bdf8';
    ctx.textBaseline = 'top';
    ctx.fillText(txt, curX, curY);

    // 4. Coordinates badge HUD
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(w - 128, h - 22, 124, 18);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
    ctx.strokeRect(w - 128, h - 22, 124, 18);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 9.5px "JetBrains Mono", monospace';
    ctx.textBaseline = 'middle';
    ctx.fillText(`(X:${state.oledCursorX}, Y:${state.oledCursorY})`, w - 122, h - 13);
  }

  ctx.globalAlpha = 1.0;
}

let lastLcdRenderState = { r0: null, r1: null, col: null, row: null };

function renderLcdRowHtml(rawText, rowIndex) {
  const padded = (rawText || '').padEnd(16, ' ').substring(0, 16);
  let html = '';
  for (let c = 0; c < 16; c++) {
    const ch = padded[c];
    const isCursor = (rowIndex === state.lcdCursorRow && c === state.lcdCursorCol);
    const displayChar = ch === ' ' ? '&nbsp;' : (ch === '<' ? '&lt;' : (ch === '>' ? '&gt;' : (ch === '&' ? '&amp;' : ch)));
    const cursorClass = isCursor ? 'lcd-cell active-cursor' : 'lcd-cell';
    html += `<span class="${cursorClass}" data-col="${c}">${displayChar}</span>`;
  }
  return html;
}

function updateVirtualDisplays() {
  const in0 = document.getElementById('lcd-input-row0');
  const in1 = document.getElementById('lcd-input-row1');
  const r0 = in0 ? in0.value : '';
  const r1 = in1 ? in1.value : '';

  if (
    r0 !== lastLcdRenderState.r0 ||
    r1 !== lastLcdRenderState.r1 ||
    state.lcdCursorCol !== lastLcdRenderState.col ||
    state.lcdCursorRow !== lastLcdRenderState.row
  ) {
    lastLcdRenderState.r0 = r0;
    lastLcdRenderState.r1 = r1;
    lastLcdRenderState.col = state.lcdCursorCol;
    lastLcdRenderState.row = state.lcdCursorRow;

    const el0 = document.getElementById('lcd-row-0');
    const el1 = document.getElementById('lcd-row-1');
    if (el0) el0.innerHTML = renderLcdRowHtml(r0, 0);
    if (el1) el1.innerHTML = renderLcdRowHtml(r1, 1);
  }
}

function clearLcdScreen() {
  playTone(520, 0.08);
  const r0 = document.getElementById('lcd-input-row0');
  const r1 = document.getElementById('lcd-input-row1');
  if (r0) r0.value = '';
  if (r1) r1.value = '';

  // Reset cursor to (0, 0)
  state.lcdCursorCol = 0;
  state.lcdCursorRow = 0;
  const sliderCol = document.getElementById('slider-lcd-col');
  if (sliderCol) sliderCol.value = 0;
  document.getElementById('btn-lcd-row-0')?.classList.add('active');
  document.getElementById('btn-lcd-row-1')?.classList.remove('active');

  // Invalidate render state to force immediate visual clear
  lastLcdRenderState = { r0: null, r1: null, col: null, row: null };

  updateVirtualDisplays();
  updateLcdPositionDisplay();

  const box = document.getElementById('lcd-code-snippet');
  if (box) {
    box.textContent = 
`lcd.clear(); // ล้างข้อมูลทุกช่องและย้ายเคอร์เซอร์กลับ (col=0, row=0)
lcd.setCursor(0, 0);`;
  }
}

function clearOledScreen() {
  playTone(520, 0.08);
  state.oledCursorText = '';
  const inputEl = document.getElementById('oled-cursor-text');
  if (inputEl) inputEl.value = '';
  const line1 = document.getElementById('oled-input-line1');
  if (line1) line1.value = '';
  
  if (state.oledMode !== 'cursor') {
    setOledDemoMode('cursor');
  }

  const box = document.getElementById('oled-code-snippet');
  if (box) {
    box.textContent = 
`display.clearDisplay(); // ล้างบัฟเฟอร์หน่วยความจำภาพทั้งหมด
display.display(); // แสดงผลหน้าจอว่าง (สีดำ)`;
  }
}

function updateOledCodeSnippet() {
  const box = document.getElementById('oled-code-snippet');
  if (!box) return;
  if (state.oledMode === 'dash') {
    box.textContent = 
`display.clearDisplay();
display.fillRect(0, 0, 128, 14, SSD1306_WHITE);
display.setTextColor(SSD1306_BLACK);
display.setCursor(4, 3);
display.print("ESP32 IoT Lab");
display.display();`;
  } else if (state.oledMode === 'chart') {
    box.textContent = 
`for (int x = 0; x < 128; x++) {
  int y = 32 + sin((x + tick) * 0.1) * 20;
  display.drawPixel(x, y, SSD1306_WHITE);
}
display.display();`;
  } else if (state.oledMode === 'cursor') {
    box.textContent = 
`display.clearDisplay();
display.setTextSize(${state.oledTextSize || 1});
display.setTextColor(SSD1306_WHITE);
display.setCursor(${state.oledCursorX}, ${state.oledCursorY}); // กำหนดพิกัดเริ่มต้น (X, Y)
display.print("${state.oledCursorText || 'Hello ESP32!'}");
display.display();`;
  } else {
    box.textContent = 
`display.drawRect(10, 10, 40, 40, SSD1306_WHITE);
display.drawCircle(80, 30, 20, SSD1306_WHITE);
display.drawLine(0, 0, 128, 64, SSD1306_WHITE);
display.display();`;
  }
}

function updateLcdCodeSnippet() {
  const box = document.getElementById('lcd-code-snippet');
  if (!box) return;
  const col = state.lcdCursorCol;
  const row = state.lcdCursorRow;
  const ddram = (row === 0 ? col : 0x40 + col).toString(16).toUpperCase().padStart(2, '0');
  const txt = state.lcdCursorText || 'ESP32 LCD';
  box.textContent = 
`lcd.setCursor(${col}, ${row}); // คอลัมน์ที่ ${col}, แถวที่ ${row} (DDRAM: 0x${ddram})
lcd.print("${txt}");`;
}

function copyLcdCodeSnippet() {
  const box = document.getElementById('lcd-code-snippet');
  if (box) {
    navigator.clipboard.writeText(box.textContent);
    playTone(950, 0.05);
    alert('📋 คัดลอกโค้ด LiquidCrystal_I2C เรียบร้อยแล้ว!');
  }
}

function copyOledCodeSnippet() {
  const box = document.getElementById('oled-code-snippet');
  if (box) {
    navigator.clipboard.writeText(box.textContent);
    playTone(950, 0.05);
    alert('📋 คัดลอกโค้ด Adafruit_SSD1306 เรียบร้อยแล้ว!');
  }
}

function copyLcdCgramSnippet() {
  const code = 
`byte heart[8] = {
  B00000, B01010, B11111, B11111,
  B11111, B01110, B00100, B00000
};
lcd.createChar(0, heart);
lcd.setCursor(0, 0);
lcd.write(0); // แสดงรูปหัวใจ`;
  navigator.clipboard.writeText(code);
  playTone(950, 0.05);
  alert('📋 คัดลอกโค้ดสร้างอักขระพิเศษ CGRAM เรียบร้อยแล้ว!');
}

/* ===================================================================
   7. WOKWI SIMULATOR & VS CODE INTEGRATION
   =================================================================== */
const WOKWI_EXPERIMENTS = {
  oled: {
    name: '1. จอ OLED SSD1306 (กราฟิก 128x64 I2C)',
    badge: 'OLED SSD1306 Only (0x3C)',
    pinout: [
      { pin: 'OLED VCC', esp: '3.3V (3V3)', desc: 'แรงดันไฟเลี้ยง 3.3V สำหรับโมดูล OLED SSD1306 (ห้ามต่อ 5V ป้องกันชิปเสียหาย)', color: '#f43f5e' },
      { pin: 'OLED GND', esp: 'GND', desc: 'กราวด์ระบบ ร่วมกับ ESP32 (System Ground)', color: '#94a3b8' },
      { pin: 'OLED SDA', esp: 'GPIO 21', desc: 'สายสัญญาณข้อมูล I2C Data (SDA)', color: '#38bdf8' },
      { pin: 'OLED SCL', esp: 'GPIO 22', desc: 'สายสัญญาณนาฬิกา I2C Clock (SCL)', color: '#fde047' }
    ]
  },
  lcd: {
    name: '2. จอ LCD 1602 I2C (ตัวอักษร 16x2)',
    badge: 'LCD 1602 I2C Only (0x27)',
    pinout: [
      { pin: 'LCD VCC', esp: '5V (VIN)', desc: 'ไฟเลี้ยง 5.0V สำหรับชิปควบคุม HD44780 และไฟแบ็คไลท์จอ LCD (เพื่อให้สว่างคมชัด)', color: '#fb923c' },
      { pin: 'LCD GND', esp: 'GND', desc: 'กราวด์ระบบ ร่วมกับ ESP32 (System Ground)', color: '#94a3b8' },
      { pin: 'LCD SDA', esp: 'GPIO 21', desc: 'สายสัญญาณข้อมูล I2C Data (SDA) ต่อเข้าชิปขยายขา PCF8574', color: '#38bdf8' },
      { pin: 'LCD SCL', esp: 'GPIO 22', desc: 'สายสัญญาณนาฬิกา I2C Clock (SCL) ต่อเข้าชิปขยายขา PCF8574', color: '#fde047' }
    ]
  },
  dual: {
    name: '3. ระบบจอคู่ OLED + LCD 1602 (I2C Shared Bus)',
    badge: 'Dual I2C Bus (0x3C + 0x27)',
    pinout: [
      { pin: 'I2C SDA (Bus)', esp: 'GPIO 21', desc: 'สายข้อมูลบัสร่วม ต่อขนานเข้ากับขา SDA ของทั้ง OLED (0x3C) และ LCD1602 (0x27)', color: '#38bdf8' },
      { pin: 'I2C SCL (Bus)', esp: 'GPIO 22', desc: 'สายนาฬิกาบัสร่วม ต่อขนานเข้ากับขา SCL ของทั้ง OLED (0x3C) และ LCD1602 (0x27)', color: '#fde047' },
      { pin: 'OLED VCC', esp: '3.3V (3V3)', desc: 'ไฟเลี้ยง 3.3V ต่อเฉพาะเข้าโมดูล OLED SSD1306', color: '#f43f5e' },
      { pin: 'LCD VCC', esp: '5V (VIN)', desc: 'ไฟเลี้ยง 5.0V ต่อเฉพาะเข้าโมดูล LCD 1602 I2C Backpack', color: '#fb923c' },
      { pin: 'Common GND', esp: 'GND', desc: 'กราวด์ร่วม เชื่อมต่อ GND ของ ESP32, OLED และ LCD1602 เข้าด้วยกันทั้งหมด', color: '#94a3b8' }
    ]
  }
};

function renderWokwiSvgView() {
  const container = document.getElementById('wokwi-svg-container');
  const summary = document.getElementById('wokwi-pinout-summary');
  const title = document.getElementById('wokwi-svg-title');
  const badge = document.getElementById('wokwi-svg-badge');
  if (!container || !summary) return;

  const expKey = state.wokwiExp || 'oled';
  const expObj = WOKWI_EXPERIMENTS[expKey];
  if (!expObj) return;

  if (title) title.innerHTML = `<i class="fa-solid fa-diagram-project"></i> ผังการต่อวงจร: ${expObj.name}`;
  if (badge) badge.textContent = expObj.badge;

  if (expKey === 'oled') {
    container.innerHTML = getCleanOledSvg();
  } else if (expKey === 'lcd') {
    container.innerHTML = getCleanLcdSvg();
  } else {
    container.innerHTML = getCleanDualSvg();
  }

  // Generate Pinout Summary Table
  const rows = expObj.pinout.map(item => `
    <tr>
      <td style="font-weight:700;color:${item.color};">
        <i class="fa-solid fa-plug" style="margin-right:6px;"></i>${item.pin}
      </td>
      <td>
        <span class="badge-tech" style="border-color:${item.color};color:${item.color};">${item.esp}</span>
      </td>
      <td style="color:#cbd5e1;">${item.desc}</td>
    </tr>
  `).join('');

  summary.innerHTML = `
    <table class="compare-table" style="font-size:0.8rem;margin-top:0.6rem;width:100%;">
      <thead>
        <tr>
          <th style="width:28%;">พินอุปกรณ์ (Device Pin)</th>
          <th style="width:25%;">พิน ESP32 (Microcontroller Pin)</th>
          <th style="width:47%;">คำอธิบายหน้าที่การทำงาน (Function Description)</th>
        </tr>
      </thead>
      <tbody>
        ${rows}
      </tbody>
    </table>
  `;
}

function selectWokwiExperiment(exp) {
  state.wokwiExp = exp;
  playTone(850, 0.04);
  document.getElementById('btn-exp-oled')?.classList.toggle('active', exp === 'oled');
  document.getElementById('btn-exp-lcd')?.classList.toggle('active', exp === 'lcd');
  document.getElementById('btn-exp-dual')?.classList.toggle('active', exp === 'dual');

  renderWokwiSvgView();

  const iframe = document.getElementById('wokwi-iframe');
  if (!iframe) return;

  if (exp === 'oled') {
    iframe.src = 'https://wokwi.com/projects/new/esp32';
  } else if (exp === 'lcd') {
    iframe.src = 'https://wokwi.com/projects/new/esp32';
  } else {
    iframe.src = 'https://wokwi.com/projects/new/esp32';
  }
}

function switchWokwiView(view) {
  playTone(700, 0.03);
  const wokwiContainer = document.getElementById('container-wokwi-view');
  const svgContainer = document.getElementById('container-svg-view');
  const btnWokwi = document.getElementById('btn-view-wokwi');
  const btnSvg = document.getElementById('btn-view-svg');

  if (view === 'wokwi') {
    if (wokwiContainer) wokwiContainer.style.display = 'block';
    if (svgContainer) svgContainer.style.display = 'none';
    btnWokwi?.classList.add('active');
    btnSvg?.classList.remove('active');
  } else {
    if (wokwiContainer) wokwiContainer.style.display = 'none';
    if (svgContainer) svgContainer.style.display = 'block';
    btnWokwi?.classList.remove('active');
    btnSvg?.classList.add('active');
    renderWokwiSvgView();
  }
}

function toggleWokwiFullscreen() {
  const container = document.getElementById('container-wokwi-view');
  if (!container) return;
  if (!document.fullscreenElement) {
    container.requestFullscreen().catch(() => {});
  } else {
    document.exitFullscreen().catch(() => {});
  }
}

function openProjectInVsCode() {
  const workspacePath = '/Users/allarmmac/myjob_folder/MyLaB/MCU_WebApps/display_i2c/vscode-wokwi-template';
  playTone(800, 0.05);
  window.location.href = `vscode://file${workspacePath}`;
  fetch('/api/open-vscode', { method: 'POST' }).catch(() => {});
}

/* ===================================================================
   8. 12-QUESTION COMPREHENSIVE QUIZ ENGINE
   =================================================================== */
const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "1. โปรโตคอล I2C (Inter-Integrated Circuit) สื่อสารผ่านสายสัญญาณหลักกี่เส้น และทำหน้าที่อะไร?",
    options: [
      "2 เส้น: SDA สำหรับรับส่งข้อมูล และ SCL สำหรับสัญญาณนาฬิกา",
      "4 เส้น: MISO, MOSI, SCK, CS แบบเดียวกับ SPI",
      "1 เส้น: ข้อมูลและสัญญาณนาฬิการวมกันบนบัสเดียวแบบ DHTxx",
      "3 เส้น: TX, RX, และ GND สำหรับ Serial UART"
    ],
    answer: 0,
    explanation: "I2C ใช้สายสัญญาณหลักเพียง 2 เส้น คือ SDA (Serial Data) และ SCL (Serial Clock) ร่วมกับสายดิน (GND)"
  },
  {
    id: 2,
    question: "2. วงจรขับขา SDA และ SCL ของอุปกรณ์ I2C เป็นแบบใด และเหตุใดจึงต้องมีตัวต้านทาน Pull-up?",
    options: [
      "แบบ Push-Pull ขับแรงดันสูง-ต่ำได้เอง จึงไม่ต้องมี Pull-up",
      "แบบ Open-Drain (หรือ Open-Collector) ดึงลอจิกเป็น LOW ได้เท่านั้น จึงต้องใช้ Pull-up ดึงขึ้น HIGH",
      "แบบ High-Impedance สามสถานะที่ต้องใช้ตัวต้านทาน Pull-down ลงกราวด์",
      "แบบ Analog Current Loop 4-20mA"
    ],
    answer: 1,
    explanation: "พิน I2C เป็น Open-Drain ทุกอุปกรณ์บนบัสสามารถดึงสายลง LOW ได้ แต่ไม่สามารถขับขึ้น HIGH ได้เอง จึงต้องพึ่งพาตัวต้านทาน Pull-up ดึงกลับขึ้นมา"
  },
  {
    id: 3,
    question: "3. สัญญาณ START Condition ในโปรโตคอล I2C เกิดขึ้นในสภาวะใด?",
    options: [
      "สาย SDA เปลี่ยนสถานะจาก HIGH เป็น LOW ในขณะที่ SCL ยังคงเป็น HIGH",
      "สาย SCL เปลี่ยนสถานะจาก LOW เป็น HIGH ในขณะที่ SDA เป็น LOW",
      "สาย SDA และ SCL เปลี่ยนเป็น HIGH พร้อมกัน 8 ลูกคลื่น",
      "สาย SDA เปลี่ยนสถานะจาก LOW เป็น HIGH ในขณะที่ SCL เป็น HIGH"
    ],
    answer: 0,
    explanation: "START Condition ถูกสร้างโดย Master โดยการดึงสาย SDA ลง LOW ในขณะที่สาย SCL ยังคงค้างอยู่ที่ระดับ HIGH"
  },
  {
    id: 4,
    question: "4. บิตตอบรับ ACK (Acknowledge) ในโปรโตคอล I2C ทำงานอย่างไร?",
    options: [
      "อุปกรณ์ Slave จะต้องปล่อยสาย SDA ให้ลอยขึ้น HIGH ในคาบสัญญาณนาฬิกาที่ 9",
      "อุปกรณ์ Slave จะต้องดึงสาย SDA ลงเป็น LOW ในคาบสัญญาณนาฬิกาที่ 9",
      "Master จะส่งพัลส์รีเซ็ตระดับ 5V กลับมายัง Slave",
      "ไม่มีการตอบรับในระดับฮาร์ดแวร์ ใช้ซอฟต์แวร์ตรวจสอบผลรวม Checksum แทน"
    ],
    answer: 1,
    explanation: "เมื่อ Slave รับข้อมูลครบ 8 บิตอย่างถูกต้อง ในคาบที่ 9 Slave จะดึงสาย SDA ลงเป็น LOW (ACK = 0) เพื่อยืนยันว่าได้รับข้อมูลแล้ว"
  },
  {
    id: 5,
    question: "5. ที่อยู่มาตรฐาน (Default I2C Address) ของจอ OLED SSD1306 ขนาด 128x64 ทั่วไปคือค่าใด?",
    options: [
      "0x3C (หรือ 0x3D)",
      "0x27 (หรือ 0x3F)",
      "0x68 (หรือ 0x69)",
      "0x48 (หรือ 0x49)"
    ],
    answer: 0,
    explanation: "โมดูล OLED SSD1306 นิยมใช้แอดเดรส 0x3C เป็นค่าเริ่มต้น และสามารถสลับเป็น 0x3D ได้โดยการย้ายตัวต้านทานขา SA0/DC ด้านหลังบอร์ด"
  },
  {
    id: 6,
    question: "6. ที่อยู่ I2C Address ของจอ LCD 1602 ที่ใช้บอร์ดขยาย PCF8574T นิยมใช้ค่าใด?",
    options: [
      "0x3C",
      "0x27 (หากเป็นชิป PCF8574AT จะเป็น 0x3F)",
      "0x77",
      "0x50"
    ],
    answer: 1,
    explanation: "PCF8574T นิยมใช้ที่อยู่ 0x27 ส่วนชิปเบอร์ PCF8574AT จะใช้ 0x3F สามารถปรับเปลี่ยนได้ด้วยจุดบัดกรี A0, A1, A2"
  },
  {
    id: 7,
    question: "7. พินเริ่มต้นของฮาร์ดแวร์ I2C บัสบนบอร์ด ESP32 DevKit มาตรฐานคือคู่พินใด?",
    options: [
      "SDA = GPIO 21, SCL = GPIO 22",
      "SDA = GPIO 4, SCL = GPIO 5",
      "SDA = GPIO 18, SCL = GPIO 19",
      "SDA = GPIO 2, SCL = GPIO 15"
    ],
    answer: 0,
    explanation: "บน ESP32 ไลบรารี Wire.h กำหนดค่าเริ่มต้นของ I2C บัสหลักคือ GPIO 21 (SDA) และ GPIO 22 (SCL)"
  },
  {
    id: 8,
    question: "8. เมมโมรี่ Framebuffer ของจอ OLED SSD1306 ขนาด 128x64 พิกเซล มีขนาดกี่ไบต์และจัดสรรอย่างไร?",
    options: [
      "1,024 ไบต์ (1KB) จัดสรรเป็น 8 Pages แต่ละ Page สูง 8 บิต กว้าง 128 ไบต์",
      "8,192 ไบต์ (8KB) จัดสรรแยกสี RGB อิสระ",
      "512 ไบต์ (0.5KB) แสดงผล 4 สี",
      "64 ไบต์ แสดงผลเฉพาะรหัสตัวอักษร ASCII แบบ Character Matrix"
    ],
    answer: 0,
    explanation: "จอขนาด 128x64 = 8,192 พิกเซล จอขาวดำ 1 บิตต่อพิกเซล จึงใช้หน่วยความจำ 8,192 / 8 = 1,024 ไบต์ (1KB) แบ่งเป็น 8 Pages (Page 0 ถึง 7)"
  },
  {
    id: 9,
    question: "9. ในการใช้งานไลบรารี Adafruit_SSD1306 เมื่อวาดรูปทรงหรือพิมพ์ข้อความเสร็จแล้ว ต้องเรียกฟังก์ชันใดจึงจะส่งข้อมูลไปแสดงผลบนจอจริง?",
    options: [
      "display.display();",
      "display.clearDisplay();",
      "display.begin();",
      "display.flush();"
    ],
    answer: 0,
    explanation: "การวาดภาพทั้งหมดทำใน RAM Framebuffer บนไมโครคอนโทรลเลอร์ เมื่อต้องการให้ปรากฏบนจอจริงจะต้องสั่ง display.display() เพื่อส่งบัฟเฟอร์ 1KB ผ่าน I2C ไปยังจอ"
  },
  {
    id: 10,
    question: "10. ชิป PCF8574 บนบอร์ด I2C Backpack ของจอ LCD1602 สื่อสารกับหน้าจอ LCD แบบ HD44780 ด้วยโหมดกี่บิต?",
    options: [
      "4-bit Mode (ส่งข้อมูล 1 ไบต์โดยแบ่งเป็น 2 นิบเบิล: สูงและต่ำ)",
      "8-bit Parallel Mode เต็มรูปแบบ",
      "SPI Serial Shift Register 16-bit",
      "Analog PWM Level Shifter"
    ],
    answer: 0,
    explanation: "PCF8574 มีขา I/O เพียง 8 ขา จึงต้องใช้ขา 4 เส้น (D4-D7) ส่งข้อมูลแบบ 4-bit Mode (ส่ง 2 ครั้งต่อ 1 ไบต์) และอีก 4 ขาใช้ควบคุม RS, RW, EN และ Backlight"
  },
  {
    id: 11,
    question: "11. จอ LCD 1602 มีหน่วยความจำ CGRAM (Character Generator RAM) ซึ่งเปิดโอกาสให้ผู้พัฒนาทำสิ่งใดได้?",
    options: [
      "สร้างตัวอักษรหรือไอคอนกราฟิกขนาด 5x8 พิกเซล ขึ้นเองได้สูงสุด 8 ตัว",
      "บันทึกรูปภาพสี 16-bit สำหรับแสดงเป็นภาพพื้นหลัง",
      "เพิ่มความเร็วในการรีเฟรชหน้าจอจาก 60Hz เป็น 120Hz",
      "เปลี่ยนที่อยู่ I2C ของหน้าจอแบบอัตโนมัติ"
    ],
    answer: 0,
    explanation: "CGRAM ของ HD44780 มีขนาด 64 ไบต์ สามารถใช้ออกแบบตัวอักษรพิเศษเฉพาะตัว (Custom Characters) ขนาด 5x8 จุด ได้จำนวน 8 ตัวอักษร (รหัส 0-7)"
  },
  {
    id: 12,
    question: "12. หากต้องการต่อทั้งจอ OLED SSD1306 (0x3C) และจอ LCD1602 (0x27) ร่วมกันบน ESP32 สามารถทำได้หรือไม่ เพราะเหตุใด?",
    options: [
      "ทำได้ โดยต่อพิน SDA และ SCL ขนานกันได้เลย เนื่องจากอุปกรณ์ทั้งสองมี I2C Address ต่างกัน",
      "ทำไม่ได้ อุปกรณ์แสดงผลจะเกิดการชนกันของสัญญาณเสมอ ต้องใช้บอร์ด ESP32 สองตัว",
      "ทำได้ แต่ต้องใช้ชิป Hardware Multiplexer (TCA9548A) สลับเท่านั้น",
      "ทำได้เฉพาะเมื่อปรับให้ทั้งสองจอใช้ไฟเลี้ยง 12V เท่ากัน"
    ],
    answer: 0,
    explanation: "I2C รองรับ Multi-Drop Bus ได้สูงสุดถึง 127 อุปกรณ์ ตราบใดที่แต่ละอุปกรณ์มี Address ต่างกัน (0x3C != 0x27) จึงต่อพิน SDA และ SCL ขนานกันบนสายคู่เดียวได้อย่างสมบูรณ์"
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

    const expl = document.createElement('div');
    expl.className = 'quiz-expl';
    expl.id = `quiz-expl-${q.id}`;
    expl.innerHTML = `<strong><i class="fa-solid fa-circle-info"></i> คำอธิบาย:</strong> ${q.explanation}`;

    card.appendChild(qNum);
    card.appendChild(qText);
    card.appendChild(optList);
    card.appendChild(expl);
    container.appendChild(card);
  });
}

function selectQuizOption(qId, optIdx) {
  const qObj = QUIZ_QUESTIONS.find(q => q.id === qId);
  if (!qObj) return;

  state.quizAnswers[qId] = optIdx;
  const isCorrect = optIdx === qObj.answer;
  state.quizGraded[qId] = isCorrect;

  qObj.options.forEach((_, idx) => {
    const btn = document.getElementById(`q${qId}-opt${idx}`);
    if (btn) {
      btn.classList.remove('selected-correct', 'selected-wrong');
      if (idx === optIdx) {
        btn.classList.add(isCorrect ? 'selected-correct' : 'selected-wrong');
      }
    }
  });

  const explEl = document.getElementById(`quiz-expl-${qId}`);
  if (explEl) {
    explEl.style.display = 'block';
    if (!isCorrect) {
      explEl.innerHTML = `<strong><i class="fa-solid fa-triangle-exclamation" style="color:#fb7185;"></i> ยังไม่ถูกต้อง:</strong> ลองพิจารณาสถาปัตยกรรมการส่งข้อมูลและแอดเดรสของโปรโตคอล I2C ใหม่อีกครั้ง`;
    } else {
      explEl.innerHTML = `<strong><i class="fa-solid fa-circle-check" style="color:#34d399;"></i> ถูกต้องยอดเยี่ยม!</strong> ${qObj.explanation}`;
    }
  }

  playTone(isCorrect ? 1050 : 330, isCorrect ? 0.08 : 0.12, isCorrect ? 'sine' : 'square');
  updateQuizTally();
}

function updateQuizTally() {
  let score = 0;
  let answered = 0;
  QUIZ_QUESTIONS.forEach(q => {
    if (state.quizAnswers[q.id] !== undefined) answered++;
    if (state.quizGraded[q.id] === true) score++;
  });

  const percent = ((score / 12) * 100).toFixed(2);
  const scoreDisp = document.getElementById('quiz-score-display');
  const pctDisp = document.getElementById('quiz-percent-display');
  const badge = document.getElementById('quiz-progress-badge');

  if (scoreDisp) scoreDisp.textContent = `${score} / 12`;
  if (pctDisp) pctDisp.textContent = `คิดเป็น ${percent} % (ตอบแล้ว ${answered}/12 ข้อ)`;
  if (badge) badge.textContent = `ข้อ ${answered} / 12 สำเร็จ`;
}

/* ===================================================================
   9. GOOGLE APPS SCRIPT (GAS) INTEGRATION SUITE
   =================================================================== */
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
      body: JSON.stringify({ action: 'ping', lab: 'display_i2c_esp32', timestamp: new Date().toISOString() })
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
  localStorage.setItem('gas_url_display_i2c', sheetsUrl);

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
   10. 60 FPS MASTER ANIMATION LOOP
   =================================================================== */
function masterAnimLoop() {
  if (!state.logicPaused) {
    state.logicTime += state.logicSpeed;
  }
  if (state.stepRequested) {
    state.stepRequested = false;
    state.logicPaused = true;
  }

  state.displayTick++;

  if (state.activeTab === 'tab-logic') {
    drawLogicAnalyzer();
  }

  if (state.activeTab === 'tab-virtual') {
    drawVirtualOled();
    updateVirtualDisplays();
  }

  requestAnimationFrame(masterAnimLoop);
}

/* ===================================================================
   11. WINDOW INITIALIZATION
   =================================================================== */
window.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize SVG Schematics & Wokwi Experiment
  renderSvgWiring();
  selectWokwiExperiment('oled');

  // 2. Initialize Quiz
  initQuiz();

  // 3. Initialize Virtual Display Snippets & Position Controls
  updateOledCodeSnippet();
  updateVirtualDisplays();
  updateLcdPositionDisplay();
  updateLcdCodeSnippet();

  // 4. Restore saved student info & GAS URL from URL parameters (?gas=...) and localStorage
  const urlParams = new URLSearchParams(window.location.search);
  const gasParam = urlParams.get('gas');
  if (gasParam) {
    localStorage.setItem('gas_url_display_i2c', gasParam);
  }

  const savedGas = localStorage.getItem('gas_url_display_i2c');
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

  // 5. Render History Table
  renderHistoryTable();

  // 6. Start 60 FPS Master Real-Time Live Animation Loop
  requestAnimationFrame(masterAnimLoop);

  console.log('ESP32 I2C Display Lab (OLED & LCD) Loaded Successfully with 60 FPS Engine & GAS Suite');
});
