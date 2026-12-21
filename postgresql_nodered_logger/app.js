/**
 * ==============================================================================
 * LAB 15: IoT Data Logging Server (Docker PostgreSQL + Node-RED)
 * 60 FPS SQL Pipeline Analyzer, Docker CLI Lab, Live Table Logger & GAS Quiz
 * ==============================================================================
 */

// --- 1. Audio Synthesizer ---
let audioCtx = null;
let soundEnabled = true;

function playTone(freq, duration = 0.05, type = 'sine', gainVal = 0.08) {
  if (!soundEnabled) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {}
}

function toggleSound() {
  soundEnabled = !soundEnabled;
  const label = document.getElementById('sound-label');
  if (label) label.textContent = soundEnabled ? 'เสียง: เปิด' : 'เสียง: ปิด';
  if (soundEnabled) playTone(880, 0.06);
}

// --- 2. Tab Navigation ---
function switchTab(tabIndex) {
  document.querySelectorAll('.tab-pane').forEach((pane, idx) => {
    pane.classList.toggle('active', idx === tabIndex - 1);
  });
  document.querySelectorAll('.tab-btn').forEach((btn, idx) => {
    btn.classList.toggle('active', idx === tabIndex - 1);
  });
  playTone(580 + tabIndex * 45, 0.04);
}

// --- 3. Tab 1: Interactive Docker PostgreSQL Command Generator ---
let dockerMode = 'compose';

function selectDockerMode(mode) {
  dockerMode = mode;
  ['compose', 'cli', 'rpi'].forEach(k => {
    const b = document.getElementById(`dk-mode-${k}`);
    if (b) b.classList.toggle('active', k === mode);
  });
  renderDockerCommands();
  playTone(720, 0.04);
}

function renderDockerCommands() {
  const db = document.getElementById('dk-db')?.value.trim() || 'iot_lab15';
  const pass = document.getElementById('dk-pass')?.value.trim() || 'iotpass123';
  const wantPgAdmin = document.getElementById('dk-opt-pgadmin')?.checked;
  const wantVol = document.getElementById('dk-opt-vol')?.checked;
  const out = document.getElementById('dk-cmd-output');
  const title = document.getElementById('dk-term-title');
  if (!out) return;

  if (dockerMode === 'compose') {
    if (title) title.textContent = 'docker-compose.yml + คำสั่งรัน';
    let yml = `services:\n  postgres:\n    image: postgres:16-alpine\n    container_name: pg_iot_logger\n    restart: unless-stopped\n    environment:\n      POSTGRES_USER: admin\n      POSTGRES_PASSWORD: ${pass}\n      POSTGRES_DB: ${db}\n    ports:\n      - "5432:5432"`;
    if (wantVol) yml += `\n    volumes:\n      - pgdata:/var/lib/postgresql/data\n      - ./init.sql:/docker-entrypoint-initdb.d/init.sql`;
    if (wantPgAdmin) {
      yml += `\n  pgadmin:\n    image: dpage/pgadmin4\n    container_name: pgadmin_iot\n    environment:\n      PGADMIN_DEFAULT_EMAIL: admin@iot.local\n      PGADMIN_DEFAULT_PASSWORD: ${pass}\n    ports:\n      - "5050:80"`;
    }
    if (wantVol) yml += `\nvolumes:\n  pgdata:`;
    yml += `\n\n# คำสั่งรัน Container เบื้องหลัง:\ndocker compose up -d\ndocker ps`;
    out.textContent = yml;
  } else if (dockerMode === 'cli') {
    if (title) title.textContent = 'Docker CLI (Single Command)';
    const volFlag = wantVol ? ' \\\n  -v pgdata:/var/lib/postgresql/data' : '';
    let cmd = `# รัน PostgreSQL 16 Container ด้วยคำสั่งเดียว\ndocker run -d \\\n  --name pg_iot_logger \\\n  -e POSTGRES_USER=admin \\\n  -e POSTGRES_PASSWORD=${pass} \\\n  -e POSTGRES_DB=${db} \\\n  -p 5432:5432${volFlag} \\\n  postgres:16-alpine`;
    if (wantPgAdmin) {
      cmd += `\n\n# รัน pgAdmin 4 Web UI ที่พอร์ต 5050\ndocker run -d --name pgadmin_iot \\\n  -e PGADMIN_DEFAULT_EMAIL=admin@iot.local \\\n  -e PGADMIN_DEFAULT_PASSWORD=${pass} \\\n  -p 5050:80 dpage/pgadmin4`;
    }
    out.textContent = cmd;
  } else {
    if (title) title.textContent = 'Raspberry Pi OS (ARM64 Docker Setup)';
    out.textContent =
      `# 1. ติดตั้ง Docker Engine บน Raspberry Pi OS 64-bit\ncurl -fsSL https://get.docker.com | sh\nsudo usermod -aG docker $USER && newgrp docker\n\n# 2. รัน PostgreSQL 16 Alpine (รองรับ ARM64 เต็มรูปแบบ)\ndocker run -d --name pg_iot_logger --restart unless-stopped \\\n  -e POSTGRES_USER=admin -e POSTGRES_PASSWORD=${pass} \\\n  -e POSTGRES_DB=${db} -p 5432:5432 \\\n  ${wantVol ? '-v pgdata:/var/lib/postgresql/data ' : ''}postgres:16-alpine\n\n# 3. ตรวจสอบสถานะ Container\ndocker ps && docker logs pg_iot_logger --tail 10`;
  }
}

function copyDockerCommands() {
  const txt = document.getElementById('dk-cmd-output')?.textContent || '';
  navigator.clipboard.writeText(txt).then(() => {
    playTone(900, 0.05);
    alert('คัดลอกคำสั่ง Docker เรียบร้อยแล้ว!');
  });
}

// --- 4. Tab 2: 60 FPS SQL Logging Pipeline Analyzer (with 0 Reference Lines) ---
const analyzerCanvas = document.getElementById('analyzerCanvas');
const aCtx = analyzerCanvas ? analyzerCanvas.getContext('2d') : null;

let analyzerPaused = false;
let analyzerMode = 'rolling';
let analyzerZoom = 'macro';
let analyzerSpeed = 1.0;
let analyzerTime = 0;

