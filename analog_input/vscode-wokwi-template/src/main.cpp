/**
 * ============================================================================
 * Lab 04: ESP32 Analog Input (Potentiometer, LDR & Soil Moisture ADC)
 * Course: MCU Web Learning Labs (VS Code + PlatformIO + Wokwi Simulator)
 * ============================================================================
 */
#include <Arduino.h>

// --- Pin Definitions ---
#define POT_PIN        36   // Potentiometer Wiper (ADC1_CH0 - VP)
#define LDR_AO_PIN     39   // LDR Sensor AO (ADC1_CH3 - VN)
#define LDR_DO_PIN     34   // LDR Digital Output (GPIO 34 - Input Only)
#define LED_PWM_PIN    18   // PWM Actuator Output (GPIO 18)
#define RELAY_PIN      23   // Relay Actuator Output (GPIO 23)

// --- Sensor Mode Selector ---
// 1 = Potentiometer Dimmer & Alarm
// 2 = LDR Smart Streetlight (Auto Lamp)
// 3 = Soil Moisture Auto Irrigation Pump
#define SENSOR_MODE    1

// Calibration Constants for Capacitive Soil Moisture
const int SOIL_DRY_VAL = 3500; // Value in air (0% moisture)
const int SOIL_WET_VAL = 1450; // Value in water (100% moisture)

// Moving Average Filter (N = 8)
const int FILTER_N = 8;
int samples[FILTER_N] = {0};
int sampleIdx = 0;
long sampleSum = 0;

bool relayState = false;
unsigned long prevMillis = 0;

void setup() {
  Serial.begin(115200);
  delay(300);

  // Set ADC 12-bit resolution (0 - 4095)
  analogReadResolution(12);

  pinMode(LDR_DO_PIN, INPUT);
  pinMode(LED_PWM_PIN, OUTPUT);
  pinMode(RELAY_PIN, OUTPUT);
  digitalWrite(RELAY_PIN, LOW);

  int initVal = analogRead(POT_PIN);
  for (int i = 0; i < FILTER_N; i++) {
    samples[i] = initVal;
    sampleSum += initVal;
  }

  Serial.println("\n=======================================================");
  Serial.println("🚀 ESP32 Analog Sensors Lab Ready!");
  Serial.println("   Sensors: Potentiometer (36) | LDR (39/34) | Soil (36)");
  Serial.println("=======================================================");
}

void loop() {
  if (millis() - prevMillis >= 100) {
    prevMillis = millis();

    int rawAdc = 0;
    float voltage = 0.0;
    int pwmDuty = 0;

    #if SENSOR_MODE == 1
      // --- MODE 1: POTENTIOMETER ---
      rawAdc = analogRead(POT_PIN);

      // Moving Average Filter
      sampleSum -= samples[sampleIdx];
      samples[sampleIdx] = rawAdc;
      sampleSum += rawAdc;
      sampleIdx = (sampleIdx + 1) % FILTER_N;
      int filtered = sampleSum / FILTER_N;

      voltage = (filtered / 4095.0) * 3.30;
      float pct = (filtered / 4095.0) * 100.0;

      // PWM LED Dimmer (0 - 255)
      pwmDuty = map(filtered, 0, 4095, 0, 255);
      analogWrite(LED_PWM_PIN, pwmDuty);

      // Hysteresis Relay Alarm (ON >= 70%, OFF <= 60%)
      if (pct >= 70.0) relayState = true;
      else if (pct <= 60.0) relayState = false;
      digitalWrite(RELAY_PIN, relayState ? HIGH : LOW);

      Serial.printf("[POT] Raw:%d | Filt:%d | Volt:%.2fV | Pct:%.1f%% | PWM:%d | Relay:%s\n",
                    rawAdc, filtered, voltage, pct, pwmDuty, relayState ? "ON" : "OFF");

    #elif SENSOR_MODE == 2
      // --- MODE 2: LDR PHOTO-RESISTOR (AUTO STREETLIGHT) ---
      rawAdc = analogRead(LDR_AO_PIN);
      int doState = digitalRead(LDR_DO_PIN);
      voltage = (rawAdc / 4095.0) * 3.30;

      // Dark -> High ADC -> Turn ON lamp
      pwmDuty = map(rawAdc, 0, 4095, 0, 255);
      analogWrite(LED_PWM_PIN, pwmDuty);

      if (rawAdc >= 2700) relayState = true;  // Night: Floodlight ON
      else if (rawAdc <= 1800) relayState = false; // Day: Floodlight OFF
      digitalWrite(RELAY_PIN, relayState ? HIGH : LOW);

      Serial.printf("[LDR] AO_Raw:%d (%.2fV) | DO:%d | LampPWM:%d | Floodlight:%s\n",
                    rawAdc, voltage, doState, pwmDuty, relayState ? "ON" : "OFF");

    #elif SENSOR_MODE == 3
      // --- MODE 3: CAPACITIVE SOIL MOISTURE (AUTO WATERING) ---
      rawAdc = analogRead(POT_PIN); // Simulating soil probe
      voltage = (rawAdc / 4095.0) * 3.30;

      // Inverted mapping: Air (Dry) -> 0%, Water (Wet) -> 100%
      int moisturePct = map(rawAdc, SOIL_DRY_VAL, SOIL_WET_VAL, 0, 100);
      moisturePct = constrain(moisturePct, 0, 100);

      // Soil dry <= 30% -> Turn ON pump, Soil wet >= 65% -> Turn OFF pump
      if (moisturePct <= 30) relayState = true;
      else if (moisturePct >= 65) relayState = false;
      digitalWrite(RELAY_PIN, relayState ? HIGH : LOW);

      pwmDuty = map(moisturePct, 0, 100, 0, 255);
      analogWrite(LED_PWM_PIN, pwmDuty);

      Serial.printf("[SOIL] Raw:%d | Volt:%.2fV | Moisture:%d%% | PumpRelay:%s\n",
                    rawAdc, voltage, moisturePct, relayState ? "ACTIVE(PUMPING)" : "OFF");
    #endif
  }
}
