/**
 * ============================================================================
 * Lab 05: ESP32 vs Arduino Uno PWM Control & Frequency Tuning
 * Course: MCU Web Learning Labs (VS Code + PlatformIO + Wokwi Simulator)
 * ============================================================================
 */
#include <Arduino.h>

#if defined(ESP32)
  // ==========================================================================
  // ESP32 PWM IMPLEMENTATION (LEDC Hardware Module)
  // ==========================================================================
  #define POT_PIN         36    // Potentiometer Analog Input (ADC1_CH0)
  #define LED_PWM_PIN     18    // LED Dimmer Output
  #define SERVO_PWM_PIN   19    // 50Hz RC Servo Output

  // PWM Configuration Constants
  const uint32_t PWM_FREQ = 5000;   // 5 kHz Frequency (Smooth, No audible buzz)
  const uint8_t  PWM_BITS = 12;     // 12-bit Resolution (0 - 4095 levels)
  const uint32_t PWM_MAX  = (1 << PWM_BITS) - 1; // 4095

  // Channel (Used in ESP32 Core 2.x)
  const uint8_t  PWM_CHANNEL = 0;

  void setupPwmEsp32() {
    #if defined(ESP_ARDUINO_VERSION_MAJOR) && (ESP_ARDUINO_VERSION_MAJOR >= 3)
      // --- ESP32 Arduino Core 3.x (New Simplified LEDC API) ---
      ledcAttach(LED_PWM_PIN, PWM_FREQ, PWM_BITS);
    #else
      // --- ESP32 Arduino Core 2.x (Classic Channel-based LEDC API) ---
      ledcSetup(PWM_CHANNEL, PWM_FREQ, PWM_BITS);
      ledcAttachPin(LED_PWM_PIN, PWM_CHANNEL);
    #endif
  }

  void writePwmEsp32(uint32_t dutyVal) {
    #if defined(ESP_ARDUINO_VERSION_MAJOR) && (ESP_ARDUINO_VERSION_MAJOR >= 3)
      ledcWrite(LED_PWM_PIN, dutyVal);
    #else
      ledcWrite(PWM_CHANNEL, dutyVal);
    #endif
  }

#elif defined(__AVR_ATmega328P__) || defined(ARDUINO_AVR_UNO)
  // ==========================================================================
  // ARDUINO UNO R3 PWM IMPLEMENTATION (ATmega328P Timers)
  // ==========================================================================
  #define POT_PIN         A0    // Potentiometer on Analog Pin A0 (0 - 1023)
  #define LED_PWM_PIN     9     // PWM Pin 9 (Timer1: Fixed ~490 Hz, 8-bit)
  const uint32_t PWM_MAX  = 255; // Fixed 8-bit resolution (0 - 255)
#endif

unsigned long lastPrintTime = 0;

void setup() {
  Serial.begin(115200);
  delay(250);

  #if defined(ESP32)
    analogReadResolution(12); // ESP32 12-bit ADC (0 - 4095)
    setupPwmEsp32();
    Serial.println("\n=======================================================");
    Serial.println("🚀 ESP32 LEDC PWM Module Initialized!");
    Serial.printf("   Pin: GPIO %d | Freq: %d Hz | Resolution: %d-bit (0-%d)\n",
                  LED_PWM_PIN, PWM_FREQ, PWM_BITS, PWM_MAX);
    Serial.println("=======================================================");
  #else
    pinMode(LED_PWM_PIN, OUTPUT);
    Serial.println("\n=======================================================");
    Serial.println("🚀 Arduino Uno R3 PWM Initialized!");
    Serial.println("   Pin: D9 (Timer1) | Freq: ~490 Hz | Resolution: 8-bit (0-255)");
    Serial.println("=======================================================");
  #endif
}

void loop() {
  #if defined(ESP32)
    // 1. Read Potentiometer 12-bit ADC (0 - 4095)
    int rawAdc = analogRead(POT_PIN);
    uint32_t dutyVal = rawAdc; // 1:1 direct match for 12-bit PWM
    writePwmEsp32(dutyVal);

    float dutyPercent = (dutyVal / 4095.0) * 100.0;
    float vAvg = (dutyPercent / 100.0) * 3.30; // ESP32 3.3V Logic

    if (millis() - lastPrintTime >= 200) {
      lastPrintTime = millis();
      Serial.printf("[ESP32 PWM] Raw:%d | Duty:%.1f%% (%d/%d) | V_avg:%.2fV | Freq:%dHz\n",
                    rawAdc, dutyPercent, dutyVal, PWM_MAX, vAvg, PWM_FREQ);
    }

  #else
    // Arduino Uno: Read 10-bit ADC (0 - 1023) & Map to 8-bit PWM (0 - 255)
    int rawAdc = analogRead(POT_PIN);
    int dutyVal = map(rawAdc, 0, 1023, 0, 255);
    analogWrite(LED_PWM_PIN, dutyVal);

    float dutyPercent = (dutyVal / 255.0) * 100.0;
    float vAvg = (dutyPercent / 100.0) * 5.00; // Arduino Uno 5.0V Logic

    if (millis() - lastPrintTime >= 200) {
      lastPrintTime = millis();
      Serial.print("[UNO PWM] Raw:"); Serial.print(rawAdc);
      Serial.print(" | Duty:"); Serial.print(dutyPercent, 1);
      Serial.print("% ("); Serial.print(dutyVal); Serial.print("/255)");
      Serial.print(" | V_avg:"); Serial.print(vAvg, 2); Serial.println("V");
    }
  #endif
}
