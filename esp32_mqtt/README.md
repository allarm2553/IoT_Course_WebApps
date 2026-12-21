# ESP32 MQTT Protocol, Broker Architecture & Cloud IoT Telemetry Lab

หน่วยการเรียนรู้ที่ 10: สถาปัตยกรรมโปรโตคอล MQTT, ระบบ Publish/Subscribe, การจัดโครงสร้าง Topic, ลำดับขั้น QoS, และการสื่อสารข้อมูล IoT บนคลาวด์ร่วมกับ ESP32

---

## 🎯 วัตถุประสงค์การเรียนรู้
1. เข้าใจโครงสร้างสถาปัตยกรรมของโปรโตคอล **MQTT (Message Queuing Telemetry Transport)** ตามมาตรฐาน OASIS/ISO
2. เข้าใจบทบาทหน้าที่ของ **Broker**, **Publisher**, และ **Subscriber** ในโมเดล Pub/Sub
3. สามารถออกแบบโครงสร้าง **Topic Hierarchy** และการใช้งาน Wildcards (`+` และ `#`)
4. เข้าใจกลไกการรับประกันคุณภาพการส่งข้อมูล **QoS (Quality of Service) 0, 1, 2**
5. เข้าใจการทำงานของ **Retained Message**, **Keep-Alive**, และ **Last Will and Testament (LWT)**
6. สามารถเขียนโปรแกรมบน ESP32 ด้วยไลบรารี `PubSubClient` และ `ArduinoJson` เชื่อมต่อ MQTT Broker จริงและจำลองใน Wokwi

---

## 📐 โครงสร้างการเรียนรู้ 5 แท็บมาตรฐาน (5-Tab Standard Flow)

- **แท็บ 1: สถาปัตยกรรม & โปรโตคอล MQTT**
  - ทฤษฎี Pub/Sub เทียบกับ Client-Server HTTP
  - โครงสร้าง MQTT Packet: Fixed Header, Variable Header, Payload
  - ลำดับขั้น QoS 0, 1, 2 และ Handshake sequence
  - แผนผังวงจร Vector SVG ความละเอียดสูง ไร้เส้นทับซ้อน (Zero-Collision)
  - เครื่องมือจำลองและทดสอบ Topic Wildcard Decoder Playground
- **แท็บ 2: การวิเคราะห์สัญญาณและลำดับแพ็กเก็ต (Packet Flow Analyzer - 60 FPS)**
  - Logic & Network Analyzer 60 FPS Canvas (CONNECT, CONNACK, PUBLISH, PUBACK, SUBSCRIBE, SUBACK, PINGREQ, PINGRESP)
  - ปุ่มซูมเวลา (Macro, Handshake, QoS), ปุ่มปรับสปีด (0.25x, 1x, 2x), ปุ่ม Freeze frame
- **แท็บ 3: การจำลอง MQTT Broker & Dual-Client เสมือนจริง**
  - ฝั่งซ้าย: Dashboard อุปกรณ์ลูกข่าย (สมาร์ตโฟนเสมือน) สับสไครบ์และสั่งงานผ่าน Topic MQTT
  - ฝั่งขวา: จำลอง MQTT Cloud Broker (HiveMQ/Mosquitto) พร้อม ESP32 Telemetry Monitor, สไลเดอร์สภาพแวดล้อม DHT22, และ ESP32 Virtual Serial Monitor (Baud: 115200)
- **แท็บ 4: พื้นที่ทดลองเสมือนจริง (Wokwi Simulator & VS Code Workspace)**
  - จำลองผ่าน Wokwi Cloud Simulation
  - ปุ่มเปิด VS Code PlatformIO ด้วยคลิกเดียว (`vscode://file...`)
  - ปุ่มดาวน์โหลด Project Template .ZIP
- **แท็บ 5: แบบทดสอบความเข้าใจ 12 ข้อ + การบันทึกคะแนนเข้า Google Sheets (GAS Suite)**
  - ข้อสอบ Multiple Choice 12 ข้อครอบคลุมเนื้อหาสำคัญ
  - ชุดเครื่องมือ GAS Suite: ส่งคะแนน, Ping Test, คัดลอกลิงก์ `?gas=...`, QR Code Modal, และตารางประวัติเซสชัน