let mqttInTimer = 0;
let sqlBuildTimer = 0;
let pgCommitTimer = 0;
let selectQueryTimer = 0;

function toggleAnalyzerPause() {
  analyzerPaused = !analyzerPaused;
  const btn = document.getElementById('btn-analyzer-pause');
  if (btn) {
    btn.innerHTML = analyzerPaused
      ? '<i class="fa-solid fa-play"></i> เล่นต่อ (Resume)'
      : '<i class="fa-solid fa-pause"></i> พักหน้าจอ (Freeze)';
    btn.style.color = analyzerPaused ? '#fde047' : '#93c5fd';
  }
  playTone(analyzerPaused ? 440 : 880, 0.05);
}

function toggleAnalyzerMode() {
  analyzerMode = analyzerMode === 'rolling' ? 'sweep' : 'rolling';
  const btn = document.getElementById('btn-analyzer-mode');
  if (btn) btn.textContent = `โหมด: ${analyzerMode === 'rolling' ? 'Rolling' : 'Sweep'}`;
  playTone(700, 0.04);
}

function setAnalyzerZoom(zoom) {
  analyzerZoom = zoom;
  ['macro', 'sql', 'packet'].forEach(z => {
    const el = document.getElementById(`btn-zoom-${z}`);
    if (el) el.classList.toggle('active', z === zoom);
  });
  playTone(zoom === 'macro' ? 560 : zoom === 'sql' ? 760 : 960, 0.04);
}

function setAnalyzerSpeed(spd) {
  analyzerSpeed = spd;
  const map = { 0.25: '025', 1.0: '1', 2.0: '2' };
  Object.keys(map).forEach(k => {
    const el = document.getElementById(`btn-speed-${map[k]}`);
    if (el) el.classList.toggle('active', parseFloat(k) === spd);
  });
  playTone(550 + spd * 180, 0.04);
}

function triggerSelectQuery() {
  selectQueryTimer = 55;
  playTone(920, 0.06);
}

function getMqttInSig(x, t) {
  if (mqttInTimer > 32) return 1;
  return (t % 190) < 16 ? 1 : 0;
}

function getSqlBuildSig(x, t) {
  if (sqlBuildTimer > 18 && sqlBuildTimer <= 44) return 1;
  const p = t % 190;
  return (p >= 18 && p < 34) ? 1 : 0;
}

function getPgCommitSig(x, t) {
  if (pgCommitTimer > 4 && pgCommitTimer <= 30) return 1;
  const p = t % 190;
  return (p >= 36 && p < 58) ? 1 : 0;
}

function getSelectSig(x, t) {
  if (selectQueryTimer > 8) return 1;
  return 0;
}

function drawLogicAnalyzer() {
  if (!aCtx || !analyzerCanvas) return;
  const w = analyzerCanvas.width;
  const h = analyzerCanvas.height;

  aCtx.fillStyle = '#030712';
  aCtx.fillRect(0, 0, w, h);

  let zoomFactor = 1.0;
  let gridSpacingX = 40;
  let timeLabel = 'Timebase: Macro';
  if (analyzerZoom === 'sql') {
    zoomFactor = 3.0;
    gridSpacingX = 50;
    timeLabel = 'Timebase: SQL Commit (10ms/div)';
  } else if (analyzerZoom === 'packet') {
    zoomFactor = 7.5;
    gridSpacingX = 60;
    timeLabel = 'Timebase: Packet (1ms/div)';
  }

  aCtx.strokeStyle = 'rgba(56, 189, 248, 0.07)';
  aCtx.lineWidth = 1;
  for (let x = 0; x < w; x += gridSpacingX) {
    aCtx.beginPath(); aCtx.moveTo(x, 0); aCtx.lineTo(x, h); aCtx.stroke();
  }
  for (let y = 0; y < h; y += 45) {
    aCtx.beginPath(); aCtx.moveTo(0, y); aCtx.lineTo(w, y); aCtx.stroke();
  }

  aCtx.fillStyle = '#38bdf8';
  aCtx.font = 'bold 11px JetBrains Mono';
  aCtx.textAlign = 'right';
  aCtx.fillText(`[ ${timeLabel} | Speed: ${analyzerSpeed}x | Mode: ${analyzerMode.toUpperCase()} ]`, w - 16, 18);
  aCtx.textAlign = 'left';

  const chHeight = h / 4;
  const channels = [
    { name: 'CH1: MQTT In (lab15/sensor/data)', color: '#38bdf8', signal: getMqttInSig },
    { name: 'CH2: Node-RED SQL Builder ($1-$3)', color: '#fde047', signal: getSqlBuildSig },
    { name: 'CH3: PostgreSQL :5432 INSERT/WAL', color: '#34d399', signal: getPgCommitSig },
    { name: 'CH4: SELECT / pgAdmin Read Query', color: '#c084fc', signal: getSelectSig }
  ];

  const startX = 265;
  const stepX = analyzerZoom === 'packet' ? 1 : 2;

  channels.forEach((ch, idx) => {
    const topY = idx * chHeight;
    const highY = topY + 20;
    const lowY = topY + chHeight - 16;

    // Channel divider
    aCtx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    aCtx.lineWidth = 1;
    aCtx.beginPath(); aCtx.moveTo(0, topY); aCtx.lineTo(w, topY); aCtx.stroke();

    // Reference Guide Lines: 1 (ACTIVE) & 0 (IDLE) Dashed Baseline
    aCtx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    aCtx.setLineDash([2, 4]);
    aCtx.beginPath(); aCtx.moveTo(startX, highY); aCtx.lineTo(w, highY); aCtx.stroke();

    aCtx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
    aCtx.lineWidth = 1.3;
    aCtx.setLineDash([5, 4]);
    aCtx.beginPath(); aCtx.moveTo(startX, lowY); aCtx.lineTo(w, lowY); aCtx.stroke();
    aCtx.setLineDash([]);

    // Axis Labels 1 / 0
    aCtx.font = 'bold 9.5px JetBrains Mono';
    aCtx.textAlign = 'right';
    aCtx.fillStyle = 'rgba(203, 213, 225, 0.75)';
    aCtx.fillText('1', startX - 6, highY + 3);
    aCtx.fillStyle = '#cbd5e1';
    aCtx.fillText('0', startX - 6, lowY + 3);

    // Channel Label & Live State
    const endSampleTime = ((w - 1 - startX) / zoomFactor) + analyzerTime * 2 * analyzerSpeed;
    const latestLevel = ch.signal(w - 1, endSampleTime);
    aCtx.textAlign = 'left';
    aCtx.fillStyle = ch.color;
    aCtx.font = 'bold 11px JetBrains Mono';
    aCtx.fillText(ch.name, 12, topY + 22);
    aCtx.font = 'bold 10px JetBrains Mono';
    aCtx.fillStyle = latestLevel ? ch.color : '#64748b';
    aCtx.fillText(latestLevel ? '● ACTIVE (1)' : '○ IDLE   (0)', 12, topY + 44);

    // Shaded area fill down to 0 baseline
    aCtx.fillStyle = ch.color + '1a';
    aCtx.beginPath();
    aCtx.moveTo(startX, lowY);
    let fillPrevY = ch.signal(0, analyzerTime) ? highY : lowY;
    aCtx.lineTo(startX, fillPrevY);
    for (let x = startX; x < w; x += stepX) {
      const sampleTime = ((x - startX) / zoomFactor) + analyzerTime * 2 * analyzerSpeed;
      const level = ch.signal(x, sampleTime);
      const cy = level ? highY : lowY;
      if (cy !== fillPrevY) {
        aCtx.lineTo(x, fillPrevY);
        aCtx.lineTo(x, cy);
      } else {
        aCtx.lineTo(x, cy);
      }
      fillPrevY = cy;
    }
    aCtx.lineTo(w, lowY);
    aCtx.closePath();
    aCtx.fill();

    // Waveform Trace
    aCtx.strokeStyle = ch.color;
    aCtx.lineWidth = 2;
    aCtx.shadowColor = ch.color;
    aCtx.shadowBlur = 5;
    aCtx.beginPath();
    let prevY = ch.signal(0, analyzerTime) ? highY : lowY;
    aCtx.moveTo(startX, prevY);
    for (let x = startX; x < w; x += stepX) {
      const sampleTime = ((x - startX) / zoomFactor) + analyzerTime * 2 * analyzerSpeed;
      const level = ch.signal(x, sampleTime);
      const cy = level ? highY : lowY;
      if (cy !== prevY) {
        aCtx.lineTo(x, prevY);
        aCtx.lineTo(x, cy);
      } else {
        aCtx.lineTo(x, cy);
      }
      prevY = cy;
    }
    aCtx.stroke();
    aCtx.shadowBlur = 0;
  });

  if (!analyzerPaused) {
    analyzerTime += 1;
    if (mqttInTimer > 0) mqttInTimer--;
    if (sqlBuildTimer > 0) sqlBuildTimer--;
    if (pgCommitTimer > 0) pgCommitTimer--;
    if (selectQueryTimer > 0) selectQueryTimer--;
  }
}

