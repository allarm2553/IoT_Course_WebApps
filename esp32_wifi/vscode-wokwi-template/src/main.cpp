/**
 * ==============================================================================
 * Project: ESP32 WiFi Modes, Return Status & Event Architecture
 * Lab 08: Interactive Microcontroller Engineering Studio
 * 
 * Features:
 *   - WiFi Modes: WIFI_STA, WIFI_AP, WIFI_AP_STA, WIFI_OFF
 *   - Return Code Inspection: wl_status_t (WL_CONNECTED, WL_DISCONNECTED, etc.)
 *   - Event System: WiFi.onEvent() callback handling
 *   - Network Scanner: WiFi.scanNetworks() analysis (SSID, RSSI, Encryption)
 *   - OLED Display (SSD1306): Live WiFi state, IP Address, Mode & RSSI
 *   - Pushbutton (GPIO 15): Mode Switcher (STA -> AP -> AP+STA -> Scan)
 * ==============================================================================
 */

#include <Arduino.h>
#include <WiFi.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

// --- Pin Definitions ---
#define PIN_BUTTON       15      // Pushbutton for switching WiFi modes
#define PIN_LED_STA      2       // Onboard LED indicates STA Connected
#define PIN_SDA          21      // OLED SDA
#define PIN_SCL          22      // OLED SCL

// --- OLED Configuration ---
#define SCREEN_WIDTH     128
#define SCREEN_HEIGHT    64
#define OLED_RESET       -1
#define SCREEN_ADDRESS   0x3C
Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);

// --- WiFi Credentials ---
// In Wokwi simulation, "Wokwi-GUEST" is the virtual AP
const char* STA_SSID     = "Wokwi-GUEST";
const char* STA_PASS     = "";
const char* AP_SSID      = "ESP32-LAB-AP";
const char* AP_PASS      = "12345678";

// --- System State Machine ---
enum WiFiLabMode {
  MODE_STA = 0,
  MODE_AP,
  MODE_AP_STA,
  MODE_SCAN
};
WiFiLabMode currentMode = MODE_STA;

// Button debounce
int lastButtonState = HIGH;
int buttonState = HIGH;
unsigned long lastDebounceTime = 0;
const unsigned long DEBOUNCE_DELAY = 50;

// Timing
unsigned long lastDisplayUpdate = 0;
const unsigned long DISPLAY_INTERVAL = 1000;

// Function Prototypes
void setWiFiMode(WiFiLabMode mode);
void handleButton();
void updateDisplay();
const char* getWiFiStatusString(wl_status_t status);
void WiFiEvent(WiFiEvent_t event);
void performWiFiScan();

void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.println("\n=======================================================");
  Serial.println("  📶 ESP32 WiFi Modes, Return Status & Event Lab");
  Serial.println("=======================================================");

  pinMode(PIN_BUTTON, INPUT_PULLUP);
  pinMode(PIN_LED_STA, OUTPUT);
  digitalWrite(PIN_LED_STA, LOW);

  // Initialize OLED
  Wire.begin(PIN_SDA, PIN_SCL);
  if (!display.begin(SSD1306_SWITCHCAPVCC, SCREEN_ADDRESS)) {
    Serial.println("❌ SSD1306 OLED initialization failed!");
  } else {
    Serial.println("✓ SSD1306 OLED initialized at 0x3C");
    display.clearDisplay();
    display.setTextColor(SSD1306_WHITE);
    display.setTextSize(1);
    display.setCursor(14, 15);
    display.println("ESP32 WiFi LAB");
    display.setCursor(18, 32);
    display.println("Initializing...");
    display.display();
    delay(1000);
  }

  // Register WiFi Event Callback
  WiFi.onEvent(WiFiEvent);

  // Start in STA Mode
  setWiFiMode(MODE_STA);
}

void loop() {
  handleButton();

  // Periodically update OLED and Serial status
  if (millis() - lastDisplayUpdate >= DISPLAY_INTERVAL) {
    lastDisplayUpdate = millis();
    updateDisplay();

    wl_status_t st = WiFi.status();
    Serial.printf("[WiFi Status] Code: %d (%s) | Mode: %d | Local IP: %s | RSSI: %d dBm\n",
      st, getWiFiStatusString(st), WiFi.getMode(),
      (WiFi.getMode() == WIFI_AP) ? WiFi.softAPIP().toString().c_str() : WiFi.localIP().toString().c_str(),
      WiFi.RSSI()
    );

    // Sync LED with STA connection status
    digitalWrite(PIN_LED_STA, (st == WL_CONNECTED) ? HIGH : LOW);
  }
}

