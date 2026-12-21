# หน่วยการเรียนรู้ที่ 6: การใช้งานจอแสดงผลกราฟิก OLED และจอตัวอักษร LCD I2C กับ ESP32
**ESP32 OLED SSD1306 (128x64) & LCD1602 I2C Display Interactive Learning Lab**

หน่วยการเรียนรู้แบบโต้ตอบเสมือนจริง (MCU WebApp) ภายใต้มาตรฐาน **Gold Standard Template** จำลองสถาปัตยกรรมบัส I2C (Inter-Integrated Circuit), เครื่องวิเคราะห์สัญญาณลอจิก SCL และ SDA แบบ 60 FPS, การเรนเดอร์หน้าจอเสมือนจริงแบบเรียลไทม์, และการจำลองระบบด้วย Wokwi บน VS Code

---

## 🌟 จุดเด่นและเนื้อหาการเรียนรู้ 5 แท็บมาตรฐาน

### 1. สถาปัตยกรรม & โปรโตคอล I2C (Theory & Schematics)
- **หลักการสื่อสารแบบ I2C Bus:** การทำงานแบบ Open-Drain ร่วมกับตัวต้านทาน Pull-up (4.7kΩ), สัญญาณ START / STOP Condition, ลำดับการส่ง Slave Address 7 บิต, R/W Bit, และบิตตอบรับ ACK/NACK
- **ผังวงจรเวกเตอร์ SVG ความละเอียดสูง (Zero-Collision Vector Schematics):** แสดงการต่อสายร่วมกันระหว่าง ESP32, OLED SSD1306 (0x3C), และ LCD1602 (0x27) บนสาย GPIO 21 (SDA) และ GPIO 22 (SCL) อย่างเป็นระเบียบ ไม่ทับซ้อน
- **I2C Address Scanner Playground:** เครื่องมือจำลองการสแกนค้นหาอุปกรณ์บนบัส I2C ตรวจพบ 0x3C และ 0x27 อัตโนมัติ

### 2. วิเคราะห์สัญญาณลอจิก I2C Bus (SCL & SDA Real-Time Logic Analyzer)
- **เครื่องตรวจวัดสัญญาณ 60 FPS 2 ช่องสัญญาณ:**
  - **CH1 (สีเหลือง):** สัญญาณนาฬิกา SCL ความถี่ 400 kHz (Fast Mode)
  - **CH2 (สีฟ้า):** สัญญาณข้อมูล SDA แสดงเฟรมแพ็กเก็ต Address 7 บิต, R/W bit, ACK bit, Data bytes
- **ระบบควบคุมการซูมและไทม์มิ่ง:**
  - โหมดซูม Macro (เฟรมรวม), Address Zoom (เจาะลึก 0x3C/0x27), และ Bit Zoom (วัดพัลส์ระดับไมโครวินาที)
  - ปรับความเร็วการวิ่งของสัญญาณ: `0.25x (สโลว์)`, `1x (ปกติ)`, `2x (เร็ว)`
  - ปุ่ม Freeze Frame หยุดภาพนิ่ง และปุ่ม Step ทีละแพ็กเก็ต

### 3. จำลองหน้าจอ OLED & LCD แบบ Real-Time (Virtual Display Simulator)
- **OLED SSD1306 Graphic Simulator (128x64):**
  - จำลองหน้าจอเรืองแสงสีฟ้าความละเอียดสูง แสดง Dashboard มาตรวัด, กราฟ Sine Wave สด, และรูปทรงเรขาคณิต
  - แถบปรับ Contrast ปรับความสว่างของหน้าจอ พร้อมคัดลอกโค้ด Arduino (Adafruit GFX / SSD1306) ทันที
