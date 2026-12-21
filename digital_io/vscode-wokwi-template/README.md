# 🚀 คู่มือจำลอง ESP32 Digital Input/Output ด้วย Wokwi บน VS Code

## ขั้นตอนการเปิดใช้งานใน VS Code
1. เปิดโปรแกรม **Visual Studio Code** แล้วเลือก `File -> Open Folder...` มายังโฟลเดอร์ `vscode-wokwi-template` นี้
2. ติดตั้งส่วนขยาย **PlatformIO IDE** และ **Wokwi Simulator** (จะมีป๊อปอัปแนะนำมุมขวาล่าง)
3. กดปุ่ม **PlatformIO: Build ($\checkmark$)** ที่แถบด้านล่างสุด เพื่อสร้างไฟล์ `.pio/build/esp32dev/firmware.elf`
4. คลิกเปิดไฟล์ `diagram.json` แล้วกดปุ่มสีเขียว **Start Simulation (▶)** เพื่อทดลองกดปุ่ม `SW1 (GPIO 0)`, `SW2 (GPIO 15)` และดูการทำงานของ `LED1`, `LED2`, และ `Relay (GPIO 23)` ได้ทันที!
