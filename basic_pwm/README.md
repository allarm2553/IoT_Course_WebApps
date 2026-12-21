# Basic PWM Learning Unit (ESP32 LEDC vs Arduino Uno R3)

หน่วยการเรียนรู้เชิงปฏิบัติการ: **การเปรียบเทียบการใช้งาน Pulse Width Modulation (PWM) ระหว่าง ESP32 และ Arduino Uno R3**

---

## 🌟 จุดเด่นของสื่อการสอน (Key Features)

1. **สถาปัตยกรรมและการเปรียบเทียบเชิงลึก (ESP32 vs Uno R3)**:
   - **Arduino Uno R3 (ATmega328P)**: ข้อจำกัด 8-bit (`0–255`), ความถี่ตายตัวตามฮาร์ดแวร์ไทเมอร์ (Timer0: ~980 Hz บนขา 5, 6 / Timer1: ~490 Hz บนขา 9, 10 / Timer2: ~490 Hz บนขา 3, 11), การเปลี่ยนความถี่ต้องแก้รีจิสเตอร์ Prescaler เสี่ยงกระทบฟังก์ชัน `millis()` / `delay()`.
   - **ESP32 (LEDC Hardware)**: ปรับความถี่ได้อย่างอิสระ (1 Hz – 40 MHz), ปรับความละเอียดได้ 1-bit ถึง 16-bit (e.g. 12-bit = 4,096 ระดับ), กำหนดผ่าน 16 ช่องอิสระ (Channels 0–15) และเลือกส่งออกขา GPIO ใดก็ได้ผ่าน GPIO Matrix.

2. **ห้องทดลองออสซิลโลสโคปจำลองแบบเรียลไทม์ 60 FPS (Virtual PWM Oscilloscope)**:
   - ปรับความถี่ได้ตั้งแต่ **10 Hz ถึง 100,000 Hz (100 kHz)**
   - ปรับ Duty Cycle ได้ตั้งแต่ **0.0% ถึง 100.0%**
   - คำนวณค่าพารามิเตอร์อัตโนมัติ: $T_{\text{ON}}$, $T_{\text{OFF}}$, คาบเวลา $T$, แรงดันเฉลี่ย $V_{\text{avg}}$, และค่า Register Digital เทียบเคียง 8-bit, 10-bit, 12-bit
   - จำลองโหลดจริง:
     - **LED Dimmer**: ความสว่างตามระดับแรงดันเฉลี่ย พร้อมตรวจสอบปัญหาความถี่ต่ำกะพริบ (Flicker < 50 Hz)
     - **DC Motor / Fan**: จำลองการสั่นสะเทือนของขดลวด (Coil Whine ที่ 490 Hz / 980 Hz พร้อมเสียงสังเคราะห์ Web Audio API) เทียบกับ **Silent Mode (>20 kHz)**
     - **RC Servo Motor**: พัลส์มาตรฐาน 50 Hz (1.0 ms – 2.0 ms สำหรับ 0° – 180°)
     - **RC Low-Pass Filter DAC**: กรองสัญญาณ PWM กลายเป็นแรงดันอนาล็อกกระแสตรง DC เรียบสะอาด

3. **จำลองวงจรบน VS Code ด้วย Wokwi (VS Code + PlatformIO)**:
   - มีเทมเพลตโปรเจ็กต์พร้อมไฟล์ `.zip` สำหรับดาวน์โหลดไปเปิดบน VS Code
   - โค้ดตัวอย่าง `src/main.cpp` รองรับทั้ง ESP32 (LEDC API) และ Arduino Uno R3 (`analogWrite`)
   - มีไฟล์ผังวงจร `diagram.json` เชื่อมต่อ Potentiometer, LED และ Servo Motor

4. **ระบบทดสอบความรู้ 12 ข้อ พร้อมส่งคะแนนเข้า Google Sheets**:
   - ระบบตรวจคำตอบอัตโนมัติ ไม่เฉลยคำตอบทันทีเมื่อตอบผิด เพื่อส่งเสริมการคิดวิเคราะห์
   - มีสคริปต์ `Code.gs` สำหรับติดตั้งบน Google Apps Script เพื่อบันทึกคะแนนการทำแบบทดสอบ

---

## 🚀 วิธีการรันโปรเจ็กต์ (Getting Started)

```bash
cd /Users/allarmmac/myjob_folder/MyLaB/MCU_WebApps/basic_pwm
node server.js
```
เปิดบราวเซอร์ไปที่: `http://localhost:3005`
