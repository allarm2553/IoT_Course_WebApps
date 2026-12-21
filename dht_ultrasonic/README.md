# ESP32 DHTxx & HC-SR04 Ultrasonic Sensor Timing & Logic Lab

หน่วยการเรียนรู้เชิงปฏิบัติการ: **การใช้งานเซ็นเซอร์วัดอุณหภูมิ/ความชื้น DHT11, DHT22 และเซ็นเซอร์วัดระยะทาง Ultrasonic HC-SR04 ร่วมกับไมโครคอนโทรลเลอร์ ESP32 พร้อมวิเคราะห์รูปสัญญาณลอจิกและเวลาที่พินของ MCU**

---

## 🌟 จุดเด่นของสื่อการสอน (Key Highlights)

1. **การวิเคราะห์สัญญาณลอจิกและไทมิ่งแบบละเอียด (Microsecond-Level Timing Diagrams)**:
   - **DHTxx Single-Wire Custom Protocol**:
     - แสดงรูปคลื่นสัญญาณบิตดิจิทัลจริงขณะ ESP32 ส่งคำสั่งปลุก (MCU Start LOW $\ge 18\text{ ms}$ สำหรับ DHT11 หรือ $\ge 1\text{ ms}$ สำหรับ DHT22)
     - จังหวะคืนบัส (Host Release 30 &mu;s) และการตอบรับของเซ็นเซอร์ (Sensor ACK LOW 80 &mu;s, HIGH 80 &mu;s)
     - โครงสร้างแพ็กเก็ตข้อมูล 40 บิต (5 ไบต์): แยกความแตกต่างระหว่าง **บิต '0' (HIGH 26–28 &mu;s)** กับ **บิต '1' (HIGH 70 &mu;s)**
     - เครื่องคำนวณและตรวจสอบ Parity Checksum: $(Byte_1 + Byte_2 + Byte_3 + Byte_4) \ \& \ 0\text{xFF} == Byte_5$
     - โหมดขยายภาพ (Macro View, Handshake Zoom, และ Bit-Level Zoom)
   - **HC-SR04 Ultrasonic Time-of-Flight (ToF)**:
     - ช่องสัญญาณคู่ CH1 (Trig Pin - GPIO 5 พัลส์ HIGH 10 &mu;s) และ CH2 (Echo Pin - GPIO 18 พัลส์เวลาสะท้อนกลับ $T_{\text{echo}}$)
     - แสดงการยิงคลื่นเสียง 40 kHz (8 Cycles Sonic Burst)
     - สูตรคำนวณระยะทางทางฟิสิกส์ พร้อมระบบ **ชดเชยอุณหภูมิแวดล้อมต่อความเร็วเสียง ($v = 331.3 + 0.606 \times T$)**
     - แอนิเมชันจำลองสิ่งกีดขวางและการสะท้อนของคลื่นเสียงแบบเรียลไทม์

2. **ความปลอดภัยทางไฟฟ้าของพิน ESP32 (Hardware Electrical Safety)**:
   - อธิบายอย่างละเอียดว่าทำไมขา ECHO ของ HC-SR04 (ระดับลอจิก 5.0V) จึงห้ามต่อตรงเข้าขา GPIO ของ ESP32 (ซึ่งทนแรงดันได้สูงสุด 3.3V)
   - ผังวงจรลดทอนแรงดัน (Voltage Divider: $R_1=1\text{k}\Omega, R_2=2\text{k}\Omega \implies 3.33\text{V}$) แบบ Interactive

3. **การจำลองบน VS Code ด้วย Wokwi Simulator**:
   - เทมเพลตโปรเจ็กต์ PlatformIO พร้อมไฟล์ผังวงจร `diagram.json` และ Logic Analyzer ภายใน Wokwi บันทึกรูปคลื่นลงไฟล์ `.vcd`
   - ซอร์สโค้ด `src/main.cpp` ทั้งแบบคำนวณด้วย `pulseIn()` และการใช้ไลบรารี Adafruit DHT Sensor Library
   - ดาวน์โหลดไฟล์เทมเพลต `.zip` หรือคลิกปุ่มเปิดโฟลเดอร์ใน VS Code ได้ทันที

4. **แบบทดสอบความเข้าใจ 12 ข้อ พร้อมบันทึกคะแนนเข้า Google Sheets**:
   - ระบบประเมินผลอัจฉริยะ ตรวจคำตอบทันทีและไม่อวดเฉลยเมื่อตอบผิด เพื่อกระตุ้นการคิดวิเคราะห์
   - มีไฟล์สคริปต์ `Code.gs` สำหรับติดตั้งบน Google Apps Script เพื่อบันทึกผลคะแนนลงชีตอัตโนมัติ

---

## 🚀 วิธีการรันเว็บแอป (Getting Started)

```bash
cd /Users/allarmmac/myjob_folder/MyLaB/MCU_WebApps/dht_ultrasonic
node server.js
```
เปิดบราวเซอร์ไปที่: `http://localhost:3006/`
