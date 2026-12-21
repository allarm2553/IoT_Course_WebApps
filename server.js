/**
 * =========================================================================
 * 🚀 MCU WebApps - Master Portal & Instructor Management Server
 * Port: 3000 (Central Gateway to Labs 3001 - 3012+)
 * =========================================================================
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const PORT = process.env.PORT || 3000;
const MODULES_FILE = path.join(__dirname, 'modules.json');
const POLICIES_FILE = path.join(__dirname, 'unit_policies.json');

function readUnitPolicies() {
  try {
    if (fs.existsSync(POLICIES_FILE)) {
      return JSON.parse(fs.readFileSync(POLICIES_FILE, 'utf-8'));
    }
  } catch (e) {}
  return {};
}

function writeUnitPolicies(policies) {
  fs.writeFileSync(POLICIES_FILE, JSON.stringify(policies, null, 2), 'utf-8');
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.zip': 'application/zip',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.gs': 'text/plain; charset=utf-8',
  '.pdf': 'application/pdf',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
};

const server = http.createServer(async (req, res) => {
  // Global CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const reqUrl = new URL(req.url, `http://${req.headers.host}`);
  const pathname = reqUrl.pathname;

  // =========================================================================
  // API ROUTING
  // =========================================================================

  // 1. GET /api/modules - Get all registered learning units
  if (req.method === 'GET' && pathname === '/api/modules') {
    try {
      const data = fs.readFileSync(MODULES_FILE, 'utf-8');
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(data);
    } catch (e) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Failed to read modules.json' }));
    }
    return;
  }

  // 2. POST /api/modules - Add a new learning unit dynamically
  if (req.method === 'POST' && pathname === '/api/modules') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const newModule = JSON.parse(body);
        if (!newModule.id || !newModule.title || !newModule.port) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Missing required fields: id, title, port' }));
          return;
        }

        let modules = [];
        if (fs.existsSync(MODULES_FILE)) {
          modules = JSON.parse(fs.readFileSync(MODULES_FILE, 'utf-8'));
        }

        // Check if ID or Port already exists
        const exists = modules.find(m => m.id === newModule.id || m.port === Number(newModule.port));
        if (exists) {
          res.writeHead(409, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: `Module with ID "${newModule.id}" or Port ${newModule.port} already exists.` }));
          return;
        }

        newModule.port = Number(newModule.port);
        newModule.enabled = true;
        modules.push(newModule);
        fs.writeFileSync(MODULES_FILE, JSON.stringify(modules, null, 2), 'utf-8');

        // Optional folder scaffolding from template
        if (newModule.scaffold) {
          scaffoldNewUnitFolder(newModule);
        }

        res.writeHead(201, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, module: newModule, count: modules.length }));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  // 3. GET /api/health-check - Ping all unit ports
  if (req.method === 'GET' && pathname === '/api/health-check') {
    try {
      const modules = JSON.parse(fs.readFileSync(MODULES_FILE, 'utf-8'));
      const statusMap = {};
      const pingPromises = modules.map(m => {
        return pingPort(m.port).then(isAlive => {
          statusMap[m.port] = isAlive;
        });
      });

      await Promise.all(pingPromises);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'ok', ports: statusMap }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
    }
    return;
  }

  // 4. POST /api/open-vscode - Launch VS Code
  if (req.method === 'POST' && pathname === '/api/open-vscode') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const { workspacePath } = JSON.parse(body);
        const fullPath = workspacePath ? path.resolve(__dirname, workspacePath) : __dirname;
        exec(`code "${fullPath}"`, (err) => {
          if (err) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: false, error: err.message }));
          } else {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: true, path: fullPath }));
          }
        });
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON body' }));
      }
    });
    return;
  }

  // 5. GET /api/unit-policies - Read per-unit lock & submission time window policies
  if (req.method === 'GET' && pathname === '/api/unit-policies') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      status: 'ok',
      serverTime: new Date().toISOString(),
      policies: readUnitPolicies()
    }));
    return;
  }

  // 6. POST /api/unit-policies - Update lock / unlock / submission schedule
  if (req.method === 'POST' && pathname === '/api/unit-policies') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const payload = JSON.parse(body || '{}');
        const policies = readUnitPolicies();
        const modules = fs.existsSync(MODULES_FILE) ? JSON.parse(fs.readFileSync(MODULES_FILE, 'utf-8')) : [];

        if (payload.action === 'lockAll' || payload.action === 'unlockAll') {
          const lockVal = payload.action === 'lockAll';
          modules.forEach(m => {
            policies[m.id] = { ...(policies[m.id] || {}), locked: lockVal };
          });
          writeUnitPolicies(policies);
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: true, policies, serverTime: new Date().toISOString() }));
          return;
        }

        if (payload.action === 'clearSchedules') {
          modules.forEach(m => {
            if (policies[m.id]) {
              policies[m.id].openAt = '';
              policies[m.id].closeAt = '';
            }
          });
          writeUnitPolicies(policies);
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: true, policies, serverTime: new Date().toISOString() }));
          return;
        }

        if (!payload.labId) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Missing labId' }));
          return;
        }

        const prev = policies[payload.labId] || {};
        policies[payload.labId] = {
          locked: typeof payload.locked === 'boolean' ? payload.locked : !!prev.locked,
          openAt: payload.openAt !== undefined ? String(payload.openAt || '') : (prev.openAt || ''),
          closeAt: payload.closeAt !== undefined ? String(payload.closeAt || '') : (prev.closeAt || ''),
          note: payload.note !== undefined ? String(payload.note || '') : (prev.note || ''),
          updatedAt: new Date().toISOString()
        };
        writeUnitPolicies(policies);

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, policy: policies[payload.labId], policies, serverTime: new Date().toISOString() }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  // =========================================================================
  // STATIC FILE SERVING
  // =========================================================================
  let safePath = path.normalize(pathname).replace(/^(\.\.[\/\\])+/, '');
  if (safePath === '/' || safePath === '\\') safePath = '/index.html';

  const filePath = path.join(__dirname, safePath);
  const ext = path.extname(filePath).toLowerCase();

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(`404 Not Found: ${pathname}`);
      return;
    }

    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': contentType });
    fs.createReadStream(filePath).pipe(res);
  });
});

/**
 * Ping an HTTP port with a short 800ms timeout
 */