function masterLoop() {
  drawLogicAnalyzer();
  requestAnimationFrame(masterLoop);
}

// --- 5. Tab 3: Docker CLI Lab & Live PostgreSQL Table Logger ---
function runDockerStep(step) {
  const pill = document.getElementById(`dk-pill-${step}`);
  if (pill) {
    pill.style.background = 'rgba(16, 185, 129, 0.22)';
    pill.style.borderColor = '#10b981';
    pill.style.color = '#34d399';
  }
  const term = document.getElementById('docker-sim-terminal');
  const badge = document.getElementById('sim-pg-badge');
  playTone(620 + step * 75, 0.06);

  const outputs = {
    1: `\n$ docker --version && docker compose version\nDocker version 27.3.1, build ce12230\nDocker Compose version v2.29.7\n✓ Docker Engine พร้อมทำงาน`,
    2: `\n$ docker compose up -d\n[+] Running 3/3\n ✔ Network lab15_default   Created\n ✔ Volume  lab15_pgdata    Created\n ✔ Container pg_iot_logger Started (0.0.0.0:5432->5432/tcp)\n ✔ Container pgadmin_iot   Started (0.0.0.0:5050->80/tcp)`,
    3: `\n$ docker ps --format "table {{.Names}}\\t{{.Image}}\\t{{.Status}}\\t{{.Ports}}"\nNAMES           IMAGE                STATUS          PORTS\npg_iot_logger   postgres:16-alpine   Up 12 seconds   0.0.0.0:5432->5432/tcp\npgadmin_iot     dpage/pgadmin4       Up 11 seconds   0.0.0.0:5050->80/tcp`,
    4: `\n$ docker exec -i pg_iot_logger psql -U admin -d iot_lab15 < init.sql\nCREATE TABLE\nCREATE INDEX\n✓ สร้างตาราง sensor_logs พร้อมดัชนี idx_sensor_logs_created_at เรียบร้อย`,
    5: `\n$ docker exec -it pg_iot_logger psql -U admin -d iot_lab15 -c "SELECT count(*) FROM sensor_logs;"\n count \n-------\n     ${pgRows.length}\n(1 row)\n✓ ฐานข้อมูลพร้อมรับการเชื่อมต่อจาก Node-RED ที่พอร์ต 5432!`
  };

  if (term) {
    term.textContent += outputs[step];
    term.scrollTop = term.scrollHeight;
  }
  if (step >= 2 && badge) {
    badge.textContent = '● Container: Up (:5432)';
    badge.style.color = '#34d399';
    badge.style.borderColor = '#10b981';
  }
}

function clearDockerTerm() {
  const term = document.getElementById('docker-sim-terminal');
  if (term) term.textContent = 'student@iot-server:~/lab15 $ ';
  playTone(480, 0.04);
}

// Live PostgreSQL Table Simulator
let pgRows = [];
let pgNextId = 1;
let tableFilter = 'all';
let autoLogEnabled = false;

function updateLogInputs() {
  const t = parseFloat(document.getElementById('log-temp')?.value || 31.5);
  const h = parseInt(document.getElementById('log-hum')?.value || 64, 10);
  const dev = document.getElementById('log-device')?.value || 'ESP32_FARM_01';
  const tL = document.getElementById('log-temp-lbl');
  const hL = document.getElementById('log-hum-lbl');
  if (tL) tL.textContent = `${t.toFixed(1)}°C`;
  if (hL) hL.textContent = `${h}%`;
  const prev = document.getElementById('sql-preview-text');
  if (prev) {
    prev.textContent = `INSERT INTO sensor_logs (device_id, temp, hum) VALUES ($1, $2, $3); -- params: ["${dev}", ${t.toFixed(1)}, ${h}]`;
  }
}

