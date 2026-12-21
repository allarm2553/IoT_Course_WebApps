---
name: mcu-learning-unit-template
description: >-
  Standard template and architectural guideline for creating or upgrading ESP32/Arduino microcontroller web-based interactive learning units (MCU WebApps), benchmarked from dht_ultrasonic. Use this skill whenever designing, creating, or refactoring MCU learning units, simulators, or lab modules.
---

# MCU Interactive Learning Unit — Standard Architecture & Template

This skill defines the official standard architecture, visual specifications, and technical requirements for developing microcontroller interactive learning units (MCU WebApps) in the `MCU_WebApps` portal, based on the benchmark implementation in `dht_ultrasonic`.

---

## 1. Directory Structure Standard

Each learning unit folder must be self-contained and follow this structure:

```text
<unit_name>/
├── index.html                           # Single-page responsive interactive application
├── app.js                               # 60 FPS Engine, Simulation math, Logic analyzer, Quiz, Audio Synth
├── server.js                            # Lightweight Node.js static & API server (Port 300x)
├── Code.gs                              # Google Apps Script for Google Sheets quiz logging & ping test
├── <unit_name>_vscode_wokwi_template.zip # Pre-packaged ready-to-run template for students
├── README.md                            # Comprehensive manual, wiring, formulas, and timing diagrams
└── vscode-wokwi-template/               # Full PlatformIO + Wokwi simulation workspace
    ├── platformio.ini                   # Target MCU config & library dependencies
    ├── wokwi.toml                       # Simulation firmware & ELF mappings (MUST be quoted)
    ├── diagram.json                     # Wokwi circuit parts, connections & Logic Analyzer (.vcd)
    ├── src/
    │   └── main.cpp                     # Clean, production-ready educational firmware
    └── .vscode/
        └── extensions.json              # Auto-recommend Wokwi and PlatformIO extensions
```

---

## 2. Standard 6-Tab Learning Flow

Every unit must implement the unified 6-Tab structure (upgraded from 5-Tab with the Auto-Grade Interactive Lab Sheet piloted in `basic_mcu`):

### Tab 1: สถาปัตยกรรม & โปรโตคอล (Theory, Protocol & Circuit Schematics)
- **Protocol & Timing Specifications:** Detail packet structures (e.g. 40-bit Single-Wire, I2C, SPI, MQTT, Docker/SQL, or PWM/Duty Cycle), timing diagrams, handshake sequence, and mathematical formulas (bitwise operations, physics equations).
- **Interactive Calculation/Decoder/Command Generator Playground:** Live tool allowing students to toggle bit representations, test values, or generate OS-specific setup commands in real time.
- **Zero-Collision Vector Circuit Schematics (SVG):**
  - High-resolution SVG wiring/architecture diagram with clear pin labels.
  - Wire routing must use non-overlapping 90-degree orthogonal paths.
  - Electrical safety warnings (e.g. 5V to 3.3V voltage dividers for ESP32 inputs).

### Tabs 2 & 3: การจำลองรูปสัญญาณลอจิกและฟิสิกส์แบบ Real-Time 60 FPS (Oscilloscope & Logic Analyzer)
- **60 FPS Real-Time Canvas Rendering:** Using `requestAnimationFrame` with a master animation loop.
- **Mandatory 0-Reference Baseline & State Indicator Standard:** Every waveform/oscilloscope/logic analyzer `<canvas>` MUST render:
  - A prominent **dashed `0 / 0V / LOW / IDLE` reference baseline** (`rgba(148, 163, 184, 0.52)`, `[5, 4]`) across each channel track.
  - A faint **`1 / HIGH` top guide line** (`[2, 4]`).
  - Clear left-axis scale labels (`1` / `0V` or `3.3V` / `0.0V`) outside the clipped waveform region.
  - Subtle **shaded area fill** under HIGH/ACTIVE pulses down to the `0` baseline.
  - A live state indicator (`● HIGH (3.3V)` / `○ LOW (0.0V)` or `● ACTIVE (1)` / `○ IDLE (0)`) so flat signals are never ambiguous.
