/**
 * =========================================================================
 * 🚀 MCU WebApps - Master Unit Server Cluster Runner
 * Spawns and manages all 12 learning unit servers (Ports 3001 - 3012)
 * =========================================================================
 */
const { spawn } = require('child_process');
const path = require('path');
const http = require('http');

const UNITS = [
  { name: 'LAB 01: basic_mcu', folder: 'basic_mcu', port: 3001 },
  { name: 'LAB 02: basic_install', folder: 'basic_install', port: 3002 },
  { name: 'LAB 03: digital_io', folder: 'digital_io', port: 3003 },
  { name: 'LAB 04: analog_input', folder: 'analog_input', port: 3004 },
  { name: 'LAB 05: basic_pwm', folder: 'basic_pwm', port: 3005 },
  { name: 'LAB 06: dht_ultrasonic', folder: 'dht_ultrasonic', port: 3006 },
  { name: 'LAB 07: display_i2c', folder: 'display_i2c', port: 3007 },
  { name: 'LAB 08: sensor_display', folder: 'sensor_display', port: 3008 },
  { name: 'LAB 09: esp32_wifi', folder: 'esp32_wifi', port: 3009 },
  { name: 'LAB 10: esp32_webserver', folder: 'esp32_webserver', port: 3010 },
  { name: 'LAB 11: esp32_websocket', folder: 'esp32_websocket', port: 3011 },
  { name: 'LAB 12: esp32_mqtt', folder: 'esp32_mqtt', port: 3012 },
  { name: 'LAB 13: nodejs_nodered', folder: 'nodejs_nodered', port: 3013 },
  { name: 'LAB 14: mqtt_nodered_dashboard', folder: 'mqtt_nodered_dashboard', port: 3014 },
  { name: 'LAB 15: postgresql_nodered_logger', folder: 'postgresql_nodered_logger', port: 3015 },
  { name: 'LAB 15.1: docker_foundation', folder: 'docker_foundation', port: 3016 },
  { name: 'LAB 16: esp32_captive_portal', folder: 'esp32_captive_portal', port: 3017 },
  { name: 'LAB 17: influxdb_grafana_iot', folder: 'influxdb_grafana_iot', port: 3018 }
];

const processes = [];

function isPortOpen(port) {
  return new Promise((resolve) => {
    const req = http.request({
      hostname: '127.0.0.1',
      port: port,
      path: '/',
      method: 'GET',
      timeout: 500
    }, () => resolve(true));
    req.on('error', () => resolve(false));
    req.on('timeout', () => { req.destroy(); resolve(false); });
    req.end();
  });
}

async function startAll() {
  console.log('======================================================');
  console.log('  🚀 Starting All 12 MCU Learning Unit Servers...');
  console.log('======================================================');

  for (const unit of UNITS) {
    const unitDir = path.join(__dirname, unit.folder);
    const serverScript = path.join(unitDir, 'server.js');

    // Check if already running
    const alreadyRunning = await isPortOpen(unit.port);
    if (alreadyRunning) {
      console.log(`  🟢 [Port ${unit.port}] ${unit.name} is ALREADY RUNNING.`);
      continue;
    }

    const child = spawn(process.execPath, [serverScript], {
      cwd: unitDir,
      env: { ...process.env, PORT: unit.port },
      stdio: ['ignore', 'pipe', 'pipe']
    });

    child.stdout.on('data', (d) => {
      // suppress verbose logs unless needed
    });

    child.stderr.on('data', (d) => {
      console.error(`  ⚠️ [Port ${unit.port} Error]: ${d.toString().trim()}`);
    });

    child.on('exit', (code) => {
      if (code !== 0 && code !== null) {
        console.log(`  ❌ [Port ${unit.port}] Process exited with code ${code}`);
      }
    });

    processes.push({ unit, child });
    console.log(`  🚀 [Port ${unit.port}] Started ${unit.name}`);
  }

  console.log('======================================================');
  console.log('  ✨ All Units Initialized! Check http://localhost:3000/');
  console.log('======================================================');
}

// Clean shutdown
function cleanup() {
  console.log('\nShutting down all unit servers...');
  processes.forEach(({ child }) => {
    try { child.kill('SIGTERM'); } catch (e) {}
  });
  process.exit(0);
}

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);

startAll();

// Keep master runner alive
setInterval(() => {}, 60000);