function insertSimulatedRow() {
  const dev = document.getElementById('log-device')?.value || 'ESP32_FARM_01';
  const baseT = parseFloat(document.getElementById('log-temp')?.value || 31.5);
  const baseH = parseInt(document.getElementById('log-hum')?.value || 64, 10);
  const jitter = autoLogEnabled ? (Math.random() * 1.4 - 0.7) : 0;
  const temp = Number((baseT + jitter).toFixed(1));
  const hum = Math.max(10, Math.min(99, Math.round(baseH + (autoLogEnabled ? Math.random() * 4 - 2 : 0))));

  pgRows.unshift({
    id: pgNextId++,
    device_id: dev,
    temp,
    hum,
    created_at: new Date().toLocaleTimeString('th-TH')
  });
  if (pgRows.length > 50) pgRows.pop();

  mqttInTimer = 50;
  sqlBuildTimer = 50;
  pgCommitTimer = 50;

  renderPgTable();
  playTone(860, 0.05);
}

function setTableFilter(filter) {
  tableFilter = filter;
  document.getElementById('q-all')?.classList.toggle('active', filter === 'all');
  document.getElementById('q-hot')?.classList.toggle('active', filter === 'hot');
  triggerSelectQuery();
  renderPgTable();
}

function truncateLogs() {
  pgRows = [];
  pgNextId = 1;
  renderPgTable();
  playTone(420, 0.06);
}

function toggleAutoLog() {
  autoLogEnabled = !autoLogEnabled;
  const btn = document.getElementById('btn-auto-log');
  if (btn) {
    btn.classList.toggle('active', autoLogEnabled);
    btn.innerHTML = autoLogEnabled
      ? '<i class="fa-solid fa-rotate fa-spin"></i> Auto Log: ON'
      : '<i class="fa-solid fa-rotate"></i> Auto Log: OFF';
  }
  playTone(740, 0.05);
}

function renderPgTable() {
  const tbody = document.getElementById('pg-table-body');
  const stats = document.getElementById('pg-stats-summary');
  if (!tbody) return;

  const filtered = tableFilter === 'hot' ? pgRows.filter(r => r.temp > 32) : pgRows;
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:#64748b;padding:12px;">ไม่พบแถวข้อมูลตามเงื่อนไข SQL</td></tr>`;
  } else {
    tbody.innerHTML = filtered.map(r => `
      <tr>
        <td style="color:#94a3b8;">${r.id}</td>
        <td style="color:#38bdf8;">${r.device_id}</td>
        <td style="color:${r.temp > 32 ? '#f87171' : '#34d399'};font-weight:700;">${r.temp.toFixed(1)}</td>
        <td style="color:#cbd5e1;">${r.hum}</td>
        <td style="color:#94a3b8;">${r.created_at}</td>
      </tr>
    `).join('');
  }

  if (stats) {
    if (filtered.length === 0) {
      stats.textContent = 'Rows: 0 | AVG: -';
    } else {
      const avgT = filtered.reduce((s, r) => s + r.temp, 0) / filtered.length;
      stats.textContent = `Rows: ${filtered.length} | AVG Temp: ${avgT.toFixed(1)}°C`;
    }
  }
}

function exportLogsCsv() {
  if (pgRows.length === 0) {
    alert('ยังไม่มีข้อมูลในตาราง sensor_logs สำหรับส่งออก CSV');
    return;
  }
  const header = 'id,device_id,temp,hum,created_at\n';
  const body = pgRows.map(r => `${r.id},${r.device_id},${r.temp},${r.hum},${r.created_at}`).join('\n');
  const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'sensor_logs_lab15.csv';
  a.click();
  playTone(940, 0.06);
}