- **LCD1602 I2C Character Simulator (16x2):**
  - จำลองจอตัวอักษร 16 ช่อง 2 บรรทัด พิมพ์ข้อความโต้ตอบได้สดๆ
  - ปุ่มเปิด/ปิด Backlight, สลับโทนสีจอ (เขียว-ดำ / น้ำเงิน-ขาว)
  - Custom CGRAM Generator สำหรับสร้างอักขระพิเศษ 5x8 จุด (ไอคอนหัวใจ, องศา, แบตเตอรี่)

### 4. จำลองบน VS Code & Wokwi Simulator Workspace
- **ระบบ Wokwi จำลองเสมือนจริงในเบราว์เซอร์:** เลือกทดลองได้ 3 รูปแบบ (OLED เดี่ยว, LCD เดี่ยว, และระบบบัสคู่)
- **ปุ่มเปิด VS Code Wokwi:** สั่งเปิดโฟลเดอร์ `vscode-wokwi-template` บนโปรแกรม Visual Studio Code ของเครื่องผู้ใช้โดยตรงผ่าน `vscode://file` protocol
- **Logic Analyzer Waveform Export:** ไฟล์ `diagram.json` ติดตั้งชิปบันทึกรูปคลื่นลงไฟล์ `esp32_i2c_waveform.vcd` อัตโนมัติ เพื่อนำไปเปิดในโปรแกรม **PulseView (Sigrok)**
- **แพ็กเกจ Template .zip:** ปุ่มดาวน์โหลดไฟล์ `display_i2c_vscode_wokwi_template.zip` พร้อมใช้งานทันที

### 5. แบบทดสอบความเข้าใจ 12 ข้อ + Google Sheets (GAS) Suite
- แบบทดสอบปรนัย 12 ข้อ ประเมินความเข้าใจเรื่องไทมิ่ง I2C, Address, Page Memory ของ SSD1306, และการขยายพอร์ต 4-bit ของ PCF8574
- **ปุ่ม `⚡ ทดสอบการเชื่อมต่อ` (Ping Test):** ตรวจสอบสถานะ Web App URL ก่อนส่งคะแนน
- **ปุ่ม `🔗 คัดลอกลิงก์ให้นักศึกษา`:** สร้างลิงก์ที่ผูกพารามิเตอร์ `?gas=...` ให้นักศึกษาเปิดใช้งานได้ทันทีโดยไม่ต้องกรอก URL เอง
- **ปุ่ม `📱 แสดง QR Code ลิงก์ทำแบบทดสอบ`:** ป๊อปอัป Modal แสดงภาพ QR Code คมชัด สแกนผ่านมือถือ/แท็บเล็ตได้ทันที
- **ปุ่ม `โหลด Code.gs` & `คัดลอก Code.gs`:** ติดตั้งสคริปต์ Google Apps Script ลงบน Google Sheets ได้สะดวกรวดเร็ว
- **ตารางประวัติการส่งคะแนนในเซสชันนี้:** บันทึกและแสดงผลประวัติการส่งคะแนนแบบ Real-time

---

## 🔌 แผนผังการต่อวงจร (Hardware Pinout)
| ขาอุปกรณ์ | OLED SSD1306 | LCD 1602 I2C (PCF8574) | ESP32 DevKit | หน้าที่การทำงาน |
| :--- | :---: | :---: | :---: | :--- |
| **VCC** | 3.3V | 5V (VIN) | **3V3 / 5V** | ไฟเลี้ยงวงจร (OLED 3.3V, LCD Backlight 5V) |
| **GND** | GND | GND | **GND** | กราวด์ร่วมของระบบ |
| **SDA** | SDA | SDA | **GPIO 21** | สายสัญญาณข้อมูลอนุกรม (I2C Serial Data) |
| **SCL** | SCL | SCL | **GPIO 22** | สายสัญญาณนาฬิกา (I2C Serial Clock) |

---

## 🚀 วิธีการเปิดใช้งาน
- รันเซิร์ฟเวอร์ด้วยคำสั่ง:
  ```bash
  cd display_i2c && node server.js
  ```
- เข้าใช้งานผ่านเว็บเบราว์เซอร์ที่: **`http://localhost:3007/`**