- **Rolling Sweep / Oscilloscope Modes:** Support Sweep Mode and Rolling Buffer Mode.
- **Signal Inspection Controls:**
  - Zoom levels: Macro (Full Frame), Handshake/Flow, Bit/Packet Zoom.
  - Speed settings: `0.25x (Slow)`, `1x (Normal)`, `2x (Fast)`.
  - Play / Pause Freeze Frame and interactive trigger/slider controls.

### Tab 4: พื้นที่ทดลองเสมือนจริง (Wokwi Simulator, Scripts & VS Code Workspace)
- **Dual View Modes / Code Viewer:** Wokwi Cloud Simulation, SVG Circuit Diagram, or multi-file code viewer (`flows.json`, `docker-compose.yml`, `init.sql`, `install_*.sh`, `main.cpp`, `wokwi.toml`).
- **Wokwi Logic Analyzer Integration:** Include `wokwi-logic-analyzer` in `diagram.json` mapped to GPIO pins (`.vcd` export for Sigrok PulseView).
- **VS Code Integration Standard:**
  - Launch via `window.location.href = 'vscode://file' + workspacePath;` without blocking `alert()` popups.
  - Provide direct `.zip` template download (`<unit_name>_vscode_wokwi_template.zip`).

### Tab 5: แบบทดสอบความเข้าใจ Multiple Choice Quiz + การเชื่อมต่อ Google Sheets (GAS)
- **Interactive Quiz Engine:** 10–12 questions with immediate feedback, detailed rationale, and score tallying.
- **Pre-Test / Post-Test Mode Selector:** Both in Tab 5 and inside the QR Code Modal (`?testType=pre|post&gas=...`).
- **Google Sheets & Apps Script Integration Suite:**
  1. **`บันทึกคะแนนเข้า Google Sheets (GAS)`**
  2. **`⚡ ทดสอบการเชื่อมต่อ` (Ping Test)**
  3. **`🔗 คัดลอกลิงก์ให้นักศึกษา`** (pre-populated with `?testType=...&gas=...`)
  4. **`📱 แสดง QR Code ลิงก์ทำแบบทดสอบ`** (260x260 modal with Pre-Test / Post-Test toggle)
  5. **`โหลด Code.gs` & `คัดลอก Code.gs`**
  6. **ประวัติการส่งคะแนนในเซสชันนี้**

### Tab 6: ใบงานปฏิบัติการอัตโนมัติ (Interactive Lab Sheet — Auto-Grade 100%, 20 Points)
- **Reference Pilot:** Implemented in `basic_mcu/index.html` (`#tab-labsheet`) and `basic_mcu/Code.gs` (`action === 'submitLabSheet'`).
- **Zero-Spoiler Placeholder Rule:** NEVER put answers or numeric examples inside input `placeholder="..."` attributes; use neutral unit/format prompts (`ระบุค่า (V)`, `คำนวณ (ns)`, `ระบุค่า ADC Raw`).
- **20-Point Auto-Grade Rubric Structure:**
  - **Part 1 (2 pts — Auto):** Student metadata (auto-synced with Tab 5) + 4-item Pre-Lab Checklist.
  - **Part 2.1 (6 pts — Auto):** Spec & Engineering Calculation Table (proportional numeric auto-check with tolerance).
  - **Part 2.2 (6 pts — Auto):** Hands-on Experiment Log (numeric measured values + observation dropdowns).
  - **Part 3 (6 pts — Auto):** 3 Engineering Analysis Questions (1 pt concept dropdown + 1 pt keyword-rubric explanation).
- **Persistence, Print/PDF & GAS Sync:**
  - Auto-save all fields to `localStorage` on every input.
  - Dedicated `@media print` stylesheet producing a clean white-paper academic report (hiding nav/controls).
  - `Code.gs` handles `action === 'submitLabSheet'` and logs `Part 1..3`, `Total Score (/20)`, and `Percentage (%)` into a dedicated `<Unit> Lab Sheet` sheet tab.

