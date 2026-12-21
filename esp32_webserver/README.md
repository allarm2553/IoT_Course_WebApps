# ESP32 Web Server Architecture, HTTP/RESTful & Real-Time IoT Control Lab

**หน่วยการเรียนรู้ที่ 9: การสร้าง Web Server บน ESP32 สถาปัตยกรรมโปรโตคอล HTTP และการควบคุม IoT แบบ Real-time**  
(ESP32 Web Server Architecture, HTTP/RESTful & Real-Time IoT Control Engineering Studio)

---

## 🌟 จุดเด่นของโมดูลนี้ (Key Highlights & Benchmark Standard)

สร้างขึ้นตามมาตรฐาน **Gold Standard Template (`dht_ultrasonic/` และ `GEMINI.md`)**:
- **โครงสร้าง 5 แท็บมาตรฐาน (5-Tab Standard Flow):**
  - **แท็บ 1: สถาปัตยกรรม & โปรโตคอล HTTP (Architecture & Protocol Schematics)** — ทฤษฎี Client-Server Model, HTTP 1.1 Request-Response Lifecycle, เปรียบเทียบ `WebServer.h` vs `ESPAsyncWebServer`, เครื่องมือจำลองและถอดรหัสแพ็กเก็ต HTTP Playground, และผังวงจรเวกเตอร์ SVG แบบ Zero-Collision (ESP32 + Relay + LED + DHT22)
  - **แท็บ 2: วิเคราะห์โฟลว์สัญญาณ HTTP 4 แชนแนล (60 FPS Logic Analyzer)** — จำลอง TCP Socket Handshake, HTTP Request Stream, MCU Execution/GPIO Actuation Time, และ HTTP Response Output รองรับโหมด Rolling & Sweep, ปรับสปีด 0.25x / 1x / 2x, ซูม Macro/Handshake/Packet และปุ่ม Trigger จำลองคำขอ
  - **แท็บ 3: การจำลอง Client-Server Dashboard เสมือนจริง (Interactive IoT Simulator)** — หน้าต่างจำลองสมาร์ตโฟนแสดงหน้าเว็บจริงที่เสิร์ฟจาก ESP32 โต้ตอบเปิด-ปิดไฟ LED และสลับรีเลย์ พร้อมฮาร์ดแวร์จำลองที่มีแสงไฟ LED เสมือนจริง, ตัวเลื่อนปรับค่าอุณหภูมิและความชื้น DHT22, และหน้าต่าง Serial Monitor ตรวจสอบ Access Log และ Heap Memory
  - **แท็บ 4: พื้นที่ทดลองเสมือนจริง (Wokwi & VS Code Integration)** — รองรับการเปิดโปรเจกต์ PlatformIO เข้าสู่ VS Code ด้วยคลิกเดียวผ่าน Custom URL Scheme `vscode://file...`, แนะนำ Extensions อัตโนมัติ, พร้อมดาวน์โหลด Template .ZIP และ Logic Analyzer บันทึกรูปคลื่นลงไฟล์ `.vcd`
  - **แท็บ 5: แบบทดสอบความเข้าใจ 12 ข้อ + Google Sheets (GAS) Integration** — ข้อสอบ 12 ข้อพร้อมเฉลยและคำอธิบายละเอียดทันที, ระบบส่งคะแนนขึ้น Google Sheets, ปุ่ม Ping Test, ปุ่มคัดลอกลิงก์นักศึกษา (`?gas=...`), โมดอลแสดง QR Code ขนาด 260x260, และตารางประวัติการส่งคะแนนในเซสชัน

---

## 📐 วงจรและการเชื่อมต่อฮาร์ดแวร์ (Hardware Wiring)

