/**
 * ESP32 I2C Display Lab (OLED SSD1306 & LCD1602 I2C) Web Server
 * Port: 3007
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const PORT = process.env.PORT || 3007;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.zip': 'application/zip',
  '.vcd': 'text/plain; charset=utf-8',
  '.gs': 'text/plain; charset=utf-8'
};

const server = http.createServer((req, res) => {
  // Serve shared root scripts when running unit locally on its own port
  if (["/labsheet_engine.js", "/unit_policy_guard.js", "/ipst_pinout_banner.js"].includes(req.url.split("?")[0])) {
    const sharedPath = path.join(__dirname, "..", req.url.split("?")[0].slice(1));
    return fs.readFile(sharedPath, (e, d) => {
      if (e) { res.writeHead(404); res.end("Not Found"); return; }
      res.writeHead(200, { "Content-Type": "application/javascript; charset=utf-8" });
      res.end(d);
    });
  }

  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const urlPath = req.url.split('?')[0];

  // API: Open VS Code Template
  if (urlPath === '/api/open-vscode' && req.method === 'POST') {
    const templateDir = path.join(__dirname, 'vscode-wokwi-template');
    exec(`/usr/local/bin/code "${templateDir}" || code "${templateDir}" || open -a "/Applications/Visual Studio Code.app" "${templateDir}"`, (err) => {
      if (err) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, error: err.message }));
      } else {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, message: 'VS Code opened successfully' }));
      }
    });
    return;
  }

  // File serving
  let filePath = path.join(__dirname, urlPath === '/' ? 'index.html' : urlPath);
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, data) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('404 Not Found: ' + urlPath);
      } else {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('500 Internal Server Error: ' + err.code);
      }
      return;
    }

    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log('======================================================');
  console.log('  🚀 ESP32 OLED SSD1306 & LCD1602 I2C Display Lab running!');
  console.log(`  🌐 Local URL: http://localhost:${PORT}/`);
  console.log('======================================================');
});