function pingPort(port) {
  return new Promise((resolve) => {
    const req = http.request({
      hostname: '127.0.0.1',
      port: port,
      path: '/',
      method: 'GET',
      timeout: 800
    }, (res) => {
      resolve(true);
    });

    req.on('error', () => { resolve(false); });
    req.on('timeout', () => {
      req.destroy();
      resolve(false);
    });
    req.end();
  });
}

/**
 * Auto-create boilerplate folders for a new unit
 */
function scaffoldNewUnitFolder(moduleInfo) {
  const targetDir = path.join(__dirname, moduleInfo.folder);
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
    fs.mkdirSync(path.join(targetDir, 'vscode-wokwi-template', 'src'), { recursive: true });
    fs.mkdirSync(path.join(targetDir, 'vscode-wokwi-template', '.vscode'), { recursive: true });

    // Minimal server.js
    const srvCode = `const http = require('http');
const fs = require('fs');
const path = require('path');
const PORT = ${moduleInfo.port};
const MIME_TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css' };
http.createServer((req, res) => {
  let p = req.url === '/' ? '/index.html' : req.url;
  let f = path.join(__dirname, p);
  if (fs.existsSync(f)) {
    let ext = path.extname(f);
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'text/plain' });
    fs.createReadStream(f).pipe(res);
  } else {
    res.writeHead(404); res.end('Not Found');
  }
}).listen(PORT, () => console.log('Unit running on http://localhost:' + PORT));`;
    fs.writeFileSync(path.join(targetDir, 'server.js'), srvCode, 'utf-8');
  }
}

server.listen(PORT, () => {
  console.log('======================================================');
  console.log(`  🚀 MCU WebApps - Master Portal & Instructor Suite`);
  console.log(`  🌐 Dashboard URL: http://localhost:${PORT}/`);
  console.log(`  📚 Registered Units: 12 Modules (Ports 3001 - 3012)`);
  console.log('======================================================');
});