---

## 3. Critical Technical Rules & Gotchas

### A. Wokwi TOML Quoting Rule
In `vscode-wokwi-template/wokwi.toml`, paths MUST be enclosed in quotes:
```toml
# ✅ CORRECT:
[wokwi]
version = 1
firmware = '.pio/build/esp32dev/firmware.bin'
elf = '.pio/build/esp32dev/firmware.elf'

# ❌ WRONG (causes syntax error in Wokwi VS Code extension):
# firmware = .pio/build/esp32dev/firmware.bin
```

### B. VS Code Opening Protocol Rule
Always launch VS Code from the client-side browser using `vscode://file`:
```javascript
// ✅ CORRECT:
function openProjectInVsCode() {
  const workspacePath = '/path/to/unit/vscode-wokwi-template';
  playTone(800, 0.05);
  window.location.href = `vscode://file${workspacePath}`;
  fetch('/api/open-vscode', { method: 'POST' }).catch(() => {});
}

// ❌ WRONG (blocked in sandboxed Node daemon & blocks browser):
// alert('Opening...');
// fetch('/api/open-vscode', ...);
```

### C. Web Audio Feedback Rule
Every user interaction (button click, toggle, answer selection, slider change) should emit subtle synthesized Web Audio tones via a shared helper:
```javascript
function playTone(freq, duration = 0.05, type = 'sine', gainVal = 0.08) {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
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
}
```

### D. Google Apps Script `Code.gs` Standard Template
The `Code.gs` script must handle both GET, POST, ping tests, and auto-initialize sheet headers:
```javascript
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    if (data.action === 'ping' || data.action === 'testConnection') {
      return ContentService.createTextOutput(JSON.stringify({
        status: 'success',
        message: 'เชื่อมต่อ Google Apps Script Web App สำเร็จ!'
      })).setMimeType(ContentService.MimeType.JSON);
    }
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        'Timestamp (วัน-เวลา)',
        'Student ID (รหัสประจำตัว)',
        'Student Name (ชื่อ-นามสกุล)',
        'Class / Group (ระดับชั้น/กลุ่ม)',
        'Score (คะแนน)',
        'Total Questions (ข้อทั้งหมด)',
        'Percentage (%)',
        'Answer Summary (คำตอบ)',
        'User Agent (อุปกรณ์)'
      ]);
    }
    // Append submission row & return JSON response...
  } catch (error) { ... }
}
```

### E. Script Tag, Dual-Mode Hosting & Verification Rules
- **Never nest inline JS inside `<script src="...">`:** Browsers ignore inline content inside a `<script>` tag that has a `src` attribute. Always close `<script src="./app.js"></script>` before opening a separate `<script>...</script>`.
- **Dual-Mode Hosting (Localhost + GitHub Pages — MANDATORY):**
  - **Shared Root Scripts:** Every unit `index.html` MUST load shared scripts using relative parent paths (`../labsheet_engine.js`, `../unit_policy_guard.js`, `../ipst_pinout_banner.js`) — NEVER hardcode `http://localhost:3000/...`.
  - **Unit `server.js` Fallback:** Every unit's `server.js` must serve `/labsheet_engine.js`, `/unit_policy_guard.js`, and `/ipst_pinout_banner.js` from `path.join(__dirname, '..', ...)` so relative paths work identically on both Localhost (`3001–3018`) and GitHub Pages (`https://allarm2553.github.io/IoT_Course_WebApps/`).
  - **Back-to-Portal Links:** Use `href="../"` with an `onclick` fallback to `http://localhost:3000/` only when `['localhost','127.0.0.1'].includes(location.hostname) && location.port !== '3000'`.
  - **Master Portal (`app.js`):** Detect `IS_LOCAL_HOST` so Lab links, QR Dispatcher links, and `unit_policies.json` automatically switch between `http://localhost:<port>/` (local) and `./<folder>/` (GitHub Pages).
