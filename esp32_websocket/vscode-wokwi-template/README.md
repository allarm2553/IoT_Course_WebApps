# ESP32 High-Performance Full-Duplex WebSocket Server — PlatformIO & Wokwi Project

โครงการจำลองและทดลองสร้างระบบสื่อสารสองทางแบบ Real-Time ด้วย WebSocket (RFC 6455) บน ESP32
- **WebSocket Server Endpoint**: `ws://<ESP32_IP>/ws`
- **Embedded Web Client Dashboard**: เข้าใช้งานผ่านเบราว์เซอร์ที่ `http://<ESP32_IP>/`
- **Real-Time Telemetry Streaming**: สตรีมค่า Potentiometer (ADC1_CH6 GPIO 34) ด้วยความถี่ 10 Hz ไปยังเบราว์เซอร์
- **Instant Actuator Control**: สั่งเปิด-ปิด Relay (GPIO 18) และ LED (GPIO 2) แบบ Bidirectional Latency ต่ำกว่า 5 ms
- **OLED SSD1306 (128x64)**: แสดงผลจำนวน Client ที่เชื่อมต่อ, IP Address, สถานะ Relay, และตัวนับแพ็กเก็ต TX/RX
- **Logic Analyzer**: บันทึกรูปคลื่นสัญญาณลงไฟล์ `esp32_websocket.vcd`

## การเปิดใช้งานใน VS Code:
1. ติดตั้งส่วนขยาย **PlatformIO IDE** และ **Wokwi for VS Code**
2. กด `F1` หรือ `Ctrl+Shift+P` -> พิมพ์ `Wokwi: Start Simulator`
3. สังเกตหน้าจอ OLED และข้อความใน Serial Monitor
4. หมุนโพเทนชิโอมิเตอร์เพื่อดูค่าที่สตรีมผ่าน WebSocket แบบเรียลไทม์