void setWiFiMode(WiFiLabMode mode) {
  currentMode = mode;
  display.clearDisplay();
  display.setCursor(0, 0);
  display.println("Switching Mode...");
  display.display();

  switch (mode) {
    case MODE_STA:
      Serial.println("\n>>> [SWITCH] Setting Mode: WIFI_STA (Station Mode)");
      WiFi.mode(WIFI_STA);
      WiFi.disconnect();
      delay(100);
      Serial.printf("Connecting to AP: %s ...\n", STA_SSID);
      WiFi.begin(STA_SSID, STA_PASS);
      break;

    case MODE_AP:
      Serial.println("\n>>> [SWITCH] Setting Mode: WIFI_AP (Soft Access Point)");
      WiFi.disconnect();
      WiFi.mode(WIFI_AP);
      // bool softAP(const char* ssid, const char* passphrase, int channel, int ssid_hidden, int max_connection)
      if (WiFi.softAP(AP_SSID, AP_PASS, 1, 0, 4)) {
        Serial.printf("✓ SoftAP Started! SSID: %s | IP: %s\n", AP_SSID, WiFi.softAPIP().toString().c_str());
      } else {
        Serial.println("❌ Failed to start SoftAP");
      }
      break;

    case MODE_AP_STA:
      Serial.println("\n>>> [SWITCH] Setting Mode: WIFI_AP_STA (Dual Mode)");
      WiFi.mode(WIFI_AP_STA);
      WiFi.softAP(AP_SSID, AP_PASS);
      WiFi.begin(STA_SSID, STA_PASS);
      Serial.printf("✓ Dual Mode Activated! AP IP: %s | Connecting STA...\n", WiFi.softAPIP().toString().c_str());
      break;

    case MODE_SCAN:
      Serial.println("\n>>> [SWITCH] Performing WiFi Scan (WiFi.scanNetworks())...");
      WiFi.mode(WIFI_STA);
      WiFi.disconnect();
      performWiFiScan();
      break;
  }
}

void performWiFiScan() {
  display.clearDisplay();
  display.setTextSize(1);
  display.setCursor(0, 0);
  display.println("Scanning 2.4GHz WiFi...");
  display.display();

  // int16_t scanNetworks(bool async = false, bool show_hidden = false, bool passive = false, uint32_t max_ms_per_chan = 300)
  int n = WiFi.scanNetworks();
  Serial.println("-------------------------------------------------------");
  Serial.printf("Scan Complete. Found %d networks:\n", n);
  
  if (n == 0) {
    Serial.println("  No networks discovered.");
  } else {
    for (int i = 0; i < n; ++i) {
      Serial.printf("  %2d: %-20s | RSSI: %3d dBm | Ch: %2d | Enc: %s\n",
        i + 1,
        WiFi.SSID(i).c_str(),
        WiFi.RSSI(i),
        WiFi.channel(i),
        (WiFi.encryptionType(i) == WIFI_AUTH_OPEN) ? "Open" : "Encrypted"
      );
    }
  }
  Serial.println("-------------------------------------------------------");
  WiFi.scanDelete(); // Free memory
}

void handleButton() {
  int reading = digitalRead(PIN_BUTTON);
  if (reading != lastButtonState) {
    lastDebounceTime = millis();
  }

  if ((millis() - lastDebounceTime) > DEBOUNCE_DELAY) {
    if (reading != buttonState) {
      buttonState = reading;
      // When button pressed down
      if (buttonState == LOW) {
        int nextMode = (currentMode + 1) % 4;
        setWiFiMode((WiFiLabMode)nextMode);
      }
    }
  }
  lastButtonState = reading;
}

