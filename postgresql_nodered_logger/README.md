# LAB 15: การสร้าง Data Logging Server ด้วย Docker PostgreSQL + Node-RED

หน่วยการเรียนรู้สำหรับการติดตั้ง **PostgreSQL 16 ด้วย Docker Container** (`docker-compose.yml` + Persistent Volume + `pgAdmin 4`) และเชื่อมต่อกับ **Node-RED** เพื่อบันทึกข้อมูลเซนเซอร์ IoT จาก ESP32 ลงฐานข้อมูลเชิงสัมพันธ์ด้วย Parameterized SQL Queries

## โครงสร้าง 5 แทป
1. **สถาปัตยกรรม Docker + PostgreSQL:** แผนผัง SVG, เครื่องมือสร้างคำสั่ง Docker Compose / CLI / Raspberry Pi ARM64 และตารางหลักการสำคัญ
2. **วิเคราะห์สัญญาณ SQL Logging (60 FPS):** Logic Analyzer 4 แชนแนลพร้อมเส้นอ้างอิงระดับ 0
3. **จำลอง Docker CLI & บันทึกตารางสด:** เทอร์มินัลจำลองการสร้าง Container 5 ขั้นตอน + ตาราง `sensor_logs` สดพร้อมกรอง `WHERE temp > 32` และส่งออก CSV
4. **ชุดโปรเจกต์ VS Code:** `docker-compose.yml`, `init.sql`, `flows.json`, เฟิร์มแวร์ ESP32 + Wokwi และแนวทางแก้ปัญหาจริง
5. **แบบทดสอบ 12 ข้อ & Google Sheets (GAS):** รองรับ Pre-Test / Post-Test QR Code

## รันเซิร์ฟเวอร์เฉพาะหน่วยนี้
```bash
node server.js
# เปิดเบราว์เซอร์ที่ http://localhost:3015/
```
