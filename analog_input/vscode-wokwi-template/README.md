# 🚀 คู่มือจำลอง ESP32 Analog Input (Potentiometer) ด้วย Wokwi บน VS Code

## ขั้นตอนการเปิดใช้งานใน VS Code
1. เปิดโปรแกรม **Visual Studio Code** แล้วเลือก `File -> Open Folder...` มายังโฟลเดอร์ `vscode-wokwi-template` นี้
2. ติดตั้งส่วนขยาย **PlatformIO IDE** และ **Wokwi Simulator**
3. กดปุ่ม **PlatformIO: Build ($\checkmark$)** ที่แถบด้านล่างสุด เพื่อคอมไพล์สร้างไฟล์ `.pio/build/esp32dev/firmware.elf`
4. คลิกเปิดไฟล์ `diagram.json` แล้วกดปุ่มสีเขียว **Start Simulation (▶)** จากนั้นใช้เมาส์หมุนปุ่ม **Potentiometer (GPIO 36)** เพื่อดูค่า ADC (0–4095), แรงดัน (0–3.3V), ความสว่าง `LED PWM (GPIO 18)` และการตัดต่อ `Relay (GPIO 23)` ได้ทันที!