// --- 6. Tab 4: Template Code Viewer & VS Code Launch ---
const TEMPLATE_FILES = {
  compose: {
    title: 'vscode-wokwi-template/docker-compose.yml',
    code: `services:
  postgres:
    image: postgres:16-alpine
    container_name: pg_iot_logger
    restart: unless-stopped
    environment:
      POSTGRES_USER: admin
      POSTGRES_PASSWORD: iotpass123
      POSTGRES_DB: iot_lab15
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data
      - ./init.sql:/docker-entrypoint-initdb.d/init.sql

  pgadmin:
    image: dpage/pgadmin4
    container_name: pgadmin_iot
    restart: unless-stopped
    environment:
      PGADMIN_DEFAULT_EMAIL: admin@iot.local
      PGADMIN_DEFAULT_PASSWORD: iotpass123
    ports:
      - "5050:80"
    depends_on:
      - postgres

volumes:
  pgdata:`
  },
  sql: {
    title: 'vscode-wokwi-template/init.sql',
    code: `CREATE TABLE IF NOT EXISTS sensor_logs (
  id          SERIAL PRIMARY KEY,
  device_id   VARCHAR(50) NOT NULL,
  temp        DOUBLE PRECISION NOT NULL,
  hum         DOUBLE PRECISION NOT NULL,
  soil        INTEGER DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sensor_logs_created_at
  ON sensor_logs (created_at DESC);

-- ตัวอย่าง Query วิเคราะห์ข้อมูลย้อนหลัง:
-- SELECT device_id, ROUND(AVG(temp)::numeric, 2) AS avg_temp, COUNT(*)
-- FROM sensor_logs GROUP BY device_id;`
  },
  flows: {
    title: 'vscode-wokwi-template/flows.json (Import เข้า Node-RED)',
    code: `[
  { "id": "tab_lab15", "type": "tab", "label": "LAB 15 PostgreSQL Logger" },
  { "id": "mqtt_broker15", "type": "mqtt-broker", "name": "HiveMQ", "broker": "broker.hivemq.com", "port": "1883" },
  {
    "id": "mqtt_in_15", "type": "mqtt in", "z": "tab_lab15",
    "name": "Sensor Data", "topic": "lab15/sensor/data", "qos": "0",
    "broker": "mqtt_broker15", "x": 130, "y": 120, "wires": [["json_15"]]
  },
  { "id": "json_15", "type": "json", "z": "tab_lab15", "name": "Parse JSON", "x": 310, "y": 120, "wires": [["fn_sql_15"]] },
  {
    "id": "fn_sql_15", "type": "function", "z": "tab_lab15",
    "name": "Build Parameterized SQL",
    "func": "const d = msg.payload;\\nmsg.query = 'INSERT INTO sensor_logs (device_id, temp, hum, soil) VALUES ($1, $2, $3, $4)';\\nmsg.params = [d.device || 'ESP32_01', d.temp, d.hum, d.soil || 0];\\nreturn msg;",
    "outputs": 1, "x": 520, "y": 120, "wires": [["debug_sql_15"]]
  },
  { "id": "debug_sql_15", "type": "debug", "z": "tab_lab15", "name": "-> Connect to PostgreSQL Node", "x": 770, "y": 120, "wires": [] }
]`
  },
  cpp: {
    title: 'vscode-wokwi-template/src/main.cpp',
    code: `#include <Arduino.h>
#include <WiFi.h>
#include <PubSubClient.h>

const char* ssid = "Wokwi-GUEST";
const char* password = "";
const char* mqtt_server = "broker.hivemq.com";

WiFiClient espClient;
PubSubClient client(espClient);

void setup() {
  Serial.begin(115200);
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) delay(300);
  client.setServer(mqtt_server, 1883);
}

void loop() {
  if (!client.connected()) client.connect("ESP32_LAB15_Logger");
  client.loop();

  float t = 28.0 + (random(0, 90) / 10.0);
  float h = 55.0 + random(0, 25);
  int soil = random(30, 80);
  String json = "{\\"device\\":\\"ESP32_FARM_01\\",\\"temp\\":" + String(t, 1) + ",\\"hum\\":" + String(h, 0) + ",\\"soil\\":" + String(soil) + "}";
  client.publish("lab15/sensor/data", json.c_str());
  Serial.println("Logged via MQTT -> Node-RED -> PostgreSQL: " + json);
  delay(3000);
}`
  },
  toml: {
    title: 'vscode-wokwi-template/wokwi.toml',
    code: `[wokwi]
version = 1
firmware = '.pio/build/esp32dev/firmware.bin'
elf = '.pio/build/esp32dev/firmware.elf'`
  }
};

let currentTemplateKey = 'compose';

function showTemplateFile(key) {
  currentTemplateKey = key;
  ['compose', 'sql', 'flows', 'cpp', 'toml'].forEach(k => {
    const b = document.getElementById(`code-tab-${k}`);
    if (b) b.classList.toggle('active', k === key);
  });
  const t = TEMPLATE_FILES[key];
  const titleEl = document.getElementById('template-file-title');
  const viewEl = document.getElementById('template-code-view');
  if (titleEl) titleEl.textContent = t.title;
  if (viewEl) viewEl.textContent = t.code;
  playTone(680, 0.04);
}

function copyCurrentTemplateCode() {
  const txt = TEMPLATE_FILES[currentTemplateKey]?.code || '';
  navigator.clipboard.writeText(txt).then(() => {
    playTone(900, 0.05);
    alert('คัดลอกซอร์สโค้ดเรียบร้อยแล้ว!');
  });
}

function openProjectInVsCode() {
  const workspacePath = '/Users/allarmmac/myjob_folder/MyLaB/MCU_WebApps/postgresql_nodered_logger/vscode-wokwi-template';
  playTone(800, 0.05);
  window.location.href = `vscode://file${workspacePath}`;
  fetch('/api/open-vscode', { method: 'POST' }).catch(() => {});
}

