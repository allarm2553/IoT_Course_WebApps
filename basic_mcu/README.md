# 🔌 ห้องปฏิบัติการตระกูลไมโครคอนโทรลเลอร์พื้นฐาน (Basic MCU Families & Pinout Interactive Lab)

แอปพลิเคชันเว็บเพื่อการเรียนรู้สถาปัตยกรรม คุณสมบัติทางเทคนิค และผังขา (Pinout) ของไมโครคอนโทรลเลอร์ยอดนิยม 4 ตระกูลหลัก พัฒนาตามมาตรฐาน **Dark Glassmorphism 2.0** และสถาปัตยกรรม 5 แท็บการเรียนรู้:

1. **Arduino Uno R3 (ATmega328P):** สถาปัตยกรรม 8-bit AVR RISC (Harvard), 16 MHz, Logic 5V, 14 Digital I/O (6 PWM), 6 ADC (10-bit)
2. **ESP32 DevKit V1 (ESP32-WROOM-32):** สถาปัตยกรรม 32-bit Xtensa Dual-Core LX6, 240 MHz, Logic 3.3V, Wi-Fi + Bluetooth BLE, 12-bit ADC, 2×8-bit DAC, Capacitive Touch
3. **STM32 Blue Pill (STM32F103C8T6):** สถาปัตยกรรม 32-bit ARM Cortex-M3, 72 MHz, Logic 3.3V (ขา FT ทน 5V ได้), 12-bit ADC, 16-bit Hardware PWM, CAN Bus, SWD Debug
4. **Raspberry Pi Pico (RP2040):** สถาปัตยกรรม 32-bit Dual-Core ARM Cortex-M0+, 133 MHz, Logic 3.3V, 264 KB SRAM, 8× Programmable I/O (PIO) State Machines, 12-bit SAR ADC

---

## 🌟 โครงสร้าง 5 แท็บการเรียนรู้ (5-Tab Learning Architecture)

| แท็บ | ชื่อหมวดหมู่ | เนื้อหาและฟีเจอร์เด่น |
| :---: | :--- | :--- |
| **1** | **โครงสร้างภายใน & สถาปัตยกรรม** | บล็อกไดอะแกรมสถาปัตยกรรมภายใน CPU Core, หน่วยความจำ Flash/SRAM/EEPROM, System Bus (Harvard vs Von Neumann/AHB), แอนิเมชันพัลส์สัญญาณนาฬิกา (Clock Pulse) และคำนวณ Machine Cycle สด |
| **2** | **เปรียบเทียบคุณสมบัติ & Radar** | กราฟเรดาร์ 6 แกน (Clock, RAM, Flash, ADC Resolution, GPIO, Connectivity), ตารางเปรียบเทียบสเปกเชิงลึกทั้ง 4 ตระกูล และระบบแนะนำบอร์ดตามโจทย์โปรเจกต์ |
| **3** | **ผังขา Pinout เชิงโต้ตอบ** | จำลองบอร์ดจริงแบบ Vector บน HTML5 Canvas ทั้ง 4 รุ่น กรองกลุ่มขาได้ (Power, GND, GPIO, ADC, PWM, UART, I2C, SPI) คลิกที่ขาเพื่อดูหน้าที่ พิกัดกระแส และข้อควรระวัง |
| **4** | **จำลองวงจร GPIO, ADC, PWM & ระดับแรงดัน** | ทดลองป้อนแรงดัน Analog เข้า ADC (เทียบ 10-bit vs 12-bit), จำลองสัญญาณ PWM พร้อมออสซิลโลสโคป 2 แชนแนล, และทดสอบความปลอดภัยการเชื่อมต่อ Logic 5V เข้ากับบอร์ด 3.3V (Voltage Divider / Level Shifter) |
| **5** | **แบบทดสอบ 10 ข้อ & Google Sheets** | ข้อสอบวัดผลสัมฤทธิ์ 10 ข้อ (ระบบตรวจคะแนนโดยไม่เปิดเผยเฉลยเพื่อฝึกคิดวิเคราะห์), ส่งออก CSV (UTF-8 BOM), และเชื่อมต่อส่งคะแนนเข้า Google Sheets ผ่าน `Code.gs` |

---

## 🚀 การเปิดใช้งาน (Getting Started)

```bash
# รันเซิร์ฟเวอร์เฉพาะบทเรียนนี้ (พอร์ต 3001)
cd basic_mcu
node server.js
```

จากนั้นเปิดเบราว์เซอร์ที่ `http://localhost:3001/`
