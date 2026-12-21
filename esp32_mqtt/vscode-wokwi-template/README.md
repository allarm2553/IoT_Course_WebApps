# ESP32 MQTT Protocol, Broker Architecture & Cloud IoT Telemetry — PlatformIO & Wokwi Project

โครงการจำลองและทดลองการสื่อสารข้อมูลผ่านโปรโตคอล MQTT (Message Queuing Telemetry Transport) บนบอร์ด ESP32 ร่วมกับ MQTT Broker สาธารณะ (เช่น HiveMQ, Mosquitto, หรือ EMQX):

## ข้อมูลจำเพาะทางเทคนิค:
- **MCU Target**: ESP32 DevKit v4
- **MQTT Broker**: `broker.hivemq.com` (Port 1883)
- **Client ID**: `ESP32-IoT-Lab-01`
- **Topic Hierarchy**:
  - `esp32/lab/status`: เผยแพร่สถานะ Online และ Last Will and Testament (LWT) Offline (Retain: true)
  - `esp32/lab/telemetry`: เผยแพร่ข้อมูลอุณหภูมิและความชื้นสัมพัทธ์ในรูปแบบ JSON ทุกๆ 5 วินาที
  - `esp32/lab/event`: เผยแพร่เหตุการณ์การกดปุ่มสวิตช์ SW1 (GPIO 0)
  - `esp32/lab/cmd/#`: สับสไครบ์รับคำสั่งทางไกลด้วย Wildcard (`esp32/lab/cmd/led`, `esp32/lab/cmd/relay`)
- **Actuators**:
  - GPIO 2: สั่งเปิด-ปิดหลอดไฟ LED
  - GPIO 4: สั่งเปิด-ปิดโมดูลรีเลย์ (Active-LOW)
- **Sensors**:
  - GPIO 15: เซนเซอร์วัดอุณหภูมิและความชื้น DHT22
- **Logic Analyzer**:
  - บันทึกสัญญาณลงไฟล์ `esp32_mqtt.vcd` เพื่อวิเคราะห์ใน Sigrok PulseView

## การเปิดใช้งานใน VS Code:
1. ติดตั้งส่วนขยาย **PlatformIO IDE** และ **Wokwi for VS Code**
2. กด `F1` หรือ `Ctrl+Shift+P` -> พิมพ์ `Wokwi: Start Simulator`
3. สังเกตการเชื่อมต่อ Wi-Fi และกระบวนการ Handshake กับ MQTT Broker ใน Serial Monitor
4. ใช้ MQTT Web Client (เช่น HiveMQ Web Client) เพื่อ Publish คำสั่งมายัง `esp32/lab/cmd/led`
