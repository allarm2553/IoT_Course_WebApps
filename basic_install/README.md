# 🛠️ ห้องปฏิบัติการติดตั้งโปรแกรม IDE และบอร์ดไมโครคอนโทรลเลอร์ (MCU IDE & Board Installation Interactive Lab)

แอปพลิเคชันเว็บเพื่อการเรียนรู้ขั้นตอนการติดตั้ง **Arduino IDE 2.x**, **Visual Studio Code (VS Code) + Extensions (PlatformIO IDE / Arduino / C-C++)** และการตั้งค่าติดตั้งบอร์ดไมโครคอนโทรลเลอร์ทั้ง 5 ตระกูลยอดนิยม:

1. **Arduino Uno R3 (ATmega328P)** — Arduino AVR Boards, ไดรเวอร์ CH340 / ATmega16U2
2. **ESP32 (ESP32-WROOM / DevKit V1)** — ลิงก์ JSON ของ Espressif, แพ็กเกจ `esp32 by Espressif Systems`, ปุ่ม BOOT ตอนอัปโหลด
3. **ESP8266 (NodeMCU V2/V3 / Wemos D1 Mini)** — ลิงก์ JSON ของ ESP8266 Community, แพ็กเกจ `esp8266`, การตั้งค่า Flash Size & Baud Rate
4. **STM32 (STM32F103C8T6 Blue Pill)** — ลิงก์ JSON ของ STM32duino, แพ็กเกจ `STM32 MCU based boards`, การตั้งค่า Upload Method (`ST-Link SWD`, `Serial UART Boot0=1`, `Maple DFU`)
5. **Raspberry Pi Pico / Pico W (RP2040)** — ลิงก์ JSON ของ Earle F. Philhower (`rp2040`), ขั้นตอนการกดปุ่ม **BOOTSEL** ค้างขณะเสียบสาย USB เพื่อเข้าโหมด `RPI-RP2` UF2 Drive

---

## 🌟 โครงสร้าง 5 แท็บการเรียนรู้ (5-Tab Learning Architecture)

| แท็บ | ชื่อหมวดหมู่ | เนื้อหาและฟีเจอร์เด่น |
| :---: | :--- | :--- |
| **1** | **เปรียบเทียบ & ติดตั้ง Arduino IDE vs VS Code** | จำลองหน้าต่างโปรแกรมทั้งสองแบบบน Canvas, ขั้นตอนการดาวน์โหลดและติดตั้งทีละขั้น, เปรียบเทียบจุดเด่น และรายการ VS Code Extensions ที่ต้องติดตั้ง |
| **2** | **ติดตั้งบอร์ดใน Arduino IDE (JSON & Boards Manager)** | จำลองหน้าต่าง `File > Preferences (Additional Boards Manager URLs)` และ `Boards Manager` พร้อมปุ่ม **1-Click คัดลอก URL JSON** ทั้ง 5 ตระกูล |
| **3** | **ตั้งค่า VS Code + PlatformIO (`platformio.ini`)** | จำลองการติดตั้ง PlatformIO IDE Extension, โครงสร้างโฟลเดอร์โปรเจกต์ (`src/main.cpp`, `platformio.ini`), และเครื่องมือสร้างไฟล์ `platformio.ini` อัตโนมัติสำหรับทั้ง 5 บอร์ด |
| **4** | **จำลองการเสียบพอร์ต USB, ไดรเวอร์ & แก้ปัญหาอัปโหลด** | จำลองการเชื่อมต่อสาย USB, เลือกชิปไดรเวอร์ (CH340, CP2102, FTDI, ST-Link, UF2), ทดลองกดปุ่ม `BOOT` / `BOOTSEL` / ตั้ง Jumper `BOOT0` และคำนวณเวลาอัปโหลดเฟิร์มแวร์สด |
| **5** | **แบบทดสอบ 10 ข้อ & Google Sheets** | ข้อสอบวัดผลสัมฤทธิ์ 10 ข้อ (ระบบตรวจคะแนนโดยไม่เฉลยคำตอบที่ถูก), ส่งออก CSV (UTF-8 BOM), และเชื่อมต่อส่งคะแนนเข้า Google Sheets ผ่าน `Code.gs` |

---

## 🚀 การเปิดใช้งาน (Getting Started)

```bash
cd basic_install
node server.js
```

เปิดเบราว์เซอร์ที่ `http://localhost:3002/`
