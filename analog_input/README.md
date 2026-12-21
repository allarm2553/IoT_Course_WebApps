# 🎛️ ห้องปฏิบัติการแอนะล็อกอินพุต (Analog Input ADC) กับ ESP32: Potentiometer, LDR & Soil Moisture

หน่วยการเรียนรู้เชิงโต้ตอบตามมาตรฐาน **5-Tab Flagship Architecture (Elec_WebApps)** ผสานกับระบบจำลอง **Wokwi on VS Code + Real-Time Analog Waveform & Hysteresis Plotter + Web Serial Hardware Bridge** จากโปรเจกต์ **IoT-LAB**

---

## 🌟 โครงสร้าง 5 แท็บการเรียนรู้ (5-Tab Architecture)

| แท็บ | ชื่อหมวดหมู่ | เนื้อหาและฟีเจอร์เด่น |
| :---: | :--- | :--- |
| **1** | **ฟิสิกส์เซ็นเซอร์ Pot, LDR & Soil Moisture (ADC)** | เลือกสลับศึกษาได้ 3 ชนิดเซ็นเซอร์:<br>1. **Potentiometer B10K**: โครงสร้าง Rotary Track, ขา Wiper, การแบ่งแรงดัน, Dead-zone ปลายขอบ (0.10V–3.10V)<br>2. **LDR Photoresistor (LM393)**: พฤติกรรมความต้านทานลดลงตามความเข้มแสง (Lux), วงจรแบ่งแรงดัน $R_{LDR} + R_{fixed}$, ขา AO และ DO<br>3. **Capacitive Soil Moisture v1.2**: วัดค่าความจุไฟฟ้า (Dielectric Constant), ไม่เกิดสนิม (Anti-Corrosion), คุณลักษณะแบบผกผัน (Inverted Curve) |
| **2** | **หน้าต่างกราฟ Real-Time ADC, Filter & Hysteresis** | ออสซิลโลสโคป 60 FPS เลือกสัญญาณอินพุตได้ 3 โหมด:<br>• **Potentiometer**: หรี่แสง LED PWM & ตัดต่อรีเลย์เตือนภัย<br>• **LDR Sensor**: ระบบไฟถนนอัตโนมัติ (เปิดเมื่อมืด ปิดเมื่อสว่าง)<br>• **Soil Moisture**: ระบบควบคุมปั๊มรดน้ำต้นไม้อัตโนมัติ พร้อม **Hysteresis Deadband** ป้องกันหน้าสัมผัสรีเลย์และปั๊มน้ำตัดต่อรัว (Anti-Chatter) |
| **3** | **จำลองด้วย Wokwi บน VS Code & เติมโค้ด** | บอร์ดจำลอง Wokwi ที่หมุนปรับค่า Potentiometer (GPIO 36) ได้โดยตรงบนแคนวาส, โค้ดตัวอย่าง 3 เซ็นเซอร์ (`main_pot.cpp`, `main_ldr.cpp`, `main_soil.cpp`), แบบฝึกหัดเติมคำสั่งในช่องว่าง (`.code-blank`), ไฟล์ `diagram.json`, `wokwi.toml`, และไฟล์เทมเพลต **`📦 analog_input_vscode_wokwi_template.zip`** |
| **4** | **บอร์ดจริง Web Serial & การคาลิเบรตเซ็นเซอร์** | เชื่อมต่อบอร์ด ESP32 จริงผ่านสาย USB ดึงค่า `Raw:xxxx` มาพล็อตกราฟสด, คู่มือเชิงปฏิบัติการทำ **2-Point Calibration** สำหรับเซ็นเซอร์วัดความชื้นดิน (`DRY_VAL` ในอากาศ และ `WET_VAL` ในน้ำ), การปรับ Trimpot ของโมดูล LDR, และข้อควรระวังขา **ADC1 (ใช้ร่วมกับ Wi-Fi ได้)** เทียบกับ **ADC2 (ชนกับ Wi-Fi)** |
| **5** | **แบบทดสอบ 12 ข้อ & Google Sheets** | ข้อสอบวัดผลสัมฤทธิ์ 12 ข้อ ครอบคลุม Potentiometer, LDR, Soil Moisture, ADC Calibration และ Hysteresis (ตรวจคะแนนโดยไม่เฉลยตัวเลือกที่ถูกต้องเมื่อผู้เรียนตอบผิด), ส่งออก CSV (UTF-8 BOM), และบันทึกคะแนนเข้า Google Sheets ผ่าน `Code.gs` |

---

## 🚀 การเปิดใช้งาน (Getting Started)

```bash
cd analog_input
node server.js
```

เปิดเบราว์เซอร์ที่ `http://localhost:3004/`
