/**
 * ============================================================================
 * Lab 01: Basic MCU Families, Architecture & System Diagnostics
 * Course: MCU WebApps Lab (VS Code + PlatformIO + Wokwi Simulator)
 * ============================================================================
 */
#include <Arduino.h>

#define STATUS_LED_PIN 2

void printMcuArchitectureReport() {
  Serial.println("
=======================================================");
  Serial.println("  🚀 ESP32 HARDWARE & ARCHITECTURE DIAGNOSTICS REPORT");
  Serial.println("=======================================================");
  
  // CPU Information
  Serial.printf("  CPU Model:             Xtensa Dual-Core 32-bit LX6\n");
  Serial.printf("  CPU Frequency:         %d MHz\n", getCpuFrequencyMhz());
  Serial.printf("  XTAL Frequency:        %d MHz\n", getXtalFrequencyMhz());
  
  // Memory Architecture
  Serial.printf("  Total Heap Size:       %d Bytes (%0.2f KB)\n", ESP.getHeapSize(), ESP.getHeapSize() / 1024.0);
  Serial.printf("  Free Heap Memory:      %d Bytes (%0.2f KB)\n", ESP.getFreeHeap(), ESP.getFreeHeap() / 1024.0);
  Serial.printf("  Lowest Free Heap:      %d Bytes\n", ESP.getMinFreeHeap());
  
  // Flash Memory Architecture
  Serial.printf("  Flash Memory Size:     %d Bytes (%0.2f MB)\n", ESP.getFlashChipSize(), ESP.getFlashChipSize() / (1024.0 * 1024.0));
  Serial.printf("  Flash Chip Speed:      %d MHz\n", ESP.getFlashChipSpeed() / 1000000);
  
  // Silicon Revision
  Serial.printf("  Chip Revision:         %d\n", ESP.getChipRevision());
  Serial.printf("  Chip Cores:            %d\n", ESP.getChipCores());
  Serial.println("=======================================================\n");
}

void setup() {
  pinMode(STATUS_LED_PIN, OUTPUT);
  Serial.begin(115200);
  delay(1000);
  printMcuArchitectureReport();
}

void loop() {
  static unsigned long lastToggle = 0;
  static bool ledState = false;

  if (millis() - lastToggle >= 500) {
    lastToggle = millis();
    ledState = !ledState;
    digitalWrite(STATUS_LED_PIN, ledState);
    Serial.printf("[T=%lu ms] Heartbeat Pulse | Core ID: %d | Free Heap: %d Bytes\n", 
                  millis(), xPortGetCoreID(), ESP.getFreeHeap());
  }
}
