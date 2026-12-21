# LAB 13: การติดตั้ง Node.js และ Node-RED บนคอมพิวเตอร์และ Raspberry Pi

หน่วยการเรียนรู้แบบโต้ตอบสำหรับการติดตั้งและตั้งค่า **Node.js LTS** และ **Node-RED (Port 1880)** บนทั้งคอมพิวเตอร์ (Windows 10/11, macOS, Linux) และ **Raspberry Pi OS** ตามมาตรฐาน Gold Standard ของ MCU WebApps Portal

## โครงสร้าง 5 แทป
1. **สถาปัตยกรรม & คู่มือติดตั้ง:** แผนผัง SVG สถาปัตยกรรม IoT Gateway, เครื่องมือสร้างคำสั่งติดตั้งอัตโนมัติตาม OS และตารางเปรียบเทียบ Windows / macOS / Raspberry Pi
2. **วิเคราะห์สัญญาณ Runtime (60 FPS):** Logic Analyzer แสดงการทำงานของ Node.js Event Loop, HTTP Editor (:1880), msg.payload Flow และ MQTT/GPIO Bridge พร้อมเส้นอ้างอิงระดับ 0
3. **จำลองการติดตั้ง & Flow Sandbox:** เทอร์มินัลจำลองการติดตั้งทีละขั้นบน Raspberry Pi / Windows / macOS และมินิ Node-RED Flow Editor
4. **VS Code Template & แก้ปัญหาจริง:** ชุดไฟล์ `install_rpi.sh`, `flows.json`, `package.json`, เฟิร์มแวร์ ESP32 + Wokwi และคู่มือแก้ปัญหาพบบ่อย
5. **แบบทดสอบ 12 ข้อ & Google Sheets (GAS):** ระบบตรวจคำตอบ, Pre-Test / Post-Test QR Code และส่งคะแนนเข้า Google Sheets

## การรันเซิร์ฟเวอร์เฉพาะหน่วยนี้
```bash
node server.js
# เปิดเบราว์เซอร์ที่ http://localhost:3013/
```
