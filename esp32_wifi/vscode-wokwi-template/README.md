# ESP32 WiFi Modes, Return Status & Event Architecture — PlatformIO & Wokwi Project

โครงการทดลองใช้งานฟังก์ชัน WiFi บนชิป ESP32 ครบทุกโหมดและเจาะลึกสถานะรีเทิร์น:
- **WIFI_STA (Station Mode)**: ESP32 เชื่อมต่อเป็น Client เข้า Access Point (Wokwi-GUEST)
- **WIFI_AP (Soft Access Point)**: ESP32 ทำหน้าที่เป็น Hotspot กระจายสัญญาณ WiFi
- **WIFI_AP_STA (Dual Mode)**: ทำงาน 2 โหมดพร้อมกัน (Client + Hotspot)
- **WiFi.status() & wl_status_t**: ตรวจสอบสถานะการเชื่อมต่อ (WL_CONNECTED, WL_DISCONNECTED, WL_NO_SSID_AVAIL, ฯลฯ)
- **WiFi.onEvent()**: ตรวจจับและดักฟังเหตุการณ์ WiFi Event แบบ Asynchronous
- **WiFi.scanNetworks()**: สแกนค้นหาเครือข่าย 2.4GHz แสดงผล SSID, RSSI, Channel, Encryption
- **OLED SSD1306 (128x64)**: แสดงผลสถานะ IP, Mode, RSSI แบบเรียลไทม์
- **Logic Analyzer**: บันทึกรูปคลื่นสัญญาณลงไฟล์ `esp32_wifi.vcd`

## การเปิดใช้งานใน VS Code:
1. ติดตั้งส่วนขยาย **PlatformIO IDE** และ **Wokwi for VS Code**
2. กด `F1` หรือ `Ctrl+Shift+P` -> พิมพ์ `Wokwi: Start Simulator`
3. สังเกตหน้าจอ OLED และข้อความใน Serial Monitor (115200 baud)
4. กดปุ่ม Pushbutton (GPIO 15) เพื่อสลับโหมดการทำงาน
