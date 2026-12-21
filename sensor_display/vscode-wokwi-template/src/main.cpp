/**
 * ==============================================================================
 * Project: ESP32 Smart Farm System (Sensor & Display Lab)
 * Components:
 *   - DHT22 (Air Temp & Humidity) -> GPIO 4
 *   - Soil Moisture Sensor (Analog ADC) -> GPIO 34 (ADC1_CH6)
 *   - Push Button (Mode/Manual Water Override) -> GPIO 15 (INPUT_PULLUP)
 *   - Relay Module (Water Pump Driver) -> GPIO 18 (Active-LOW)
 *   - OLED Display (SSD1306 128x64 I2C) -> SDA: GPIO 21, SCL: GPIO 22 (0x3C)
 * ==============================================================================
 */

#include <Arduino.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <DHT.h>

// --- Pin Definitions ---
#define PIN_DHT          4       // DHT22 Data Pin
#define PIN_SOIL_ADC     34      // Soil Moisture Analog In (ADC1_CH6)
#define PIN_BUTTON       15      // Push Button (Active-LOW, Internal Pull-Up)
#define PIN_RELAY        18      // Relay Module (Active-LOW: LOW=ON, HIGH=OFF)
#define PIN_SDA          21      // I2C SDA
#define PIN_SCL          22      // I2C SCL

// --- DHT Configuration ---
#define DHTTYPE          DHT22   // DHT22 (AM2302)
DHT dht(PIN_DHT, DHTTYPE);

// --- OLED Display Configuration ---
#define SCREEN_WIDTH     128
#define SCREEN_HEIGHT    64
#define OLED_RESET       -1
#define SCREEN_ADDRESS   0x3C
Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);

// --- Soil Moisture Calibration Constants ---
// In air (dry): ADC reading is high (~3200 - 3600)
// In water (wet): ADC reading is low (~1000 - 1400)
const int DRY_ADC_VALUE  = 3500; 
const int WET_ADC_VALUE  = 1200;
const int MOISTURE_THRESHOLD = 40; // % Threshold for auto-watering

// --- System State Variables ---
float temperature = 0.0;
float humidity = 0.0;
int rawSoilAdc = 0;
int soilMoisturePercent = 0;
bool isAutoMode = true;
bool pumpState = false; // true = running, false = stopped

// --- Button Debounce Variables ---
int lastButtonState = HIGH;
int buttonState = HIGH;
unsigned long lastDebounceTime = 0;
const unsigned long DEBOUNCE_DELAY = 50; // ms
unsigned long buttonPressStartTime = 0;

// --- Timing Intervals ---
unsigned long lastSensorReadTime = 0;
const unsigned long SENSOR_INTERVAL = 1500; // ms

// Function Prototypes
void readSensors();
void updateSystemLogic();
void handleButton();
void updateDisplay();
void setPump(bool state);

void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.println("\n=============================================");
  Serial.println("  🌱 ESP32 Smart Farm Sensor & Display System");
  Serial.println("=============================================");

  // 1. Initialize GPIOs
  pinMode(PIN_BUTTON, INPUT_PULLUP);
  pinMode(PIN_RELAY, OUTPUT);
  setPump(false); // Make sure relay is OFF on startup (HIGH for Active-LOW)

  // 2. Initialize DHT22
  dht.begin();
  Serial.println("✓ DHT22 Sensor initialized on GPIO 4");

  // 3. Initialize I2C and OLED
  Wire.begin(PIN_SDA, PIN_SCL);
  if (!display.begin(SSD1306_SWITCHCAPVCC, SCREEN_ADDRESS)) {
    Serial.println("❌ SSD1306 OLED initialization failed!");
  } else {
    Serial.println("✓ SSD1306 OLED initialized at 0x3C (128x64)");
    display.clearDisplay();
    display.setTextColor(SSD1306_WHITE);
    display.setTextSize(1);
    display.setCursor(18, 15);
    display.println("ESP32 SMART FARM");
    display.setCursor(22, 32);
    display.println("System Starting...");
    display.drawRect(14, 48, 100, 8, SSD1306_WHITE);
    display.fillRect(16, 50, 40, 4, SSD1306_WHITE);
    display.display();
    delay(1000);
  }
}

void loop() {
  unsigned long currentMillis = millis();

  // 1. Handle Push Button with debouncing
  handleButton();

  // 2. Read Sensors periodically
  if (currentMillis - lastSensorReadTime >= SENSOR_INTERVAL) {
    lastSensorReadTime = currentMillis;
    readSensors();
    updateSystemLogic();
    updateDisplay();
  }
}

