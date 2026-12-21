/**
 * ESP32 Web Server & IoT RESTful Control Lab
 * Architecture: Client-Server HTTP 1.1 + AJAX Dynamic Updates + FreeRTOS Heap Monitoring
 * Wokwi + PlatformIO Benchmark Project
 */

#include <Arduino.h>
#include <WiFi.h>
#include <WebServer.h>
#include <ArduinoJson.h>
#include <DHT.h>

// --- Pin Definitions ---
#define LED_PIN      2    // Onboard / External Blue LED
#define RELAY_PIN    4    // Active High Relay IN
#define DHT_PIN      15   // DHT22 Data Pin
#define DHT_TYPE     DHT22

// --- WiFi Configuration ---
const char* AP_SSID = "ESP32-IoT-Server";
const char* AP_PASS = "12345678";

// --- Global Objects & States ---
WebServer server(80);
DHT dht(DHT_PIN, DHT_TYPE);

bool ledState = false;
bool relayState = false;
float currentTemp = 28.5;
float currentHum = 65.0;
unsigned long requestCount = 0;

// --- Embedded Web Application (HTML / CSS / JavaScript in PROGMEM) ---
const char INDEX_HTML[] PROGMEM = R"rawliteral(
<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>ESP32 Web Server IoT Dashboard</title>
  <link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@600;800&family=Prompt:wght@300;400;600&family=JetBrains+Mono&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: #070b13;
      color: #e2e8f0;
      font-family: 'Prompt', sans-serif;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 20px;
    }
    .container {
      width: 100%;
      max-width: 600px;
      background: rgba(15, 23, 42, 0.85);
      backdrop-filter: blur(12px);
      border: 1px solid rgba(56, 189, 248, 0.25);
      border-radius: 16px;
      padding: 24px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.5);
    }
    header {
      text-align: center;
      margin-bottom: 20px;
      border-bottom: 1px solid rgba(255,255,255,0.1);
      padding-bottom: 12px;
    }
    h1 {
      font-family: 'Orbitron', monospace;
      color: #38bdf8;
      font-size: 1.5rem;
      letter-spacing: 1px;
    }
    .badge {
      display: inline-block;
      padding: 4px 10px;
      border-radius: 20px;
      font-size: 0.75rem;
      font-family: 'JetBrains Mono', monospace;
      background: rgba(56, 189, 248, 0.15);
      color: #38bdf8;
      border: 1px solid rgba(56, 189, 248, 0.3);
      margin-top: 6px;
    }
    .grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin-bottom: 20px;
    }
    .card {
      background: rgba(30, 41, 59, 0.6);
      border: 1px solid rgba(255,255,255,0.06);
      border-radius: 12px;
      padding: 16px;
      text-align: center;
    }
    .card-title {
      font-size: 0.85rem;
      color: #94a3b8;
      margin-bottom: 8px;
    }
    .val {
      font-family: 'JetBrains Mono', monospace;
      font-size: 1.8rem;
      font-weight: 700;
      color: #f8fafc;
    }
    .unit { font-size: 0.9rem; color: #64748b; }
    .btn-control {
      width: 100%;
      padding: 14px;
      margin-top: 10px;
      border: none;
      border-radius: 10px;
      font-family: 'Prompt', sans-serif;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 10px;
    }
    .btn-off {
      background: #334155;
      color: #cbd5e1;
    }
    .btn-on {
      background: linear-gradient(135deg, #0284c7, #38bdf8);
      color: #ffffff;
      box-shadow: 0 0 15px rgba(56, 189, 248, 0.5);
    }
    .btn-relay-on {
      background: linear-gradient(135deg, #059669, #34d399);
      color: #ffffff;
      box-shadow: 0 0 15px rgba(52, 211, 153, 0.5);
    }
    footer {
      margin-top: 16px;
      text-align: center;
      font-size: 0.8rem;
      color: #64748b;
      font-family: 'JetBrains Mono', monospace;
    }
    .status-dot {
      display: inline-block;
      width: 8px;
      height: 8px;
      background: #22c55e;
      border-radius: 50%;
      margin-right: 6px;
      box-shadow: 0 0 8px #22c55e;
    }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <h1>ESP32 WEB SERVER</h1>
      <div class="badge"><span class="status-dot"></span>HTTP 1.1 RESTful Server</div>
    </header>

    <div class="grid">
      <div class="card">
        <div class="card-title">🌡️ TEMPERATURE (DHT22)</div>
        <div class="val" id="tempVal">--</div>
        <span class="unit">°C</span>
      </div>
      <div class="card">
        <div class="card-title">💧 HUMIDITY (DHT22)</div>
        <div class="val" id="humVal">--</div>
        <span class="unit">% RH</span>
      </div>
    </div>

    <div class="card" style="margin-bottom: 16px;">
      <div class="card-title">💡 HARDWARE GPIO CONTROLLER</div>
      <button id="ledBtn" class="btn-control btn-off" onclick="togglePin('led')">
        <span>LED STATUS: OFF</span>
      </button>
      <button id="relayBtn" class="btn-control btn-off" onclick="togglePin('relay')">
        <span>RELAY STATUS: OFF</span>
      </button>
    </div>

    <footer>
      <div id="heapInfo">Free Heap: checking...</div>
      <div id="reqCount">Total Requests: 0</div>
    </footer>
  </div>

  <script>
    function updateDashboard(data) {
      document.getElementById('tempVal').innerText = data.temperature.toFixed(1);
      document.getElementById('humVal').innerText = data.humidity.toFixed(1);
      
      const ledBtn = document.getElementById('ledBtn');
      if (data.led) {
        ledBtn.className = 'btn-control btn-on';
        ledBtn.innerHTML = '💡 LED STATUS: ACTIVE (ON)';
      } else {
        ledBtn.className = 'btn-control btn-off';
        ledBtn.innerHTML = '⚪ LED STATUS: INACTIVE (OFF)';
      }

      const relayBtn = document.getElementById('relayBtn');
      if (data.relay) {
        relayBtn.className = 'btn-control btn-relay-on';
        relayBtn.innerHTML = '⚡ RELAY STATUS: CLOSED (ON)';
      } else {
        relayBtn.className = 'btn-control btn-off';
        relayBtn.innerHTML = '🔌 RELAY STATUS: OPEN (OFF)';
      }

      document.getElementById('heapInfo').innerText = 'Free Heap: ' + data.free_heap + ' bytes';
      document.getElementById('reqCount').innerText = 'Total Requests: ' + data.requests;
    }

    function fetchSensorData() {
      fetch('/api/status')
        .then(response => response.json())
        .then(data => updateDashboard(data))
        .catch(err => console.error('Fetch error:', err));
    }

    function togglePin(target) {
      fetch('/api/toggle?target=' + target, { method: 'POST' })
        .then(response => response.json())
        .then(data => updateDashboard(data))
        .catch(err => console.error('Toggle error:', err));
    }

    // Dynamic AJAX Polling every 1.5 seconds without full page reload
    setInterval(fetchSensorData, 1500);
    fetchSensorData();
  </script>
</body>
</html>
)rawliteral";

// --- HTTP Route Handlers ---

void handleRoot() {
  requestCount++;
  server.sendHeader("Connection", "close");
  server.send_P(200, "text/html", INDEX_HTML);
}

void handleStatus() {
  requestCount++;
  
  // Read DHT sensor
  float t = dht.readTemperature();
  float h = dht.readHumidity();
  if (!isnan(t)) currentTemp = t;
  if (!isnan(h)) currentHum = h;

  StaticJsonDocument<256> doc;
  doc["led"] = ledState;
  doc["relay"] = relayState;
  doc["temperature"] = currentTemp;
  doc["humidity"] = currentHum;
  doc["free_heap"] = ESP.getFreeHeap();
  doc["requests"] = requestCount;

  String jsonString;
  serializeJson(doc, jsonString);

  server.sendHeader("Access-Control-Allow-Origin", "*");
  server.send(200, "application/json", jsonString);
}

void handleToggle() {
  requestCount++;
  if (server.hasArg("target")) {
    String target = server.arg("target");
    if (target == "led") {
      ledState = !ledState;
      digitalWrite(LED_PIN, ledState ? HIGH : LOW);
    } else if (target == "relay") {
      relayState = !relayState;
      digitalWrite(RELAY_PIN, relayState ? HIGH : LOW);
    }
  }
  handleStatus();
}

void handleNotFound() {
  requestCount++;
  String message = "404 Not Found\n\n";
  message += "URI: " + server.uri() + "\n";
  message += "Method: " + String((server.method() == HTTP_GET) ? "GET" : "POST") + "\n";
  server.send(404, "text/plain", message);
}

void setup() {
  Serial.begin(115200);
  delay(500);

  // Initialize GPIO Pins
  pinMode(LED_PIN, OUTPUT);
  pinMode(RELAY_PIN, OUTPUT);
  digitalWrite(LED_PIN, LOW);
  digitalWrite(RELAY_PIN, LOW);

  // Initialize Sensors
  dht.begin();

  // Initialize WiFi (Support both SoftAP and Wokwi Virtual Network)
  Serial.println("\n=============================================");
  Serial.println("  🌐 Starting ESP32 Web Server Subsystem");
  Serial.println("=============================================");
  WiFi.mode(WIFI_AP_STA);
  WiFi.softAP(AP_SSID, AP_PASS);

  Serial.print("  [WiFi STA] Connecting to Wokwi-GUEST");
  WiFi.begin("Wokwi-GUEST", "");
  int retries = 0;
  while (WiFi.status() != WL_CONNECTED && retries < 25) {
    delay(200);
    Serial.print(".");
    retries++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n  [WiFi STA] Connected to Wokwi Virtual Network!");
    Serial.print("  [WiFi STA] Station IP: ");
    Serial.println(WiFi.localIP());
    Serial.println("  ---------------------------------------------");
    Serial.println("  👉 Open in your Mac Browser: http://localhost:8180/");
    Serial.println("  ---------------------------------------------");
  } else {
    Serial.println("\n  [WiFi STA] Note: Wokwi-GUEST not connected, using AP mode");
  }

  IPAddress myIP = WiFi.softAPIP();
  Serial.print("  [WiFi AP] SSID: ");
  Serial.println(AP_SSID);
  Serial.print("  [WiFi AP] IP Address: http://");
  Serial.println(myIP);

  // Bind HTTP Endpoints
  server.on("/", HTTP_GET, handleRoot);
  server.on("/api/status", HTTP_GET, handleStatus);
  server.on("/api/toggle", HTTP_POST, handleToggle);
  server.onNotFound(handleNotFound);

  // Start HTTP Server
  server.begin();
  Serial.println("  [HTTP Server] Listening on Port 80 (HTTP 1.1)");
  Serial.printf("  [System] Free Heap: %u bytes\n", ESP.getFreeHeap());
  Serial.println("=============================================\n");
}

void loop() {
  // Non-blocking Client Request Dispatcher
  server.handleClient();
  
  // Minimal yield to allow FreeRTOS watchdog & network stack to process
  delay(2);
}
