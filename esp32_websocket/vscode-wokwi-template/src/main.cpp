/**
 * ==============================================================================
 * Project: ESP32 High-Performance Full-Duplex WebSocket Server
 * Lab 09: Interactive Microcontroller Engineering Studio
 * 
 * Hardware:
 *   - ESP32 DevKit v4
 *   - Potentiometer (ADC1_CH6) -> GPIO 34 (Telemetry Streaming)
 *   - Relay Module (Active-LOW) -> GPIO 18 (Bidirectional Actuator)
 *   - Status LED -> GPIO 2 (Client Connection Indicator)
 *   - OLED Display SSD1306 (128x64) -> SDA: GPIO 21, SCL: GPIO 22 (0x3C)
 * 
 * Protocols:
 *   - RFC 6455 WebSocket Protocol (/ws endpoint)
 *   - AsyncTCP & ESPAsyncWebServer Event-Driven Architecture
 *   - JSON Payload over WebSocket (ArduinoJson v6)
 * ==============================================================================
 */

#include <Arduino.h>
#include <WiFi.h>
#include <AsyncTCP.h>
#include <ESPAsyncWebServer.h>
#include <ArduinoJson.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

// --- Pin Definitions ---
#define PIN_POT          34      // Analog Potentiometer (ADC 0-4095)
#define PIN_RELAY        18      // Relay Module (Active-LOW: LOW=ON, HIGH=OFF)
#define PIN_LED          2       // Onboard LED
#define PIN_SDA          21      // I2C SDA
#define PIN_SCL          22      // I2C SCL

// --- OLED Configuration ---
#define SCREEN_WIDTH     128
#define SCREEN_HEIGHT    64
#define OLED_RESET       -1
#define SCREEN_ADDRESS   0x3C
Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);

// --- Network Credentials ---
// In Wokwi simulation, connects to "Wokwi-GUEST", with fallback to SoftAP
const char* WIFI_SSID   = "Wokwi-GUEST";
const char* WIFI_PASS   = "";

// Web & WebSocket Servers
AsyncWebServer server(80);
AsyncWebSocket ws("/ws");

// --- System State Variables ---
bool relayState = false;         // false = OFF (HIGH), true = ON (LOW)
bool ledState = false;           // false = OFF, true = ON
int lastPotValue = 0;
unsigned long lastTelemetryTime = 0;
const unsigned long TELEMETRY_INTERVAL = 100; // 10 Hz telemetry stream
unsigned long lastDisplayTime = 0;
uint32_t totalMessagesReceived = 0;
uint32_t totalMessagesSent = 0;

