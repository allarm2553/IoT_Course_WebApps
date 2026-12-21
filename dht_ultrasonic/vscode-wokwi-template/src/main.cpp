/**
 * ESP32 DHT22 & HC-SR04 Ultrasonic Sensor Timing Lab
 * 
 * Hardware Wiring:
 * - DHT22 Data Pin: GPIO 4 (with 10k Pull-up to 3.3V)
 * - HC-SR04 TRIG:   GPIO 5 (Output from ESP32)
 * - HC-SR04 ECHO:   GPIO 18 (Input via 1k/2k Voltage Divider: 5V -> 3.33V)
 * - Logic Analyzer: D0 -> GPIO 4 (DHT Data), D1 -> GPIO 5 (Trig), D2 -> GPIO 18 (Echo)
 */

#include <Arduino.h>
#include <DHT.h>

#define DHTPIN 4
#define DHTTYPE DHT22

#define TRIG_PIN 5
#define ECHO_PIN 18

DHT dht(DHTPIN, DHTTYPE);

// Function prototypes
float readUltrasonicDistance(float ambientTempC);

void setup() {
  Serial.begin(115200);
  delay(1000);

  Serial.println("\n==================================================");
  Serial.println("  ESP32 DHTxx & HC-SR04 Ultrasonic Timing Lab");
  Serial.println("==================================================");

  // Initialize DHT sensor
  dht.begin();
  Serial.println("[DHT22] Initialized on GPIO 4");

  // Initialize Ultrasonic pins
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  digitalWrite(TRIG_PIN, LOW);
  Serial.println("[HC-SR04] Initialized: TRIG=GPIO 5, ECHO=GPIO 18");

  Serial.println("Ready! Starting measurements every 2 seconds...\n");
}

void loop() {
  // 1. Read DHT22 Temperature & Humidity (DHT22 sampling limit is 0.5Hz = 2 seconds)
  float humidity = dht.readHumidity();
  float temperature = dht.readTemperature();

  if (isnan(humidity) || isnan(temperature)) {
    Serial.println("[DHT22 Error] Failed to read from DHT sensor! Check pull-up resistor.");
    temperature = 25.0; // Fallback temperature for speed of sound calculation
  } else {
    Serial.printf("[DHT22] Temp: %.1f °C | Humidity: %.1f %%\n", temperature, humidity);
  }

  // 2. Read HC-SR04 Distance with Temperature Compensation
  float distanceCm = readUltrasonicDistance(temperature);

  if (distanceCm < 0) {
    Serial.println("[HC-SR04] Out of range or Timeout (> 400 cm)!");
  } else {
    Serial.printf("[HC-SR04] Distance: %.2f cm (compensated at %.1f °C)\n", distanceCm, temperature);
  }

  Serial.println("--------------------------------------------------");
  delay(2000);
}

/**
 * Trigger HC-SR04 and calculate distance based on echo pulse width.
 * v = 331.3 + (0.606 * T) in m/s
 * distance = (timeInMicroseconds * speedInCmPerMicrosecond) / 2
 */
float readUltrasonicDistance(float ambientTempC) {
  // Step 1: Ensure TRIG is clean LOW for 4us
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(4);

  // Step 2: Send 10us HIGH pulse to trigger ultrasonic burst
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);

  // Step 3: Measure ECHO pulse HIGH duration (Timeout at 30,000us ~ 500cm)
  unsigned long durationUs = pulseIn(ECHO_PIN, HIGH, 30000);

  if (durationUs == 0) {
    return -1.0; // Timeout
  }

  // Step 4: Calculate speed of sound at current temperature
  // v (m/s) = 331.3 + (0.606 * T)
  // v (cm/us) = v(m/s) * 100 / 1,000,000 = v(m/s) * 0.0001
  float speedOfSoundMps = 331.3 + (0.606 * ambientTempC);
  float speedOfSoundCmPerUs = speedOfSoundMps * 0.0001;

  // Step 5: Distance = (Duration * Speed) / 2 (Round-trip)
  float distance = (durationUs * speedOfSoundCmPerUs) / 2.0;

  Serial.printf("  [Timing] Echo Pulse Width: %lu us | Speed: %.1f m/s\n", durationUs, speedOfSoundMps);

  return distance;
}
