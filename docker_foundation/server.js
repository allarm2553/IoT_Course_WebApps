/**
 * Local HTTP Server for LAB 15.1: Docker Container Foundation Lab
 * Port: 3016
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const PORT = process.env.PORT || 3016;
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.zip': 'application/zip',
  '.gs': 'text/plain; charset=utf-8',
  '.sh': 'text/plain; charset=utf-8',
  '.ps1': 'text/plain; charset=utf-8',
  '.yml': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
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

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const urlPath = req.url.split('?')[0];

  if (urlPath === '/api/open-vscode' && req.method === 'POST') {
    const templateDir = path.join(__dirname, 'vscode-wokwi-template');
    exec(`/usr/local/bin/code "${templateDir}" || code "${templateDir}"`, (err) => {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(err ? { success: false, error: err.message } : { success: true }));
    });
    return;
  }

  const filePath = path.join(__dirname, urlPath === '/' ? 'index.html' : urlPath);
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(err.code === 'ENOENT' ? 404 : 500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(err.code === 'ENOENT' ? '404 Not Found: ' + urlPath : '500 Server Error: ' + err.code);
      return;
    }
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log('======================================================');
  console.log('  🐳 LAB 15.1: Docker Container Foundation Lab');
  console.log(`  🌐 Local URL: http://localhost:${PORT}/`);
  console.log('======================================================');
});