const char* getWiFiStatusString(wl_status_t status) {
  switch (status) {
    case WL_NO_SHIELD:       return "WL_NO_SHIELD (255)";
    case WL_IDLE_STATUS:     return "WL_IDLE_STATUS (0)";
    case WL_NO_SSID_AVAIL:   return "WL_NO_SSID_AVAIL (1)";
    case WL_SCAN_COMPLETED:  return "WL_SCAN_COMPLETED (2)";
    case WL_CONNECTED:       return "WL_CONNECTED (3)";
    case WL_CONNECT_FAILED:  return "WL_CONNECT_FAILED (4)";
    case WL_CONNECTION_LOST: return "WL_CONNECTION_LOST (5)";
    case WL_DISCONNECTED:    return "WL_DISCONNECTED (6)";
    default:                 return "UNKNOWN";
  }
}

// WiFi Event Handler Callback
void WiFiEvent(WiFiEvent_t event) {
  Serial.printf("[WiFi-Event] Event ID: %d - ", event);
  switch (event) {
    case ARDUINO_EVENT_WIFI_STA_START:
      Serial.println("STA Client Started");
      break;
    case ARDUINO_EVENT_WIFI_STA_CONNECTED:
      Serial.println("Connected to Access Point!");
      break;
    case ARDUINO_EVENT_WIFI_STA_GOT_IP:
      Serial.printf("Got IP Address: %s\n", WiFi.localIP().toString().c_str());
      break;
    case ARDUINO_EVENT_WIFI_STA_DISCONNECTED:
      Serial.println("Disconnected from AP. Retrying...");
      break;
    case ARDUINO_EVENT_WIFI_AP_START:
      Serial.println("SoftAP Server Started");
      break;
    case ARDUINO_EVENT_WIFI_AP_STACONNECTED:
      Serial.println("Client Connected to SoftAP!");
      break;
    case ARDUINO_EVENT_WIFI_AP_STADISCONNECTED:
      Serial.println("Client Disconnected from SoftAP");
      break;
    default:
      Serial.println("Event Processed");
      break;
  }
}

void updateDisplay() {
  display.clearDisplay();
  display.setTextSize(1);
  display.setTextColor(SSD1306_WHITE);

  // Line 1: Header
  display.fillRect(0, 0, 128, 12, SSD1306_WHITE);
  display.setTextColor(SSD1306_BLACK, SSD1306_WHITE);
  display.setCursor(4, 2);
  display.print("ESP32 WiFi LAB");
  display.setCursor(96, 2);
  
  if (currentMode == MODE_STA) display.print("[STA]");
  else if (currentMode == MODE_AP) display.print("[ AP]");
  else if (currentMode == MODE_AP_STA) display.print("[DUAL]");
  else display.print("[SCAN]");

  display.setTextColor(SSD1306_WHITE);

  // Line 2: Status
  display.setCursor(0, 16);
  wl_status_t st = WiFi.status();
  display.printf("Status: %d ", st);
  if (st == WL_CONNECTED) display.print("(CONN)");
  else if (st == WL_DISCONNECTED) display.print("(DISC)");
  else display.print("(IDLE)");

  // Line 3: IP Address
  display.setCursor(0, 28);
  if (currentMode == MODE_AP) {
    display.printf("AP IP: %s", WiFi.softAPIP().toString().c_str());
  } else {
    display.printf("IP: %s", (st == WL_CONNECTED) ? WiFi.localIP().toString().c_str() : "0.0.0.0");
  }

  // Line 4: Signal / Clients
  display.setCursor(0, 40);
  if (currentMode == MODE_AP) {
    display.printf("Clients: %d (SSID: %s)", WiFi.softAPgetStationNum(), AP_SSID);
  } else {
    display.printf("RSSI: %d dBm", WiFi.RSSI());
    // Draw RSSI signal bars
    int bars = 0;
    int rssi = WiFi.RSSI();
    if (rssi > -60) bars = 4;
    else if (rssi > -70) bars = 3;
    else if (rssi > -80) bars = 2;
    else if (rssi > -90) bars = 1;

    for (int b = 0; b < 4; b++) {
      if (b < bars) {
        display.fillRect(100 + b * 6, 48 - (b + 1) * 2, 4, (b + 1) * 2, SSD1306_WHITE);
      } else {
        display.drawRect(100 + b * 6, 48 - (b + 1) * 2, 4, (b + 1) * 2, SSD1306_WHITE);
      }
    }
  }

  // Line 5: Instruction hint
  display.setCursor(0, 54);
  display.print("BTN(15): Switch Mode");

  display.display();
}
