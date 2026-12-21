# ESP32 OLED SSD1306 & LCD1602 I2C Display Lab (VS Code + PlatformIO + Wokwi)

ชุดทดลองการใช้งานจอแสดงผลกราฟิก OLED SSD1306 (128x64) และจอตัวอักษร LCD1602 I2C ร่วมกับไมโครคอนโทรลเลอร์ ESP32 บน I2C Bus เดียวกัน

---

## 📌 แผนผังการต่อวงจร (Wiring Scheme)
| ขาอุปกรณ์ | OLED SSD1306 | LCD1602 I2C (PCF8574) | ESP32 DevKit | หมายเหตุ |
| :--- | :---: | :---: | :---: | :--- |
| **VCC** | 3.3V | 5V (VIN) | 3V3 / 5V | OLED ใช้ 3.3V, LCD Backlight ใช้ 5V |
| **GND** | GND | GND | GND | กราวด์ร่วม |
| **SDA** | SDA | SDA | **GPIO 21** | I2C Data Line (Pull-up ภายใน/ภายนอก) |
| **SCL** | SCL | SCL | **GPIO 22** | I2C Clock Line (Pull-up ภายใน/ภายนอก) |

---

## 🚀 วิธีการทดสอบและเริ่มจำลองการทำงาน
1. **ติดตั้ง Extension ใน VS Code:**
   - PlatformIO IDE
   - Wokwi Simulator
2. **คอมไพล์โค้ด:**
   - กดปุ่ม **Build** (`✓`) บนแถบสถานะด้านล่างของ PlatformIO
3. **เริ่มจำลองบน Wokwi:**
   - เปิดไฟล์ `diagram.json`
   - กดปุ่ม **Play (สามเหลี่ยมสีเขียว / Start Simulation)** ด้านบนขวา หรือกด `F1` แล้วพิมพ์ `Wokwi: Start Simulator`
4. **วิเคราะห์รูปคลื่นสัญญาณด้วย Logic Analyzer:**
   - ตัวจำลองจะบันทึกรูปคลื่นสัญญาณลงไฟล์ `esp32_i2c_waveform.vcd` อัตโนมัติ
   - สามารถนำไฟล์ `.vcd` ไปเปิดใน **PulseView (Sigrok)** เพื่อดูการส่ง Address `0x3C`, `0x27`, และบิต ACK ได้อย่างละเอียด
