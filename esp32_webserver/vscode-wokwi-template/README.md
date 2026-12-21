# ESP32 Web Server & IoT RESTful API — PlatformIO & Wokwi Project

โครงการจำลองและทดลองสร้างระบบ Web Server บน ESP32 รองรับ HTTP/1.1 และ RESTful API สำหรับการควบคุมอุปกรณ์และอ่านค่าเซนเซอร์แบบ Real-Time:
- **HTTP Server Endpoint**: `http://<ESP32_IP>/` (เสิร์ฟหน้าเว็บแดชบอร์ด HTML/CSS/JS จาก Flash Memory)
- **RESTful API Endpoints**:
  - `GET /api/status`: อ่านสถานะฮาร์ดแวร์ LED, Relay, อุณหภูมิ/ความชื้น DHT22, และ Free Heap ในรูปแบบ JSON
  - `POST /api/toggle?target=led`: สั่งสลับสถานะ GPIO 2 LED
  - `POST /api/toggle?target=relay`: สั่งสลับสถานะ GPIO 4 Relay Module
- **DHT22 Sensor (GPIO 15)**: วัดค่าอุณหภูมิและความชื้นสัมพัทธ์
- **Relay Module (GPIO 4)**: สั่งงานโหลดไฟฟ้า Active-LOW
- **Logic Analyzer**: บันทึกรูปคลื่นสัญญาณลงไฟล์ `esp32_webserver.vcd` เพื่อวิเคราะห์ใน Sigrok PulseView

## การเปิดใช้งานใน VS Code:
1. ติดตั้งส่วนขยาย **PlatformIO IDE** และ **Wokwi for VS Code**
2. กด `F1` หรือ `Ctrl+Shift+P` -> พิมพ์ `Wokwi: Start Simulator`
3. เปิดเบราว์เซอร์ไปที่ `http://localhost:8180` (ผ่าน Wokwi Net Forward) เพื่อทดสอบหน้าเว็บและสั่งงานอุปกรณ์
4. สังเกตการตอบสนองและข้อความ Log ใน Serial Monitor (Baud: 115200)
