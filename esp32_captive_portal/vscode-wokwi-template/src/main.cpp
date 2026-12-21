#include <WiFi.h>
#include <WebServer.h>
#include <DNSServer.h>
#include <Preferences.h>
#include <Wire.h>
#include <Adafruit_SSD1306.h>

// IPST-WiFi (ESP32) Hardware Pinout Standard
#define LED_STATUS_PIN 18
#define BTN_RESET_PIN  0
#define OLED_SDA       21
#define OLED_SCL       22

DNSServer dnsServer;
WebServer server(80);
Preferences prefs;
Adafruit_SSD1306 oled(128, 64, &Wire, -1);

void showOled(const String &l1, const String &l2, const String &l3) {
  oled.clearDisplay();
  oled.setTextSize(1);
  oled.setTextColor(SSD1306_WHITE);
  oled.setCursor(0, 0);
  oled.println("IPST-WiFi Captive");
  oled.println("------------------");
  oled.println(l1);
  oled.println(l2);
  oled.println(l3);
  oled.display();
}

void startCaptivePortal() {
  WiFi.mode(WIFI_AP);
  WiFi.softAP("ESP32-IPST-Setup");
  dnsServer.start(53, "*", WiFi.softAPIP());
  showOled("MODE: AP PORTAL", "SSID: ESP32-IPST", "IP: 192.168.4.1");

  server.on("/", []() {
    server.send(200, "text/html",
      "<h2>IPST-WiFi Captive Portal</h2><form method=POST action=/save>"
      "SSID:<input name=s><br>PASS:<input name=p type=password><br>"
      "<button>Save to NVS & Reboot</button></form>");
  });
  server.on("/save", HTTP_POST, []() {
    prefs.begin("wifi-cfg", false);
    prefs.putString("ssid", server.arg("s"));
    prefs.putString("pass", server.arg("p"));
    prefs.end();
    server.send(200, "text/plain", "Saved to NVS Flash! Rebooting...");
    delay(800);
    ESP.restart();
  });
  server.onNotFound([]() {
    server.sendHeader("Location", "http://192.168.4.1/", true);
    server.send(302, "text/plain", "");
  });
  server.begin();
}

void setup() {
  Serial.begin(115200);
  pinMode(LED_STATUS_PIN, OUTPUT);
  pinMode(BTN_RESET_PIN, INPUT_PULLUP);
  Wire.begin(OLED_SDA, OLED_SCL);
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);

  if (digitalRead(BTN_RESET_PIN) == LOW) {
    prefs.begin("wifi-cfg", false);
    prefs.clear();
    prefs.end();
    Serial.println("[NVS] Factory Reset Triggered via GPIO 0");
  }

  prefs.begin("wifi-cfg", true);
  String ssid = prefs.getString("ssid", "");
  String pass = prefs.getString("pass", "");
  prefs.end();

  if (ssid.length() == 0) {
    startCaptivePortal();
    return;
  }
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid.c_str(), pass.c_str());
  showOled("MODE: STA", "SSID: " + ssid, "Connecting...");
}

void loop() {
  dnsServer.processNextRequest();
  server.handleClient();
  digitalWrite(LED_STATUS_PIN, WiFi.status() == WL_CONNECTED ? HIGH : (millis() / 300) % 2);
}
