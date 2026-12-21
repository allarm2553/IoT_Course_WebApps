# LAB 14: บูรณาการ ESP32 MQTT (LAB 12) + Node-RED Dashboard (LAB 13)

หน่วยการเรียนรู้บูรณาการระดับ Capstone สำหรับการเชื่อมต่อบอร์ด **ESP32** ผ่านโปรโตคอล **MQTT** เข้ากับ **Node-RED Dashboard (`:1880/ui`)** เพื่อแสดงผลแบบ Real-Time (Gauge, Chart) และสั่งควบคุมอุปกรณ์ (Relay, PWM) แบบสองทาง

## หัวข้อการเรียนรู้ 5 แทป
1. **สถาปัตยกรรม MQTT ⇄ Node-RED:** แผนผัง SVG สองทาง, ตารางออกแบบ Topics (`lab14/farm/telemetry`, `lab14/farm/cmd/#`, `lab14/farm/status`) และ JSON Splitter Playground
2. **วิเคราะห์สัญญาณ End-to-End (60 FPS):** Logic Analyzer 4 แชนแนลพร้อมเส้นอ้างอิงระดับ 0
3. **จำลอง ESP32 ⇄ Node-RED Dashboard (`/ui`):** จำลองเซนเซอร์ DHT22/Soil, MQTT Broker Traffic, มาตรวัด Gauge, กราฟ History Chart, สวิตช์ปั๊มน้ำ, สไลเดอร์ PWM และ LWT Offline
4. **Import `flows.json` & VS Code Wokwi:** ชุดโปรเจกต์พร้อม Import เข้า Node-RED และรันเฟิร์มแวร์ ESP32 บน Wokwi
5. **แบบทดสอบบูรณาการ 12 ข้อ & Google Sheets (GAS):** รองรับ Pre-Test / Post-Test QR Code และบันทึกคะแนนอัตโนมัติ

## รันเซิร์ฟเวอร์เฉพาะหน่วยนี้
```bash
node server.js
# เปิดเบราว์เซอร์ที่ http://localhost:3014/
```
