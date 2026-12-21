# ESP32 Smart Farm (Sensor & Display Lab) — PlatformIO & Wokwi Project

โครงการจำลองและทดลองจริงบนบอร์ด ESP32 เชื่อมต่อเซนเซอร์และอุปกรณ์แสดงผลครบวงจร
- **DHT22**: วัดอุณหภูมิและความชื้นในอากาศ (Single-Wire Data) -> GPIO 4
- **Soil Moisture Sensor**: วัดความชื้นในดิน (Analog ADC 0-4095) -> GPIO 34
- **Push Button**: สวิตช์ปุ่มกดสลับโหมด / สั่งรดน้ำแบบแมนนวล (Active-LOW Pull-up) -> GPIO 15
- **Relay Module**: ควบคุมปั๊มน้ำ (Active-LOW Sinking Optocoupler) -> GPIO 18
- **OLED SSD1306 (128x64)**: แสดงผลสถานะระบบผ่านบัส I2C (0x3C) -> SDA: GPIO 21, SCL: GPIO 22
- **Logic Analyzer**: บันทึกรูปคลื่นสัญญาณลงไฟล์ `smart_farm.vcd`

## การเปิดใช้งานใน VS Code:
1. ติดตั้งส่วนขยาย **PlatformIO IDE** และ **Wokwi for VS Code**
2. กด `F1` หรือ `Ctrl+Shift+P` -> พิมพ์ `Wokwi: Start Simulator`
3. สังเกตการแสดงผลบนจอ OLED และไฟแสดงสถานะของ Relay
4. หมุนโพเทนชิโอมิเตอร์เพื่อปรับค่าความชื้นในดิน หากต่ำกว่า 40% ปั๊มจะทำงานอัตโนมัติ (ในโหมด AUTO)
5. กดปุ่มค้าง > 1.5 วินาที เพื่อสลับโหมดระหว่าง AUTO / MANUAL
