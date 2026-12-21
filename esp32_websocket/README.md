# ESP32 High-Performance Full-Duplex WebSocket Server Interactive Lab

หน่วยการเรียนรู้ที่ 9: การสร้างระบบสื่อสารสองทางแบบ Real-Time ด้วย WebSocket (RFC 6455) บน ESP32
ครอบคลุมสถาปัตยกรรม Handshake, โครงสร้างเฟรม, การเข้ารหัส XOR Masking, และการควบคุมอุปกรณ์พร้อมสตรีมเซนเซอร์ด้วยความเร็วสูง

---

## 🌟 จุดเด่นของโมดูลนี้ (Key Features)

- **โครงสร้าง 5 แท็บมาตรฐานตามแนวทาง Gold Standard Template (`dht_ultrasonic` และ `GEMINI.md`):**
  - **แท็บ 1: สถาปัตยกรรม & โปรโตคอล WebSocket (RFC 6455)** — ทฤษฎี Full-Duplex เทียบกับ HTTP Polling, ขั้นตอนการทำ Upgrade Handshake (101 Switching Protocols), โครงสร้างเฟรมไบนารี (FIN, Opcode, Mask, Payload), ผังวงจรเวกเตอร์ SVG แบบ Zero-Collision พร้อมเครื่องมือเข้ารหัสและถอดรหัส XOR Masking Playground
  - **แท็บ 2: วิเคราะห์รูปคลื่นและแพ็กเก็ตเน็ตเวิร์ก (60 FPS Multi-Channel Analyzer)** — Packet Sequence Analyzer 4 แชนแนล (HTTP Upgrade Handshake, Client Inbound Commands, ESP32 Telemetry Stream 10 Hz, Heartbeat Ping/Pong) พร้อมปุ่ม Trigger ทดสอบสัญญาณ
  - **แท็บ 3: จำลองระบบสื่อสารสองทางแบบ Real-Time (60 FPS Bidirectional Simulator)** — จำลองแผงควบคุมบนเบราว์เซอร์ สั่งเปิด/ปิด Relay และ LED ทันทีด้วย Latency ต่ำกว่า 5 ms, สไลเดอร์หมุนปรับค่า Potentiometer (GPIO 34 ADC) สตรีมสดไปยังเบราว์เซอร์, ตาราง Live WebSocket Frame Log แสดงรายละเอียดเฟรมแบบเรียลไทม์ และจอจำลอง OLED SSD1306 (128x64) แสดงตัวนับแพ็กเก็ต TX/RX
  - **แท็บ 4: พื้นที่ทดลองเสมือนจริง (Wokwi & VS Code)** — ผังวงจรจำลอง Wokwi พร้อม Logic Analyzer บันทึกคลื่นลงไฟล์ `.vcd` สำหรับ Sigrok PulseView และปุ่มเปิด VS Code ในคลิกเดียว (`vscode://file...`)
  - **แท็บ 5: แบบทดสอบความเข้าใจ 12 ข้อ + Google Sheets (GAS)** — ข้อสอบปรนัย 12 ข้อพร้อมเฉลยละเอียด, ระบบส่งคะแนนขึ้น Google Sheets, ปุ่ม Ping Test, ปุ่มคัดลอกลิงก์ให้นักศึกษา (`?gas=...`), โมดอลสร้าง QR Code ขนาด 260x260 และตารางประวัติการส่งคะแนนในเซสชัน

---

## 🚀 การรันระบบ (Local Server)
เซิร์ฟเวอร์ทำงานที่พอร์ต **3011**:
```bash
node server.js
# เข้าใช้งานที่: http://localhost:3011/
```