void readSensors() {
  // Read DHT22
  float h = dht.readHumidity();
  float t = dht.readTemperature();

  if (!isnan(h) && !isnan(t)) {
    humidity = h;
    temperature = t;
  }

  // Read Soil Moisture Sensor (Analog ADC 0-4095)
  rawSoilAdc = analogRead(PIN_SOIL_ADC);
  
  // Constrain and map ADC to percentage (Inverted: Dry=High ADC, Wet=Low ADC)
  int clamped = constrain(rawSoilAdc, WET_ADC_VALUE, DRY_ADC_VALUE);
  soilMoisturePercent = map(clamped, DRY_ADC_VALUE, WET_ADC_VALUE, 0, 100);

  // Serial Telemetry
  Serial.printf("[SENSOR] Temp: %.1f C | Humi: %.1f %% | Soil ADC: %d (%d%%) | Mode: %s | Pump: %s\n",
    temperature, humidity, rawSoilAdc, soilMoisturePercent,
    isAutoMode ? "AUTO" : "MANUAL",
    pumpState ? "ON" : "OFF");
}

void updateSystemLogic() {
  if (isAutoMode) {
    // Automatic irrigation based on threshold
    if (soilMoisturePercent < MOISTURE_THRESHOLD) {
      setPump(true);
    } else {
      setPump(false);
    }
  }
  // If in MANUAL mode, pumpState is toggled by short button click
}

void handleButton() {
  int reading = digitalRead(PIN_BUTTON);

  if (reading != lastButtonState) {
    lastDebounceTime = millis();
  }

  if ((millis() - lastDebounceTime) > DEBOUNCE_DELAY) {
    if (reading != buttonState) {
      buttonState = reading;

      // Button Pressed (Falling edge to LOW)
      if (buttonState == LOW) {
        buttonPressStartTime = millis();
      }
      // Button Released (Rising edge to HIGH)
      else if (buttonState == HIGH) {
        unsigned long pressDuration = millis() - buttonPressStartTime;
        
        // Long Press (> 1500 ms): Toggle AUTO / MANUAL Mode
        if (pressDuration >= 1500) {
          isAutoMode = !isAutoMode;
          if (isAutoMode) {
            updateSystemLogic(); // Re-evaluate in auto mode
          }
          Serial.printf(">> Mode Switched: %s\n", isAutoMode ? "AUTO" : "MANUAL");
        } 
        // Short Press (< 1500 ms):
        else {
          if (!isAutoMode) {
            // Manual Mode: Toggle Pump ON/OFF
            setPump(!pumpState);
            Serial.printf(">> Manual Pump Toggled: %s\n", pumpState ? "ON" : "OFF");
          } else {
            // Auto Mode: Quick status peek
            Serial.println(">> Button pressed in AUTO mode (Hold >1.5s to switch to MANUAL)");
          }
        }
        updateDisplay();
      }
    }
  }

  lastButtonState = reading;
}

void setPump(bool state) {
  pumpState = state;
  // Optocoupler Relay is Active-LOW: LOW turns relay ON, HIGH turns relay OFF
  digitalWrite(PIN_RELAY, pumpState ? LOW : HIGH);
}

void updateDisplay() {
  display.clearDisplay();
  display.setTextSize(1);
  display.setTextColor(SSD1306_WHITE);

  // Line 1: Header Banner
  display.fillRect(0, 0, 128, 12, SSD1306_WHITE);
  display.setTextColor(SSD1306_BLACK, SSD1306_WHITE);
  display.setCursor(4, 2);
  display.print("SMART FARM");
  display.setCursor(76, 2);
  display.printf("[%s]", isAutoMode ? "AUTO" : "MAN");

  // Line 2: Temp & Humidity
  display.setTextColor(SSD1306_WHITE);
  display.setCursor(2, 16);
  display.printf("Air: %.1fC  %.0f%%RH", temperature, humidity);

  // Line 3: Soil Moisture & Bar
  display.setCursor(2, 28);
  display.printf("Soil: %2d%% (Th:%2d%%)", soilMoisturePercent, MOISTURE_THRESHOLD);
  
  // Soil moisture graphical bar
  display.drawRect(2, 38, 124, 7, SSD1306_WHITE);
  int barWidth = map(constrain(soilMoisturePercent, 0, 100), 0, 100, 0, 120);
  if (barWidth > 0) {
    display.fillRect(4, 40, barWidth, 3, SSD1306_WHITE);
  }

  // Line 4: Pump Status Indicator Box
  display.setCursor(2, 51);
  display.print("PUMP: ");
  if (pumpState) {
    display.fillRect(36, 49, 44, 13, SSD1306_WHITE);
    display.setTextColor(SSD1306_BLACK, SSD1306_WHITE);
    display.setCursor(40, 52);
    display.print("[ RUN ]");
  } else {
    display.drawRect(36, 49, 44, 13, SSD1306_WHITE);
    display.setTextColor(SSD1306_WHITE);
    display.setCursor(40, 52);
    display.print("[ OFF ]");
  }

  // Right-side visual icon (droplet or dry indicator)
  if (soilMoisturePercent < MOISTURE_THRESHOLD) {
    display.setTextColor(SSD1306_WHITE);
    display.setCursor(90, 52);
    display.print("! DRY");
  } else {
    display.setTextColor(SSD1306_WHITE);
    display.setCursor(90, 52);
    display.print("* OK");
  }

  display.display();
}
