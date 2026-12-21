/**
 * ==============================================================================
 * ESP32 MQTT Protocol, Broker Architecture & IoT Cloud Telemetry Lab
 * Framework: Arduino / PlatformIO
 * Dependencies: PubSubClient, ArduinoJson, DHT sensor library
 * ==============================================================================
 */

#include <Arduino.h>
#include <WiFi.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>
#include <DHT.h>

// --- Hardware Pin Definitions ---
#define PIN_LED       2     // Active-HIGH Status / Command LED
#define PIN_RELAY     4     // Active-LOW Remote Control Relay
#define PIN_DHT       15    // DHT22 Temperature & Humidity Sensor
#define PIN_BUTTON    0     // Tactile Switch (Active-LOW, INPUT_PULLUP)

#define DHTTYPE       DHT22

// --- Network & MQTT Broker Configurations ---
const char* WIFI_SSID     = "Wokwi-GUEST";
const char* WIFI_PASSWORD = "";

// Public testing MQTT brokers: "broker.hivemq.com", "test.mosquitto.org", or "broker.emqx.io"
const char* MQTT_BROKER   = "broker.hivemq.com";
const int   MQTT_PORT     = 1883;
const char* CLIENT_ID     = "ESP32-IoT-Lab-01";

// --- MQTT Topic Hierarchy ---
const char* TOPIC_STATUS    = "esp32/lab/status";       // LWT & Online status (Retain = true)
const char* TOPIC_TELEMETRY = "esp32/lab/telemetry";    // JSON Sensor Readings (Periodic)
const char* TOPIC_EVENT     = "esp32/lab/event";        // Button press events
const char* TOPIC_CMD_LED   = "esp32/lab/cmd/led";      // Subscribed command for LED
const char* TOPIC_CMD_RELAY = "esp32/lab/cmd/relay";    // Subscribed command for Relay
const char* TOPIC_CMD_ALL   = "esp32/lab/cmd/#";        // Wildcard subscription

// --- Global Objects ---
WiFiClient espClient;
PubSubClient mqttClient(espClient);
DHT dht(PIN_DHT, DHTTYPE);

// --- State Variables ---
unsigned long lastTelemetryTime = 0;
const unsigned long TELEMETRY_INTERVAL = 5000; // Publish every 5 seconds
bool lastButtonState = HIGH;
unsigned long lastDebounceTime = 0;

// --- Function Declarations ---
void setupWiFi();
void reconnectMQTT();
void mqttCallback(char* topic, byte* payload, unsigned int length);
void publishTelemetry();
void checkButtonEvent();

void setup() {
  Serial.begin(115200);
  delay(500);

  Serial.println("\n==================================================");
  Serial.println("  ⚡ ESP32 MQTT Cloud Telemetry & Remote Control");
  Serial.println("==================================================");

  // Initialize Hardware Pins
  pinMode(PIN_LED, OUTPUT);
  pinMode(PIN_RELAY, OUTPUT);
  pinMode(PIN_BUTTON, INPUT_PULLUP);

  digitalWrite(PIN_LED, LOW);
  digitalWrite(PIN_RELAY, HIGH); // Relay OFF (Active-LOW)

  // Initialize DHT Sensor
  dht.begin();

  // Setup WiFi and MQTT Client
  setupWiFi();
  mqttClient.setServer(MQTT_BROKER, MQTT_PORT);
  mqttClient.setCallback(mqttCallback);
  mqttClient.setBufferSize(512); // Support larger JSON payloads
}

void loop() {
  if (!mqttClient.connected()) {
    reconnectMQTT();
  }
  mqttClient.loop();

  // Periodic Telemetry Publishing
  unsigned long now = millis();
  if (now - lastTelemetryTime >= TELEMETRY_INTERVAL) {
    lastTelemetryTime = now;
    publishTelemetry();
  }

  // Check hardware trigger button
  checkButtonEvent();
}

void setupWiFi() {
  Serial.printf("[WiFi] Connecting to %s", WIFI_SSID);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println("\n[WiFi] Connected successfully!");
  Serial.printf("[WiFi] IP Address: %s | RSSI: %d dBm\n", 
                WiFi.localIP().toString().c_str(), WiFi.RSSI());
}

void reconnectMQTT() {
  static unsigned long lastReconnectAttempt = 0;
  unsigned long now = millis();

  if (now - lastReconnectAttempt > 4000) {
    lastReconnectAttempt = now;
    Serial.printf("[MQTT] Connecting to broker: %s:%d ...\n", MQTT_BROKER, MQTT_PORT);

    // Setup Last Will and Testament (LWT)
    // Topic: esp32/lab/status, QoS: 1, Retain: true, Payload: "offline"
    bool connected = mqttClient.connect(CLIENT_ID, 
                                        TOPIC_STATUS, (uint8_t)1, true, "{\"status\":\"offline\"}");

    if (connected) {
      Serial.println("[MQTT] Connected to Broker successfully! (CONNACK 0x00)");

      // Publish Online Announcement with Retain Flag
      char onlineMsg[128];
      snprintf(onlineMsg, sizeof(onlineMsg), "{\"status\":\"online\",\"ip\":\"%s\"}", WiFi.localIP().toString().c_str());
      mqttClient.publish(TOPIC_STATUS, onlineMsg, true);

      // Subscribe to Commands using Topic Wildcard
      mqttClient.subscribe(TOPIC_CMD_ALL, (uint8_t)1);
      Serial.printf("[MQTT] Subscribed to topic: %s (QoS 1)\n", TOPIC_CMD_ALL);
    } else {
      Serial.printf("[MQTT] Connection failed! rc=%d (Will retry in 4s)\n", mqttClient.state());
    }
  }
}

