# 🔘 ห้องปฏิบัติการดิจิทัลอินพุต-เอาต์พุต (Digital I/O) กับ ESP32

หน่วยการเรียนรู้เชิงโต้ตอบตามมาตรฐาน **5-Tab Flagship Architecture (Elec_WebApps)** ผสานกับระบบจำลอง **Wokwi on VS Code + Real-Time Digital Logic Analyzer 60 FPS + Web Serial Hardware Bridge** จากโปรเจกต์ **IoT-LAB**

---

## 🌟 โครงสร้าง 5 แท็บการเรียนรู้ (5-Tab Architecture)

| แท็บ | ชื่อหมวดหมู่ | เนื้อหาและฟีเจอร์เด่น |
| :---: | :--- | :--- |
| **1** | **วงจร Switch & Relay (Active-HIGH / Active-LOW)** | ศึกษาวงจรและการทำงานเชิงลึกของ 5 โหมด:<br>1. **โมดูลสวิตช์ Active-LOW (INPUT_PULLUP)**: ปล่อย=3.3V, กด=0V (มาตรฐานอุตสาหกรรม ปลอดภัยต่อการลัดวงจร)<br>2. **โมดูลสวิตช์ Active-HIGH (INPUT_PULLDOWN)**: ปล่อย=0V, กด=3.3V<br>3. **โมดูลรีเลย์ Active-LOW (Optocoupler Sinking)**: สั่ง LOW=ON, HIGH=OFF (โครงสร้าง PC817, Flyback Diode, COM/NO/NC)<br>4. **โมดูลรีเลย์ Active-HIGH (Optocoupler Sourcing)**: สั่ง HIGH=ON, LOW=OFF<br>5. **อินพุตลอย (Floating Input Pin)**: ผลเสียของขาไม่มี Pull-Up/Down |
| **2** | **หน้าต่างกราฟ I/O & สลับโหมด Active-HIGH / LOW** | Logic Analyzer 60 FPS 5 ช่องสัญญาณ (`CH1: SW1 Raw`, `CH2: SW1 Debounced`, `CH3: SW2 Mode`, `CH4: LED1 Out`, `CH5: Relay Out`)<br>• มีปุ่มสลับโหมดสวิตช์: **Active-LOW** vs **Active-HIGH**<br>• มีปุ่มสลับโหมดรีเลย์: **Active-LOW (0=ON)** vs **Active-HIGH (1=ON)**<br>• จำลองสัญญาณสวิตช์กระเด้ง (Contact Bounce), EMI Noise และทดสอบ Software Debounce |
| **3** | **จำลองด้วย Wokwi บน VS Code & เติมโค้ด** | บอร์ดจำลอง Wokwi ESP32 + Push Button SW1/SW2 + LED1/LED2 + Relay Module<br>• โค้ดตัวอย่างภาษา C++ แยกตามโหมด: `main_active_low.cpp`, `main_active_high.cpp` และ `boot_glitch_fix.cpp`<br>• แบบฝึกหัดเติมคำสั่งในช่องว่าง (`.code-blank`) พร้อมปุ่มดาวน์โหลด **`📦 digital_io_vscode_wokwi_template.zip`** |
| **4** | **เชื่อมต่อบอร์ดจริง & ตารางเปรียบเทียบเชิงลึก** | เชื่อมต่อบอร์ด ESP32 จริงผ่านสาย USB ด้วย **Web Serial API** รับค่าสถานะมาพล็อตกราฟสด<br>• ตารางเปรียบเทียบข้อดี ข้อจำกัด และความปลอดภัยของ **Switch Active-LOW vs Active-HIGH**<br>• ตารางวิเคราะห์ **Relay Active-LOW vs Active-HIGH** และวิธีแก้ปัญหารีเลย์กระตุกตอนเปิดเครื่อง (Boot Glitch) |
| **5** | **แบบทดสอบ 12 ข้อ & Google Sheets** | ข้อสอบวัดผลสัมฤทธิ์ 12 ข้อ (ตรวจคะแนนโดยไม่เฉลยคำตอบที่ถูกต้องเมื่อผู้เรียนตอบผิด), ส่งออก CSV (UTF-8 BOM), และบันทึกคะแนนเข้า Google Sheets ผ่าน `Code.gs` |

---

## 🚀 การเปิดใช้งาน (Getting Started)

```bash
cd digital_io
node server.js
```

เปิดเบราว์เซอร์ที่ `http://localhost:3003/`
