#include <Arduino.h>
#include <WiFi.h>
#include <PubSubClient.h>

const char* ssid = "Wokwi-GUEST";
const char* password = "";
const char* mqtt_server = "broker.hivemq.com";
const int LED_PIN = 2;

WiFiClient espClient;
PubSubClient client(espClient);

void setup() {
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(115200);
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) delay(300);
  Serial.println("\nWiFi Connected! Streaming to Node-RED -> PostgreSQL...");
  client.setServer(mqtt_server, 1883);
}

void loop() {
  if (!client.connected()) client.connect("ESP32_LAB15_Logger");
  client.loop();

  digitalWrite(LED_PIN, HIGH);
  float t = 28.0 + (random(0, 90) / 10.0);
  float h = 55.0 + random(0, 25);
  int soil = random(30, 80);
  String json = "{\"device\":\"ESP32_FARM_01\",\"temp\":" + String(t, 1) + ",\"hum\":" + String(h, 0) + ",\"soil\":" + String(soil) + "}";
  client.publish("lab15/sensor/data", json.c_str());
  Serial.println("Logged: " + json);
  delay(200);
  digitalWrite(LED_PIN, LOW);
  delay(2800);
}