| อุปกรณ์ (Device) | ขาบน ESP32 (GPIO) | หน้าที่การทำงาน | ระดับแรงดันไฟฟ้า |
|:---|:---:|:---|:---:|
| **Web Status LED** | `GPIO 2` | แสดงผลสถานะไฟ LED ที่สั่งงานผ่านเว็บเบราว์เซอร์ | 3.3V (ผ่าน R 220Ω) |
| **Relay Module** | `GPIO 4` | สับสวิตช์หน้าสัมผัสตัดต่อโหลดไฟฟ้า (Active HIGH) | 3.3V / 5V VCC |
| **DHT22 Sensor** | `GPIO 15` | วัดอุณหภูมิและความชื้นสัมพัทธ์ในอากาศ (Single-Bus) | 3.3V VCC |
| **Logic Analyzer CH0** | `GPIO 2` | บันทึกสัญญาณเวลาสั่งเปิด-ปิด LED | 3.3V |
| **Logic Analyzer CH1** | `GPIO 4` | บันทึกสัญญาณเวลาสั่ง Trigger Relay | 3.3V |
| **Logic Analyzer CH2** | `GPIO 15` | บันทึกสัญญาณไทมิ่งการอ่าน DHT22 | 3.3V |
| **Logic Analyzer CH3** | `TX0 (GPIO 1)` | ดักฟัง Serial Debug Output (Baud 115200) | 3.3V |

---

## 🌐 ตาราง RESTful API Endpoints บน ESP32

| Method | Endpoint URI | หน้าที่การทำงาน | ตัวอย่าง Response Payload |
|:---:|:---|:---|:---|
| `GET` | `/` | เสิร์ฟหน้าเว็บ Dashboard (HTML/CSS/JS) จาก `PROGMEM` | `text/html` (200 OK) |
| `GET` | `/api/status` | รายงานสถานะ GPIO, เซนเซอร์ และหน่วยความจำ Free Heap | `{"led":true,"relay":false,"temperature":28.5,"humidity":65.0,"free_heap":284160}` |
| `POST` | `/api/toggle?target=led` | สลับสถานะเปิด-ปิดหลอดไฟ LED ที่ GPIO 2 | `{"status":"success","target":"led","state":true}` |
| `POST` | `/api/toggle?target=relay`| สลับสถานะรีเลย์ที่ GPIO 4 | `{"status":"success","target":"relay","state":true}` |
| `*` | *URI อื่นๆ* | จัดการคำขอที่ไม่มีอยู่ด้วย `server.onNotFound()` | `404 Not Found` (text/plain) |

---

## 🚀 วิธีการทดสอบและรันระบบ (Quick Start)

### 1. รัน Local Web Server (พอร์ต 3010)
```bash
cd esp32_webserver
node server.js
```
เปิดเบราว์เซอร์เข้าที่: `http://localhost:3010/`

### 2. รันบน PlatformIO & Wokwi Simulator
1. เปิดโฟลเดอร์ `esp32_webserver/vscode-wokwi-template` ใน VS Code
2. ติดตั้งส่วนขยาย **PlatformIO IDE** และ **Wokwi Simulator**
3. กดคีย์ลัด `Ctrl + Shift + P` (หรือ `Cmd + Shift + P` บน macOS)
4. พิมพ์คำสั่ง `Wokwi: Start Simulator` เพื่อทดสอบบอร์ดเสมือนจริง

---

## 📊 การตั้งค่า Google Sheets & Google Apps Script (GAS)

1. สร้าง Google Sheets ใหม่
2. ไปที่เมนู **Extensions &rarr; Apps Script**
3. คัดลอกโค้ดจากไฟล์ `Code.gs` ไปวางในตัวแก้ไข
4. คลิก **Deploy &rarr; New Deployment**
   - **Select type:** Web app
   - **Execute as:** Me
   - **Who has access:** Anyone
5. คัดลอก URL ของ Web App ที่ได้มาใส่ในช่อง **Google Apps Script Web App URL** ในแท็บที่ 5
6. กดปุ่ม **"⚡ ทดสอบการเชื่อมต่อ" (Ping Test)** เพื่อยืนยันความพร้อมใช้งาน
