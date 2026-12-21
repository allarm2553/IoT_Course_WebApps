# ESP32 WiFi Modes, Return Status & Event Architecture Interactive Lab

หน่วยการเรียนรู้ที่ 8: การประยุกต์ใช้งานภาควิทยุสื่อสาร WiFi บน ESP32 ครบทุกโหมด และการเจาะลึกสถานะรีเทิร์นฟังก์ชัน (WiFi Modes, Return Statuses & Events Lab)

---

## 🌟 จุดเด่นของโมดูลนี้ (Key Features)

- **โครงสร้าง 5 แท็บมาตรฐานตามแนวทาง Gold Standard Template (`dht_ultrasonic` และ `GEMINI.md`):**
  - **แท็บ 1: สถาปัตยกรรม & รหัสสถานะรีเทิร์น (`wl_status_t`)** — ทฤษฎี WiFi Modes (`WIFI_STA`, `WIFI_AP`, `WIFI_AP_STA`, `WIFI_OFF`), ตารางถอดรหัส `wl_status_t` (`WL_CONNECTED`, `WL_CONNECT_FAILED`, `WL_NO_SSID_AVAIL`, ฯลฯ), ผังวงจรเวกเตอร์ SVG แบบ Zero-Collision พร้อมเครื่องมือถอดรหัสและแสดงตัวอย่างโค้ด Arduino C++
  - **แท็บ 2: วิเคราะห์สัญญาณ RF & ลำดับแพ็กเก็ต Handshake (60 FPS)** — Logic & Packet Sequence Analyzer 4 แชนแนล (2.4GHz Beacon/Probe, 4-Way WPA2 Handshake EAPOL Msg 1-4, DHCP DORA Sequence, Hardware GPIO 2 Status LED) รองรับโหมด Rolling/Sweep, ซูมเวลา Macro/Handshake/Packet และปุ่ม Trigger จำลอง Handshake / DHCP
  - **แท็บ 3: จำลองเครือข่าย WiFi เสมือนจริง (Real-Time 60 FPS)** — Topology Canvas แสดงคลื่นวิทยุ 2.4GHz และการเชื่อมต่อระหว่าง Router, ESP32 และ Client Devices, หน้าจอ OLED SSD1306 เสมือนจริงความละเอียด 128x64 แบบ True Pixelated Monochrome, แผงควบคุมสลับโหมด, ปรับ RSSI dBm, ปรับจำนวนลูกข่าย AP, ปุ่มคำสั่ง `WiFi.begin()`, `WiFi.scanNetworks()`, `WiFi.disconnect()` และหน้าต่างจำลอง Serial Monitor
  - **แท็บ 4: พื้นที่ทดลองเสมือนจริง (Wokwi & VS Code)** — ผังวงจรจำลอง Wokwi พร้อม Logic Analyzer บันทึกคลื่นลงไฟล์ `.vcd` สำหรับ Sigrok PulseView และปุ่มเปิด VS Code ในคลิกเดียว (`vscode://file...`)
  - **แท็บ 5: แบบทดสอบความเข้าใจ 12 ข้อ + Google Sheets (GAS)** — ข้อสอบปรนัย 12 ข้อพร้อมเฉลยละเอียด, ระบบส่งคะแนนขึ้น Google Sheets, ปุ่ม Ping Test, ปุ่มคัดลอกลิงก์ให้นักศึกษา (`?gas=...`), โมดอลสร้าง QR Code ขนาด 260x260 และตารางประวัติการส่งคะแนนในเซสชัน

---

## 🚀 การรันระบบ (Local Server)
เซิร์ฟเวอร์ทำงานที่พอร์ต **3009**:
```bash
node server.js
# เข้าใช้งานที่: http://localhost:3009/
```