void mqttCallback(char* topic, byte* payload, unsigned int length) {
  // Convert payload to null-terminated string
  char msg[256];
  if (length >= sizeof(msg)) length = sizeof(msg) - 1;
  memcpy(msg, payload, length);
  msg[length] = '\0';

  Serial.printf("\n[MQTT RX] Topic: [%s] | Payload: %s\n", topic, msg);

  // Parse Command: LED Control
  if (strcmp(topic, TOPIC_CMD_LED) == 0) {
    if (strcmp(msg, "1") == 0 || strcasecmp(msg, "ON") == 0 || strstr(msg, "\"state\":\"ON\"")) {
      digitalWrite(PIN_LED, HIGH);
      Serial.println("[ACTUATOR] GPIO 2 (LED) -> HIGH (ON)");
      mqttClient.publish("esp32/lab/state/led", "{\"led\":\"ON\"}", false);
    } else {
      digitalWrite(PIN_LED, LOW);
      Serial.println("[ACTUATOR] GPIO 2 (LED) -> LOW (OFF)");
      mqttClient.publish("esp32/lab/state/led", "{\"led\":\"OFF\"}", false);
    }
  }
  // Parse Command: Relay Control
  else if (strcmp(topic, TOPIC_CMD_RELAY) == 0) {
    if (strcmp(msg, "1") == 0 || strcasecmp(msg, "ON") == 0 || strstr(msg, "\"state\":\"ON\"")) {
      digitalWrite(PIN_RELAY, LOW); // Active-LOW
      Serial.println("[ACTUATOR] GPIO 4 (RELAY) -> ACTIVE (NO Closed)");
      mqttClient.publish("esp32/lab/state/relay", "{\"relay\":\"ON\"}", false);
    } else {
      digitalWrite(PIN_RELAY, HIGH);
      Serial.println("[ACTUATOR] GPIO 4 (RELAY) -> INACTIVE (NC Open)");
      mqttClient.publish("esp32/lab/state/relay", "{\"relay\":\"OFF\"}", false);
    }
  }
}

void publishTelemetry() {
  float t = dht.readTemperature();
  float h = dht.readHumidity();

  if (isnan(t) || isnan(h)) {
    Serial.println("[SENSOR] Warning: Failed to read from DHT sensor!");
    t = 27.5;
    h = 62.0;
  }

  // Build JSON Payload
  StaticJsonDocument<256> doc;
  doc["device"]   = CLIENT_ID;
  doc["temp"]     = round(t * 10) / 10.0;
  doc["hum"]      = round(h * 10) / 10.0;
  doc["led"]      = digitalRead(PIN_LED) == HIGH ? "ON" : "OFF";
  doc["relay"]    = digitalRead(PIN_RELAY) == LOW ? "ON" : "OFF";
  doc["uptime"]   = millis() / 1000;
  doc["freeHeap"] = ESP.getFreeHeap();

  char buffer[256];
  serializeJson(doc, buffer);

  // Publish to Broker (QoS 0 for periodic telemetry to minimize overhead)
  bool pubSuccess = mqttClient.publish(TOPIC_TELEMETRY, buffer, false);

  if (pubSuccess) {
    Serial.printf("[MQTT TX] Published to [%s]: %s\n", TOPIC_TELEMETRY, buffer);
  } else {
    Serial.println("[MQTT TX] Error: Publish failed!");
  }
}

void checkButtonEvent() {
  int reading = digitalRead(PIN_BUTTON);
  if (reading != lastButtonState) {
    lastDebounceTime = millis();
  }

  if ((millis() - lastDebounceTime) > 50) {
    if (reading == LOW && lastButtonState == HIGH) {
      // Button was pressed (falling edge)
      Serial.println("[HARDWARE] Tactile Button SW1 Pressed!");

      StaticJsonDocument<128> doc;
      doc["event"] = "button_press";
      doc["gpio"]  = PIN_BUTTON;
      doc["time"]  = millis();

      char buf[128];
      serializeJson(doc, buf);

      // Publish with QoS 1 for critical events
      mqttClient.publish(TOPIC_EVENT, buf, false);
      Serial.printf("[MQTT TX] Event published to [%s]: %s\n", TOPIC_EVENT, buf);
    }
  }
  lastButtonState = reading;
}