// --- 7. Tab 5: 12-Question Quiz & Google Sheets (GAS) ---
const quizQuestions = [
  {
    q: '1. ข้อดีหลักของการติดตั้ง PostgreSQL ด้วย Docker Container แทนการติดตั้งลงระบบปฏิบัติการโดยตรงคือข้อใด?',
    options: ['แยกสภาพแวดล้อมชัดเจน ติดตั้งและย้ายเครื่องได้รวดเร็วด้วยไฟล์ docker-compose.yml เดียว', 'ทำให้ไม่ต้องใช้ฮาร์ดดิสก์เก็บข้อมูล', 'ทำให้ ESP32 ต่อตรงเข้า CPU คอมพิวเตอร์ได้โดยไม่ต้องมีเครือข่าย', 'ไม่ต้องตั้งรหัสผ่านฐานข้อมูล'],
    ans: 0,
    exp: 'Docker Container แยกไลบรารีและคอนฟิกออกจากเครื่องหลัก ทำให้ติดตั้งซ้ำบน Windows, macOS หรือ Raspberry Pi ได้เหมือนกัน 100%'
  },
  {
    q: '2. หมายเลขพอร์ต TCP มาตรฐานของฐานข้อมูล PostgreSQL คือพอร์ตใด?',
    options: ['5432', '1880', '1883', '3306'],
    ans: 0,
    exp: 'PostgreSQL ใช้พอร์ตมาตรฐาน 5432 (ส่วน 1880 คือ Node-RED, 1883 คือ MQTT และ 3306 คือ MySQL)'
  },
  {
    q: '3. ในไฟล์ docker-compose.yml เหตุใดจึงต้องกำหนด volumes: - pgdata:/var/lib/postgresql/data ไว้เสมอ?',
    options: ['เพื่อให้ข้อมูลในฐานข้อมูลยังคงอยู่ไม่สูญหายเมื่อ Container หยุดทำงานหรือถูกลบสร้างใหม่', 'เพื่อเพิ่มความเร็ว Wi-Fi ของ ESP32', 'เพื่อเปลี่ยนสีหน้าจอ Node-RED', 'เพื่อปิดพอร์ต 5432'],
    ans: 0,
    exp: 'Container มีสภาพเป็น Ephemeral (ชั่วคราว) การผูก Docker Volume ทำให้ไฟล์ข้อมูล PostgreSQL ถูกเก็บถาวรบนเครื่อง Host'
  },
  {
    q: '4. คำสั่งใดใช้เปิดรัน Container ทั้งหมดตามไฟล์ docker-compose.yml แบบทำงานเบื้องหลัง (Detached Mode)?',
    options: ['docker compose up -d', 'docker compose delete', 'npm run postgres', 'git push origin'],
    ans: 0,
    exp: 'แฟล็ก -d (Detached Mode) สั่งให้ Docker Compose รัน Container ค้างไว้เบื้องหลังโดยไม่ยึดหน้าจอ Terminal'
  },
  {
    q: '5. ตัวแปรสภาพแวดล้อม (Environment Variable) ใดที่จำเป็นต้องระบุเมื่อสร้าง Container จากอิมเมจ postgres:16-alpine?',
    options: ['POSTGRES_PASSWORD', 'ARDUINO_BOARD', 'WIFI_SSID', 'HTML_COLOR'],
    ans: 0,
    exp: 'อิมเมจทางการของ PostgreSQL บังคับให้กำหนด POSTGRES_PASSWORD มิฉะนั้น Container จะไม่ยอมสตาร์ทเพื่อความปลอดภัย'
  },
  {
    q: '6. หากนำไฟล์ init.sql ไป Mount ไว้ที่ /docker-entrypoint-initdb.d/init.sql ภายใน PostgreSQL Container จะเกิดอะไรขึ้น?',
    options: ['PostgreSQL จะรันไฟล์ init.sql เพื่อสร้างตารางให้อัตโนมัติในการเริ่มต้นครั้งแรก', 'ไฟล์จะถูกลบทิ้งโดยไม่ทำงาน', 'จะเปิดเว็บ pgAdmin ที่พอร์ต 80 ทันที', 'จะสั่งรีบูต Raspberry Pi'],
    ans: 0,
    exp: 'โฟลเดอร์ /docker-entrypoint-initdb.d/ คือจุดรันสคริปต์สร้าง Schema/Table อัตโนมัติเมื่อสร้างฐานข้อมูลครั้งแรก'
  },
  {
    q: '7. ชนิดข้อมูลใดใน PostgreSQL ที่เหมาะที่สุดสำหรับคอลัมน์ created_at เพื่อเก็บวัน-เวลาพร้อมเขตเวลา (Time Zone) ของข้อมูลเซนเซอร์?',
    options: ['TIMESTAMPTZ DEFAULT NOW()', 'BOOLEAN', 'SMALLINT', 'CHAR(1)'],
    ans: 0,
    exp: 'TIMESTAMPTZ (Timestamp with Time Zone) พร้อม DEFAULT NOW() จะบันทึกเวลาจริงของเซิร์ฟเวอร์อัตโนมัติทุกครั้งที่มีการ INSERT'
  },
  {
    q: '8. เหตุใดในการเขียน SQL จากโหนด Function ของ Node-RED จึงควรใช้ Parameterized Query (VALUES ($1, $2, $3)) แทนการต่อสตริงตรงๆ?',
    options: ['ป้องกันช่องโหว่ SQL Injection และรองรับชนิดข้อมูลตัวเลข/ข้อความได้อย่างปลอดภัย', 'ทำให้ฐานข้อมูลไม่ต้องใช้พอร์ต 5432', 'ทำให้ไม่ต้องสร้างตารางก่อนบันทึก', 'ลดจำนวนสายไฟของ ESP32'],
    ans: 0,
    exp: 'Parameterized Query แยกคำสั่ง SQL ออกจากข้อมูลพารามิเตอร์ ป้องกัน SQL Injection และลดข้อผิดพลาดจากอักขระพิเศษ'
  },
  {
    q: '9. คำสั่ง SQL ใดที่ใช้ดึงข้อมูลเซนเซอร์ 10 รายการล่าสุดจากตาราง sensor_logs?',
    options: ['SELECT * FROM sensor_logs ORDER BY created_at DESC LIMIT 10;', 'DROP TABLE sensor_logs;', 'DELETE FROM sensor_logs;', 'CREATE DATABASE sensor_logs;'],
    ans: 0,
    exp: 'ใช้ ORDER BY created_at DESC เพื่อเรียงจากเวลาล่าสุดลงไป และ LIMIT 10 เพื่อจำกัดจำนวนแถว'
  },
  {
    q: '10. การสร้าง Index บนคอลัมน์ created_at (CREATE INDEX ... ON sensor_logs (created_at DESC)) มีประโยชน์อย่างไร?',
    options: ['ช่วยให้การค้นหาและดึงกราฟย้อนหลังตามช่วงเวลารวดเร็วขึ้นมากเมื่อข้อมูลมีหลายแสนแถว', 'ช่วยลดแรงดันไฟเลี้ยง ESP32', 'ช่วยแปลง MQTT เป็น Bluetooth', 'ช่วยลบรหัสผ่านของ PostgreSQL'],
    ans: 0,
    exp: 'Index ทำให้ฐานข้อมูลค้นหาข้อมูลตามช่วงเวลาได้แบบ B-Tree ไม่ต้องสแกนทั้งตาราง (Sequential Scan)'
  },
  {
    q: '11. คำสั่งใดใช้ตรวจสอบรายการ Container ที่กำลังทำงานอยู่พร้อมสถานะและพอร์ตที่เปิดไว้?',
    options: ['docker ps', 'docker rmi', 'psql --exit', 'node -v'],
    ans: 0,
    exp: 'docker ps แสดง Container ที่กำลังรันอยู่ทั้งหมด รวมถึงชื่อ Image, Uptime และ Port Mapping'
  },
  {
    q: '12. หากต้องการเชื่อมต่อ Node-RED (ที่รันบนเครื่อง Host) เข้ากับ PostgreSQL Container ที่แมปพอร์ต -p 5433:5432 ไว้ ต้องตั้งค่า Host และ Port ในโหนด PostgreSQL เป็นค่าใด?',
    options: ['Host: 127.0.0.1, Port: 5433', 'Host: 127.0.0.1, Port: 1880', 'Host: 8.8.8.8, Port: 5432', 'Host: localhost, Port: 22'],
    ans: 0,
    exp: 'ฝั่งซ้ายของ Port Mapping (5433:5432) คือพอร์ตบนเครื่อง Host ดังนั้น Node-RED บน Host ต้องเชื่อมไปที่ 127.0.0.1:5433'
  }
];

let studentAnswers = {};
let currentTestType = 'pre';
let currentQrTestType = 'pre';

