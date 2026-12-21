# ESP32 Smart Farm: Sensor & Display Interactive Engineering Studio

หน่วยการเรียนรู้ที่ 7: การประยุกต์ใช้งานเซนเซอร์และอุปกรณ์แสดงผลร่วมกับ ESP32 (Sensor & Display Lab)
ประกอบด้วยอุปกรณ์:
1. **DHT22**: เซนเซอร์วัดอุณหภูมิและความชื้นในอากาศ (Digital Single-Wire 40-bit) -> GPIO 4
2. **Capacitive Soil Moisture Sensor**: เซนเซอร์วัดความชื้นในดิน (Analog Voltage 0-3.3V, ADC 12-bit) -> GPIO 34 (ADC1_CH6)
3. **Push Button Switch (SW1)**: สวิตช์ปุ่มกดสลับโหมด / สั่งรดน้ำแมนนวล (Digital Active-LOW INPUT_PULLUP) -> GPIO 15
4. **1-Channel Relay Module**: โมดูลรีเลย์ควบคุมปั๊มน้ำ (Digital Active-LOW Sinking Optocoupler Drive) -> GPIO 18
5. **OLED SSD1306 (128x64)**: จอแสดงผลกราฟิกและสถานะระบบ (I2C Protocol Address 0x3C) -> SDA: GPIO 21, SCL: GPIO 22

---

## 🌟 จุดเด่นของโมดูลนี้ (Key Features)

- **โครงสร้าง 5 แท็บมาตรฐานตามแนวทาง Gold Standard Template (`dht_ultrasonic`):**
  - **แท็บ 1: สถาปัตยกรรม & โปรโตคอล** — ทฤษฎี Closed-Loop Smart Farm, โครงสร้างแพ็กเก็ต Single-Wire 40 บิต, กราฟิกวงจรเวกเตอร์ SVG แบบ Zero-Collision พร้อมเครื่องมือสอบเทียบค่า ADC ของความชื้นในดินแบบเรียลไทม์
  - **แท็บ 2: วิเคราะห์สัญญาณลอจิกมัลติแชนแนล (60 FPS)** — Logic Analyzer 4 แชนแนล (DHT Data, Switch Bounce, Relay Sinking, I2C Bus) รองรับโหมด Rolling/Sweep, ซูม Macro/Frame/Bit และปุ่ม Trigger ทดสอบสัญญาณ
  - **แท็บ 3: จำลองระบบรดน้ำอัจฉริยะ (Real-Time 60 FPS)** — โมเดลจำลองฟิสิกส์สภาพดิน, การเติบโตของพืช, ปั๊มน้ำพ่นละอองน้ำเมื่อรีเลย์ทำงาน พร้อมหน้าจอ OLED SSD1306 เสมือนจริงความละเอียด 128x64 แบบ True Monochrome Pixel rendering
  - **แท็บ 4: พื้นที่ทดลองเสมือนจริง (Wokwi & VS Code)** — ผังวงจร Wokwi พร้อม Logic Analyzer บันทึกคลื่นลงไฟล์ `.vcd` สำหรับ Sigrok PulseView และปุ่มเปิด VS Code ในคลิกเดียว (`vscode://file...`)
  - **แท็บ 5: แบบทดสอบความเข้าใจ 12 ข้อ + Google Sheets (GAS)** — ข้อสอบปรนัย 12 ข้อพร้อมเฉลยละเอียด, ระบบส่งคะแนนขึ้น Google Sheets, ปุ่ม Ping Test, ปุ่มคัดลอกลิงก์ให้นักศึกษา (`?gas=...`), โมดอลสร้าง QR Code ขนาด 260x260 และตารางประวัติการส่งคะแนนในเซสชัน

---

## 🚀 การรันระบบ (Local Server)
เซิร์ฟเวอร์ทำงานที่พอร์ต **3008**:
```bash
node server.js
# เข้าใช้งานที่: http://localhost:3008/
```
