/**
 * ===================================================================
 * ESP32 I2C Display Lab: OLED SSD1306 (128x64) & LCD1602 I2C
 * Shared I2C Bus: SDA = GPIO 21, SCL = GPIO 22
 * ===================================================================
 */

#include <Arduino.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <LiquidCrystal_I2C.h>

// I2C Pin Definitions for ESP32
#define I2C_SDA 21
#define I2C_SCL 22

// OLED SSD1306 Parameters
#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 64
#define OLED_RESET -1
#define OLED_ADDR 0x3C

Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);

// LCD1602 I2C Parameters (Address 0x27, 16 Columns, 2 Rows)
LiquidCrystal_I2C lcd(0x27, 16, 2);

// Custom Characters for LCD1602 (5x8 pixels matrix)
byte heartIcon[8] = {
  B00000,
  B01010,
  B11111,
  B11111,
  B11111,
  B01110,
  B00100,
  B00000
};

byte degreeIcon[8] = {
  B00110,
  B01001,
  B01001,
  B00110,
  B00000,
  B00000,
  B00000,
  B00000
};

byte batteryIcon[8] = {
  B01110,
  B11111,
  B10001,
  B11111,
  B11111,
  B11111,
  B11111,
  B11111
};

int counter = 0;
float simulatedTemp = 25.4;

void scanI2CBus() {
  Serial.println("\n--- เริ่มต้นสแกน I2C Bus (I2C Scanner) ---");
  byte count = 0;
  for (byte address = 1; address < 127; address++) {
    Wire.beginTransmission(address);
    byte error = Wire.endTransmission();
    if (error == 0) {
      Serial.print("  [✓] ตรวจพบอุปกรณ์ I2C ที่ Address: 0x");
      if (address < 16) Serial.print("0");
      Serial.print(address, HEX);
      if (address == 0x3C) Serial.print(" (OLED SSD1306 128x64)");
      if (address == 0x27 || address == 0x3F) Serial.print(" (LCD1602 PCF8574 Backpack)");
      Serial.println();
      count++;
    }
  }
  if (count == 0) {
    Serial.println("  [!] ไม่พบอุปกรณ์บน I2C Bus! กรุณาตรวจสอบการต่อสาย SDA / SCL และไฟเลี้ยง");
  } else {
    Serial.printf("  ตรวจพบทั้งหมด %d อุปกรณ์บน I2C Bus\n", count);
  }
  Serial.println("----------------------------------------\n");
}

void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.println("\n🚀 กำลังเริ่มต้นระบบ ESP32 I2C Display Lab...");

  // เริ่มต้น I2C Bus
  Wire.begin(I2C_SDA, I2C_SCL);
  Wire.setClock(400000); // 400 kHz Fast Mode I2C

  // สแกนอุปกรณ์บนบัส
  scanI2CBus();

  // 1. เริ่มต้น OLED SSD1306
  if (!display.begin(SSD1306_SWITCHCAPVCC, OLED_ADDR)) {
    Serial.println("⚠️ เริ่มต้น OLED SSD1306 ไม่สำเร็จ!");
  } else {
    Serial.println("✅ เริ่มต้น OLED SSD1306 (0x3C) สำเร็จ");
    display.clearDisplay();
    display.setTextColor(SSD1306_WHITE);
    display.setTextSize(1);
    display.setCursor(10, 10);
    display.println("ESP32 IoT LAB");
    display.setCursor(10, 26);
    display.println("I2C OLED SSD1306");
    display.drawRect(0, 0, 128, 64, SSD1306_WHITE);
    display.display();
  }

  // 2. เริ่มต้น LCD1602 I2C
  lcd.init();
  lcd.backlight();
  lcd.createChar(0, heartIcon);
  lcd.createChar(1, degreeIcon);
  lcd.createChar(2, batteryIcon);

  lcd.setCursor(0, 0);
  lcd.print("ESP32 LCD I2C ");
  lcd.write(0); // Heart icon
  lcd.setCursor(0, 1);
  lcd.print("Init Complete!");

  delay(2000);
}

void drawOledDashboard(int count, float temp, int progress) {
  display.clearDisplay();

  // กรอบนอก
  display.drawRoundRect(0, 0, 128, 64, 4, SSD1306_WHITE);

  // Header Title Bar
  display.fillRect(0, 0, 128, 14, SSD1306_WHITE);
  display.setTextColor(SSD1306_BLACK, SSD1306_WHITE);
  display.setTextSize(1);
  display.setCursor(8, 3);
  display.print("ESP32 I2C MONITOR");

  // Data Display
  display.setTextColor(SSD1306_WHITE);
  display.setCursor(6, 19);
  display.printf("Temp: %.1f C", temp);

  display.setCursor(6, 31);
  display.printf("Tick: %d pkt", count);

  // Progress Bar
  display.drawRect(6, 44, 116, 12, SSD1306_WHITE);
  int fillWidth = map(progress, 0, 100, 0, 112);
  display.fillRect(8, 46, fillWidth, 8, SSD1306_WHITE);

  display.display();
}

void updateLcdDashboard(int count, float temp) {
  // บรรทัดที่ 1: Temp & Custom degree icon
  lcd.setCursor(0, 0);
  lcd.print("Temp: ");
  lcd.print(temp, 1);
  lcd.write(1); // Degree
  lcd.print("C  ");
  lcd.write(2); // Battery

  // บรรทัดที่ 2: Counter & Heart
  lcd.setCursor(0, 1);
  lcd.printf("Count: %-4d ", count);
  lcd.write(0); // Heart
  lcd.print(" OK");
}

void loop() {
  counter++;
  simulatedTemp = 24.5 + sin(counter * 0.15) * 4.0;
  int progress = (counter * 5) % 105;
  if (progress > 100) progress = 100;

  // วาดกราฟิกบนจอ OLED (Address 0x3C)
  drawOledDashboard(counter, simulatedTemp, progress);

  // อัปเดตข้อความบนจอ LCD1602 (Address 0x27)
  updateLcdDashboard(counter, simulatedTemp);

  Serial.printf("[Frame #%04d] OLED (0x3C) & LCD (0x27) Updated | Temp: %.1f C | Prog: %d%%\n", 
                counter, simulatedTemp, progress);

  delay(250);
}