// Embedded HTML/JavaScript Web Client
const char index_html[] PROGMEM = R"rawliteral(
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>ESP32 WebSocket Client Dashboard</title>
  <style>
    body { font-family: sans-serif; background: #0f172a; color: #f8fafc; padding: 20px; text-align: center; }
    .card { background: #1e293b; border-radius: 12px; padding: 20px; max-width: 500px; margin: 0 auto; box-shadow: 0 4px 20px rgba(0,0,0,0.5); }
    h2 { color: #38bdf8; }
    .btn { padding: 12px 24px; border: none; border-radius: 8px; font-weight: bold; cursor: pointer; font-size: 1rem; margin: 6px; }
    .btn-green { background: #10b981; color: white; }
    .btn-red { background: #f43f5e; color: white; }
    .val-box { font-size: 2rem; color: #f59e0b; font-family: monospace; margin: 15px 0; }
    .status { font-size: 0.85rem; color: #94a3b8; }
  </style>
</head>
<body>
  <div class="card">
    <h2>⚡ ESP32 WebSocket Dashboard</h2>
    <p class="status" id="ws-status">Connecting to ws://' + location.host + '/ws ...</p>
    <div>
      <p>Potentiometer Real-Time Telemetry:</p>
      <div class="val-box" id="pot-val">0</div>
      <p id="volt-val">0.00 V</p>
    </div>
    <hr style="border-color:#334155;margin:20px 0;">
    <div>
      <p>Actuator Remote Control:</p>
      <button class="btn btn-green" onclick="sendCommand('relay', true)">RELAY ON</button>
      <button class="btn btn-red" onclick="sendCommand('relay', false)">RELAY OFF</button>
      <br>
      <button class="btn" style="background:#38bdf8;color:#0f172a;" onclick="sendCommand('led', !ledOn)">TOGGLE LED</button>
    </div>
  </div>
  <script>
    let ws = new WebSocket(`ws://${location.host}/ws`);
    let ledOn = false;
    ws.onopen = () => { document.getElementById('ws-status').textContent = '✓ WebSocket Connected (Full-Duplex Active)'; document.getElementById('ws-status').style.color = '#34d399'; };
    ws.onclose = () => { document.getElementById('ws-status').textContent = '❌ WebSocket Disconnected. Retrying...'; document.getElementById('ws-status').style.color = '#f43f5e'; setTimeout(() => location.reload(), 2000); };
    ws.onmessage = (event) => {
      let data = JSON.parse(event.data);
      if (data.pot !== undefined) {
        document.getElementById('pot-val').textContent = data.pot;
        document.getElementById('volt-val').textContent = ((data.pot * 3.3) / 4095).toFixed(2) + ' V';
      }
      if (data.led !== undefined) ledOn = data.led;
    };
    function sendCommand(actuator, state) {
      ws.send(JSON.stringify({ action: actuator, state: state }));
    }
  </script>
</body>
</html>
)rawliteral";

// Function Prototypes
void onWsEvent(AsyncWebSocket *server, AsyncWebSocketClient *client, AwsEventType type, void *arg, uint8_t *data, size_t len);
void handleWebSocketMessage(void *arg, uint8_t *data, size_t len);
void broadcastTelemetry();
void updateDisplay();
void setRelay(bool state);
void setLed(bool state);

void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.println("\n=======================================================");
  Serial.println("  ⚡ ESP32 Full-Duplex WebSocket Server (RFC 6455)");
  Serial.println("=======================================================");

  // Initialize GPIOs
  pinMode(PIN_POT, INPUT);
  pinMode(PIN_RELAY, OUTPUT);
  pinMode(PIN_LED, OUTPUT);
  setRelay(false);
  setLed(false);

  // Initialize OLED SSD1306
  Wire.begin(PIN_SDA, PIN_SCL);
  if (!display.begin(SSD1306_SWITCHCAPVCC, SCREEN_ADDRESS)) {
    Serial.println("❌ SSD1306 OLED initialization failed!");
  } else {
    Serial.println("✓ SSD1306 OLED initialized at 0x3C (128x64)");
    display.clearDisplay();
    display.setTextColor(SSD1306_WHITE);
    display.setTextSize(1);
    display.setCursor(12, 15);
    display.println("ESP32 WEBSOCKET");
    display.setCursor(18, 32);
    display.println("Starting Server...");
    display.display();
  }

  // Connect to WiFi
  Serial.printf("Connecting to WiFi: %s ...\n", WIFI_SSID);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASS);

  unsigned long startAttemptTime = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - startAttemptTime < 8000) {
    delay(300);
    Serial.print(".");
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.printf("\n✓ WiFi Connected! IP: %s\n", WiFi.localIP().toString().c_str());
  } else {
    Serial.println("\n⚠️ WiFi STA failed. Starting SoftAP fallback: 'ESP32-WebSocket-AP'...");
    WiFi.mode(WIFI_AP);
    WiFi.softAP("ESP32-WebSocket-AP", "12345678");
    Serial.printf("✓ SoftAP Started! IP: %s\n", WiFi.softAPIP().toString().c_str());
  }

  // Initialize WebSocket Endpoint
  ws.onEvent(onWsEvent);
  server.addHandler(&ws);

  // Serve Web Client Dashboard at GET /
  server.on("/", HTTP_GET, [](AsyncWebServerRequest *request) {
    request->send_P(200, "text/html", index_html);
  });

  server.begin();
  Serial.println("✓ Asynchronous HTTP & WebSocket Server started on port 80!");
  Serial.println("  WebSocket Endpoint: ws://<IP_ADDRESS>/ws");
}

void loop() {
  unsigned long currentMillis = millis();

  // Periodically stream analog telemetry to all connected WebSocket clients
  if (currentMillis - lastTelemetryTime >= TELEMETRY_INTERVAL) {
    lastTelemetryTime = currentMillis;
    if (ws.count() > 0) {
      broadcastTelemetry();
    }
  }

  // Periodically update OLED display
  if (currentMillis - lastDisplayTime >= 500) {
    lastDisplayTime = currentMillis;
    updateDisplay();
  }

  // Cleanup disconnected clients to free memory
  ws.cleanupClients();
}

void onWsEvent(AsyncWebSocket *server, AsyncWebSocketClient *client, AwsEventType type, void *arg, uint8_t *data, size_t len) {
  switch (type) {
    case WS_EVT_CONNECT:
      Serial.printf("[WebSocket] Client #%u connected from %s (Total: %u)\n", 
        client->id(), client->remoteIP().toString().c_str(), server->count());
      
      // Send initial state to newly connected client
      {
        StaticJsonDocument<200> doc;
        doc["type"] = "welcome";
        doc["clientId"] = client->id();
        doc["relay"] = relayState;
        doc["led"] = ledState;
        String output;
        serializeJson(doc, output);
        client->text(output);
        totalMessagesSent++;
      }
      break;

    case WS_EVT_DISCONNECT:
      Serial.printf("[WebSocket] Client #%u disconnected (Remaining: %u)\n", client->id(), server->count());
      break;

    case WS_EVT_DATA:
      handleWebSocketMessage(arg, data, len);
      break;

    case WS_EVT_PONG:
      Serial.printf("[WebSocket] Received PONG heartbeat from client #%u\n", client->id());
      break;

    case WS_EVT_ERROR:
      Serial.printf("[WebSocket] Client #%u error (%u): %s\n", client->id(), *((uint16_t*)arg), (char*)data);
      break;
  }
}

void handleWebSocketMessage(void *arg, uint8_t *data, size_t len) {
  AwsFrameInfo *info = (AwsFrameInfo*)arg;
  
  // Verify message is a complete final text frame
  if (info->final && info->index == 0 && info->len == len && info->opcode == WS_TEXT) {
    data[len] = 0; // Null-terminate string
    totalMessagesReceived++;

    StaticJsonDocument<256> doc;
    DeserializationError error = deserializeJson(doc, (char*)data);

    if (error) {
      Serial.printf("[JSON] Deserialization error: %s\n", error.c_str());
      return;
    }

    const char* action = doc["action"];
    if (action != nullptr) {
      if (strcmp(action, "relay") == 0) {
        bool state = doc["state"];
        setRelay(state);
        Serial.printf("[Command] Relay changed to: %s\n", state ? "ON" : "OFF");
      } else if (strcmp(action, "led") == 0) {
        bool state = doc["state"];
        setLed(state);
        Serial.printf("[Command] LED changed to: %s\n", state ? "ON" : "OFF");
      }
      // Broadcast updated actuator states to all connected clients
      broadcastTelemetry();
    }
  }
}

void broadcastTelemetry() {
  int rawAdc = analogRead(PIN_POT);
  lastPotValue = rawAdc;

  StaticJsonDocument<200> doc;
  doc["pot"] = rawAdc;
  doc["volt"] = round((rawAdc * 3.3 / 4095.0) * 100.0) / 100.0;
  doc["relay"] = relayState;
  doc["led"] = ledState;
  doc["clients"] = ws.count();

  String output;
  serializeJson(doc, output);
  ws.textAll(output);
  totalMessagesSent++;
}

void setRelay(bool state) {
  relayState = state;
  // Optocoupler Relay is Active-LOW: LOW=ON, HIGH=OFF
  digitalWrite(PIN_RELAY, relayState ? LOW : HIGH);
}

void setLed(bool state) {
  ledState = state;
  digitalWrite(PIN_LED, ledState ? HIGH : LOW);
}

void updateDisplay() {
  display.clearDisplay();
  display.setTextSize(1);
  display.setTextColor(SSD1306_WHITE);

  // Line 1: Header Banner (Inverted White)
  display.fillRect(0, 0, 128, 12, SSD1306_WHITE);
  display.setTextColor(SSD1306_BLACK, SSD1306_WHITE);
  display.setCursor(4, 2);
  display.print("ESP32 WEBSOCKET");
  display.setCursor(96, 2);
  display.printf("C:%u", ws.count());

  display.setTextColor(SSD1306_WHITE);

  // Line 2: IP Address & Port
  display.setCursor(0, 16);
  IPAddress ip = (WiFi.getMode() == WIFI_AP) ? WiFi.softAPIP() : WiFi.localIP();
  display.printf("IP: %s:80", ip.toString().c_str());

  // Line 3: Telemetry Stream Value
  display.setCursor(0, 28);
  display.printf("ADC(34): %4d (%.2fV)", lastPotValue, (lastPotValue * 3.3 / 4095.0));

  // Progress bar for Potentiometer
  display.drawRect(0, 38, 128, 7, SSD1306_WHITE);
  int barW = map(constrain(lastPotValue, 0, 4095), 0, 4095, 0, 124);
  if (barW > 0) display.fillRect(2, 40, barW, 3, SSD1306_WHITE);

  // Line 4: Actuator States
  display.setCursor(0, 49);
  display.printf("RELAY: [%s] LED: [%s]", relayState ? "ON " : "OFF", ledState ? "ON " : "OFF");

  // Line 5: Traffic Counters
  display.setCursor(0, 57);
  display.printf("TX:%u RX:%u pkts", totalMessagesSent, totalMessagesReceived);

  display.display();
}
