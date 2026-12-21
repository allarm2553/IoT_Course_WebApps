/**
 * ============================================================================
 * Lab 03: ESP32 Digital Input & Output (Active-HIGH / Active-LOW Switch & Relay)
 * Course: MCU Web Learning Labs (VS Code + PlatformIO + Wokwi Simulator)
 * ============================================================================
 */
#include <Arduino.h>

// --- 1. Pin Definitions (ESP32 Standard Mapping) ---
#define SW1_PIN        0    // Push Button 1 (GPIO 0)
#define SW2_PIN        15   // Push Button 2 (GPIO 15)
#define LED1_PIN       18   // Status LED 1 (GPIO 18)
#define LED2_PIN       19   // Blinking / Mode LED 2 (GPIO 19)
#define RELAY_PIN      23   // Relay Output Module (GPIO 23)

// --- 2. Switch & Relay Active-HIGH / Active-LOW Configuration ---
// Switch Config: true = Active-LOW (INPUT_PULLUP), false = Active-HIGH (INPUT_PULLDOWN)
#define SWITCH_ACTIVE_LOW   true

// Relay Config: true = Active-LOW (Optocoupler Sinking), false = Active-HIGH (Sourcing)
#define RELAY_ACTIVE_LOW    true

#if SWITCH_ACTIVE_LOW
  #define SW_PIN_MODE       INPUT_PULLUP
  #define SW_PRESSED_STATE  LOW
#else
  #define SW_PIN_MODE       INPUT_PULLDOWN
  #define SW_PRESSED_STATE  HIGH
#endif

#if RELAY_ACTIVE_LOW
  #define RELAY_ON_LOGIC    LOW
  #define RELAY_OFF_LOGIC   HIGH
#else
  #define RELAY_ON_LOGIC    HIGH
  #define RELAY_OFF_LOGIC   LOW
#endif

void setRelay(uint8_t pin, bool state) {
  digitalWrite(pin, state ? RELAY_ON_LOGIC : RELAY_OFF_LOGIC);
}

// --- 3. State & Debounce Timing Variables ---
bool relayToggleState = false;
bool lastReadingSw1 = (SWITCH_ACTIVE_LOW ? HIGH : LOW);
bool stableSw1State = (SWITCH_ACTIVE_LOW ? HIGH : LOW);
unsigned long lastDebounceTime = 0;
const unsigned long debounceDelay = 50; // 50 ms Software Debounce

unsigned long prevBlinkMillis = 0;
bool led2State = LOW;

void setup() {
  Serial.begin(115200);
  delay(200);

  // 🛡️ Boot Glitch Prevention for Active-LOW Relay:
  // Write the inactive state FIRST before configuring pin as OUTPUT!
  setRelay(RELAY_PIN, false);
  pinMode(RELAY_PIN, OUTPUT);

  // Configure Digital Inputs
  pinMode(SW1_PIN, SW_PIN_MODE);
  pinMode(SW2_PIN, INPUT_PULLUP);

  // Configure LEDs
  pinMode(LED1_PIN, OUTPUT);
  pinMode(LED2_PIN, OUTPUT);
  digitalWrite(LED1_PIN, LOW);
  digitalWrite(LED2_PIN, LOW);

  Serial.println("\n=======================================================");
  Serial.println("🚀 ESP32 Digital Input & Output Interactive Lab Ready!");
  Serial.printf("   Switch Mode: %s | Relay Mode: %s\n",
                SWITCH_ACTIVE_LOW ? "Active-LOW" : "Active-HIGH",
                RELAY_ACTIVE_LOW ? "Active-LOW (Opto Sinking)" : "Active-HIGH");
  Serial.println("=======================================================");
}

void loop() {
  int readingSw1 = digitalRead(SW1_PIN);
  int readingSw2 = digitalRead(SW2_PIN);

  // Software Debounce on SW1
  if (readingSw1 != lastReadingSw1) {
    lastDebounceTime = millis();
  }
  if ((millis() - lastDebounceTime) > debounceDelay) {
    if (readingSw1 != stableSw1State) {
      stableSw1State = readingSw1;
      if (stableSw1State == SW_PRESSED_STATE) {
        // Toggle relay and LED1 on button press
        relayToggleState = !relayToggleState;
        digitalWrite(LED1_PIN, relayToggleState ? HIGH : LOW);
        setRelay(RELAY_PIN, relayToggleState);
      }
    }
  }
  lastReadingSw1 = readingSw1;

  // Periodic Telemetry Output for Web Serial / Logic Analyzer
  if (millis() - prevBlinkMillis >= 250) {
    prevBlinkMillis = millis();
    if (readingSw2 == LOW) {
      led2State = !led2State;
    } else {
      led2State = relayToggleState;
    }
    digitalWrite(LED2_PIN, led2State);

    Serial.printf("[STATUS] SW1:%d | SW2:%d | LED1:%d | LED2:%d | RELAY:%s\n",
                  stableSw1State, readingSw2,
                  relayToggleState ? 1 : 0,
                  led2State ? 1 : 0,
                  relayToggleState ? "ON" : "OFF");
  }
}
