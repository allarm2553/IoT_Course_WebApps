/**
 * ============================================================================
 * Lab 02: MCU IDE & Board Installation Verification
 * Course: MCU WebApps Lab (VS Code + PlatformIO + Wokwi Simulator)
 * ============================================================================
 */
#include <Arduino.h>

#define LED_PIN 2

void setup() {
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(115200);
  delay(1000);
  Serial.println("=================================================");
  Serial.println("  🎉 CONGRATULATIONS! ENVIRONMENT SETUP VERIFIED");
  Serial.println("  VS Code + PlatformIO + Wokwi Simulator is Ready!");
  Serial.println("=================================================");
}

void loop() {
  digitalWrite(LED_PIN, HIGH);
  Serial.println("LED ON  (GPIO 2)");
  delay(500);
  digitalWrite(LED_PIN, LOW);
  Serial.println("LED OFF (GPIO 2)");
  delay(500);
}
