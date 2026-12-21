# MCU WebApps Workspace Rules & Reference Standard

## 🎯 Official Benchmark Standard
**`dht_ultrasonic/` is designated as the Gold Standard Template** for all current and future MCU interactive learning units in this workspace.

Whenever developing new modules or updating existing ones, adhere strictly to the architecture, user experience, and technical patterns established in `dht_ultrasonic/`.

---

## 📐 Core Architectural Principles

1. **6-Tab Standard Flow (Upgraded with Auto-Grade Lab Sheet):**
   - **Tab 1:** สถาปัตยกรรม & โปรโตคอล — Theory, handshake sequence, bitwise/mathematical decoder or command generator playground, zero-collision vector SVG wiring/architecture schematics.
   - **Tabs 2 & 3:** การจำลองรูปสัญญาณลอจิกและฟิสิกส์แบบ Real-Time 60 FPS — Canvas Oscilloscope/Logic Analyzer with sweep & rolling modes, zoom controls, speed toggle, interactive sliders, and **mandatory dashed `0 / 0V / LOW` reference baselines, `1 / 0` axis labels, shaded area fills under HIGH pulses, and live state indicators**.
   - **Tab 4:** พื้นที่ทดลองเสมือนจริง — Interactive Wokwi Simulator / code & script viewer, VS Code integration with PlatformIO, and downloadable `.zip` template.
   - **Tab 5:** แบบทดสอบความเข้าใจ Multiple Choice Quiz + การเชื่อมต่อ Google Sheets (GAS):
     - รองรับโหมด **Pre-Test / Post-Test** ทั้งในหน้าเว็บและใน QR Code Modal (`?testType=pre|post&gas=...`)
     - ปุ่มบันทึกคะแนนเข้า Google Sheets (GAS), ปุ่ม Ping Test, ปุ่มคัดลอกลิงก์, ปุ่ม QR Code, โหลด/คัดลอก `Code.gs`, ตารางประวัติการส่งคะแนน
   - **Tab 6 (Interactive Lab Sheet — Auto-Grade 100%, 20 Points, Piloted in `basic_mcu`):**
     - **Zero-Spoiler Placeholders:** ห้ามใส่ค่าเฉลยหรือตัวเลขตัวอย่างที่เป็นคำตอบลงใน `placeholder` ของกล่องบันทึกผลทดลอง
     - **Rubric 20 คะแนนอัตโนมัติ:** ส่วนที่ 1 Pre-Lab (`2`), ส่วนที่ 2.1 ตารางคำนวณ (`6`), ส่วนที่ 2.2 บันทึกผลทดลอง (`6`), ส่วนที่ 3 วิเคราะห์/สรุปผล (`6`) + Auto-Save (`localStorage`) + `@media print` PDF + ส่ง `action: 'submitLabSheet'` เข้า Google Sheets แยกแท็บชีตอัตโนมัติ

2. **VS Code & Wokwi Standards:**
   - **`wokwi.toml` Paths:** MUST always be quoted strings, e.g.:
     ```toml
     [wokwi]
     version = 1
     firmware = '.pio/build/esp32dev/firmware.bin'
     elf = '.pio/build/esp32dev/firmware.elf'
     ```
   - **VS Code Launching:** Use the browser's custom protocol handler `window.location.href = 'vscode://file' + path;` directly without blocking modal alerts.
   - **Waveform Export:** Include `wokwi-logic-analyzer` in `diagram.json` configured to output `.vcd` files for analysis in Sigrok PulseView.

3. **Google Sheets / GAS Standards:**
   - `Code.gs` must support `action === 'ping'` or `action === 'testConnection'`.
   - Header row auto-generation on first record.
   - Records: Timestamp, Student ID, Student Name, Class/Group, Score, Total, Percentage, Answers, User Agent.

4. **UI Design & Audio Feedback:**
   - Dark Cyberpunk Glassmorphism theme (`#070b13`, `#0f172a`, `#1e293b`, `#38bdf8`, `#34d399`, `#c084fc`, `#fde047`).
   - Web Audio API synthesizer (`playTone()`) on all buttons, controls, and quiz answers.
   - Zero-build client stack: Native HTML5 Canvas, Vanilla ES6+, FontAwesome 6, Google Fonts (Prompt, Orbitron, JetBrains Mono).

5. **Dual-Mode Hosting (Localhost + GitHub Pages) & Shared Engines:**
   - **Never hardcode `http://localhost:3000/`** for shared scripts or Portal links; use relative paths (`../labsheet_engine.js`, `../unit_policy_guard.js`, `../ipst_pinout_banner.js`, `href="../"` with localhost fallback).
   - Every unit's `server.js` must serve those 3 shared root scripts from parent `..` when running locally.
   - **IPST-WiFi Pinout Standard:** Include `../ipst_pinout_banner.js` in ESP32 hardware labs (`LED=18`, `SW1=0`, `DHT=33`, `VR=36`, `Relay=5/23`, `OLED I2C=21/22`).
   - **Instructor Lock/Deadline & Answer Key:** Always require password (`teacher`) when opening Teacher Console; keep `INSTRUCTOR_ANSWER_KEY.md` and `instructor_answer_key.html` synced across all 18 units (4 Tracks).
