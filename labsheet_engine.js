/**
 * MCU WebApps — Shared Interactive Lab Sheet Engine (Auto-Grade 100%, 20 Points)
 * Follows GEMINI.md & mcu-learning-unit-template standard:
 * - Zero-Spoiler Placeholders (never reveal answers in placeholder attributes)
 * - 20-Point Auto-Grade Rubric: Part 1 (2) + Part 2.1 (6) + Part 2.2 (6) + Part 3 (6)
 * - Auto-Save (localStorage), Student Info & GAS URL Sync, @media print PDF, GAS submitLabSheet
 */
(function () {
  'use strict';

  const PORT_TO_UNIT = {
    '3005': 'basic_pwm',
    '3006': 'dht_ultrasonic',
    '3007': 'display_i2c',
    '3008': 'sensor_display',
    '3009': 'esp32_wifi',
    '3010': 'esp32_webserver',
    '3011': 'esp32_websocket',
    '3012': 'esp32_mqtt',
    '3013': 'nodejs_nodered',
    '3014': 'mqtt_nodered_dashboard',
    '3015': 'postgresql_nodered_logger',
    '3016': 'docker_foundation',
    '3017': 'esp32_captive_portal',
    '3018': 'influxdb_grafana_iot'
  };

  // ============================================================================
  // 12 UNIT-SPECIFIC 20-POINT AUTO-GRADE LAB SHEET CONFIGURATIONS
  // ============================================================================
  const LABSHEET_CONFIGS = {
    basic_pwm: {
      unitCode: 'LAB 05',
      sheetName: 'LAB05 Lab Sheet',
      title: 'ใบงานปฏิบัติการ LAB 05: สัญญาณ PWM (ESP32 LEDC), Duty Cycle และ Servo Motor',
      subtitle: 'วิเคราะห์คาบเวลา ความละเอียดบิต (Resolution) แรงดันเฉลี่ย V_avg และพัลส์ควบคุมความเร็ว/มุมหมุน',
      objectives: [
        'คำนวณค่า Duty Raw, เปอร์เซ็นต์ Duty Cycle และแรงดันเฉลี่ย V_avg ของสัญญาณ PWM ได้ถูกต้อง',
        'ทดลองปรับความละเอียด (Resolution) และความถี่ LEDC พร้อมสังเกตผลบนกราฟออสซิลโลสโคป',
        'วิเคราะห์ความสัมพันธ์ระหว่างความกว้างพัลส์ (1–2 ms ที่ 50 Hz) กับมุมหมุนของ Servo Motor'
      ],
      part1: [
        {
          id: 'p1_q1',
          prompt: '1.1 หากตั้งค่าความละเอียด ESP32 LEDC PWM เป็น 8-bit ค่า Duty Raw สูงสุด (100% Duty) คือค่าใด?',
          options: ['127', '255', '1023', '4095'],
          answer: '255'
        },
        {
          id: 'p1_q2',
          prompt: '1.2 สัญญาณ PWM มาตรฐานสำหรับควบคุม Servo Motor (เช่น SG90) ใช้ความถี่กี่ Hz?',
          options: ['50 Hz (คาบเวลา 20 ms)', '500 Hz (คาบเวลา 2 ms)', '1000 Hz (คาบเวลา 1 ms)', '5000 Hz (คาบเวลา 0.2 ms)'],
          answer: '50 Hz (คาบเวลา 20 ms)'
        }
      ],
      part21Intro: 'คำนวณค่าพารามิเตอร์สัญญาณ PWM สำหรับระบบ ESP32 (VCC = 3.3V, LEDC 8-bit: Max = 255) โดยใช้สูตร V_avg = 3.3 × (Duty% / 100) และ Raw = (Duty% / 100) × 255',
      part21Cols: ['เงื่อนไขการทดลอง', 'Duty Cycle (%)', 'ค่าที่ต้องคำนวณ', 'คำตอบของคุณ'],
      part21Rows: [
        { id: 'c1', col1: 'หรี่ไฟ LED ระดับกลาง', col2: '50%', col3: 'แรงดันเฉลี่ย V_avg (V)', placeholder: 'กรอกค่าแรงดันเฉลี่ย', type: 'num', target: 1.65, tol: 0.08 },
        { id: 'c2', col1: 'เร่งพัดลม DC รอบสูง', col2: '75%', col3: 'แรงดันเฉลี่ย V_avg (V)', placeholder: 'กรอกค่าแรงดันเฉลี่ย', type: 'num', target: 2.475, tol: 0.1 },
        { id: 'c3', col1: 'ตั้งค่า LEDC 8-bit ที่ 50%', col2: '50%', col3: 'ค่า Duty Raw (0–255)', placeholder: 'กรอกตัวเลขจำนวนเต็ม', type: 'num', target: 127.5, tol: 1.5 },
        { id: 'c4', col1: 'สัญญาณ PWM ความถี่ 1 kHz', col2: '25%', col3: 'คาบเวลา T (ms)', placeholder: 'กรอกคาบเวลา (ms)', type: 'num', target: 1.0, tol: 0.05 }
      ],
      part22Intro: 'ทดลองปรับสไลเดอร์ในแท็บ 2–3 (LED PWM & Servo) แล้วบันทึกผลที่สังเกตได้จริงลงในตาราง',
      part22Cols: ['การทดลองในระบบจำลอง', 'พารามิเตอร์ที่ปรับ', 'ผลลัพธ์ที่วัด/สังเกตได้'],
      part22Rows: [
        { id: 'e1', col1: 'ปรับ Duty Cycle เป็น 0%', col2: 'ความสว่าง LED / แรงดันเฉลี่ย', placeholder: 'ระบุค่าแรงดันหรือสถานะ LED', type: 'match', anyOf: ['0', 'ดับ', 'off', 'low', 'ไม่ติด'] },
        { id: 'e2', col1: 'ปรับ Duty Cycle เป็น 100%', col2: 'แรงดันเฉลี่ย V_avg (V)', placeholder: 'บันทึกค่าแรงดันที่อ่านได้', type: 'num', target: 3.3, tol: 0.15 },
        { id: 'e3', col1: 'หมุน Servo ไปที่มุม 90°', col2: 'ความกว้างพัลส์ Pulse Width (ms)', placeholder: 'บันทึกความกว้างพัลส์ (ms)', type: 'num', target: 1.5, tol: 0.15 },
        { id: 'e4', col1: 'เพิ่มความถี่ PWM จาก 100 Hz เป็น 5000 Hz', col2: 'ความกว้างคาบเวลา T บนกราฟ', placeholder: 'ระบุลักษณะการเปลี่ยนแปลง', type: 'match', anyOf: ['แคบ', 'สั้น', 'ลด', 'ถี่', 'เร็ว', 'narrow', 'shorter', 'decrease'] }
      ],
      part3DropdownPrompt: '3.1 หากตั้งค่าความละเอียด PWM สูงขึ้น (เช่น จาก 8-bit เป็น 12-bit) แต่ต้องการความถี่สัญญาณ PWM สูงมาก ข้อจำกัดทางฮาร์ดแวร์ของ ESP32 LEDC คือข้อใด?',
      part3DropdownOptions: [
        'ความถี่สูงสุดที่ทำได้จะลดลง เพราะ f_max = f_clock / 2^resolution',
        'แรงดันเอาต์พุตจะเพิ่มขึ้นจาก 3.3V เป็น 5.0V อัตโนมัติ',
        'ไม่สามารถใช้ขา GPIO เดิมได้ ต้องย้ายไปใช้ขา Analog เท่านั้น',
        'ไม่ส่งผลใดๆ สามารถตั้งทั้งความถี่และบิตสูงสุดพร้อมกันได้เสมอ'
      ],
      part3DropdownAnswer: 'ความถี่สูงสุดที่ทำได้จะลดลง เพราะ f_max = f_clock / 2^resolution',
      part3TextPrompt: '3.2 อธิบายหลักการควบคุมความสว่าง LED และความเร็ว DC Motor ด้วย PWM (เหตุใดจึงไม่ใช้ตัวต้านทานปรับค่าลดแรงดันตรงๆ และ Duty Cycle สัมพันธ์กับพลังงานเฉลี่ยอย่างไร)',
      part3Keywords: [
        ['duty', 'ดิวตี้', 'กว้างพัลส์', 'เปิดปิด', 'สลับ'],
        ['เฉลี่ย', 'average', 'v_avg', 'แรงดัน'],
        ['สูญเสีย', 'ความร้อน', 'ประสิทธิภาพ', 'ประหยัด', 'efficiency', 'heat'],
        ['ความถี่', 'frequency', 'คาบ', 'เร็ว', 'ตา', 'ไม่กระพริบ']
      ],
      part3ConceptLabels: ['กล่าวถึง Duty Cycle / สัดส่วนเวลาเปิด-ปิด', 'เชื่อมโยงกับแรงดันเฉลี่ย (V_avg)', 'เปรียบเทียบการสูญเสียพลังงาน/ความร้อน', 'กล่าวถึงความถี่ PWM / คาบเวลา']
    },

    dht_ultrasonic: {
      unitCode: 'LAB 06',
      sheetName: 'LAB06 Lab Sheet',
      title: 'ใบงานปฏิบัติการ LAB 06: เซนเซอร์ DHT22 (Single-Wire) และ HC-SR04 Ultrasonic',
      subtitle: 'วิเคราะห์โปรโตคอลข้อมูล 40-bit Checksum ของ DHT22 และหลักการวัดระยะทางด้วยคลื่นเสียง Echo Pulse',
      objectives: [
        'ตรวจสอบความถูกต้องของเฟรมข้อมูล 40-bit และค่า Checksum ของเซนเซอร์ DHT22 ได้',
        'คำนวณระยะทางวัตถุจากระยะเวลา Echo Pulse ของ HC-SR04 ด้วยความเร็วเสียง 343 m/s ได้',
        'ทดลองสังเกตสัญญาณ Handshake และ Echo บนหน้าจอ Logic Analyzer 60 FPS'
      ],
      part1: [
        {
          id: 'p1_q1',
          prompt: '1.1 เฟรมข้อมูลที่ DHT22 ส่งกลับมายัง ESP32 มีขนาดทั้งหมดกี่บิต (รวม Checksum)?',
          options: ['16 บิต (2 ไบต์)', '32 บิต (4 ไบต์)', '40 บิต (5 ไบต์)', '64 บิต (8 ไบต์)'],
          answer: '40 บิต (5 ไบต์)'
        },
        {
          id: 'p1_q2',
          prompt: '1.2 ขา Trigger ของ HC-SR04 ต้องได้รับพัลส์ HIGH นานอย่างน้อยกี่ไมโครวินาที (µs) เพื่อเริ่มยิงคลื่นอัลตราโซนิก?',
          options: ['1 µs', '10 µs', '100 µs', '1000 µs'],
          answer: '10 µs'
        }
      ],
      part21Intro: 'คำนวณค่า Checksum ของ DHT22 (8-bit LSB ของผลรวม 4 ไบต์แรก) และคำนวณระยะทาง HC-SR04 จากสูตร d(cm) = (t_echo(µs) × 0.0343) / 2',
      part21Cols: ['โจทย์การคำนวณ', 'ข้อมูลอินพุต', 'ค่าที่ต้องคำนวณ', 'คำตอบของคุณ'],
      part21Rows: [
        { id: 'c1', col1: 'DHT22 Checksum', col2: 'B0=2, B1=88, B2=1, B3=10', col3: 'ค่า Checksum (ฐาน 10)', placeholder: 'กรอกผลรวม Checksum', type: 'num', target: 101, tol: 0.1 },
        { id: 'c2', col1: 'DHT22 อุณหภูมิ', col2: 'Raw 16-bit = 275', col3: 'อุณหภูมิ (°C)', placeholder: 'กรอกอุณหภูมิ (°C)', type: 'num', target: 27.5, tol: 0.1 },
        { id: 'c3', col1: 'HC-SR04 วัดระยะใกล้', col2: 'Echo = 583 µs', col3: 'ระยะทาง (cm)', placeholder: 'กรอกระยะทาง (cm)', type: 'num', target: 10.0, tol: 0.4 },
        { id: 'c4', col1: 'HC-SR04 วัดระยะกลาง', col2: 'Echo = 2915 µs', col3: 'ระยะทาง (cm)', placeholder: 'กรอกระยะทาง (cm)', type: 'num', target: 50.0, tol: 1.0 }
      ],
      part22Intro: 'ทดลองในแท็บ 1–3 (Decoder, DHT22 Scope, HC-SR04 Scope) แล้วบันทึกผลจากการจำลองลงในตาราง',
      part22Cols: ['การทดลองในระบบจำลอง', 'จุดสังเกตบน Logic Analyzer', 'ผลลัพธ์ที่วัด/สังเกตได้'],
      part22Rows: [
        { id: 'e1', col1: 'ESP32 ส่ง Start Signal ให้ DHT22', col2: 'สถานะลอจิกของสาย Data ช่วงเริ่มต้น', placeholder: 'ระบุสถานะลอจิก (HIGH/LOW)', type: 'match', anyOf: ['low', '0', 'ต่ำ', 'ดึงลง'] },
        { id: 'e2', col1: 'เปรียบเทียบบิต "0" กับบิต "1" ของ DHT22', col2: 'ความกว้างพัลส์ HIGH ของบิต "1" (~70 µs)', placeholder: 'สั้นกว่าหรือยาวกว่าบิต 0', type: 'match', anyOf: ['ยาว', 'กว้าง', 'มาก', '70', 'longer', 'wider'] },
        { id: 'e3', col1: 'เลื่อนระยะวัตถุ HC-SR04 ให้ไกลขึ้นเป็น 100 cm', col2: 'ความกว้างพัลส์ขา Echo (µs)', placeholder: 'บันทึกค่า Echo (µs) ที่อ่านได้', type: 'num', target: 5830, tol: 200 },
        { id: 'e4', col1: 'ต่อขา Echo (5V) ของ HC-SR04 เข้า ESP32 (3.3V)', col2: 'วงจรป้องกันที่จำเป็น', placeholder: 'ระบุชื่อวงจรลดแรงดัน', type: 'match', anyOf: ['divider', 'แบ่งแรงดัน', 'level', 'ตัวต้านทาน', 'resistor'] }
      ],
      part3DropdownPrompt: '3.1 เหตุใดสูตรคำนวณระยะทางของเซนเซอร์ HC-SR04 จึงต้องหารด้วย 2 (d = v × t / 2)?',
      part3DropdownOptions: [
        'เพราะคลื่นเสียงเดินทางไปกระทบวัตถุและสะท้อนกลับมายังตัวรับ รวมระยะทางเป็น 2 เท่า',
        'เพราะ HC-SR04 มีหัวส่ง 2 ตัวจึงต้องเฉลี่ยค่า',
        'เพราะความเร็วเสียงในอากาศลดลงครึ่งหนึ่งเมื่อใช้ความถี่ 40 kHz',
        'เพราะ ESP32 นับเวลาด้วยความถี่ครึ่งหนึ่งของนาฬิการะบบ'
      ],
      part3DropdownAnswer: 'เพราะคลื่นเสียงเดินทางไปกระทบวัตถุและสะท้อนกลับมายังตัวรับ รวมระยะทางเป็น 2 เท่า',
      part3TextPrompt: '3.2 อธิบายความสำคัญของ Checksum ในโปรโตคอล DHT22 และปัจจัยทางสิ่งแวดล้อม (เช่น อุณหภูมิอากาศ หรือพื้นผิววัตถุ) ที่ส่งผลต่อความแม่นยำของ HC-SR04',
      part3Keywords: [
        ['checksum', 'เช็คซัม', 'ตรวจสอบ', 'ผิดพลาด', 'error', 'noise'],
        ['อุณหภูมิ', 'ความเร็วเสียง', '343', 'อากาศ'],
        ['สะท้อน', 'ผิว', 'มุม', 'เอียง', 'ดูดซับ', 'ผ้า', 'นุ่ม'],
        ['เวลา', 'echo', 'ระยะทาง', 'หาร 2', 'ไปกลับ']
      ],
      part3ConceptLabels: ['อธิบายบทบาทของ Checksum ตรวจสอบข้อมูลผิดพลาด', 'กล่าวถึงผลของอุณหภูมิต่อความเร็วเสียง', 'กล่าวถึงลักษณะพื้นผิว/มุมสะท้อนของวัตถุ', 'เชื่อมโยงเวลา Echo กับระยะทาง']
    },

    display_i2c: {
      unitCode: 'LAB 07',
      sheetName: 'LAB07 Lab Sheet',
      title: 'ใบงานปฏิบัติการ LAB 07: บัสสื่อสาร I2C, จอ OLED SSD1306 และ LCD 1602 (PCF8574)',
      subtitle: 'วิเคราะห์โครงสร้างสาย SDA/SCL แบบ Open-Drain, เฟรม Address + ACK/NACK และการแสดงผลบนจอ I2C',
      objectives: [
        'ระบุขา I2C มาตรฐานของ ESP32 และเข้าใจหน้าที่ของตัวต้านทาน Pull-Up บนสาย SDA/SCL',
        'ถอดรหัส Address 7-bit + R/W bit และตรวจสอบสัญญาณ START, ACK, STOP บนกราฟลอจิกได้',
        'เปรียบเทียบโครงสร้างการทำงานของจอ Graphic OLED SSD1306 กับจอ Character LCD 1602'
      ],
      part1: [
        {
          id: 'p1_q1',
          prompt: '1.1 ขา I2C เริ่มต้น (Default) ของบอร์ด ESP32 DevKit V1 คือขาคู่ใด?',
          options: ['GPIO 21 (SDA) และ GPIO 22 (SCL)', 'GPIO 16 (SDA) และ GPIO 17 (SCL)', 'GPIO 4 (SDA) และ GPIO 5 (SCL)', 'GPIO 18 (SDA) และ GPIO 19 (SCL)'],
          answer: 'GPIO 21 (SDA) และ GPIO 22 (SCL)'
        },
        {
          id: 'p1_q2',
          prompt: '1.2 เงื่อนไข START Condition ของโปรโตคอล I2C เกิดขึ้นเมื่อใด?',
          options: [
            'SDA เปลี่ยนจาก HIGH → LOW ขณะที่ SCL ค้างอยู่ที่ HIGH',
            'SDA เปลี่ยนจาก LOW → HIGH ขณะที่ SCL ค้างอยู่ที่ HIGH',
            'SCL เปลี่ยนจาก HIGH → LOW ขณะที่ SDA ค้างอยู่ที่ LOW',
            'ทั้ง SDA และ SCL เปลี่ยนเป็น LOW พร้อมกัน'
          ],
          answer: 'SDA เปลี่ยนจาก HIGH → LOW ขณะที่ SCL ค้างอยู่ที่ HIGH'
        }
      ],
      part21Intro: 'ระบุพารามิเตอร์มาตรฐานของอุปกรณ์และเฟรมข้อมูล I2C (ใช้ข้อมูลจากแท็บ 1–2)',
      part21Cols: ['รายการวิเคราะห์', 'อุปกรณ์ / เงื่อนไข', 'ค่าที่ต้องระบุ', 'คำตอบของคุณ'],
      part21Rows: [
        { id: 'c1', col1: 'I2C 7-bit Address', col2: 'จอ OLED 0.96" SSD1306', col3: 'แอดเดรสฐาน 16 (Hex)', placeholder: 'กรอกแอดเดรสฐาน 16', type: 'match', anyOf: ['0x3c', '3c', '0x3d', '3d'] },
        { id: 'c2', col1: 'I2C 7-bit Address', col2: 'จอ LCD 1602 (PCF8574)', col3: 'แอดเดรสฐาน 16 (Hex)', placeholder: 'กรอกแอดเดรสฐาน 16', type: 'match', anyOf: ['0x27', '27', '0x3f', '3f'] },
        { id: 'c3', col1: 'จำนวนพิกเซลรวม', col2: 'OLED SSD1306 (128 × 64)', col3: 'จำนวนพิกเซลทั้งหมด', placeholder: 'กรอกจำนวนพิกเซล', type: 'num', target: 8192, tol: 1 },
        { id: 'c4', col1: 'สัญญาณตอบรับ ACK', col2: 'Slave ยืนยันรับข้อมูลสำเร็จ', col3: 'ระดับลอจิกสาย SDA (0 หรือ 1)', placeholder: 'กรอก 0 หรือ 1', type: 'match', anyOf: ['0', 'low'] }
      ],
      part22Intro: 'ทดลองส่งเฟรม I2C ในแท็บ 2 และจำลองการแสดงผล OLED/LCD ในแท็บ 3 แล้วบันทึกผล',
      part22Cols: ['การทดลองในระบบจำลอง', 'สิ่งที่สังเกต', 'ผลลัพธ์ที่บันทึกได้'],
      part22Rows: [
        { id: 'e1', col1: 'ส่ง Address ที่ไม่มีอุปกรณ์ตอบรับบนบัส', col2: 'บิตที่ 9 (ACK/NACK) บนสาย SDA', placeholder: 'ระบุสถานะ ACK หรือ NACK', type: 'match', anyOf: ['nack', '1', 'high', 'ไม่ตอบ'] },
        { id: 'e2', col1: 'ต่อจอ OLED และ LCD พร้อมกันบนบัส I2C เดียวกัน', col2: 'สามารถใช้งานร่วมกันได้หรือไม่ เพราะเหตุใด', placeholder: 'ระบุได้/ไม่ได้ พร้อมเหตุผลสั้นๆ', type: 'match', anyOf: ['ได้', 'address', 'แอดเดรส', 'ต่างกัน', 'ไม่ซ้ำ'] },
        { id: 'e3', col1: 'ปรับความถี่ I2C Standard Mode', col2: 'ความถี่สัญญาณนาฬิกา SCL (kHz)', placeholder: 'ระบุความถี่มาตรฐาน (kHz)', type: 'num', target: 100, tol: 5 },
        { id: 'e4', col1: 'สังเกตจำนวนตัวอักษรสูงสุดบน LCD 1602', col2: 'จำนวนตัวอักษรทั้งหมด (16 คอลัมน์ × 2 แถว)', placeholder: 'กรอกจำนวนตัวอักษรรวม', type: 'num', target: 32, tol: 0.5 }
      ],
      part3DropdownPrompt: '3.1 เหตุใดบัส I2C จึงต้องมีตัวต้านทาน Pull-Up (เช่น 4.7 kΩ) ต่อระหว่างสาย SDA/SCL กับ VCC?',
      part3DropdownOptions: [
        'เพราะขา I2C เป็นแบบ Open-Drain สามารถดึงลง LOW ได้เท่านั้น ต้องอาศัย Pull-Up ดึงกลับ HIGH',
        'เพื่อเพิ่มแรงดันจาก 3.3V เป็น 12V ให้จอแสดงผลสว่างขึ้น',
        'เพื่อแปลงสัญญาณดิจิทัลให้เป็นสัญญาณแอนะล็อก',
        'เพื่อตัดการทำงานของสัญญาณนาฬิกา SCL เมื่อไม่มีข้อมูล'
      ],
      part3DropdownAnswer: 'เพราะขา I2C เป็นแบบ Open-Drain สามารถดึงลง LOW ได้เท่านั้น ต้องอาศัย Pull-Up ดึงกลับ HIGH',
      part3TextPrompt: '3.2 เปรียบเทียบข้อดี-ข้อจำกัดระหว่างจอ OLED SSD1306 กับจอ LCD 1602 (PCF8574) พร้อมแนะนำแนวทางแก้ปัญหาเมื่อสแกน I2C Scanner แล้วไม่พบอุปกรณ์',
      part3Keywords: [
        ['oled', 'พิกเซล', 'กราฟิก', 'เปล่งแสง', 'backlight', 'คมชัด'],
        ['lcd', 'ตัวอักษร', '16', '2', 'ราคา', 'backpack', 'pcf8574'],
        ['pull-up', 'pullup', '4.7', 'sda', 'scl', 'สาย', 'สลับ'],
        ['address', 'แอดเดรส', 'scanner', '0x3c', '0x27', 'ไฟเลี้ยง']
      ],
      part3ConceptLabels: ['ระบุจุดเด่นของจอ OLED (กราฟิก/Self-luminous)', 'ระบุลักษณะของจอ LCD 1602 (ตัวอักษร/PCF8574)', 'ตรวจเช็กสาย SDA/SCL และ Pull-Up', 'กล่าวถึงการใช้ I2C Scanner ตรวจสอบ Address']
    },

    sensor_display: {
      unitCode: 'LAB 08',
      sheetName: 'LAB08 Lab Sheet',
      title: 'ใบงานปฏิบัติการ LAB 08: บูรณาการระบบ Smart Farm (เซนเซอร์ + จอ OLED + รีเลย์อัตโนมัติ)',
      subtitle: 'ออกแบบลอจิกควบคุมปั๊มน้ำแบบ Hysteresis (Deadband) ป้องกันรีเลย์กระพือ พร้อมแสดงผล Telemetry แบบ Real-Time',
      objectives: [
        'บูรณาการการอ่านค่า DHT22, เซนเซอร์ความชื้นดิน (ADC) และปุ่มกดโหมด Auto/Manual เข้าด้วยกัน',
        'ออกแบบเงื่อนไข Hysteresis (Turn-ON / Turn-OFF Threshold) เพื่อยืดอายุหน้าสัมผัสรีเลย์ได้',
        'วิเคราะห์การทำงานแบบ Non-Blocking (`millis()`) แทนการใช้ `delay()` ในระบบ Multi-Task'
      ],
      part1: [
        {
          id: 'p1_q1',
          prompt: '1.1 ปัญหา "Relay Chattering" (รีเลย์ตัดต่อรัวๆ เมื่อค่าความชื้นแกว่งแถวค่าเกณฑ์) แก้ไขได้ด้วยเทคนิคใด?',
          options: [
            'ใช้ Hysteresis (กำหนดจุดเปิดปั๊มต่ำกว่าจุดปิดปั๊ม เช่น เปิด <35%, ปิด >55%)',
            'ลดความเร็วสัญญาณนาฬิกา CPU ลงให้ต่ำที่สุด',
            'ถอดตัวต้านทาน Pull-Up ของจอ OLED ออก',
            'เปลี่ยนไปใช้คำสั่ง delay(10) ใน loop()'
          ],
          answer: 'ใช้ Hysteresis (กำหนดจุดเปิดปั๊มต่ำกว่าจุดปิดปั๊ม เช่น เปิด <35%, ปิด >55%)'
        },
        {
          id: 'p1_q2',
          prompt: '1.2 ในระบบที่มีทั้งปุ่มกดผู้ใช้ จอ OLED และเซนเซอร์ DHT22 ควรใช้คำสั่งใดจัดตารางเวลาแทน delay(2000)?',
          options: ['millis() แบบ Non-Blocking', 'while(1) รอวนลูป', 'analogRead() ซ้ำหลายครั้ง', 'ESP.restart()'],
          answer: 'millis() แบบ Non-Blocking'
        }
      ],
      part21Intro: 'วิเคราะห์ตารางความจริงของระบบควบคุมปั๊มน้ำอัตโนมัติ Smart Farm (เกณฑ์: เปิดปั๊มเมื่อ Soil < 35%, ปิดปั๊มเมื่อ Soil > 55%, Deadband 35%–55% คงสถานะเดิม)',
      part21Cols: ['สถานะเดิมของปั๊ม', 'ความชื้นดินปัจจุบัน', 'โหมดการทำงาน', 'สถานะปั๊มน้ำใหม่ (ON / OFF)'],
      part21Rows: [
        { id: 'c1', col1: 'OFF', col2: '28%', col3: 'AUTO', placeholder: 'ระบุ ON หรือ OFF', type: 'match', anyOf: ['on', 'เปิด', 'ทำงาน', '1'] },
        { id: 'c2', col1: 'ON', col2: '45% (อยู่ใน Deadband)', col3: 'AUTO', placeholder: 'ระบุ ON หรือ OFF', type: 'match', anyOf: ['on', 'เปิด', 'คงเดิม', '1'] },
        { id: 'c3', col1: 'ON', col2: '62%', col3: 'AUTO', placeholder: 'ระบุ ON หรือ OFF', type: 'match', anyOf: ['off', 'ปิด', 'หยุด', '0'] },
        { id: 'c4', col1: 'OFF', col2: '45% (อยู่ใน Deadband)', col3: 'AUTO', placeholder: 'ระบุ ON หรือ OFF', type: 'match', anyOf: ['off', 'ปิด', 'คงเดิม', '0'] }
      ],
      part22Intro: 'ทดลองปรับสไลเดอร์ความชื้นดิน อุณหภูมิ และโหมดควบคุมในแท็บ 2–3 แล้วบันทึกผลการสังเกต',
      part22Cols: ['การทดลองในระบบจำลอง', 'จุดสังเกตบนจอ OLED & Relay', 'ผลลัพธ์ที่บันทึกได้'],
      part22Rows: [
        { id: 'e1', col1: 'ลดความชื้นดินลงต่ำกว่าเกณฑ์เปิดปั๊ม (โหมด AUTO)', col2: 'สถานะรีเลย์และไฟแสดงผลปั๊มน้ำ', placeholder: 'ระบุสถานะที่เกิดขึ้น', type: 'match', anyOf: ['on', 'เปิด', 'ทำงาน', 'ติด', 'active'] },
        { id: 'e2', col1: 'ค่อยๆ เพิ่มความชื้นดินเข้ามาในช่วง Hysteresis', col2: 'ปั๊มน้ำยังคงทำงานอยู่หรือดับทันที', placeholder: 'ระบุพฤติกรรมของปั๊มน้ำ', type: 'match', anyOf: ['ยัง', 'ทำงาน', 'on', 'เปิด', 'ไม่ดับ', 'คง'] },
        { id: 'e3', col1: 'สลับปุ่มเป็นโหมด MANUAL แล้วกดสั่งงาน', col2: 'สิทธิ์การควบคุม (เซนเซอร์ หรือ ผู้ใช้)', placeholder: 'ระบุว่าใครเป็นผู้ควบคุม', type: 'match', anyOf: ['ผู้ใช้', 'คน', 'manual', 'ปุ่ม', 'user'] },
        { id: 'e4', col1: 'สังเกตคาบเวลาอัปเดต DHT22 บนจอ OLED', col2: 'เหตุใด DHT22 จึงไม่อ่านค่าถี่ทุก 10 ms', placeholder: 'ระบุเหตุผลหรือคาบเวลาขั้นต่ำ (~2s)', type: 'match', anyOf: ['2', '2000', 'ช้า', 'sampling', '0.5', 'ค้าง', 'nan'] }
      ],
      part3DropdownPrompt: '3.1 หากเขียนโค้ดใช้ delay(5000) เพื่อรออ่านค่า DHT22 ทุก 5 วินาที จะส่งผลกระทบต่อปุ่มกดฉุกเฉิน (Emergency Stop) อย่างไร?',
      part3DropdownOptions: [
        'ซีพียูจะหยุดค้างใน delay ทำให้ปุ่มกดไม่ตอบสนองตลอดช่วง 5 วินาทีนั้น',
        'ปุ่มกดจะทำงานเร็วขึ้นเป็น 2 เท่า',
        'จอ OLED จะเปลี่ยนความละเอียดเป็น 256×128 อัตโนมัติ',
        'ไม่มีผลกระทบเพราะ delay() ทำงานแยกคอร์เสมอ'
      ],
      part3DropdownAnswer: 'ซีพียูจะหยุดค้างใน delay ทำให้ปุ่มกดไม่ตอบสนองตลอดช่วง 5 วินาทีนั้น',
      part3TextPrompt: '3.2 อธิบายหลักการทำงานของระบบควบคุมแบบป้อนกลับ (Closed-Loop Control) ใน Smart Farm โดยเชื่อมโยงบทบาทของ Sensor, Controller (ESP32 + Hysteresis), Actuator (Relay/Pump) และ Display',
      part3Keywords: [
        ['sensor', 'เซนเซอร์', 'ความชื้น', 'dht', 'วัด'],
        ['hysteresis', 'ฮิสเทอรีซิส', 'เกณฑ์', 'deadband', 'กระพือ', 'threshold'],
        ['relay', 'รีเลย์', 'ปั๊ม', 'actuator', 'รดน้ำ'],
        ['oled', 'จอ', 'แสดงผล', 'millis', 'non-blocking', 'manual']
      ],
      part3ConceptLabels: ['ระบุบทบาทของ Sensor (ตรวจวัดค่า)', 'อธิบายตรรกะควบคุม/Hysteresis ใน ESP32', 'ระบุบทบาทของ Actuator (Relay/Pump)', 'กล่าวถึงการแสดงผล OLED หรือการจัดการเวลา millis()']
    },

    esp32_wifi: {
      unitCode: 'LAB 09',
      sheetName: 'LAB09 Lab Sheet',
      title: 'ใบงานปฏิบัติการ LAB 09: การเชื่อมต่อ Wi-Fi บน ESP32 (STA / AP Mode, RSSI & Auto-Reconnect)',
      subtitle: 'วิเคราะห์สถาปัตยกรรมเครือข่ายไร้สาย 2.4 GHz, การแจก IP ผ่าน DHCP, ระดับสัญญาณ RSSI (dBm) และกลไกเชื่อมต่อใหม่อัตโนมัติ',
      objectives: [
        'แยกแยะการใช้งาน Wi-Fi โหมด Station (STA), Access Point (AP) และ Dual Mode (AP+STA) ได้',
        'แปลผลความแรงสัญญาณ RSSI (หน่วย dBm) และผลกระทบต่อความเสถียรของเครือข่าย IoT ได้',
        'วิเคราะห์ลำดับ State Machine ของการเชื่อมต่อ Wi-Fi และกลไก Auto-Reconnect เมื่อสัญญาณหลุด'
      ],
      part1: [
        {
          id: 'p1_q1',
          prompt: '1.1 โมดูล Wi-Fi บนบอร์ด ESP32 DevKit V1 (ชิป ESP32-WROOM-32) รองรับย่านความถี่ใด?',
          options: ['2.4 GHz (IEEE 802.11 b/g/n) เท่านั้น', '5 GHz (802.11 ac) เท่านั้น', '6 GHz (Wi-Fi 6E)', '915 MHz LoRa'],
          answer: '2.4 GHz (IEEE 802.11 b/g/n) เท่านั้น'
        },
        {
          id: 'p1_q2',
          prompt: '1.2 ค่าความแรงสัญญาณ RSSI ใดต่อไปนี้แสดงถึงสัญญาณ Wi-Fi ที่แรงและดีที่สุด?',
          options: ['-42 dBm', '-68 dBm', '-85 dBm', '-95 dBm'],
          answer: '-42 dBm'
        }
      ],
      part21Intro: 'ระบุองค์ประกอบและค่าพารามิเตอร์เครือข่าย Wi-Fi ของ ESP32 ให้ถูกต้อง',
      part21Cols: ['สถานการณ์ / พารามิเตอร์', 'คำอธิบาย', 'ค่าที่ต้องระบุ', 'คำตอบของคุณ'],
      part21Rows: [
        { id: 'c1', col1: 'โหมดเชื่อมต่อ Router ภายนอก', col2: 'ESP32 ทำตัวเป็นลูกข่ายรับ IP จาก Router', col3: 'ชื่อโหมด (STA หรือ AP)', placeholder: 'ระบุชื่อโหมด Wi-Fi', type: 'match', anyOf: ['sta', 'station', 'wifi_sta'] },
        { id: 'c2', col1: 'โหมดปล่อย Wi-Fi เอง', col2: 'ให้มือถือมาเกาะ ESP32 เพื่อตั้งค่า (Captive Portal)', col3: 'ชื่อโหมด (STA หรือ AP)', placeholder: 'ระบุชื่อโหมด Wi-Fi', type: 'match', anyOf: ['ap', 'access point', 'softap', 'wifi_ap'] },
        { id: 'c3', col1: 'IP เริ่มต้นของ SoftAP', col2: 'ค่า IP Default ของ ESP32 เมื่อเปิดโหมด AP', col3: 'หมายเลข IPv4', placeholder: 'ระบุหมายเลข IPv4', type: 'match', anyOf: ['192.168.4.1'] },
        { id: 'c4', col1: 'Subnet Mask คลาส C', col2: 'เครือข่าย 192.168.1.0/24', col3: 'ค่า Subnet Mask', placeholder: 'ระบุ Subnet Mask', type: 'match', anyOf: ['255.255.255.0'] }
      ],
      part22Intro: 'ทดลองจำลองระยะห่าง สิ่งกีดขวาง และการตัดสัญญาณ Wi-Fi ในแท็บ 2–3 แล้วบันทึกผล',
      part22Cols: ['การทดลองในระบบจำลอง', 'ค่าที่สังเกตได้', 'ผลลัพธ์ที่บันทึกได้'],
      part22Rows: [
        { id: 'e1', col1: 'เลื่อนระยะ ESP32 ห่างจาก Router มากขึ้น / เพิ่มกำแพง', col2: 'แนวโน้มของค่า RSSI (dBm)', placeholder: 'ระบุแนวโน้ม (เพิ่มขึ้น/ติดลบมากขึ้น)', type: 'match', anyOf: ['ลด', 'อ่อน', 'ติดลบ', 'ต่ำ', 'แย่', 'decrease', 'drop', 'weaker'] },
        { id: 'e2', col1: 'จำลอง Router ล่ม (Disconnect Event)', col2: 'พฤติกรรมของ Event Handler / Watchdog', placeholder: 'ระบุการทำงานของระบบเมื่อหลุด', type: 'match', anyOf: ['reconnect', 'เชื่อมใหม่', 'ต่อใหม่', 'ลองใหม่', 'retry', 'สแกน'] },
        { id: 'e3', col1: 'สังเกตโปรโตคอลที่แจก IP ให้ ESP32 อัตโนมัติ', col2: 'ชื่อโปรโตคอลแจก IP (4 ตัวอักษร)', placeholder: 'ระบุชื่อโปรโตคอล', type: 'match', anyOf: ['dhcp'] },
        { id: 'e4', col1: 'ตรวจสอบรหัสสถานะเมื่อเชื่อมต่อสำเร็จ', col2: 'ค่าคงที่ใน Arduino ESP32 Library', placeholder: 'ระบุชื่อค่าคงที่สถานะเชื่อมต่อสำเร็จ', type: 'match', anyOf: ['wl_connected', 'connected', '3'] }
      ],
      part3DropdownPrompt: '3.1 เมื่อนำอุปกรณ์ IoT ไปติดตั้งในโรงงานที่สัญญาณ Wi-Fi อาจหลุดเป็นพักๆ แนวทางการเขียนโปรแกรมที่ดีที่สุดคือข้อใด?',
      part3DropdownOptions: [
        'ใช้ Wi-Fi Event Handler หรือ Non-Blocking Timer ตรวจสอบสถานะและสั่ง WiFi.reconnect() อัตโนมัติ',
        'รอให้ผู้ใช้เดินไปกดปุ่ม Reset บนบอร์ด ESP32 ทุกครั้งที่เน็ตหลุด',
        'ใช้ while(WiFi.status() != WL_CONNECTED) ค้างไว้ใน loop() ตลอดเวลาโดยไม่ทำงานอื่น',
        'ปิดการใช้งาน DHCP และสุ่มหมายเลข IP ใหม่ทุกวินาที'
      ],
      part3DropdownAnswer: 'ใช้ Wi-Fi Event Handler หรือ Non-Blocking Timer ตรวจสอบสถานะและสั่ง WiFi.reconnect() อัตโนมัติ',
      part3TextPrompt: '3.2 อธิบายความแตกต่างระหว่างโหมด STA กับ AP และเหตุผลที่อุปกรณ์ IoT เชิงพาณิชย์นิยมใช้โหมด AP+STA (หรือ WiFiManager) ในขั้นตอนการติดตั้งครั้งแรก',
      part3Keywords: [
        ['sta', 'station', 'router', 'เราเตอร์', 'อินเทอร์เน็ต'],
        ['ap', 'access point', 'ปล่อย', 'hotspot', 'ตั้งค่า'],
        ['ssid', 'รหัสผ่าน', 'password', 'hardcode', 'ไม่ต้องแก้โค้ด'],
        ['rssi', 'dbm', 'reconnect', 'เสถียร', 'สัญญาณ']
      ],
      part3ConceptLabels: ['อธิบายบทบาทโหมด STA (เกาะ Router)', 'อธิบายบทบาทโหมด AP (ปล่อยสัญญาณตั้งค่า)', 'เหตุผลในการตั้งค่า SSID/Password โดยไม่แก้โค้ด', 'กล่าวถึงคุณภาพสัญญาณ RSSI หรือ Auto-Reconnect']
    },

    esp32_webserver: {
      unitCode: 'LAB 10',
      sheetName: 'LAB10 Lab Sheet',
      title: 'ใบงานปฏิบัติการ LAB 10: ESP32 HTTP Web Server และ RESTful API',
      subtitle: 'วิเคราะห์โครงสร้าง Request/Response, HTTP Methods (GET/POST), Status Code และรูปแบบข้อมูล JSON',
      objectives: [
        'เข้าใจวงจรสื่อสารแบบ Request-Response ของโปรโตคอล HTTP บนพอร์ต 80',
        'เลือกใช้ HTTP Method (GET / POST) และแปลความหมาย Status Code (200, 400, 404, 500) ได้ถูกต้อง',
        'ออกแบบและทดสอบ REST API Endpoint สำหรับอ่านค่าเซนเซอร์และสั่งเปิด-ปิดรีเลย์บน ESP32'
      ],
      part1: [
        {
          id: 'p1_q1',
          prompt: '1.1 พอร์ตมาตรฐาน (Default TCP Port) ของโปรโตคอล HTTP คือพอร์ตหมายเลขใด?',
          options: ['Port 22', 'Port 80', 'Port 1883', 'Port 5432'],
          answer: 'Port 80'
        },
        {
          id: 'p1_q2',
          prompt: '1.2 หาก Client ร้องขอ URL Endpoint ที่ไม่มีอยู่จริงบน ESP32 Web Server เซิร์ฟเวอร์ควรตอบกลับด้วย HTTP Status Code ใด?',
          options: ['200 OK', '301 Moved Permanently', '404 Not Found', '503 Service Unavailable'],
          answer: '404 Not Found'
        }
      ],
      part21Intro: 'ระบุรายละเอียดของ HTTP Request / Response และ REST API ให้ถูกต้อง',
      part21Cols: ['สถานการณ์ API', 'วัตถุประสงค์', 'ค่าที่ต้องระบุ', 'คำตอบของคุณ'],
      part21Rows: [
        { id: 'c1', col1: 'ดึงค่าอุณหภูมิล่าสุดจาก /api/sensor', col2: 'อ่านข้อมูลโดยไม่แก้ไขสถานะ', col3: 'HTTP Method ที่เหมาะสม', placeholder: 'ระบุ HTTP Method', type: 'match', anyOf: ['get'] },
        { id: 'c2', col1: 'ส่ง JSON {"relay":true} ไปที่ /api/relay', col2: 'สั่งเปลี่ยนแปลงสถานะฮาร์ดแวร์', col3: 'HTTP Method ที่เหมาะสม', placeholder: 'ระบุ HTTP Method', type: 'match', anyOf: ['post', 'put'] },
        { id: 'c3', col1: 'เซิร์ฟเวอร์ประมวลผลสำเร็จและส่ง JSON กลับ', col2: 'รหัสสถานะตอบกลับ', col3: 'HTTP Status Code (ตัวเลข 3 หลัก)', placeholder: 'กรอกตัวเลข 3 หลัก', type: 'num', target: 200, tol: 0.1 },
        { id: 'c4', col1: 'Header ระบุชนิดข้อมูล JSON', col2: 'Content-Type สำหรับ REST API', col3: 'ค่า MIME Type', placeholder: 'ระบุค่า Content-Type', type: 'match', anyOf: ['application/json', 'json'] }
      ],
      part22Intro: 'ทดลองส่งคำขอ HTTP ในแท็บ 2–3 (REST API Simulator / Packet Scope) แล้วบันทึกผล',
      part22Cols: ['การทดลองในระบบจำลอง', 'สิ่งที่ตรวจสอบ', 'ผลลัพธ์ที่บันทึกได้'],
      part22Rows: [
        { id: 'e1', col1: 'กดปุ่มควบคุม LED/Relay ผ่านหน้าเว็บ ESP32', col2: 'Endpoint และรหัสสถานะที่ได้รับ', placeholder: 'ระบุรหัสสถานะตอบกลับ', type: 'match', anyOf: ['200', 'ok', 'สำเร็จ'] },
        { id: 'e2', col1: 'สังเกตการอัปเดตค่าเซนเซอร์ด้วย HTTP Polling', col2: 'ฝั่งใดเป็นฝ่ายเริ่มส่ง Request ทุกๆ คาบเวลา', placeholder: 'ระบุ Client หรือ Server', type: 'match', anyOf: ['client', 'browser', 'เบราว์เซอร์', 'ผู้ใช้'] },
        { id: 'e3', col1: 'ส่ง JSON ผิดรูปแบบไปยังเซิร์ฟเวอร์', col2: 'รหัสข้อผิดพลาดฝั่ง Client (4xx)', placeholder: 'กรอกรหัสสถานะ 4xx', type: 'match', anyOf: ['400', 'bad request', '404', 'error'] },
        { id: 'e4', col1: 'สังเกตขนาด RAM บน ESP32 เมื่อเก็บหน้า HTML ขนาดใหญ่', col2: 'แหล่งเก็บไฟล์เว็บที่แนะนำ (แทนตัวแปร String ใน RAM)', placeholder: 'ระบุหน่วยความจำหรือระบบไฟล์', type: 'match', anyOf: ['littlefs', 'spiffs', 'progmem', 'flash', 'แฟลช'] }
      ],
      part3DropdownPrompt: '3.1 ข้อจำกัดสำคัญของ HTTP Polling (การให้เบราว์เซอร์ยิง GET ซ้ำทุก 1 วินาทีเพื่อดูค่าเซนเซอร์) คือข้อใด?',
      part3DropdownOptions: [
        'สิ้นเปลือง Bandwidth และ Header ซ้ำซ้อนทุกครั้ง รวมถึงเกิดความหน่วง (Latency) ตามรอบ Polling',
        'ไม่สามารถส่งข้อมูลในรูปแบบ JSON ได้',
        'ทำงานได้เฉพาะบนเครือข่าย 5 GHz เท่านั้น',
        'ทำให้ ESP32 ไม่สามารถใช้ขา GPIO ได้'
      ],
      part3DropdownAnswer: 'สิ้นเปลือง Bandwidth และ Header ซ้ำซ้อนทุกครั้ง รวมถึงเกิดความหน่วง (Latency) ตามรอบ Polling',
      part3TextPrompt: '3.2 อธิบายโครงสร้างการทำงานของ REST API บน ESP32 (Request → Routing → Handler → JSON Response) และเหตุผลที่นิยมส่งข้อมูลเป็น JSON แทนการโหลดหน้า HTML ใหม่ทั้งหน้า',
      part3Keywords: [
        ['get', 'post', 'method', 'endpoint', 'url', 'route'],
        ['json', 'ขนาดเล็ก', 'เบา', 'แยกข้อมูล', 'parse'],
        ['ไม่ต้องรีเฟรช', 'reload', 'fetch', 'ajax', 'เร็ว'],
        ['200', 'status', 'response', 'header', 'client']
      ],
      part3ConceptLabels: ['ระบุโครงสร้าง Method/Endpoint/Route', 'อธิบายข้อดีของ JSON (เบา/อ่านง่าย)', 'ไม่ต้องโหลดหน้า HTML ใหม่ทั้งหน้า (AJAX/Fetch)', 'กล่าวถึง HTTP Status Code / Response']
    },

    esp32_websocket: {
      unitCode: 'LAB 11',
      sheetName: 'LAB11 Lab Sheet',
      title: 'ใบงานปฏิบัติการ LAB 11: ESP32 Full-Duplex WebSocket (RFC 6455) & Real-Time IoT',
      subtitle: 'วิเคราะห์การอัปเกรดการเชื่อมต่อ HTTP 101 Switching Protocols, โครงสร้าง WebSocket Frame และสตรีมมิ่งสองทางความหน่วงต่ำ',
      objectives: [
        'เข้าใจขั้นตอน HTTP Upgrade Handshake (101 Switching Protocols) เพื่อเปิดท่อ WebSocket',
        'เปรียบเทียบประสิทธิภาพและ Overhead ระหว่าง HTTP Polling กับ Full-Duplex WebSocket ได้',
        'วิเคราะห์เฟรมข้อมูล WebSocket (Opcode 0x1 Text, 0x9 Ping, 0xA Pong) บน Packet Analyzer'
      ],
      part1: [
        {
          id: 'p1_q1',
          prompt: '1.1 รหัสสถานะ HTTP ที่เซิร์ฟเวอร์ตอบกลับเมื่ออัปเกรดการเชื่อมต่อเป็น WebSocket สำเร็จคือรหัสใด?',
          options: ['101 Switching Protocols', '200 OK', '204 No Content', '302 Found'],
          answer: '101 Switching Protocols'
        },
        {
          id: 'p1_q2',
          prompt: '1.2 คุณสมบัติเด่นที่สุดของ WebSocket เมื่อเทียบกับ HTTP แบบดั้งเดิมคือข้อใด?',
          options: [
            'สื่อสารแบบ Full-Duplex สองทางบน TCP เดิม ทำให้ Server ส่งข้อมูล (Push) หา Client ได้ทันที',
            'ไม่ต้องใช้เครือข่าย Wi-Fi หรือ IP Address',
            'ส่งข้อมูลได้เฉพาะไฟล์ภาพเท่านั้น',
            'ปิดการเชื่อมต่อ TCP ใหม่ทุกครั้งหลังส่งข้อมูล 1 ข้อความ'
          ],
          answer: 'สื่อสารแบบ Full-Duplex สองทางบน TCP เดิม ทำให้ Server ส่งข้อมูล (Push) หา Client ได้ทันที'
        }
      ],
      part21Intro: 'ระบุพารามิเตอร์มาตรฐานของโปรโตคอล WebSocket (RFC 6455)',
      part21Cols: ['หัวข้อโปรโตคอล', 'รายละเอียด', 'ค่าที่ต้องระบุ', 'คำตอบของคุณ'],
      part21Rows: [
        { id: 'c1', col1: 'URI Scheme', col2: 'การเชื่อมต่อ WebSocket แบบปกติ (ไม่เข้ารหัส TLS)', col3: 'คำนำหน้า URL', placeholder: 'ระบุ scheme (เช่น ...://)', type: 'match', anyOf: ['ws://', 'ws'] },
        { id: 'c2', col1: 'Opcode Text Frame', col2: 'เฟรมข้อมูลข้อความ JSON (ฐาน 16)', col3: 'รหัส Opcode', placeholder: 'ระบุค่าฐาน 16', type: 'match', anyOf: ['0x1', '0x01', '1'] },
        { id: 'c3', col1: 'Opcode Heartbeat Ping', col2: 'เฟรมตรวจสอบการเชื่อมต่อยังมีชีวิตอยู่', col3: 'รหัส Opcode (ฐาน 16)', placeholder: 'ระบุค่าฐาน 16', type: 'match', anyOf: ['0x9', '0x09', '9'] },
        { id: 'c4', col1: 'Client-to-Server Masking', col2: 'ตามมาตรฐาน RFC 6455 เฟรมจาก Browser ไป Server', col3: 'ต้อง Mask หรือไม่ (Yes/No)', placeholder: 'ระบุ Yes หรือ No', type: 'match', anyOf: ['yes', 'ใช่', 'ต้อง', 'mask', '1'] }
      ],
      part22Intro: 'ทดลองส่งคำสั่งควบคุม Relay, ปรับสไลเดอร์ Telemetry และกด Ping/Pong ในแท็บ 2–3 แล้วบันทึกผล',
      part22Cols: ['การทดลองในระบบจำลอง', 'ช่องสัญญาณบน Packet Analyzer', 'ผลลัพธ์ที่สังเกตได้'],
      part22Rows: [
        { id: 'e1', col1: 'เริ่มต้นเชื่อมต่อ Client เข้ากับ ESP32 WebSocket', col2: 'CH1: Handshake', placeholder: 'ระบุรหัสสถานะอัปเกรดที่เห็น', type: 'match', anyOf: ['101', 'switching', 'upgrade'] },
        { id: 'e2', col1: 'กดปุ่มสลับ Relay จากฝั่ง Client', col2: 'CH2: Inbound Command', placeholder: 'ระบุทิศทางการส่งข้อมูล', type: 'match', anyOf: ['client', 'esp32', 'server', 'ลง', 'ควบคุม', 'json'] },
        { id: 'e3', col1: 'เลื่อนสไลเดอร์ Potentiometer/Sensor บน ESP32', col2: 'CH3: Telemetry Stream', placeholder: 'ระบุการตอบสนองบนหน้าเว็บ', type: 'match', anyOf: ['ทันที', 'real-time', 'realtime', 'push', 'อัปเดต', 'สตรีม'] },
        { id: 'e4', col1: 'กดปุ่มส่ง Ping Frame (0x9)', col2: 'CH4: Heartbeat Response', placeholder: 'ระบุเฟรมตอบกลับจากอีกฝั่ง', type: 'match', anyOf: ['pong', '0xa', '0x0a'] }
      ],
      part3DropdownPrompt: '3.1 เหตุใด WebSocket จึงเหมาะกับงานควบคุมหุ่นยนต์หรือกราฟเซนเซอร์ Real-Time 20–30 Hz มากกว่า HTTP Polling?',
      part3DropdownOptions: [
        'เพราะเปิดท่อ TCP ค้างไว้ครั้งเดียว มี Frame Header เพียง 2–6 ไบต์ ลด Overhead และความหน่วงได้มหาศาล',
        'เพราะ WebSocket ไม่ต้องใช้โปรโตคอล TCP',
        'เพราะ WebSocket ใช้ความเร็ว Wi-Fi สูงกว่า HTTP 10 เท่า',
        'เพราะ WebSocket ไม่ต้องส่งข้อมูล Payload'
      ],
      part3DropdownAnswer: 'เพราะเปิดท่อ TCP ค้างไว้ครั้งเดียว มี Frame Header เพียง 2–6 ไบต์ ลด Overhead และความหน่วงได้มหาศาล',
      part3TextPrompt: '3.2 อธิบายกระบวนการตั้งแต่เริ่มเชื่อมต่อ (Handshake) จนถึงการรับ-ส่งข้อมูลสองทางและการใช้ Ping/Pong Heartbeat เพื่อตรวจจับการหลุดของ Client บน ESP32',
      part3Keywords: [
        ['101', 'upgrade', 'handshake', 'อัปเกรด'],
        ['full-duplex', 'สองทาง', 'push', 'ค้างไว้', 'persistent'],
        ['overhead', 'header', 'latency', 'หน่วง', 'เร็ว', 'real-time'],
        ['ping', 'pong', 'heartbeat', 'หลุด', 'timeout']
      ],
      part3ConceptLabels: ['กล่าวถึง HTTP 101 Upgrade Handshake', 'อธิบายการสื่อสาร Full-Duplex / Server Push', 'กล่าวถึง Overhead ต่ำ / Latency ต่ำ', 'อธิบายบทบาทของ Ping/Pong Heartbeat']
    },

    esp32_mqtt: {
      unitCode: 'LAB 12',
      sheetName: 'LAB12 Lab Sheet',
      title: 'ใบงานปฏิบัติการ LAB 12: โปรโตคอล MQTT Pub/Sub, Wildcards, QoS และ LWT',
      subtitle: 'วิเคราะห์สถาปัตยกรรม Broker-Centric, การจับคู่ Topic Wildcards (+ / #), ระดับคุณภาพบริการ QoS 0–2 และ Retain/LWT',
      objectives: [
        'อธิบายบทบาทของ Publisher, Subscriber และ MQTT Broker ในระบบ Decoupled IoT ได้',
        'ออกแบบโครงสร้าง Topic และใช้งาน Wildcard (+ และ #) ได้อย่างถูกต้อง',
        'เลือกใช้ระดับ QoS (0, 1, 2), Retain Flag และ Last Will & Testament (LWT) ให้เหมาะกับงานจริง'
      ],
      part1: [
        {
          id: 'p1_q1',
          prompt: '1.1 พอร์ต TCP มาตรฐานของ MQTT Broker (แบบไม่เข้ารหัส TLS) คือหมายเลขใด?',
          options: ['Port 80', 'Port 1883', 'Port 3306', 'Port 8080'],
          answer: 'Port 1883'
        },
        {
          id: 'p1_q2',
          prompt: '1.2 Wildcard สัญลักษณ์ "+" ใน MQTT Topic ใช้แทนระดับชั้น (Level) ได้กี่ระดับ?',
          options: ['เพียง 1 ระดับเท่านั้น (Single-level)', 'กี่ระดับก็ได้จนจบ Topic (Multi-level)', 'ใช้แทนเฉพาะตัวเลขเท่านั้น', 'ใช้ได้เฉพาะต้นประโยคเท่านั้น'],
          answer: 'เพียง 1 ระดับเท่านั้น (Single-level)'
        }
      ],
      part21Intro: 'วิเคราะห์การจับคู่ MQTT Topic Wildcard และคุณสมบัติ QoS/LWT ให้ถูกต้อง',
      part21Cols: ['หัวข้อวิเคราะห์', 'เงื่อนไข / Subscription', 'คำถาม', 'คำตอบของคุณ'],
      part21Rows: [
        { id: 'c1', col1: 'Wildcard Match #1', col2: 'Sub: farm/+/temp | Pub: farm/zone1/temp', col3: 'จับคู่สำเร็จหรือไม่ (Match / No)', placeholder: 'ระบุ Match หรือ No', type: 'match', anyOf: ['match', 'yes', 'ได้', 'ตรง', 'สำเร็จ', 'true'] },
        { id: 'c2', col1: 'Wildcard Match #2', col2: 'Sub: farm/+/temp | Pub: farm/zone1/soil/temp', col3: 'จับคู่สำเร็จหรือไม่ (Match / No)', placeholder: 'ระบุ Match หรือ No', type: 'match', anyOf: ['no', 'ไม่', 'false', 'mismatch'] },
        { id: 'c3', col1: 'Multi-level Wildcard', col2: 'ต้องการรับทุก Topic ใต้ factory/line1/', col3: 'สัญลักษณ์ที่ใช้ต่อท้าย', placeholder: 'ระบุสัญลักษณ์ Wildcard', type: 'match', anyOf: ['#', 'factory/line1/#'] },
        { id: 'c4', col1: 'QoS 1 Handshake', col2: 'รับประกันส่งถึงอย่างน้อย 1 ครั้ง', col3: 'แพ็กเก็ตตอบรับจากผู้รับ', placeholder: 'ระบุชื่อแพ็กเก็ตตอบรับ', type: 'match', anyOf: ['puback'] }
      ],
      part22Intro: 'ทดลองส่งข้อความในแท็บ 1–3 (Wildcard Matcher, QoS Packet Scope, Broker Simulator) แล้วบันทึกผล',
      part22Cols: ['การทดลองในระบบจำลอง', 'สิ่งที่สังเกต', 'ผลลัพธ์ที่บันทึกได้'],
      part22Rows: [
        { id: 'e1', col1: 'ส่งข้อความด้วย QoS 0 (At most once)', col2: 'มีแพ็กเก็ตตอบรับ PUBACK หรือไม่', placeholder: 'ระบุ มี หรือ ไม่มี', type: 'match', anyOf: ['ไม่มี', 'no', '0', 'ไม่ส่ง', 'fire'] },
        { id: 'e2', col1: 'ส่งข้อความด้วย QoS 2 (Exactly once)', col2: 'จำนวนขั้นตอน Handshake (PUBLISH→PUBREC→PUBREL→PUBCOMP)', placeholder: 'กรอกจำนวนแพ็กเก็ต (ตัวเลข)', type: 'num', target: 4, tol: 0.1 },
        { id: 'e3', col1: 'เปิด Retain Flag = true แล้วมี Subscriber ใหม่เข้ามาทีหลัง', col2: 'Subscriber ใหม่ได้รับค่าล่าสุดทันทีหรือไม่', placeholder: 'ระบุ ได้รับทันที หรือ ไม่ได้รับ', type: 'match', anyOf: ['ได้', 'รับ', 'ทันที', 'yes', 'true'] },
        { id: 'e4', col1: 'จำลอง ESP32 ไฟดับกะทันหัน (Ungraceful Disconnect)', col2: 'ข้อความที่ Broker ประกาศแทนอุปกรณ์คือฟีเจอร์ใด', placeholder: 'ระบุชื่อฟีเจอร์ (ตัวย่อ 3 ตัว)', type: 'match', anyOf: ['lwt', 'last will', 'พินัยกรรม'] }
      ],
      part3DropdownPrompt: '3.1 ข้อได้เปรียบด้านสถาปัตยกรรมของ MQTT เมื่อเทียบกับการเชื่อมต่อ Client-Server โดยตรงแบบ HTTP คือข้อใด?',
      part3DropdownOptions: [
        'Decoupling: อุปกรณ์ส่งและรับไม่จำเป็นต้องรู้จัก IP ของกันและกัน สื่อสารผ่าน Broker กลางและขยายจำนวนโหนดได้ง่าย',
        'ไม่ต้องใช้อินเทอร์เน็ตหรือระบบเครือข่าย TCP/IP',
        'สามารถส่งวิดีโอ 4K ได้โดยไม่มีการบีบอัด',
        'อุปกรณ์ ESP32 ต้องเปิด Port Forwarding บนเราเตอร์ทุกตัว'
      ],
      part3DropdownAnswer: 'Decoupling: อุปกรณ์ส่งและรับไม่จำเป็นต้องรู้จัก IP ของกันและกัน สื่อสารผ่าน Broker กลางและขยายจำนวนโหนดได้ง่าย',
      part3TextPrompt: '3.2 อธิบายหลักการเลือกใช้ QoS 0, QoS 1 และ QoS 2 ในระบบโรงงาน/สมาร์ทฟาร์ม พร้อมยกตัวอย่างการใช้งาน Retain Flag และ LWT (Last Will) ร่วมกันเพื่อตรวจจับสถานะ Online/Offline ของ ESP32',
      part3Keywords: [
        ['qos 0', 'qos0', 'เซนเซอร์', 'ถี่', 'หายได้', 'เร็ว'],
        ['qos 1', 'qos1', 'puback', 'อย่างน้อย', 'ควบคุม', 'สำคัญ'],
        ['retain', 'ค่าล่าสุด', 'ค้างไว้', 'ทันที'],
        ['lwt', 'last will', 'offline', 'หลุด', 'ไฟดับ', 'สถานะ']
      ],
      part3ConceptLabels: ['เลือกใช้ QoS 0 กับข้อมูลเซนเซอร์ที่ส่งถี่', 'เลือกใช้ QoS 1/2 กับคำสั่งควบคุมสำคัญ', 'อธิบายบทบาทของ Retain Flag', 'อธิบายบทบาทของ LWT ตรวจจับอุปกรณ์ Offline']
    },

    nodejs_nodered: {
      unitCode: 'LAB 13',
      sheetName: 'LAB13 Lab Sheet',
      title: 'ใบงานปฏิบัติการ LAB 13: การติดตั้งและใช้งาน Node.js & Node-RED (PC & Raspberry Pi)',
      subtitle: 'วิเคราะห์สถาปัตยกรรม Event-Driven ของ Node.js, โครงสร้าง Object `msg.payload` และการสร้าง Flow บน Node-RED',
      objectives: [
        'เข้าใจโครงสร้าง Runtime ของ Node.js (V8 Engine + Non-Blocking Event Loop) และเครื่องมือ npm',
        'ติดตั้งและรัน Node-RED บนคอมพิวเตอร์และ Raspberry Pi พร้อมตั้งค่า Autostart (systemd) ได้',
        'สร้าง Flow พื้นฐานด้วย Inject, Function, Switch และ Debug Node เพื่อประมวลผล `msg.payload` ได้'
      ],
      part1: [
        {
          id: 'p1_q1',
          prompt: '1.1 พอร์ตเริ่มต้น (Default Port) สำหรับเข้าหน้าเว็บ Editor ของ Node-RED คือหมายเลขใด?',
          options: ['Port 1880', 'Port 1883', 'Port 3000', 'Port 8080'],
          answer: 'Port 1880'
        },
        {
          id: 'p1_q2',
          prompt: '1.2 ข้อมูลหลักที่ส่งผ่านระหว่างโหนดต่างๆ ใน Node-RED Flow ถูกเก็บไว้ในพร็อพเพอร์ตี้ใดของออบเจกต์ `msg`?',
          options: ['msg.payload', 'msg.serial', 'msg.gpio', 'msg.html'],
          answer: 'msg.payload'
        }
      ],
      part21Intro: 'ระบุคำสั่ง CLI มาตรฐานสำหรับการติดตั้งและบริหารจัดการ Node.js / Node-RED',
      part21Cols: ['งานที่ต้องการทำ', 'แพลตฟอร์ม', 'คำสั่ง / พอร์ตที่ต้องระบุ', 'คำตอบของคุณ'],
      part21Rows: [
        { id: 'c1', col1: 'ตรวจสอบเวอร์ชัน Node.js', col2: 'Terminal / PowerShell', col3: 'คำสั่งตรวจสอบเวอร์ชัน', placeholder: 'กรอกคำสั่ง CLI', type: 'match', anyOf: ['node -v', 'node --version'] },
        { id: 'c2', col1: 'ติดตั้ง Node-RED แบบ Global', col2: 'npm CLI', col3: 'คำสั่งติดตั้งด้วย npm', placeholder: 'กรอกคำสั่ง npm', type: 'match', anyOf: ['npm install -g', 'npm i -g', 'node-red'] },
        { id: 'c3', col1: 'เปิดใช้งาน Autostart เมื่อบูตเครื่อง', col2: 'Raspberry Pi (systemd)', col3: 'คำสั่ง systemctl enable', placeholder: 'กรอกคำสั่ง systemctl', type: 'match', anyOf: ['systemctl enable nodered', 'nodered.service', 'enable nodered'] },
        { id: 'c4', col1: 'เข้าหน้า Editor ในเครื่องตนเอง', col2: 'Web Browser', col3: 'URL + Port เริ่มต้น', placeholder: 'กรอก URL พร้อมพอร์ต', type: 'match', anyOf: ['1880', 'localhost:1880', '127.0.0.1:1880'] }
      ],
      part22Intro: 'ทดลองต่อสาย Flow และทดสอบ Function Node ในแท็บ 2–3 แล้วบันทึกผลการทดลอง',
      part22Cols: ['การทดลองในระบบจำลอง', 'สิ่งที่สังเกต', 'ผลลัพธ์ที่บันทึกได้'],
      part22Rows: [
        { id: 'e1', col1: 'กดปุ่ม Inject ส่งค่าตัวเลขอุณหภูมิเข้า Switch Node (เกณฑ์ > 35°C)', col2: 'ข้อความถูกส่งออกไปยัง Output พอร์ตใดเมื่อ Temp = 38°C', placeholder: 'ระบุเงื่อนไขหรือสถานะแจ้งเตือน', type: 'match', anyOf: ['alert', 'เตือน', 'ร้อน', '1', 'บน', 'high', 'true', 'เกิน'] },
        { id: 'e2', col1: 'เขียนโค้ดใน Function Node แปลง °C เป็น °F', col2: 'คำสั่งท้ายสุดที่ต้องมีเพื่อให้ข้อความไหลไปโหนดถัดไป', placeholder: 'ระบุคำสั่ง JavaScript', type: 'match', anyOf: ['return msg', 'return'] },
        { id: 'e3', col1: 'แก้ไข Flow บนหน้าเว็บ Node-RED เสร็จแล้ว', col2: 'ปุ่มสีแดงมุมขวาบนที่ต้องกดเพื่อให้ Flow เริ่มทำงานจริง', placeholder: 'ระบุชื่อปุ่ม', type: 'match', anyOf: ['deploy', 'ดีพลอย'] },
        { id: 'e4', col1: 'ดูข้อมูลทั้งหมดของข้อความในแถบ Debug', col2: 'โหมดการแสดงผล Debug Node ที่เห็นทั้ง topic และ payload', placeholder: 'ระบุโหมด (msg.payload หรือ complete msg)', type: 'match', anyOf: ['complete', 'ทั้งหมด', 'msg object', 'ทั้งก้อน'] }
      ],
      part3DropdownPrompt: '3.1 เหตุใดจึงควรเลือกติดตั้ง Node.js รุ่น LTS (Long-Term Support) สำหรับเครื่องเซิร์ฟเวอร์ Node-RED และ Raspberry Pi?',
      part3DropdownOptions: [
        'เพราะเสถียร ได้รับการอัปเดตความปลอดภัยระยะยาว และเข้ากันได้ดีกับโหนดเสริม (Contrib Nodes) ในระบบนิเวศ Node-RED',
        'เพราะรุ่น LTS ไม่ต้องใช้หน่วยความจำ RAM ในการรัน',
        'เพราะรุ่น Current ไม่สามารถรันไฟล์ JavaScript ได้',
        'เพราะรุ่น LTS ใช้งานได้เฉพาะบนระบบปฏิบัติการ Windows เท่านั้น'
      ],
      part3DropdownAnswer: 'เพราะเสถียร ได้รับการอัปเดตความปลอดภัยระยะยาว และเข้ากันได้ดีกับโหนดเสริม (Contrib Nodes) ในระบบนิเวศ Node-RED',
      part3TextPrompt: '3.2 อธิบายข้อดีของแนวคิด Flow-Based Programming บน Node-RED สำหรับงาน IoT และอธิบายการทำงานของ Non-Blocking Event Loop ใน Node.js ที่ช่วยให้จัดการข้อความจากเซนเซอร์หลายตัวพร้อมกันได้',
      part3Keywords: [
        ['flow', 'ลากวาง', 'visual', 'โหนด', 'เร็ว', 'เชื่อมต่อง่าย'],
        ['msg', 'payload', 'topic', 'json'],
        ['non-blocking', 'event', 'async', 'พร้อมกัน', 'ไม่ค้าง'],
        ['raspberry', 'pi', 'systemd', '1880', 'iot', 'edge']
      ],
      part3ConceptLabels: ['ระบุจุดเด่น Flow-Based / Visual Programming', 'เชื่อมโยงโครงสร้างข้อมูล msg.payload', 'อธิบาย Event-Driven / Non-Blocking ของ Node.js', 'กล่าวถึงการนำไปใช้งานจริงบน PC/Raspberry Pi']
    },

    mqtt_nodered_dashboard: {
      unitCode: 'LAB 14',
      sheetName: 'LAB14 Lab Sheet',
      title: 'ใบงานปฏิบัติการ LAB 14: บูรณาการ MQTT + Node-RED Dashboard (Full-Stack IoT Control)',
      subtitle: 'เชื่อมโยง ESP32 ผ่าน MQTT Broker เข้าสู่ Node-RED Dashboard (Gauge, Line Chart, Control Switch) แบบสองทาง Real-Time',
      objectives: [
        'ออกแบบ Data Pipeline จาก ESP32 → MQTT Broker → Node-RED JSON Parser → Dashboard UI ได้',
        'สร้างวงจรควบคุมย้อนกลับ (Feedback Control) จากปุ่ม Switch บน Dashboard ส่งคำสั่ง MQTT กลับไปคุม Relay ESP32',
        'จัดกลุ่ม Layout ของ Dashboard (Tab / Group) และจัดการรูปแบบ JSON Payload ให้ถูกต้อง'
      ],
      part1: [
        {
          id: 'p1_q1',
          prompt: '1.1 พาธ URL เริ่มต้นสำหรับเปิดหน้าเว็บแสดงผล Node-RED Dashboard (`node-red-dashboard`) คือพาธใด?',
          options: ['http://<ip>:1880/ui', 'http://<ip>:1880/admin', 'http://<ip>:1883/ui', 'http://<ip>:5432/dashboard'],
          answer: 'http://<ip>:1880/ui'
        },
        {
          id: 'p1_q2',
          prompt: '1.2 เมื่อโหนด `mqtt in` รับข้อความ JSON String เช่น `{"temp":29.5,"hum":65}` เข้ามา ควรต่อเข้าโหนดใดเพื่อแปลงเป็น JavaScript Object ก่อนดึงค่า `msg.payload.temp`?',
          options: ['json node (หรือตั้งค่า Output เป็น parsed JSON object)', 'delay node', 'exec node', 'split node'],
          answer: 'json node (หรือตั้งค่า Output เป็น parsed JSON object)'
        }
      ],
      part21Intro: 'ออกแบบเส้นทางข้อมูล (Topic & Payload Mapping) ในระบบบูรณาการ LAB 12 + LAB 13',
      part21Cols: ['องค์ประกอบในระบบ', 'ทิศทางข้อมูล', 'โหนด / นิพจน์ที่ใช้', 'คำตอบของคุณ'],
      part21Rows: [
        { id: 'c1', col1: 'รับข้อมูลเซนเซอร์จาก Broker', col2: 'Broker → Node-RED', col3: 'ชื่อโหนด MQTT ที่ใช้รับ', placeholder: 'ระบุชื่อโหนด (mqtt ...)', type: 'match', anyOf: ['mqtt in', 'mqtt-in'] },
        { id: 'c2', col1: 'ส่งคำสั่งเปิด/ปิดรีเลย์กลับ ESP32', col2: 'Node-RED → Broker', col3: 'ชื่อโหนด MQTT ที่ใช้ส่ง', placeholder: 'ระบุชื่อโหนด (mqtt ...)', type: 'match', anyOf: ['mqtt out', 'mqtt-out'] },
        { id: 'c3', col1: 'ดึงค่า temp จาก Object JSON', col2: 'Function / Change Node', col3: 'นิพจน์เข้าถึงค่า temp', placeholder: 'ระบุนิพจน์ msg.payload...', type: 'match', anyOf: ['msg.payload.temp', 'payload.temp'] },
        { id: 'c4', col1: 'แสดงกราฟแนวโน้มย้อนหลัง', col2: 'Node-RED Dashboard', col3: 'ชื่อ UI Node ที่ใช้พล็อตกราฟ', placeholder: 'ระบุชื่อ UI Node', type: 'match', anyOf: ['chart', 'ui_chart', 'line chart'] }
      ],
      part22Intro: 'ทดลองจำลอง End-to-End Flow และ Dashboard ในแท็บ 2–3 แล้วบันทึกผล',
      part22Cols: ['การทดลองในระบบจำลอง', 'สิ่งที่สังเกต', 'ผลลัพธ์ที่บันทึกได้'],
      part22Rows: [
        { id: 'e1', col1: 'ESP32 Publish ค่าอุณหภูมิและแสงมายัง Broker', col2: 'วิดเจ็ต Dashboard ที่อัปเดตตามทันที', placeholder: 'ระบุชื่อวิดเจ็ตที่เปลี่ยนแปลง', type: 'match', anyOf: ['gauge', 'chart', 'เกจ', 'กราฟ', 'ตัวเลข', 'dashboard'] },
        { id: 'e2', col1: 'กดสลับปุ่ม Relay Switch บนหน้า Dashboard', col2: 'Topic ควบคุมที่ส่งกลับไปยัง ESP32', placeholder: 'ระบุประเภทคำสั่งหรือทิศทาง', type: 'match', anyOf: ['cmd', 'relay', 'control', 'ควบคุม', 'on', 'off', 'mqtt out'] },
        { id: 'e3', col1: 'อุณหภูมิสูงเกินค่า Threshold ที่ตั้งไว้ใน Flow', col2: 'การทำงานของระบบแจ้งเตือน (Notification / Auto Fan)', placeholder: 'ระบุเหตุการณ์ที่เกิดขึ้น', type: 'match', anyOf: ['alert', 'เตือน', 'เปิด', 'on', 'พัดลม', 'แจ้งเตือน', 'toast'] },
        { id: 'e4', col1: 'หากส่ง JSON String ตรงเข้า ui_gauge โดยไม่ Parse ก่อน', col2: 'ผลลัพธ์บนหน้าปัด Gauge', placeholder: 'ระบุปัญหาที่เกิดขึ้น', type: 'match', anyOf: ['ไม่อัปเดต', 'nan', '0', 'ไม่แสดง', 'ผิดพลาด', 'error', 'ค้าง'] }
      ],
      part3DropdownPrompt: '3.1 เหตุใดจึงควรแยก Topic ระหว่างข้อมูลเซนเซอร์ (เช่น `lab14/esp32/telemetry`) กับ Topic คำสั่งควบคุม (เช่น `lab14/esp32/cmd/relay`)?',
      part3DropdownOptions: [
        'เพื่อป้องกันการเกิด Message Loop (ส่งวนซ้ำไม่รู้จบ) และแยกสิทธิ์/ตรรกะการประมวลผลได้ชัดเจน',
        'เพราะ MQTT Broker อนุญาตให้สร้างได้เพียง 2 Topic เท่านั้น',
        'เพราะ ESP32 ไม่สามารถรับและส่งข้อมูลบน Broker เดียวกันได้',
        'เพื่อลดขนาดแรงดันไฟฟ้าของรีเลย์'
      ],
      part3DropdownAnswer: 'เพื่อป้องกันการเกิด Message Loop (ส่งวนซ้ำไม่รู้จบ) และแยกสิทธิ์/ตรรกะการประมวลผลได้ชัดเจน',
      part3TextPrompt: '3.2 อธิบายสถาปัตยกรรม Full-Stack IoT ที่บูรณาการ ESP32 + MQTT Broker + Node-RED Dashboard ตั้งแต่ระดับฮาร์ดแวร์จนถึงหน้าจอผู้ใช้ พร้อมแนวทางป้องกันการแสดงผลสถานะไม่ตรงกัน (State Sync) เมื่อเปิดหน้า Dashboard หลายเครื่องพร้อมกัน',
      part3Keywords: [
        ['esp32', 'เซนเซอร์', 'publish', 'json'],
        ['broker', 'mqtt', 'topic', 'subscribe'],
        ['node-red', 'parse', 'dashboard', 'gauge', 'chart', 'ui'],
        ['retain', 'state', 'sync', 'สถานะ', 'ตรงกัน', 'loop']
      ],
      part3ConceptLabels: ['อธิบายฝั่ง ESP32 ส่ง JSON Telemetry', 'อธิบายบทบาท MQTT Broker และ Topic', 'อธิบายการ Parse และแสดงผลบน Node-RED Dashboard', 'กล่าวถึงการ Sync สถานะ (Retain / Feedback Topic)']
    },

    postgresql_nodered_logger: {
      unitCode: 'LAB 15',
      sheetName: 'LAB15 Lab Sheet',
      title: 'ใบงานปฏิบัติการ LAB 15: Data Logging Server ด้วย PostgreSQL (Docker) + Node-RED',
      subtitle: 'ติดตั้งฐานข้อมูล PostgreSQL ใน Container, ออกแบบตาราง Time-Series และบันทึกข้อมูลจาก Node-RED ด้วย Parameterized SQL',
      objectives: [
        'รัน PostgreSQL Server ด้วย Docker Container พร้อมผูก Persistent Volume ป้องกันข้อมูลหายได้',
        'ออกแบบตาราง `sensor_logs` และเขียนคำสั่ง SQL (`CREATE TABLE`, `INSERT`, `SELECT`) ได้ถูกต้อง',
        'เชื่อมต่อ Node-RED เข้ากับ PostgreSQL โดยใช้ Parameterized Query (`$1, $2`) ป้องกัน SQL Injection'
      ],
      part1: [
        {
          id: 'p1_q1',
          prompt: '1.1 พอร์ต TCP มาตรฐานของฐานข้อมูล PostgreSQL คือหมายเลขใด?',
          options: ['Port 3306', 'Port 5432', 'Port 1880', 'Port 27017'],
          answer: 'Port 5432'
        },
        {
          id: 'p1_q2',
          prompt: '1.2 เหตุใดในการรัน PostgreSQL Container จึงต้องกำหนด Docker Volume ผูกกับโฟลเดอร์ `/var/lib/postgresql/data`?',
          options: [
            'เพื่อให้ข้อมูลในฐานข้อมูลยังคงอยู่ถาวร แม้จะหยุด ลบ หรืออัปเกรด Container',
            'เพื่อเปลี่ยนพอร์ตของฐานข้อมูลเป็นพอร์ต 80',
            'เพื่อให้ PostgreSQL ไม่ต้องใช้รหัสผ่านในการล็อกอิน',
            'เพื่อลดขนาดของคำสั่ง SQL'
          ],
          answer: 'เพื่อให้ข้อมูลในฐานข้อมูลยังคงอยู่ถาวร แม้จะหยุด ลบ หรืออัปเกรด Container'
        }
      ],
      part21Intro: 'ระบุคำสั่ง SQL และโครงสร้างฐานข้อมูลสำหรับระบบ Data Logger',
      part21Cols: ['งานฐานข้อมูล', 'รายละเอียด', 'คำสั่ง / ชนิดข้อมูลที่ต้องระบุ', 'คำตอบของคุณ'],
      part21Rows: [
        { id: 'c1', col1: 'Primary Key รันเลขอัตโนมัติ', col2: 'คอลัมน์ id ใน PostgreSQL', col3: 'ชนิดข้อมูล (Data Type)', placeholder: 'ระบุ Data Type', type: 'match', anyOf: ['serial', 'bigserial', 'identity'] },
        { id: 'c2', col1: 'เก็บเวลาพร้อม Timezone', col2: 'คอลัมน์ created_at', col3: 'ชนิดข้อมูลเวลาของ PostgreSQL', placeholder: 'ระบุชนิดข้อมูลเวลา', type: 'match', anyOf: ['timestamptz', 'timestamp'] },
        { id: 'c3', col1: 'Placeholder ป้องกัน SQL Injection', col2: 'พารามิเตอร์ลำดับที่ 1 ใน PostgreSQL', col3: 'สัญลักษณ์ Placeholder', placeholder: 'ระบุสัญลักษณ์พารามิเตอร์', type: 'match', anyOf: ['$1'] },
        { id: 'c4', col1: 'ดึงข้อมูลล่าสุด 10 แถว', col2: 'จัดเรียงเวลาจากใหม่ไปเก่า', col3: 'คำสั่งเรียงลำดับจากมากไปน้อย', placeholder: 'ระบุคีย์เวิร์ด SQL', type: 'match', anyOf: ['order by', 'desc', 'limit 10'] }
      ],
      part22Intro: 'ทดลองส่งข้อมูลผ่าน Pipeline Node-RED → PostgreSQL และรัน Query ในแท็บ 2–3 แล้วบันทึกผล',
      part22Cols: ['การทดลองในระบบจำลอง', 'จุดสังเกต', 'ผลลัพธ์ที่บันทึกได้'],
      part22Rows: [
        { id: 'e1', col1: 'จำลองรับข้อความ MQTT แล้วเขียนลงตาราง sensor_logs', col2: 'คำสั่ง SQL DML ที่ใช้เพิ่มแถวข้อมูลใหม่', placeholder: 'ระบุคำสั่ง SQL (1–2 คำ)', type: 'match', anyOf: ['insert', 'insert into'] },
        { id: 'e2', col1: 'ทดสอบดึงค่าเฉลี่ยอุณหภูมิจากข้อมูลทั้งหมด', col2: 'ฟังก์ชัน Aggregate ใน SQL ที่ใช้หาค่าเฉลี่ย', placeholder: 'ระบุชื่อฟังก์ชัน SQL', type: 'match', anyOf: ['avg', 'avg('] },
        { id: 'e3', col1: 'ทดสอบสร้าง Index บนคอลัมน์ created_at', col2: 'ผลต่อความเร็วในการค้นหาข้อมูลย้อนหลังจำนวนมาก', placeholder: 'ระบุผลลัพธ์ (เร็วขึ้น/ช้าลง)', type: 'match', anyOf: ['เร็ว', 'ไว', 'ลดเวลา', 'fast', 'faster', 'ดีขึ้น'] },
        { id: 'e4', col1: 'กำหนด Environment Variable รหัสผ่านใน Docker Compose', col2: 'ชื่อตัวแปรสภาพแวดล้อมของ Official Postgres Image', placeholder: 'ระบุชื่อตัวแปร POSTGRES_...', type: 'match', anyOf: ['postgres_password'] }
      ],
      part3DropdownPrompt: '3.1 การใช้ Parameterized Query (`INSERT INTO sensor_logs VALUES ($1, $2)` พร้อมส่ง Array ของค่า) มีประโยชน์หลักอย่างไร?',
      part3DropdownOptions: [
        'ป้องกันช่องโหว่ SQL Injection และช่วยให้ PostgreSQL แยกโครงสร้างคำสั่งออกจากข้อมูลได้ปลอดภัย',
        'ทำให้ฐานข้อมูลไม่ต้องใช้พื้นที่ดิสก์',
        'ทำให้สามารถเชื่อมต่อฐานข้อมูลได้โดยไม่ต้องใช้พอร์ต 5432',
        'เปลี่ยนฐานข้อมูล PostgreSQL ให้กลายเป็นไฟล์ Excel อัตโนมัติ'
      ],
      part3DropdownAnswer: 'ป้องกันช่องโหว่ SQL Injection และช่วยให้ PostgreSQL แยกโครงสร้างคำสั่งออกจากข้อมูลได้ปลอดภัย',
      part3TextPrompt: '3.2 อธิบายกระบวนการสร้างระบบ IoT Data Logger ตั้งแต่การรัน PostgreSQL ด้วย Docker Compose (Volume/Port/Env) ไปจนถึงการให้ Node-RED รับข้อมูล MQTT แล้วบันทึกลงฐานข้อมูลอย่างปลอดภัยและรองรับข้อมูลขนาดใหญ่',
      part3Keywords: [
        ['docker', 'container', 'volume', '5432', 'ถาวร', 'ไม่หาย'],
        ['table', 'insert', 'select', 'sql', 'schema', 'timestamp'],
        ['$1', 'parameter', 'injection', 'ปลอดภัย'],
        ['index', 'node-red', 'mqtt', 'query', 'ย้อนหลัง']
      ],
      part3ConceptLabels: ['อธิบายการรัน PostgreSQL Container + Volume', 'อธิบายโครงสร้างตารางและคำสั่ง SQL', 'อธิบายความปลอดภัยด้วย Parameterized Query', 'เชื่อมโยง Node-RED/MQTT และการคิวรีข้อมูลย้อนหลัง']
    },

    docker_foundation: {
      unitCode: 'LAB 15.1',
      sheetName: 'LAB15.1 Lab Sheet',
      title: 'ใบงานปฏิบัติการ LAB 15.1: พื้นฐาน Docker Engine, Container, Volume และ Docker Compose',
      subtitle: 'ปูพื้นฐานการติดตั้ง Docker Official APT Repo, ความต่างระหว่าง Image กับ Container, Port Mapping และ Multi-Container Stack',
      objectives: [
        'แยกแยะความแตกต่างระหว่าง Virtual Machine (VM) กับ Docker Container และระหว่าง Image กับ Container ได้',
        'เข้าใจขั้นตอนการติดตั้ง Docker Engine บน Linux (GPG Key + Official APT Repo + User Group) ได้',
        'ใช้งานคำสั่ง Docker CLI พื้นฐาน (`run`, `ps`, `logs`, `exec`, `compose up -d`) และ Port/Volume Mapping ได้ถูกต้อง'
      ],
      part1: [
        {
          id: 'p1_q1',
          prompt: '1.1 ข้อใดอธิบายความแตกต่างระหว่าง Docker Image กับ Docker Container ได้ถูกต้องที่สุด?',
          options: [
            'Image คือแม่แบบอ่านอย่างเดียว (Blueprint) ส่วน Container คือตัวโปรแกรมที่กำลังทำงานจริงซึ่งสร้างจาก Image',
            'Container มีขนาดใหญ่กว่า VM เสมอเพราะต้องจำลองระบบปฏิบัติการใหม่ทั้งชุด',
            'Image คือไฟล์รูปภาพ PNG ส่วน Container คือโฟลเดอร์เก็บโค้ด',
            '1 Image สามารถสร้าง Container ได้เพียง 1 ตัวเท่านั้น'
          ],
          answer: 'Image คือแม่แบบอ่านอย่างเดียว (Blueprint) ส่วน Container คือตัวโปรแกรมที่กำลังทำงานจริงซึ่งสร้างจาก Image'
        },
        {
          id: 'p1_q2',
          prompt: '1.2 ในคำสั่ง `docker run -d -p 8080:80 nginx` ตัวเลข `8080` และ `80` หมายถึงอะไร?',
          options: [
            '8080 คือพอร์ตเครื่อง Host ของเรา, 80 คือพอร์ตภายใน Container',
            '8080 คือพอร์ตภายใน Container, 80 คือพอร์ตเครื่อง Host',
            '8080 คือขนาด RAM (MB), 80 คือจำนวน CPU',
            '8080 คือรหัสผ่าน, 80 คือหมายเลขเวอร์ชัน'
          ],
          answer: '8080 คือพอร์ตเครื่อง Host ของเรา, 80 คือพอร์ตภายใน Container'
        }
      ],
      part21Intro: 'ระบุคำสั่ง Docker CLI และพารามิเตอร์มาตรฐานสำหรับผู้เริ่มต้น',
      part21Cols: ['ภารกิจที่ต้องการทำ', 'รายละเอียด', 'คำสั่ง / Flag ที่ต้องระบุ', 'คำตอบของคุณ'],
      part21Rows: [
        { id: 'c1', col1: 'รัน Container แบบเบื้องหลัง', col2: 'Detached Mode (คืน Terminal ทันที)', col3: 'Flag ของ docker run', placeholder: 'ระบุ Flag (ขึ้นต้นด้วย -)', type: 'match', anyOf: ['-d', '--detach'] },
        { id: 'c2', col1: 'ดูรายการ Container ทั้งหมด', col2: 'รวมทั้งที่กำลังรันและที่หยุดทำงานแล้ว', col3: 'คำสั่ง Docker CLI', placeholder: 'กรอกคำสั่ง docker ...', type: 'match', anyOf: ['docker ps -a', 'ps -a'] },
        { id: 'c3', col1: 'ผูกพื้นที่เก็บข้อมูลถาวร', col2: 'Mounting Volume เข้า Container', col3: 'Flag ของ docker run', placeholder: 'ระบุ Flag (ขึ้นต้นด้วย -)', type: 'match', anyOf: ['-v', '--volume', '--mount'] },
        { id: 'c4', col1: 'เปิดระบบทั้งหมดใน docker-compose.yml', col2: 'สตาร์ททุก Service แบบเบื้องหลัง', col3: 'คำสั่ง Docker Compose', placeholder: 'กรอกคำสั่ง docker compose ...', type: 'match', anyOf: ['docker compose up -d', 'docker-compose up -d', 'compose up -d'] }
      ],
      part22Intro: 'ทดลองรันคำสั่งในแท็บ 2 (Docker CLI Sandbox) และแท็บ 3 (Container Lifecycle / Compose) แล้วบันทึกผล',
      part22Cols: ['การทดลองในระบบจำลอง', 'จุดสังเกต', 'ผลลัพธ์ที่บันทึกได้'],
      part22Rows: [
        { id: 'e1', col1: 'รันสคริปต์ install_docker_all_in_one.sh บน Ubuntu/RPi', col2: 'เหตุผลที่ต้องเพิ่มผู้ใช้เข้ากลุ่ม docker (`usermod -aG docker`)', placeholder: 'ระบุประโยชน์ที่ได้รับ', type: 'match', anyOf: ['sudo', 'ไม่ต้องพิมพ์ sudo', 'สิทธิ์', 'permission'] },
        { id: 'e2', col1: 'ทดสอบเปิดดูข้อความ Log ภายใน Container ชื่อ pg_iot', col2: 'คำสั่งที่ใช้ดู Log', placeholder: 'กรอกคำสั่งดู log', type: 'match', anyOf: ['docker logs', 'logs pg_iot', 'logs'] },
        { id: 'e3', col1: 'ทดสอบหยุดและลบ Container ที่ไม่ได้ผูก Volume', col2: 'ชะตากรรมของข้อมูลที่สร้างขึ้นภายใน Container นั้น', placeholder: 'ระบุว่าข้อมูลอยู่หรือหายไป', type: 'match', anyOf: ['หาย', 'ลบ', 'สูญหาย', 'lost', 'deleted', 'ไม่เหลือ'] },
        { id: 'e4', col1: 'ทดสอบความต่างการใช้ทรัพยากร Docker vs VM', col2: 'ส่วนประกอบที่ Container ใช้ร่วมกับเครื่อง Host ทำให้บูตเร็วในระดับวินาที', placeholder: 'ระบุชื่อแกนกลาง OS', type: 'match', anyOf: ['kernel', 'เคอร์เนล', 'os kernel', 'linux kernel'] }
      ],
      part3DropdownPrompt: '3.1 เหตุใดการติดตั้ง Docker บน Linux จึงควรเพิ่ม Official GPG Key และ Docker APT Repository แทนการใช้แพ็กเกจเก่าที่ติดมากับ OS?',
      part3DropdownOptions: [
        'เพื่อยืนยันความถูกต้องปลอดภัยของแพ็กเกจ ได้ Docker Engine รุ่นใหม่ล่าสุด และรองรับปลั๊กอิน docker compose v2 ครบถ้วน',
        'เพราะแพ็กเกจ Official ทำให้ไม่ต้องเชื่อมต่ออินเทอร์เน็ตอีกต่อไป',
        'เพื่อเปลี่ยนระบบปฏิบัติการ Linux ให้กลายเป็น Windows',
        'เพราะ GPG Key ใช้แทนรหัสผ่านฐานข้อมูล PostgreSQL'
      ],
      part3DropdownAnswer: 'เพื่อยืนยันความถูกต้องปลอดภัยของแพ็กเกจ ได้ Docker Engine รุ่นใหม่ล่าสุด และรองรับปลั๊กอิน docker compose v2 ครบถ้วน',
      part3TextPrompt: '3.2 อธิบายข้อดีของการใช้ Docker และ Docker Compose ในการติดตั้งระบบ IoT Server (เช่น Mosquitto + Node-RED + PostgreSQL) เมื่อเทียบกับการติดตั้งทีละโปรแกรมลงบนเครื่องโดยตรง',
      part3Keywords: [
        ['แยก', 'isolate', 'dependency', 'ไม่ตีกัน', 'สภาพแวดล้อม'],
        ['compose', 'yml', 'yaml', 'คำสั่งเดียว', 'หลายบริการ', 'stack'],
        ['ย้าย', 'portable', 'ทำซ้ำ', 'pc', 'raspberry', 'เหมือนกัน'],
        ['volume', 'port', 'ลบ', 'clean', 'เร็ว', 'เบา']
      ],
      part3ConceptLabels: ['กล่าวถึงการแยกสภาพแวดล้อม (Isolation/No dependency conflict)', 'อธิบายข้อดีของ Docker Compose (จัดการหลายบริการในไฟล์เดียว)', 'กล่าวถึงความสะดวกในการย้ายเครื่อง/ทำซ้ำ (Portability)', 'กล่าวถึง Volume/Port หรือความรวดเร็วในการติดตั้งและลบ']
    },

    esp32_captive_portal: {
      unitCode: 'LAB 16',
      sheetName: 'LAB16 Lab Sheet',
      title: 'ใบงานปฏิบัติการ LAB 16: ESP32 Captive Portal, Wi-Fi Web UI Config & IPST-WiFi OLED Debug',
      subtitle: 'วิเคราะห์กลไก DNS Hijack (UDP :53), HTTP 302 Auto-Redirect, การจัดเก็บ NVS Flash (`Preferences`) และขาบอร์ด IPST-WiFi',
      objectives: [
        'เข้าใจหลักการทำงานของ SoftAP + DNS Wildcard Hijack และ OS Captive Probe URLs',
        'บันทึกและล้างค่า SSID/Password ในหน่วยความจำถาวร NVS Flash (`Preferences.h`) ได้',
        'ประยุกต์ใช้ขาฮาร์ดแวร์มาตรฐาน IPST-WiFi (`LED=GPIO 18`, `SW1=GPIO 0`, `OLED=GPIO 21/22`) เพื่อดีบักสถานะ Wi-Fi'
      ],
      part1: [
        { id: 'p1_q1', prompt: '1.1 พอร์ต UDP มาตรฐานที่ใช้ทำ DNS Server สำหรับ Captive Portal Hijack คือหมายเลขใด?', options: ['UDP Port 53', 'TCP Port 80', 'TCP Port 1883', 'UDP Port 8086'], answer: 'UDP Port 53' },
        { id: 'p1_q2', prompt: '1.2 ไลบรารีมาตรฐานของ ESP32 สำหรับบันทึกชื่อ Wi-Fi และรหัสผ่านลง Flash ไม่หายเมื่อไฟดับคือข้อใด?', options: ['Preferences.h (NVS Flash)', 'Servo.h', 'SPI.h', 'OneWire.h'], answer: 'Preferences.h (NVS Flash)' }
      ],
      part21Intro: 'ระบุพารามิเตอร์มาตรฐานของระบบ Captive Portal และผังขาบอร์ด IPST-WiFi (ESP32)',
      part21Cols: ['รายการวิเคราะห์', 'รายละเอียด', 'ค่าที่ต้องระบุ', 'คำตอบของคุณ'],
      part21Rows: [
        { id: 'c1', col1: 'IP เริ่มต้น SoftAP', col2: 'แอดเดรสที่ DNS ชี้กลับมาทุกโดเมน', col3: 'หมายเลข IPv4', placeholder: 'กรอกหมายเลข IPv4', type: 'match', anyOf: ['192.168.4.1'] },
        { id: 'c2', col1: 'HTTP Redirect Code', col2: 'รหัสสถานะสั่งเบราว์เซอร์เด้งหน้าตั้งค่า', col3: 'ตัวเลข 3 หลัก', placeholder: 'กรอกรหัสสถานะ HTTP', type: 'num', target: 302, tol: 0.1 },
        { id: 'c3', col1: 'IPST-WiFi Status LED', col2: 'ขาแสดงสถานะ AP/STA บนบอร์ด IPST-WiFi', col3: 'หมายเลข GPIO', placeholder: 'กรอกหมายเลข GPIO', type: 'num', target: 18, tol: 0.1 },
        { id: 'c4', col1: 'IPST-WiFi Reset Button', col2: 'ปุ่ม SW1/BOOT สำหรับล้างค่า NVS', col3: 'หมายเลข GPIO', placeholder: 'กรอกหมายเลข GPIO', type: 'num', target: 0, tol: 0.1 }
      ],
      part22Intro: 'ทดลองจำลอง Captive Portal UI, จอ OLED และปุ่ม SW1 ในแท็บ 2–3 แล้วบันทึกผล',
      part22Cols: ['การทดลองในระบบจำลอง', 'สิ่งที่สังเกต', 'ผลลัพธ์ที่บันทึกได้'],
      part22Rows: [
        { id: 'e1', col1: 'บันทึก SSID/Password แล้วกดจำลองไฟดับ/รีบูต', col2: 'ESP32 เชื่อมต่อ Wi-Fi เดิมได้ทันทีหรือไม่', placeholder: 'ระบุผลลัพธ์หลังรีบูต', type: 'match', anyOf: ['ได้', 'เชื่อม', 'sta', 'nvs', 'ไม่หาย', 'จำ'] },
        { id: 'e2', col1: 'กดปุ่ม SW1 (GPIO 0) ค้างเพื่อล้างค่า NVS', col2: 'โหมดที่ ESP32 กลับเข้าไปทำงาน', placeholder: 'ระบุโหมด (AP หรือ STA)', type: 'match', anyOf: ['ap', 'softap', 'portal', '192.168.4.1'] },
        { id: 'e3', col1: 'สังเกตไฟ LED GPIO 18 เมื่อเชื่อมต่อ STA สำเร็จ', col2: 'ลักษณะการติดของไฟ LED', placeholder: 'ระบุลักษณะไฟ (ติดค้าง/กระพริบ)', type: 'match', anyOf: ['ติดค้าง', 'ติด', 'on', 'high', 'solid', '1'] },
        { id: 'e4', col1: 'สังเกต URL ที่ Android ยิงตรวจสอบ Captive Portal', col2: 'พาธ URL ทดสอบของ Android', placeholder: 'ระบุพาธ URL', type: 'match', anyOf: ['generate_204', '204'] }
      ],
      part3DropdownPrompt: '3.1 เหตุใดอุปกรณ์ IoT เชิงพาณิชย์จึงต้องใช้ Captive Portal ร่วมกับ NVS Flash แทนการเขียน SSID/Password ไว้ในโค้ดโดยตรง?',
      part3DropdownOptions: [
        'ผู้ใช้ปลายทางสามารถเปลี่ยนเครือข่าย Wi-Fi ใหม่ได้ทันทีผ่านมือถือโดยไม่ต้องมีคอมพิวเตอร์หรือแฟลชโค้ดใหม่ และค่าไม่หายเมื่อไฟดับ',
        'เพื่อทำให้ ESP32 สามารถเชื่อมต่อย่านความถี่ 5 GHz ได้',
        'เพื่อลดจำนวนขา I2C ของจอ OLED ลงเหลือ 1 ขา',
        'เพราะ Arduino IDE ไม่อนุญาตให้พิมพ์รหัสผ่าน Wi-Fi ในโค้ด'
      ],
      part3DropdownAnswer: 'ผู้ใช้ปลายทางสามารถเปลี่ยนเครือข่าย Wi-Fi ใหม่ได้ทันทีผ่านมือถือโดยไม่ต้องมีคอมพิวเตอร์หรือแฟลชโค้ดใหม่ และค่าไม่หายเมื่อไฟดับ',
      part3TextPrompt: '3.2 อธิบายขั้นตอนการทำงานทั้งหมดตั้งแต่เปิดเครื่อง ESP32 → ตรวจ NVS → เปิด SoftAP + DNS Hijack → บันทึกค่า → รีบูตเข้าโหมด STA พร้อมวิธีแก้กรณีเปลี่ยนเราเตอร์ใหม่ด้วยปุ่ม SW1 (GPIO 0)',
      part3Keywords: [
        ['dns', '53', 'hijack', '302', 'redirect', 'captive'],
        ['nvs', 'preferences', 'flash', 'ไม่หาย', 'ถาวร'],
        ['ap', '192.168.4.1', 'sta', 'restart', 'รีบูต'],
        ['gpio 0', 'sw1', 'boot', 'clear', 'ล้างค่า', 'reset']
      ],
      part3ConceptLabels: ['อธิบายกลไก DNS :53 / HTTP 302 Redirect', 'อธิบายการจัดเก็บถาวรใน NVS Flash (Preferences)', 'อธิบายการสลับโหมด AP → STA หลังบันทึกค่า', 'อธิบายการล้างค่า Wi-Fi ด้วยปุ่ม SW1 (GPIO 0)']
    },

    influxdb_grafana_iot: {
      unitCode: 'LAB 17',
      sheetName: 'LAB17 Lab Sheet',
      title: 'ใบงานปฏิบัติการ LAB 17: Time-Series Database (InfluxDB v2) & Grafana Dashboard',
      subtitle: 'วิเคราะห์โครงสร้าง Line Protocol (Measurement/Tag/Field), Retention Policy, ภาษาคิวรี Flux และ Grafana Alerting',
      objectives: [
        'ติดตั้งและรัน InfluxDB v2 + Grafana Stack ด้วย Docker Compose พร้อม Volume ถาวรได้',
        'ออกแบบข้อมูลแบบ Time-Series ด้วย InfluxDB Line Protocol (แยก Tag กับ Field อย่างเหมาะสม)',
        'เขียนคิวรี Flux (`range`, `filter`, `aggregateWindow`) และสร้างแผงกราฟ/แจ้งเตือนบน Grafana ได้'
      ],
      part1: [
        { id: 'p1_q1', prompt: '1.1 พอร์ต TCP มาตรฐานของ InfluxDB v2 API และหน้าเว็บ UI คือหมายเลขใด?', options: ['Port 8086', 'Port 5432', 'Port 1883', 'Port 3306'], answer: 'Port 8086' },
        { id: 'p1_q2', prompt: '1.2 ภาษาคิวรีสมัยใหม่ของ InfluxDB v2 ที่ใช้ตัวดำเนินการท่อส่ง `|>` (Pipe-Forward) คือภาษาใด?', options: ['Flux', 'HTML', 'YAML', 'C++'], answer: 'Flux' }
      ],
      part21Intro: 'ระบุองค์ประกอบของ InfluxDB Line Protocol, Retention Policy และ Docker Port Mapping',
      part21Cols: ['หัวข้อวิเคราะห์', 'รายละเอียด', 'ค่าที่ต้องระบุ', 'คำตอบของคุณ'],
      part21Rows: [
        { id: 'c1', col1: 'Line Protocol: environment,zone=z1 temp=29.5', col2: 'ชื่อ Measurement', col3: 'ระบุชื่อ Measurement', placeholder: 'กรอกชื่อ Measurement', type: 'match', anyOf: ['environment'] },
        { id: 'c2', col1: 'Line Protocol: environment,zone=z1 temp=29.5', col2: 'ส่วนที่ถูกทำ Index เพื่อกรองข้อมูลเร็ว', col3: 'Tag หรือ Field', placeholder: 'ระบุ Tag หรือ Field', type: 'match', anyOf: ['tag', 'zone=z1', 'zone'] },
        { id: 'c3', col1: 'Grafana Default Container Port', col2: 'พอร์ตมาตรฐานภายใน Container ของ Grafana', col3: 'หมายเลขพอร์ต', placeholder: 'กรอกหมายเลขพอร์ต', type: 'num', target: 3000, tol: 0.1 },
        { id: 'c4', col1: 'Retention Policy = 30d', col2: 'ระยะเวลาเก็บข้อมูลก่อนลบอัตโนมัติ', col3: 'จำนวนวัน', placeholder: 'กรอกจำนวนวัน', type: 'num', target: 30, tol: 0.1 }
      ],
      part22Intro: 'ทดลองปรับสไลเดอร์ Telemetry, เกณฑ์ Alert และรัน Flux Query ในแท็บ 2–3 แล้วบันทึกผล',
      part22Cols: ['การทดลองในระบบจำลอง', 'สิ่งที่สังเกต', 'ผลลัพธ์ที่บันทึกได้'],
      part22Rows: [
        { id: 'e1', col1: 'ปรับอุณหภูมิให้สูงกว่าเกณฑ์ Alert Threshold', col2: 'สถานะการแจ้งเตือน (NORMAL / ALERT)', placeholder: 'ระบุสถานะที่ปรากฏ', type: 'match', anyOf: ['alert', 'เตือน', 'แดง', 'เกิน'] },
        { id: 'e2', col1: 'รัน Flux Query ที่มีฟังก์ชัน aggregateWindow(..., fn: mean)', col2: 'ค่าสถิติที่ระบบคำนวณได้', placeholder: 'ระบุชนิดค่าสถิติ (เช่น ค่าเฉลี่ย/สูงสุด)', type: 'match', anyOf: ['mean', 'เฉลี่ย', 'average', 'ค่าเฉลี่ย'] },
        { id: 'e3', col1: 'เชื่อมต่อ Grafana กับ InfluxDB v2', col2: 'ข้อมูลยืนยันตัวตนที่ใช้แทนรหัสผ่านธรรมดา', placeholder: 'ระบุชื่อคีย์ยืนยันตัวตน', type: 'match', anyOf: ['token', 'api token', 'โทเค็น'] },
        { id: 'e4', col1: 'ติดตั้งโหนดเชื่อมต่อ InfluxDB ใน Node-RED', col2: 'ชื่อโหนดที่ใช้ส่งข้อมูลออกไปยัง InfluxDB', placeholder: 'ระบุชื่อโหนด (influxdb ...)', type: 'match', anyOf: ['influxdb out', 'influxdb', 'contrib-influxdb'] }
      ],
      part3DropdownPrompt: '3.1 เหตุใดงาน IoT ที่เก็บค่าเซนเซอร์ทุกวินาทีจำนวนมหาศาลจึงนิยมใช้ Time-Series Database (InfluxDB) ร่วมกับ Grafana?',
      part3DropdownOptions: [
        'เขียนข้อมูลตามเวลาได้เร็วสูง บีบอัดพื้นที่ได้ดี มี Retention Policy ลบข้อมูลเก่าอัตโนมัติ และ Grafana พล็อตกราฟ+แจ้งเตือนได้ทันที',
        'เพราะ InfluxDB ไม่ต้องใช้พื้นที่ดิสก์และไม่ต้องมี Timestamp',
        'เพราะ Grafana สามารถคอมไพล์โค้ด ESP32 แทน PlatformIO ได้',
        'เพราะ InfluxDB ใช้งานได้เฉพาะบนระบบปฏิบัติการ Windows เท่านั้น'
      ],
      part3DropdownAnswer: 'เขียนข้อมูลตามเวลาได้เร็วสูง บีบอัดพื้นที่ได้ดี มี Retention Policy ลบข้อมูลเก่าอัตโนมัติ และ Grafana พล็อตกราฟ+แจ้งเตือนได้ทันที',
      part3TextPrompt: '3.2 อธิบายโครงสร้างข้อมูลของ InfluxDB (Bucket, Measurement, Tag, Field) และเปรียบเทียบแนวทางการเลือกใช้ PostgreSQL (LAB 15) กับ InfluxDB + Grafana (LAB 17) ในงาน IoT จริง',
      part3Keywords: [
        ['bucket', 'measurement', 'retention', '30d', 'เวลา'],
        ['tag', 'index', 'field', 'ตัวเลข', 'line protocol'],
        ['flux', 'grafana', 'dashboard', 'alert', 'กราฟ'],
        ['postgresql', 'sql', 'relational', 'time-series', 'tsdb']
      ],
      part3ConceptLabels: ['อธิบาย Bucket / Measurement / Retention Policy', 'แยกความแตกต่างระหว่าง Tag (Indexed) กับ Field', 'อธิบายบทบาทของ Flux Query และ Grafana Alerting', 'เปรียบเทียบจุดเด่น PostgreSQL vs InfluxDB']
    }
  };

  // ============================================================================
  // HELPER FUNCTIONS
  // ============================================================================
  function detectUnitId() {
    const root = document.getElementById('labsheet-root');
    if (root && root.dataset.unitId && LABSHEET_CONFIGS[root.dataset.unitId]) {
      return root.dataset.unitId;
    }
    const byPort = PORT_TO_UNIT[String(window.location.port)];
    if (byPort && LABSHEET_CONFIGS[byPort]) return byPort;
    const path = window.location.pathname || '';
    for (const key of Object.keys(LABSHEET_CONFIGS)) {
      if (path.includes(key)) return key;
    }
    return null;
  }

  function beep(freq, dur) {
    try {
      if (typeof window.playTone === 'function') return window.playTone(freq || 660, dur || 0.05);
      if (typeof window.playLabTone === 'function') return window.playLabTone(freq || 660, dur || 0.05);
      if (typeof window.playClickTone === 'function') return window.playClickTone();
    } catch (_) {}
  }

  function getEl(ids) {
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) return el;
    }
    return null;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function evaluateCell(rule, rawVal) {
    const val = String(rawVal || '').trim();
    if (!val) return { ok: false, empty: true };
    if (rule.type === 'num') {
      const m = val.replace(/,/g, '').match(/-?\d+(\.\d+)?/);
      if (!m) return { ok: false, empty: false };
      const num = parseFloat(m[0]);
      const tol = typeof rule.tol === 'number' ? rule.tol : Math.max(0.05, Math.abs(rule.target) * 0.03);
      return { ok: Math.abs(num - rule.target) <= tol, empty: false };
    }
    if (rule.type === 'match') {
      const low = val.toLowerCase();
      const matched = (rule.anyOf || []).some(tok => low.includes(String(tok).toLowerCase()));
      return { ok: matched, empty: false };
    }
    return { ok: val.length >= 2, empty: false };
  }

  function injectStyles() {
    if (document.getElementById('mcu-labsheet-engine-css')) return;
    const style = document.createElement('style');
    style.id = 'mcu-labsheet-engine-css';
    style.textContent = `
      .ls-wrap { max-width: 1120px; margin: 0 auto; padding: 1.25rem 0 2.5rem; font-family: 'Prompt', sans-serif; color: #e2e8f0; }
      .ls-hero { background: linear-gradient(135deg, rgba(15,23,42,0.92), rgba(30,41,59,0.88)); border: 1px solid rgba(56,189,248,0.35); border-radius: 16px; padding: 1.5rem 1.75rem; margin-bottom: 1.25rem; box-shadow: 0 12px 32px rgba(0,0,0,0.35); }
      .ls-hero-top { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-start; gap: 1rem; }
      .ls-badge { display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: 999px; font-size: 0.78rem; font-weight: 700; background: rgba(56,189,248,0.16); color: #38bdf8; border: 1px solid rgba(56,189,248,0.4); margin-bottom: 0.5rem; }
      .ls-title { margin: 0 0 0.35rem; font-size: 1.38rem; font-weight: 700; color: #f8fafc; }
      .ls-sub { margin: 0; font-size: 0.92rem; color: #94a3b8; }
      .ls-score-pill { background: rgba(15,23,42,0.85); border: 1px solid rgba(52,211,153,0.45); border-radius: 14px; padding: 0.85rem 1.25rem; min-width: 210px; text-align: center; }
      .ls-score-num { font-family: 'Orbitron', 'JetBrains Mono', monospace; font-size: 1.85rem; font-weight: 800; color: #34d399; line-height: 1.1; }
      .ls-score-sub { font-size: 0.78rem; color: #94a3b8; margin-top: 4px; }
      .ls-rubric-bar { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.75rem; margin-top: 1rem; }
      .ls-rubric-chip { background: rgba(15,23,42,0.65); border: 1px solid rgba(148,163,184,0.22); border-radius: 10px; padding: 0.6rem 0.75rem; text-align: center; }
      .ls-rubric-chip .lbl { font-size: 0.74rem; color: #94a3b8; display: block; }
      .ls-rubric-chip .val { font-family: 'JetBrains Mono', monospace; font-size: 0.98rem; font-weight: 700; color: #38bdf8; }
      .ls-card { background: rgba(15,23,42,0.82); border: 1px solid rgba(148,163,184,0.22); border-radius: 14px; padding: 1.35rem 1.5rem; margin-bottom: 1.15rem; }
      .ls-card h3 { margin: 0 0 0.85rem; font-size: 1.08rem; color: #38bdf8; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
      .ls-card h3 .pts { margin-left: auto; font-size: 0.78rem; padding: 2px 10px; border-radius: 999px; background: rgba(192,132,252,0.16); color: #c084fc; border: 1px solid rgba(192,132,252,0.35); font-family: 'JetBrains Mono', monospace; }
      .ls-obj-list { margin: 0; padding-left: 1.25rem; color: #cbd5e1; font-size: 0.9rem; line-height: 1.65; }
      .ls-grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.85rem; }
      .ls-field label { display: block; font-size: 0.8rem; color: #94a3b8; margin-bottom: 4px; }
      .ls-input, .ls-select, .ls-textarea { width: 100%; box-sizing: border-box; background: #070b13; color: #f8fafc; border: 1px solid rgba(148,163,184,0.32); border-radius: 8px; padding: 0.55rem 0.75rem; font-family: 'Prompt', sans-serif; font-size: 0.88rem; transition: border-color 0.2s, box-shadow 0.2s; }
      .ls-input:focus, .ls-select:focus, .ls-textarea:focus { outline: none; border-color: #38bdf8; box-shadow: 0 0 0 3px rgba(56,189,248,0.16); }
      .ls-input.ls-ok { border-color: #34d399 !important; background: rgba(16,185,129,0.08); }
      .ls-input.ls-bad { border-color: #f87171 !important; background: rgba(239,68,68,0.08); }
      .ls-q-box { background: rgba(7,11,19,0.55); border: 1px solid rgba(148,163,184,0.18); border-radius: 10px; padding: 0.9rem 1rem; margin-bottom: 0.75rem; }
      .ls-q-prompt { font-size: 0.92rem; color: #f1f5f9; margin-bottom: 0.55rem; font-weight: 500; }
      .ls-table-wrap { overflow-x: auto; }
      .ls-table { width: 100%; border-collapse: collapse; font-size: 0.87rem; }
      .ls-table th { background: rgba(30,41,59,0.9); color: #38bdf8; text-align: left; padding: 0.65rem 0.75rem; border: 1px solid rgba(148,163,184,0.2); font-weight: 600; }
      .ls-table td { padding: 0.6rem 0.75rem; border: 1px solid rgba(148,163,184,0.18); vertical-align: middle; color: #e2e8f0; }
      .ls-cell-status { display: inline-block; font-size: 0.74rem; margin-top: 3px; font-weight: 600; }
      .ls-cell-status.ok { color: #34d399; }
      .ls-cell-status.bad { color: #f87171; }
      .ls-concepts { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.65rem; }
      .ls-concept-pill { font-size: 0.76rem; padding: 4px 10px; border-radius: 999px; border: 1px solid rgba(148,163,184,0.25); background: rgba(15,23,42,0.7); color: #94a3b8; }
      .ls-concept-pill.hit { border-color: rgba(52,211,153,0.55); background: rgba(16,185,129,0.14); color: #34d399; }
      .ls-actions { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: center; margin-top: 1rem; }
      .ls-btn { display: inline-flex; align-items: center; gap: 8px; padding: 0.68rem 1.2rem; border-radius: 10px; border: 1px solid transparent; font-family: 'Prompt', sans-serif; font-size: 0.9rem; font-weight: 600; cursor: pointer; transition: transform 0.15s, opacity 0.15s; }
      .ls-btn:hover { transform: translateY(-1px); }
      .ls-btn-primary { background: linear-gradient(135deg, #10b981, #059669); color: #fff; box-shadow: 0 4px 14px rgba(16,185,129,0.3); }
      .ls-btn-sky { background: rgba(56,189,248,0.15); color: #38bdf8; border-color: rgba(56,189,248,0.45); }
      .ls-btn-purple { background: rgba(192,132,252,0.15); color: #c084fc; border-color: rgba(192,132,252,0.45); }
      .ls-btn-danger { background: rgba(239,68,68,0.12); color: #f87171; border-color: rgba(239,68,68,0.35); }
      .ls-status-box { margin-top: 0.85rem; padding: 0.75rem 1rem; border-radius: 10px; font-size: 0.88rem; display: none; }
      .ls-status-box.show { display: block; }
      .ls-status-box.ok { background: rgba(16,185,129,0.14); border: 1px solid rgba(52,211,153,0.45); color: #6ee7b7; }
      .ls-status-box.err { background: rgba(239,68,68,0.14); border: 1px solid rgba(248,113,113,0.45); color: #fca5a5; }
      .ls-status-box.info { background: rgba(56,189,248,0.14); border: 1px solid rgba(56,189,248,0.45); color: #7dd3fc; }
      .ls-autosave { font-size: 0.76rem; color: #94a3b8; margin-left: auto; }
      @media (max-width: 768px) {
        .ls-rubric-bar { grid-template-columns: repeat(2, 1fr); }
        .ls-grid-3 { grid-template-columns: 1fr; }
      }
      @media print {
        body * { visibility: hidden !important; }
        #labsheet-printable, #labsheet-printable * { visibility: visible !important; }
        #labsheet-printable { position: absolute !important; left: 0 !important; top: 0 !important; width: 100% !important; background: #fff !important; color: #111 !important; padding: 0 !important; }
        .ls-no-print { display: none !important; }
        .ls-hero, .ls-card, .ls-q-box, .ls-score-pill, .ls-rubric-chip { background: #fff !important; color: #111 !important; border: 1px solid #94a3b8 !important; box-shadow: none !important; }
        .ls-title, .ls-card h3, .ls-q-prompt, .ls-table td, .ls-table th, .ls-obj-list { color: #111 !important; }
        .ls-input, .ls-select, .ls-textarea { background: #fff !important; color: #111 !important; border: 1px solid #64748b !important; }
      }
    `;
    document.head.appendChild(style);
  }

  // ============================================================================
  // RENDER & AUTO-GRADE ENGINE
  // ============================================================================
  function initLabSheet() {
    const root = document.getElementById('labsheet-root');
    if (!root) return;
    const unitId = detectUnitId();
    if (!unitId || !LABSHEET_CONFIGS[unitId]) return;

    const cfg = LABSHEET_CONFIGS[unitId];
    const storageKey = 'mcu_labsheet_v1_' + unitId;
    injectStyles();

    // Render full 20-point Auto-Grade Lab Sheet UI
    root.innerHTML = `
      <div id="labsheet-printable" class="ls-wrap">
        <div class="ls-hero">
          <div class="ls-hero-top">
            <div style="flex:1; min-width:260px;">
              <div class="ls-badge"><i class="fa-solid fa-clipboard-check"></i> ${escapeHtml(cfg.unitCode)} • AUTO-GRADE LAB SHEET (20 คะแนน)</div>
              <h2 class="ls-title">${escapeHtml(cfg.title)}</h2>
              <p class="ls-sub">${escapeHtml(cfg.subtitle)}</p>
            </div>
            <div class="ls-score-pill">
              <div class="ls-score-num" id="ls-total-score">0.0 / 20</div>
              <div class="ls-score-sub" id="ls-total-pct">คิดเป็น 0% • ตรวจอัตโนมัติ 100%</div>
            </div>
          </div>
          <div class="ls-rubric-bar">
            <div class="ls-rubric-chip"><span class="lbl">ส่วนที่ 1: Pre-Lab</span><span class="val" id="ls-sc-p1">0.0 / 2</span></div>
            <div class="ls-rubric-chip"><span class="lbl">ส่วนที่ 2.1: ตารางคำนวณ/สเปก</span><span class="val" id="ls-sc-p21">0.0 / 6</span></div>
            <div class="ls-rubric-chip"><span class="lbl">ส่วนที่ 2.2: บันทึกผลทดลอง</span><span class="val" id="ls-sc-p22">0.0 / 6</span></div>
            <div class="ls-rubric-chip"><span class="lbl">ส่วนที่ 3: วิเคราะห์/สรุปผล</span><span class="val" id="ls-sc-p3">0.0 / 6</span></div>
          </div>
        </div>

        <div class="ls-card">
          <h3><i class="fa-solid fa-bullseye"></i> วัตถุประสงค์เชิงพฤติกรรม &amp; ข้อมูลผู้เรียน</h3>
          <ul class="ls-obj-list" style="margin-bottom:1rem;">
            ${cfg.objectives.map(o => `<li>${escapeHtml(o)}</li>`).join('')}
          </ul>
          <div class="ls-grid-3">
            <div class="ls-field">
              <label>รหัสนักศึกษา (Student ID)</label>
              <input type="text" id="ls-student-id" class="ls-input" placeholder="กรอกรหัสนักศึกษา">
            </div>
            <div class="ls-field">
              <label>ชื่อ - นามสกุล (Full Name)</label>
              <input type="text" id="ls-student-name" class="ls-input" placeholder="กรอกชื่อ-นามสกุล">
            </div>
            <div class="ls-field">
              <label>กลุ่มเรียน / ห้อง (Class / Group)</label>
              <input type="text" id="ls-student-class" class="ls-input" placeholder="กรอกกลุ่มเรียน">
            </div>
          </div>
        </div>

        <div class="ls-card">
          <h3><i class="fa-solid fa-brain"></i> ส่วนที่ 1: เตรียมความพร้อมก่อนปฏิบัติการ (Pre-Lab Concept Check) <span class="pts">2 คะแนน</span></h3>
          ${cfg.part1.map(q => `
            <div class="ls-q-box">
              <div class="ls-q-prompt">${escapeHtml(q.prompt)}</div>
              <select id="ls-${q.id}" class="ls-select ls-field-watch">
                <option value="">-- เลือกคำตอบที่ถูกต้อง --</option>
                ${q.options.map(opt => `<option value="${escapeHtml(opt)}">${escapeHtml(opt)}</option>`).join('')}
              </select>
              <div id="ls-st-${q.id}" class="ls-cell-status"></div>
            </div>
          `).join('')}
        </div>

        <div class="ls-card">
          <h3><i class="fa-solid fa-calculator"></i> ส่วนที่ 2.1: ตารางคำนวณและตรวจสอบสเปกวิศวกรรม <span class="pts">6 คะแนน</span></h3>
          <p style="font-size:0.86rem; color:#94a3b8; margin:0 0 0.85rem;">${escapeHtml(cfg.part21Intro)}</p>
          <div class="ls-table-wrap">
            <table class="ls-table">
              <thead><tr>${cfg.part21Cols.map(c => `<th>${escapeHtml(c)}</th>`).join('')}</tr></thead>
              <tbody>
                ${cfg.part21Rows.map(r => `
                  <tr>
                    <td>${escapeHtml(r.col1)}</td>
                    <td>${escapeHtml(r.col2)}</td>
                    <td>${escapeHtml(r.col3)}</td>
                    <td style="min-width:170px;">
                      <input type="text" id="ls-p21-${r.id}" class="ls-input ls-field-watch" placeholder="${escapeHtml(r.placeholder)}">
                      <div id="ls-st-p21-${r.id}" class="ls-cell-status"></div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          <div class="ls-actions ls-no-print" style="margin-top:0.8rem;">
            <button type="button" class="ls-btn ls-btn-sky" onclick="window.autoCheckLabSheetTable()">
              <i class="fa-solid fa-wand-magic-sparkles"></i> ตรวจคำตอบตารางคำนวณทันที
            </button>
          </div>
        </div>

        <div class="ls-card">
          <h3><i class="fa-solid fa-flask-vial"></i> ส่วนที่ 2.2: บันทึกผลการทดลองจากระบบจำลองเสมือนจริง <span class="pts">6 คะแนน</span></h3>
          <p style="font-size:0.86rem; color:#94a3b8; margin:0 0 0.85rem;">${escapeHtml(cfg.part22Intro)}</p>
          <div class="ls-table-wrap">
            <table class="ls-table">
              <thead><tr>${cfg.part22Cols.map(c => `<th>${escapeHtml(c)}</th>`).join('')}</tr></thead>
              <tbody>
                ${cfg.part22Rows.map(r => `
                  <tr>
                    <td>${escapeHtml(r.col1)}</td>
                    <td>${escapeHtml(r.col2)}</td>
                    <td style="min-width:210px;">
                      <input type="text" id="ls-p22-${r.id}" class="ls-input ls-field-watch" placeholder="${escapeHtml(r.placeholder)}">
                      <div id="ls-st-p22-${r.id}" class="ls-cell-status"></div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="ls-card">
          <h3><i class="fa-solid fa-microscope"></i> ส่วนที่ 3: วิเคราะห์ปัญหาและสรุปผลเชิงวิศวกรรม <span class="pts">6 คะแนน</span></h3>
          <div class="ls-q-box">
            <div class="ls-q-prompt">${escapeHtml(cfg.part3DropdownPrompt)} <span style="color:#c084fc; font-size:0.8rem;">(2 คะแนน)</span></div>
            <select id="ls-p3-dd" class="ls-select ls-field-watch">
              <option value="">-- เลือกคำตอบวิเคราะห์ปัญหา --</option>
              ${cfg.part3DropdownOptions.map(opt => `<option value="${escapeHtml(opt)}">${escapeHtml(opt)}</option>`).join('')}
            </select>
            <div id="ls-st-p3-dd" class="ls-cell-status"></div>
          </div>
          <div class="ls-q-box" style="margin-bottom:0;">
            <div class="ls-q-prompt">${escapeHtml(cfg.part3TextPrompt)} <span style="color:#c084fc; font-size:0.8rem;">(4 คะแนน • ตรวจประเด็นสำคัญอัตโนมัติ)</span></div>
            <textarea id="ls-p3-text" rows="4" class="ls-textarea ls-field-watch" placeholder="เขียนอธิบายหลักการ เหตุผล และสรุปผลจากการทดลองด้วยภาษาของนักศึกษาเอง..."></textarea>
            <div class="ls-concepts" id="ls-p3-concepts">
              ${cfg.part3ConceptLabels.map((lbl, i) => `<span class="ls-concept-pill" id="ls-cp-${i}"><i class="fa-regular fa-circle"></i> ${escapeHtml(lbl)}</span>`).join('')}
            </div>
          </div>
        </div>

        <div class="ls-card ls-no-print">
          <h3><i class="fa-solid fa-cloud-arrow-up"></i> ส่งใบงานปฏิบัติการ &amp; บันทึกคะแนนอัตโนมัติ (Google Sheets)</h3>
          <div class="ls-field" style="margin-bottom:0.85rem;">
            <label>Google Apps Script Web App URL (ซิงค์อัตโนมัติกับแท็บ 5 และลิงก์ของครูผู้สอน)</label>
            <input type="url" id="ls-gas-url" class="ls-input" placeholder="วางลิงก์ https://script.google.com/macros/s/.../exec">
          </div>
          <div class="ls-actions">
            <button type="button" class="ls-btn ls-btn-primary" id="btn-submit-labsheet" onclick="window.submitLabSheetToSheets()">
              <i class="fa-solid fa-paper-plane"></i> ส่งใบงานและบันทึกคะแนน (Auto-Grade 20 คะแนน)
            </button>
            <button type="button" class="ls-btn ls-btn-purple" onclick="window.printLabSheet()">
              <i class="fa-solid fa-print"></i> พิมพ์ / บันทึกเป็น PDF
            </button>
            <button type="button" class="ls-btn ls-btn-danger" onclick="window.resetLabSheet()">
              <i class="fa-solid fa-rotate-left"></i> ล้างข้อมูลใบงาน
            </button>
            <span class="ls-autosave" id="ls-autosave-msg"><i class="fa-solid fa-floppy-disk"></i> บันทึกอัตโนมัติในเบราว์เซอร์</span>
          </div>
          <div id="ls-submit-status" class="ls-status-box"></div>
        </div>
      </div>
    `;

    // Sync student info & GAS URL from URL params / localStorage / Tab 5
    function syncFromTab5() {
      const urlParams = new URLSearchParams(window.location.search);
      const tab5Id = getEl(['student-id', 'input-student-id']);
      const tab5Name = getEl(['student-name', 'input-student-name']);
      const tab5Cls = getEl(['student-class', 'input-student-class']);
      const tab5Gas = getEl(['sheets-url', 'gas-url', 'input-gas-url']);

      const lsId = document.getElementById('ls-student-id');
      const lsName = document.getElementById('ls-student-name');
      const lsCls = document.getElementById('ls-student-class');
      const lsGas = document.getElementById('ls-gas-url');

      if (lsId && !lsId.value && tab5Id && tab5Id.value) lsId.value = tab5Id.value;
      if (lsName && !lsName.value && tab5Name && tab5Name.value) lsName.value = tab5Name.value;
      if (lsCls && !lsCls.value && tab5Cls && tab5Cls.value) lsCls.value = tab5Cls.value;

      const gasFromUrl = urlParams.get('gas') || '';
      const gasFromLs = localStorage.getItem('mcu_master_gas_url') || localStorage.getItem('gas_web_app_url') || '';
      if (lsGas && !lsGas.value) {
        lsGas.value = (tab5Gas && tab5Gas.value) || gasFromUrl || gasFromLs || '';
      }
    }

    function syncToTab5() {
      const tab5Id = getEl(['student-id', 'input-student-id']);
      const tab5Name = getEl(['student-name', 'input-student-name']);
      const tab5Cls = getEl(['student-class', 'input-student-class']);
      const tab5Gas = getEl(['sheets-url', 'gas-url', 'input-gas-url']);
      const lsId = document.getElementById('ls-student-id');
      const lsName = document.getElementById('ls-student-name');
      const lsCls = document.getElementById('ls-student-class');
      const lsGas = document.getElementById('ls-gas-url');
      if (tab5Id && lsId && lsId.value) tab5Id.value = lsId.value;
      if (tab5Name && lsName && lsName.value) tab5Name.value = lsName.value;
      if (tab5Cls && lsCls && lsCls.value) tab5Cls.value = lsCls.value;
      if (tab5Gas && lsGas && lsGas.value) tab5Gas.value = lsGas.value;
    }

    function collectData() {
      const data = {
        studentId: (document.getElementById('ls-student-id')?.value || '').trim(),
        studentName: (document.getElementById('ls-student-name')?.value || '').trim(),
        studentClass: (document.getElementById('ls-student-class')?.value || '').trim(),
        gasUrl: (document.getElementById('ls-gas-url')?.value || '').trim(),
        part1: {},
        part21: {},
        part22: {},
        part3Dd: document.getElementById('ls-p3-dd')?.value || '',
        part3Text: document.getElementById('ls-p3-text')?.value || ''
      };
      cfg.part1.forEach(q => { data.part1[q.id] = document.getElementById('ls-' + q.id)?.value || ''; });
      cfg.part21Rows.forEach(r => { data.part21[r.id] = document.getElementById('ls-p21-' + r.id)?.value || ''; });
      cfg.part22Rows.forEach(r => { data.part22[r.id] = document.getElementById('ls-p22-' + r.id)?.value || ''; });
      return data;
    }

    function computeScores(showCellFeedback) {
      let s1 = 0, s21 = 0, s22 = 0, s3 = 0;

      // Part 1: 2 pts (1 pt each)
      cfg.part1.forEach(q => {
        const el = document.getElementById('ls-' + q.id);
        const st = document.getElementById('ls-st-' + q.id);
        const v = el ? el.value : '';
        const ok = v === q.answer;
        if (ok) s1 += 1;
        if (st) {
          if (!v) { st.textContent = ''; st.className = 'ls-cell-status'; }
          else if (ok) { st.textContent = '✓ ถูกต้อง (+1 คะแนน)'; st.className = 'ls-cell-status ok'; }
          else { st.textContent = '✗ ยังไม่ถูกต้อง ลองทบทวนแท็บ 1'; st.className = 'ls-cell-status bad'; }
        }
      });

      // Part 2.1: 6 pts (1.5 pts each)
      cfg.part21Rows.forEach(r => {
        const el = document.getElementById('ls-p21-' + r.id);
        const st = document.getElementById('ls-st-p21-' + r.id);
        const res = evaluateCell(r, el ? el.value : '');
        if (res.ok) s21 += 1.5;
        if (el && showCellFeedback) {
          el.classList.remove('ls-ok', 'ls-bad');
          if (!res.empty) el.classList.add(res.ok ? 'ls-ok' : 'ls-bad');
        }
        if (st && showCellFeedback) {
          if (res.empty) { st.textContent = ''; st.className = 'ls-cell-status'; }
          else if (res.ok) { st.textContent = '✓ ผ่านเกณฑ์ (+1.5)'; st.className = 'ls-cell-status ok'; }
          else { st.textContent = '✗ ตรวจสอบค่าคำนวณอีกครั้ง'; st.className = 'ls-cell-status bad'; }
        }
      });

      // Part 2.2: 6 pts (1.5 pts each)
      cfg.part22Rows.forEach(r => {
        const el = document.getElementById('ls-p22-' + r.id);
        const st = document.getElementById('ls-st-p22-' + r.id);
        const res = evaluateCell(r, el ? el.value : '');
        if (res.ok) s22 += 1.5;
        if (el && !res.empty) {
          el.classList.toggle('ls-ok', res.ok);
          el.classList.toggle('ls-bad', !res.ok);
        } else if (el) {
          el.classList.remove('ls-ok', 'ls-bad');
        }
        if (st) {
          if (res.empty) { st.textContent = ''; st.className = 'ls-cell-status'; }
          else if (res.ok) { st.textContent = '✓ บันทึกผลสอดคล้องกับการทดลอง (+1.5)'; st.className = 'ls-cell-status ok'; }
          else { st.textContent = '• ตรวจสอบค่าจากการทดลองจริงในแท็บ 2–3'; st.className = 'ls-cell-status bad'; }
        }
      });

      // Part 3: Dropdown (2 pts) + Keyword Concept Analysis (4 pts)
      const ddEl = document.getElementById('ls-p3-dd');
      const ddSt = document.getElementById('ls-st-p3-dd');
      const ddVal = ddEl ? ddEl.value : '';
      if (ddVal === cfg.part3DropdownAnswer) {
        s3 += 2;
        if (ddSt) { ddSt.textContent = '✓ วิเคราะห์ถูกต้อง (+2 คะแนน)'; ddSt.className = 'ls-cell-status ok'; }
      } else if (ddVal) {
        if (ddSt) { ddSt.textContent = '✗ ยังไม่ตรงประเด็น ลองพิจารณาใหม่'; ddSt.className = 'ls-cell-status bad'; }
      } else if (ddSt) {
        ddSt.textContent = ''; ddSt.className = 'ls-cell-status';
      }

      const txt = (document.getElementById('ls-p3-text')?.value || '').toLowerCase();
      cfg.part3Keywords.forEach((group, idx) => {
        const hit = group.some(kw => txt.includes(kw.toLowerCase()));
        if (hit) s3 += 1;
        const pill = document.getElementById('ls-cp-' + idx);
        if (pill) {
          pill.classList.toggle('hit', hit);
          pill.innerHTML = (hit ? '<i class="fa-solid fa-circle-check"></i> ' : '<i class="fa-regular fa-circle"></i> ') + escapeHtml(cfg.part3ConceptLabels[idx]);
        }
      });

      const total = Math.round((s1 + s21 + s22 + s3) * 10) / 10;
      const pct = Math.round((total / 20) * 100);

      const setTxt = (id, val) => { const e = document.getElementById(id); if (e) e.textContent = val; };
      setTxt('ls-sc-p1', s1.toFixed(1) + ' / 2');
      setTxt('ls-sc-p21', s21.toFixed(1) + ' / 6');
      setTxt('ls-sc-p22', s22.toFixed(1) + ' / 6');
      setTxt('ls-sc-p3', s3.toFixed(1) + ' / 6');
      setTxt('ls-total-score', total.toFixed(1) + ' / 20');
      setTxt('ls-total-pct', 'คิดเป็น ' + pct + '% • ตรวจอัตโนมัติ 100%');

      return { part1: s1, part21: s21, part22: s22, part3: s3, total, maxScore: 20, percentage: pct };
    }

    function saveDraft() {
      try {
        const d = collectData();
        localStorage.setItem(storageKey, JSON.stringify(d));
        const msg = document.getElementById('ls-autosave-msg');
        if (msg) msg.innerHTML = '<i class="fa-solid fa-check-double" style="color:#34d399;"></i> บันทึกอัตโนมัติแล้ว (' + new Date().toLocaleTimeString('th-TH') + ')';
      } catch (_) {}
    }

    function loadDraft() {
      try {
        const raw = localStorage.getItem(storageKey);
        if (!raw) return;
        const d = JSON.parse(raw);
        if (d.studentId) document.getElementById('ls-student-id').value = d.studentId;
        if (d.studentName) document.getElementById('ls-student-name').value = d.studentName;
        if (d.studentClass) document.getElementById('ls-student-class').value = d.studentClass;
        if (d.gasUrl) document.getElementById('ls-gas-url').value = d.gasUrl;
        cfg.part1.forEach(q => { const e = document.getElementById('ls-' + q.id); if (e && d.part1 && d.part1[q.id]) e.value = d.part1[q.id]; });
        cfg.part21Rows.forEach(r => { const e = document.getElementById('ls-p21-' + r.id); if (e && d.part21 && d.part21[r.id]) e.value = d.part21[r.id]; });
        cfg.part22Rows.forEach(r => { const e = document.getElementById('ls-p22-' + r.id); if (e && d.part22 && d.part22[r.id]) e.value = d.part22[r.id]; });
        if (d.part3Dd) document.getElementById('ls-p3-dd').value = d.part3Dd;
        if (d.part3Text) document.getElementById('ls-p3-text').value = d.part3Text;
      } catch (_) {}
    }

    // Bind events
    root.addEventListener('input', () => { computeScores(false); saveDraft(); syncToTab5(); });
    root.addEventListener('change', () => { beep(680, 0.04); computeScores(true); saveDraft(); syncToTab5(); });

    // Expose global controls (compatible with unit_policy_guard.js)
    window.autoCheckLabSheetTable = function () {
      beep(820, 0.06);
      const sc = computeScores(true);
      const box = document.getElementById('ls-submit-status');
      if (box) {
        box.className = 'ls-status-box show info';
        box.innerHTML = `<i class="fa-solid fa-calculator"></i> ตรวจตารางคำนวณเรียบร้อย: ส่วนที่ 2.1 ได้ <strong>${sc.part21.toFixed(1)} / 6</strong> คะแนน (คะแนนรวมปัจจุบัน <strong>${sc.total.toFixed(1)} / 20</strong>)`;
      }
    };

    window.printLabSheet = function () {
      beep(700, 0.05);
      computeScores(true);
      window.print();
    };

    window.resetLabSheet = function () {
      beep(420, 0.06);
      if (!confirm('ยืนยันการล้างข้อมูลใบงานปฏิบัติการในหน่วยนี้ทั้งหมด?')) return;
      localStorage.removeItem(storageKey);
      root.querySelectorAll('input.ls-field-watch, select.ls-field-watch, textarea.ls-field-watch').forEach(el => {
        el.value = '';
        el.classList.remove('ls-ok', 'ls-bad');
      });
      computeScores(true);
      const box = document.getElementById('ls-submit-status');
      if (box) box.className = 'ls-status-box';
    };

    window.submitLabSheetToSheets = async function () {
      beep(760, 0.06);
      syncFromTab5();
      const data = collectData();
      const sc = computeScores(true);
      const box = document.getElementById('ls-submit-status');
      const btn = document.getElementById('btn-submit-labsheet');

      if (!data.studentId || !data.studentName) {
        if (box) {
          box.className = 'ls-status-box show err';
          box.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> กรุณากรอก <strong>รหัสนักศึกษา</strong> และ <strong>ชื่อ-นามสกุล</strong> ให้ครบถ้วนก่อนส่งใบงาน';
        }
        return;
      }
      if (!data.gasUrl || !data.gasUrl.startsWith('http')) {
        if (box) {
          box.className = 'ls-status-box show err';
          box.innerHTML = '<i class="fa-solid fa-link-slash"></i> ยังไม่ได้ระบุ Google Apps Script Web App URL (กรุณากรอก URL หรือเปิดจากลิงก์/QR ของครูผู้สอน)';
        }
        return;
      }

      if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> กำลังส่งใบงานไปยัง Google Sheets...'; }
      if (box) { box.className = 'ls-status-box show info'; box.innerHTML = '<i class="fa-solid fa-cloud-arrow-up"></i> กำลังบันทึกคะแนนใบงานอัตโนมัติ...'; }

      const payload = {
        action: 'submitLabSheet',
        unitId: unitId,
        unitCode: cfg.unitCode,
        sheetName: cfg.sheetName,
        studentId: data.studentId,
        studentName: data.studentName,
        studentClass: data.studentClass || '-',
        scorePart1: sc.part1,
        scorePart21: sc.part21,
        scorePart22: sc.part22,
        scorePart3: sc.part3,
        totalScore: sc.total,
        maxScore: sc.maxScore,
        percentage: sc.percentage,
        answers: data,
        userAgent: navigator.userAgent
      };

      try {
        await fetch(data.gasUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        beep(980, 0.1);
        if (box) {
          box.className = 'ls-status-box show ok';
          box.innerHTML = `<i class="fa-solid fa-circle-check"></i> ส่งใบงานปฏิบัติการ <strong>${escapeHtml(cfg.unitCode)}</strong> สำเร็จ! คะแนนรวมอัตโนมัติ: <strong>${sc.total.toFixed(1)} / 20 (${sc.percentage}%)</strong> (บันทึกลงแท็บ "${escapeHtml(cfg.sheetName)}")`;
        }
      } catch (err) {
        if (box) {
          box.className = 'ls-status-box show err';
          box.innerHTML = `<i class="fa-solid fa-circle-xmark"></i> เกิดข้อผิดพลาดในการส่งข้อมูล: ${escapeHtml(err.message)}`;
        }
      } finally {
        if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> ส่งใบงานและบันทึกคะแนน (Auto-Grade 20 คะแนน)'; }
      }
    };

    // Init state
    loadDraft();
    syncFromTab5();
    computeScores(true);

    // Periodically sync student info if typed in Tab 5 first
    setInterval(syncFromTab5, 2500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLabSheet);
  } else {
    initLabSheet();
  }
})();