function setTestType(type) {
  currentTestType = type;
  const bPre = document.getElementById('tab5-btn-pre');
  const bPost = document.getElementById('tab5-btn-post');
  if (bPre && bPost) {
    bPre.className = type === 'pre' ? 'btn-sm-tool yellow' : 'btn-sm-tool';
    bPost.className = type === 'post' ? 'btn-sm-tool purple' : 'btn-sm-tool';
    bPre.style.flex = '1'; bPre.style.justifyContent = 'center';
    bPost.style.flex = '1'; bPost.style.justifyContent = 'center';
  }
  playTone(720, 0.04);
}

function renderQuiz() {
  const container = document.getElementById('quiz-container');
  if (!container) return;
  container.innerHTML = '';
  quizQuestions.forEach((item, qIdx) => {
    const div = document.createElement('div');
    div.className = 'quiz-item';
    const optsHtml = item.options.map((opt, oIdx) => `
      <label class="quiz-option" id="q-${qIdx}-opt-${oIdx}" onclick="selectAnswer(${qIdx}, ${oIdx})">
        <input type="radio" name="q-${qIdx}" value="${oIdx}" ${studentAnswers[qIdx] === oIdx ? 'checked' : ''}>
        <span>${opt}</span>
      </label>
    `).join('');
    div.innerHTML = `
      <div style="font-size:0.88rem;font-weight:600;color:#f8fafc;margin-bottom:0.35rem;">${item.q}</div>
      ${optsHtml}
      <div id="q-exp-${qIdx}" style="display:none;margin-top:0.55rem;padding:0.55rem 0.75rem;border-radius:7px;background:rgba(56,189,248,0.1);border-left:3px solid #38bdf8;font-size:0.78rem;color:#cbd5e1;"></div>
    `;
    container.appendChild(div);
  });
}

function selectAnswer(qIdx, oIdx) {
  studentAnswers[qIdx] = oIdx;
  playTone(660, 0.03);
}

function evaluateQuiz() {
  let score = 0;
  quizQuestions.forEach((item, qIdx) => {
    const chosen = studentAnswers[qIdx];
    const expEl = document.getElementById(`q-exp-${qIdx}`);
    item.options.forEach((_, oIdx) => {
      const optEl = document.getElementById(`q-${qIdx}-opt-${oIdx}`);
      if (!optEl) return;
      optEl.classList.remove('correct', 'wrong');
      if (oIdx === item.ans) optEl.classList.add('correct');
      else if (chosen === oIdx) optEl.classList.add('wrong');
    });
    if (chosen === item.ans) score++;
    if (expEl) {
      expEl.style.display = 'block';
      expEl.innerHTML = `<strong>เฉลย:</strong> ${item.exp}`;
    }
  });
  const badge = document.getElementById('quiz-score-badge');
  if (badge) badge.textContent = `คะแนน: ${score} / ${quizQuestions.length}`;
  playTone(score >= 9 ? 1040 : 520, 0.12);
  return score;
}

function resetQuiz() {
  studentAnswers = {};
  renderQuiz();
  const badge = document.getElementById('quiz-score-badge');
  if (badge) badge.textContent = `คะแนน: 0 / ${quizQuestions.length}`;
  playTone(500, 0.05);
}

// --- 8. Google Sheets (GAS) & QR Code Modal ---
function testGasConnection() {
  const url = document.getElementById('sheets-url')?.value.trim();
  const statusMsg = document.getElementById('sheets-status-msg');
  if (!url) { alert('กรุณากรอก Google Sheets Web App URL (GAS) ก่อนทดสอบ'); return; }
  localStorage.setItem('mcu_gas_url', url);
  if (statusMsg) {
    statusMsg.style.display = 'block';
    statusMsg.style.background = 'rgba(56, 189, 248, 0.15)';
    statusMsg.style.color = '#38bdf8';
    statusMsg.textContent = '⏳ กำลังส่งสัญญาณ Ping ทดสอบการเชื่อมต่อ...';
  }
  fetch(url, {
    method: 'POST', mode: 'no-cors',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'ping' })
  })
    .then(() => {
      if (statusMsg) {
        statusMsg.style.background = 'rgba(16, 185, 129, 0.2)';
        statusMsg.style.color = '#34d399';
        statusMsg.textContent = '✓ ส่งคำขอ Ping ไปยัง GAS Web App สำเร็จ พร้อมรับคะแนน!';
      }
      playTone(960, 0.08);
    })
    .catch(err => {
      if (statusMsg) {
        statusMsg.style.background = 'rgba(244, 63, 94, 0.2)';
        statusMsg.style.color = '#fb7185';
        statusMsg.textContent = '❌ เชื่อมต่อไม่สำเร็จ: ' + err.message;
      }
      playTone(320, 0.1);
    });
}

function getShareUrl(testType) {
  const gasUrl = document.getElementById('sheets-url')?.value.trim();
  const base = window.location.origin + window.location.pathname;
  let shareUrl = `${base}?testType=${testType || currentTestType}`;
  if (gasUrl) shareUrl += `&gas=${encodeURIComponent(gasUrl)}`;
  return shareUrl;
}

function copyStudentShareLink() {
  const url = getShareUrl(currentQrTestType);
  navigator.clipboard.writeText(url).then(() => {
    playTone(920, 0.05);
    alert('คัดลอกลิงก์สำหรับนักศึกษาเรียบร้อยแล้ว!\n' + url);
  });
}

function openQrCodeModal() {
  const modal = document.getElementById('qr-modal');
  if (modal) modal.classList.add('show');
  selectQrTestType(currentTestType);
  playTone(820, 0.05);
}

function closeQrCodeModal() {
  const modal = document.getElementById('qr-modal');
  if (modal) modal.classList.remove('show');
  playTone(540, 0.04);
}

