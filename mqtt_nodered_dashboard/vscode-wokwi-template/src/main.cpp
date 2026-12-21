#include <Arduino.h>
#include <WiFi.h>
#include <PubSubClient.h>
#include <DHT.h>

#define DHTPIN 4
#define DHTTYPE DHT22
#define RELAY_PIN 18
#define PWM_PIN 2

const char* ssid = "Wokwi-GUEST";
const char* password = "";
const char* mqtt_server = "broker.hivemq.com";

WiFiClient espClient;
PubSubClient client(espClient);
DHT dht(DHTPIN, DHTTYPE);

void mqttCallback(char* topic, byte* payload, unsigned int length) {
  String msg;
  for (unsigned int i = 0; i < length; i++) msg += (char)payload[i];
  Serial.printf("RX [%s]: %s\n", topic, msg.c_str());

  if (String(topic) == "lab14/farm/cmd/relay") {
    digitalWrite(RELAY_PIN, msg == "ON" ? HIGH : LOW);
  } else if (String(topic) == "lab14/farm/cmd/pwm") {
    analogWrite(PWM_PIN, constrain(msg.toInt(), 0, 255));
  }
}

void reconnect() {
  while (!client.connected()) {
    if (client.connect("ESP32_LAB14_Farm", "lab14/farm/status", 1, true, "OFFLINE")) {
      client.publish("lab14/farm/status", "ONLINE", true);
      client.subscribe("lab14/farm/cmd/#", 1);
      Serial.println("MQTT Connected & Subscribed to lab14/farm/cmd/#");
    } else {
      delay(2000);
    }
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(RELAY_PIN, OUTPUT);
  pinMode(PWM_PIN, OUTPUT);
  dht.begin();
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(300);
    Serial.print(".");
  }
  Serial.println("\nWiFi Connected!");
  client.setServer(mqtt_server, 1883);
  client.setCallback(mqttCallback);
}

void loop() {
  if (!client.connected()) reconnect();
  client.loop();

  static unsigned long lastPub = 0;
  if (millis() - lastPub > 2000) {
    lastPub = millis();
    float t = dht.readTemperature();
    float h = dht.readHumidity();
    if (isnan(t)) { t = 29.5; h = 62.0; }
    String json = "{\"temp\":" + String(t, 1) + ",\"hum\":" + String(h, 1) + "}";
    client.publish("lab14/farm/telemetry", json.c_str());
    Serial.println("PUB Telemetry: " + json);
  }
}