- **IPST-WiFi Hardware Pinout Standard (Aligned with `/MyLaB/IoT`):**
  - Load `../ipst_pinout_banner.js` in all ESP32 hardware units (`LED = GPIO 18`, `SW1 = GPIO 0`, `DHT = GPIO 33`, `VR = GPIO 36 (VP)`, `Relay 1/2 = GPIO 5 / 23`, `OLED I2C 0x3C: SDA = GPIO 21, SCL = GPIO 22`).
- **Instructor Console Security & Answer Key:**
  - `toggleTeacherConsole()` must always prompt for password (`teacher`) when opening, and clear `sessionStorage` when hidden/logged out.
  - Keep `INSTRUCTOR_ANSWER_KEY.md` and printable `instructor_answer_key.html` updated whenever adding/editing quizzes or Lab Sheets (linked exclusively inside `#instructorPanel`).
- **Mandatory Syntax Validation:** Always run `node --check` on modified `.js` files, extracted inline `<script>` blocks, and `Code.gs` (via stdin), plus `bash -n` on `.sh` scripts.
- **Master Portal Registration:** Every new unit must be registered in `modules.json` (with proper `track1`–`track4`), `start_all_units.js`, `labsheet_engine.js`, and `unit_policy_guard.js`.

---

## 4. Port & Track Allocation Standard (18 Units, 4 Tracks)
- `3000`: Master Portal & Instructor Console (`server.js`, instructor password: `teacher`, 4-Track filter)
- **Track 1 — พื้นฐานฮาร์ดแวร์ & GPIO (`LAB 01 – 05`):**
  - `3001`: LAB 01 — Basic MCU Families & Pinout (`basic_mcu`)
  - `3002`: LAB 02 — MCU IDE & Toolchain (`basic_install`)
  - `3003`: LAB 03 — Digital I/O & Relay (`digital_io`)
  - `3004`: LAB 04 — Analog Input ADC (`analog_input`)
  - `3005`: LAB 05 — LEDC PWM & Servo (`basic_pwm`)
- **Track 2 — เซนเซอร์ & บัสสื่อสาร (`LAB 06 – 08`):**
  - `3006`: LAB 06 — DHTxx & Ultrasonic (`dht_ultrasonic`) — **Reference Standard**
  - `3007`: LAB 07 — I2C OLED & LCD 1602 (`display_i2c`)
  - `3008`: LAB 08 — Smart Farm Studio (`sensor_display`)
- **Track 3 — ระบบเครือข่าย & Cloud IoT (`LAB 09 – 12, 16`):**
  - `3009`: LAB 09 — ESP32 Wi-Fi Modes (`esp32_wifi`)
  - `3010`: LAB 10 — ESP32 Web Server & REST (`esp32_webserver`)
  - `3011`: LAB 11 — ESP32 WebSocket (`esp32_websocket`)
  - `3012`: LAB 12 — ESP32 MQTT & Broker (`esp32_mqtt`)
  - `3017`: LAB 16 — ESP32 Captive Portal & Wi-Fi Web UI Config (`esp32_captive_portal`)
- **Track 4 — Node-RED, Docker & Data Analytics (`LAB 13 – 15.1, 17`):**
  - `3013`: LAB 13 — Node.js & Node-RED Installation (`nodejs_nodered`)
  - `3014`: LAB 14 — ESP32 MQTT + Node-RED Dashboard (`mqtt_nodered_dashboard`)
  - `3015`: LAB 15 — Docker PostgreSQL + Node-RED Logger (`postgresql_nodered_logger`)
  - `3016`: LAB 15.1 — Docker Container Foundation & All-in-One Installer (`docker_foundation`)
  - `3018`: LAB 17 — InfluxDB v2 Time-Series & Grafana Analytics (`influxdb_grafana_iot`)