function selectQrTestType(type) {
  currentQrTestType = type;
  const btnPre = document.getElementById('qr-btn-pretest');
  const btnPost = document.getElementById('qr-btn-posttest');
  if (btnPre && btnPost) {
    if (type === 'pre') {
      btnPre.style.border = '1px solid #eab308';
      btnPre.style.background = 'rgba(234,179,8,0.25)';
      btnPre.style.color = '#fde047';
      btnPost.style.border = '1px solid rgba(255,255,255,0.1)';
      btnPost.style.background = 'transparent';
      btnPost.style.color = '#94a3b8';
    } else {
      btnPost.style.border = '1px solid #a855f7';
      btnPost.style.background = 'rgba(168,85,247,0.25)';
      btnPost.style.color = '#d8b4fe';
      btnPre.style.border = '1px solid rgba(255,255,255,0.1)';
      btnPre.style.background = 'transparent';
      btnPre.style.color = '#94a3b8';
    }
  }
  const shareUrl = getShareUrl(type);
  const urlText = document.getElementById('qr-share-url-text');
  if (urlText) urlText.textContent = shareUrl;

  const qrImg = document.getElementById('qr-image');
  const qrLoading = document.getElementById('qr-loading');
  if (qrImg) {
    if (qrLoading) qrLoading.style.display = 'flex';
    qrImg.style.display = 'none';
    qrImg.onload = () => {
      if (qrLoading) qrLoading.style.display = 'none';
      qrImg.style.display = 'block';
    };
    qrImg.onerror = () => {
      qrImg.src = `https://quickchart.io/qr?size=260&text=${encodeURIComponent(shareUrl)}`;
    };
    qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=10&data=${encodeURIComponent(shareUrl)}`;
  }
}

function submitQuizToSheets() {
  const studentId = document.getElementById('student-id')?.value.trim();
  const studentName = document.getElementById('student-name')?.value.trim();
  const studentClass = document.getElementById('student-class')?.value.trim() || '-';
  const sheetsUrl = document.getElementById('sheets-url')?.value.trim();
  const statusMsg = document.getElementById('sheets-status-msg');

  if (!studentId || !studentName) {
    alert('กรุณากรอกรหัสประจำตัวและชื่อ-นามสกุลนักศึกษา');
    return;
  }
  const score = evaluateQuiz();
  const total = quizQuestions.length;

  localStorage.setItem('mcu_student_id', studentId);
  localStorage.setItem('mcu_student_name', studentName);
  localStorage.setItem('mcu_student_class', studentClass);
  if (sheetsUrl) localStorage.setItem('mcu_gas_url', sheetsUrl);

  addScoreToHistory(studentId, studentName, score, total);

  if (!sheetsUrl) {
    if (statusMsg) {
      statusMsg.style.display = 'block';
      statusMsg.style.background = 'rgba(234, 179, 8, 0.18)';
      statusMsg.style.color = '#fde047';
      statusMsg.textContent = `บันทึกในตารางเซสชันแล้ว (${score}/${total}) — กรอก GAS URL หากต้องการส่งขึ้น Google Sheets`;
    }
    return;
  }

  const payload = {
    labId: 'postgresql_nodered_logger',
    labName: 'LAB 15: Docker PostgreSQL + Node-RED Data Logger',
    testType: currentTestType,
    studentId, studentName, studentClass, score, total,
    answers: studentAnswers,
    userAgent: navigator.userAgent
  };

  fetch(sheetsUrl, {
    method: 'POST', mode: 'no-cors',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
    .then(() => {
      if (statusMsg) {
        statusMsg.style.display = 'block';
        statusMsg.style.background = 'rgba(16, 185, 129, 0.2)';
        statusMsg.style.color = '#34d399';
        statusMsg.textContent = `✓ บันทึกคะแนน (${score}/${total} • ${currentTestType.toUpperCase()}) เข้า Google Sheets สำเร็จ!`;
      }
      playTone(1100, 0.14);
    })
    .catch(err => {
      if (statusMsg) {
        statusMsg.style.display = 'block';
        statusMsg.style.background = 'rgba(244, 63, 94, 0.2)';
        statusMsg.style.color = '#fb7185';
        statusMsg.textContent = '❌ ส่งคะแนนล้มเหลว: ' + err.message;
      }
      playTone(340, 0.1);
    });
}

function addScoreToHistory(id, name, score, total) {
  const tbody = document.getElementById('history-tbody');
  if (!tbody) return;
  if (tbody.innerHTML.includes('ยังไม่มีประวัติ')) tbody.innerHTML = '';
  const tr = document.createElement('tr');
  tr.style.borderBottom = '1px solid rgba(255,255,255,0.06)';
  tr.innerHTML = `
    <td style="padding:5px 6px;color:#94a3b8;">${new Date().toLocaleTimeString('th-TH')}</td>
    <td style="padding:5px 6px;color:#38bdf8;font-family:var(--font-code);">${id}</td>
    <td style="padding:5px 6px;color:#f8fafc;">${name}</td>
    <td style="padding:5px 6px;color:#34d399;font-weight:700;">${score}/${total}</td>
  `;
  tbody.prepend(tr);
}

function copyCodeGsContent() {
  fetch('./Code.gs')
    .then(r => r.text())
    .then(code => navigator.clipboard.writeText(code))
    .then(() => {
      playTone(880, 0.05);
      alert('คัดลอกซอร์สโค้ด Code.gs เรียบร้อยแล้ว!');
    })
    .catch(() => window.open('./Code.gs', '_blank'));
}

// --- 9. Initialization ---
window.addEventListener('DOMContentLoaded', () => {
  renderDockerCommands();
  updateLogInputs();
  showTemplateFile('compose');
  renderQuiz();

  const urlParams = new URLSearchParams(window.location.search);
  const gasParam = urlParams.get('gas');
  const testTypeParam = urlParams.get('testType');
  if (testTypeParam === 'pre' || testTypeParam === 'post') setTestType(testTypeParam);

  const sheetsInput = document.getElementById('sheets-url');
  if (sheetsInput) {
    if (gasParam) sheetsInput.value = decodeURIComponent(gasParam);
    else if (localStorage.getItem('mcu_gas_url')) sheetsInput.value = localStorage.getItem('mcu_gas_url');
  }

  ['student-id', 'student-name', 'student-class'].forEach((id, i) => {
    const key = ['mcu_student_id', 'mcu_student_name', 'mcu_student_class'][i];
    const el = document.getElementById(id);
    if (el && localStorage.getItem(key)) el.value = localStorage.getItem(key);
  });

  // Periodic Auto-Log to PostgreSQL table when toggled ON
  setInterval(() => {
    if (autoLogEnabled) insertSimulatedRow();
  }, 2500);

  requestAnimationFrame(masterLoop);
});
