# ESP32 DHT22 & HC-SR04 Timing Lab (VS Code + Wokwi)

เทมเพลตโปรเจกต์สำหรับการจำลองการทำงานและวิเคราะห์รูปสัญญาณดิจิทัลของเซ็นเซอร์ DHT22 และ HC-SR04 ด้วย Wokwi บน Visual Studio Code

---

## 🔌 การต่อวงจร (Hardware Pinout & Circuit)

1. **DHT22 Temperature & Humidity Sensor**:
   - `VCC` -> ESP32 `3V3`
   - `GND` -> ESP32 `GND`
   - `SDA (Data)` -> ESP32 `GPIO 4`
   - **Pull-up Resistor**: 10 kΩ ต่อคร่อมระหว่าง `3V3` และ `SDA`

2. **HC-SR04 Ultrasonic Distance Sensor**:
   - `VCC` -> ESP32 `5V` (หรือ Vin)
   - `GND` -> ESP32 `GND`
   - `TRIG` -> ESP32 `GPIO 5`
   - `ECHO` -> วงจรแบ่งแรงดัน (Voltage Divider: R1=1kΩ, R2=2kΩ) เพื่อลดแรงดัน 5V เหลือ 3.33V เข้าขา `GPIO 18`

3. **Logic Analyzer (Wokwi Built-in)**:
   - `D0` -> GPIO 4 (DHT Data Bus)
   - `D1` -> GPIO 5 (Ultrasonic Trig)
   - `D2` -> GPIO 18 (Ultrasonic Echo)
   - บันทึกรูปคลื่นลงไฟล์ `esp32_sensor_waveform.vcd` เปิดดูใน PulseView ได้

---

## 🚀 วิธีการทดสอบบน VS Code

1. เปิดโฟลเดอร์นี้ใน VS Code
2. ติดตั้ง Extension: **PlatformIO IDE** และ **Wokwi Simulator**
3. กดปุ่ม `F1` แล้วเลือกคำสั่ง `Wokwi: Start Simulator`
4. คลิกที่ตัวเซ็นเซอร์ DHT22 หรือ HC-SR04 ในหน้าผังวงจรเพื่อปรับค่าอุณหภูมิ, ความชื้น, หรือระยะทาง แล้วดูผลการแสดงผลใน Serial Monitor!
