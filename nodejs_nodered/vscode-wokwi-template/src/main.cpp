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
  while (WiFi.status() != WL_CONNECTED) {
    delay(300);
    Serial.print(".");
  }
  Serial.println("\nWiFi Connected! Connecting to MQTT Broker for Node-RED...");
  client.setServer(mqtt_server, 1883);
}

void loop() {
  if (!client.connected()) {
    client.connect("ESP32_LAB13_NodeRED");
  }
  client.loop();

  digitalWrite(LED_PIN, HIGH);
  float temp = 28.0 + (random(0, 80) / 10.0);
  String payload = "{\"temp\":" + String(temp, 1) + ",\"device\":\"ESP32_LAB13\"}";
  client.publish("mcu_lab13/sensor/temp", payload.c_str());
  Serial.println("Published to Node-RED: " + payload);
  delay(200);
  digitalWrite(LED_PIN, LOW);
  delay(2800);
}
