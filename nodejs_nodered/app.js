/**
 * ==============================================================================
 * LAB 13: Node.js & Node-RED Installation Studio (PC & Raspberry Pi)
 * 60 FPS Runtime Analyzer, Interactive CLI Installer, Flow Sandbox & GAS Quiz
 * ==============================================================================
 */

// --- 1. Global Audio Synthesizer ---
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

// --- 3. Tab 1: Interactive Install Command Generator ---
let genOs = 'win';

function selectGenOs(os) {
  genOs = os;
  ['win', 'mac', 'rpi'].forEach(k => {
    const btn = document.getElementById(`gen-os-${k}`);
    if (btn) btn.classList.toggle('active', k === os);
  });
  renderInstallCommands();
  playTone(720, 0.04);
}

function renderInstallCommands() {
  const wantDash = document.getElementById('opt-dashboard')?.checked;
  const wantAuto = document.getElementById('opt-autostart')?.checked;
  const wantSec = document.getElementById('opt-security')?.checked;

  const titleEl = document.getElementById('gen-term-title');
  const outEl = document.getElementById('gen-command-output');
  const tipEl = document.getElementById('gen-os-tip');
  if (!outEl) return;

  let lines = [];
  if (genOs === 'win') {
    if (titleEl) titleEl.textContent = 'Windows PowerShell (Run as Administrator)';
    lines.push('# 1. อนุญาตให้ PowerShell รันสคริปต์ npm/node-red ได้');
    lines.push('Set-ExecutionPolicy RemoteSigned -Scope CurrentUser -Force');
    lines.push('');
    lines.push('# 2. ติดตั้ง Node.js 20 LTS ผ่าน winget (หรือโหลด .msi จาก nodejs.org)');
    lines.push('winget install OpenJS.NodeJS.LTS');
    lines.push('node -v && npm -v');
    lines.push('');
    lines.push('# 3. ติดตั้ง Node-RED แบบ Global');
    lines.push('npm install -g --unsafe-perm node-red');
    if (wantDash) {
      lines.push('');
      lines.push('# 4. ติดตั้ง Node-RED Dashboard 2.0');
      lines.push('cd $HOME\\.node-red && npm install @flowfuse/node-red-dashboard');
    }
    if (wantSec) {
      lines.push('');
      lines.push('# สร้างรหัสผ่านแบบ bcrypt สำหรับใส่ใน settings.js (adminAuth)');
      lines.push('node-red admin hash-pw');
    }
    if (wantAuto) {
      lines.push('');
      lines.push('# ตั้งค่าให้รันอัตโนมัติด้วย PM2 บน Windows');
      lines.push('npm install -g pm2 pm2-windows-startup');
      lines.push('pm2-startup install');
      lines.push('pm2 start node-red && pm2 save');
    } else {
      lines.push('');
      lines.push('# เริ่มการทำงาน Node-RED แล้วเปิด http://localhost:1880');
      lines.push('node-red');
    }
    if (tipEl) {
      tipEl.innerHTML = '<strong>เคล็ดลับ Windows:</strong> หลังติดตั้ง Node.js LTS เสร็จให้<strong>ปิดและเปิด PowerShell ใหม่</strong> เพื่อให้ตัวแปร <code>PATH</code> อัปเดตก่อนรัน <code>node -v</code>';
    }
  } else if (genOs === 'mac') {
    if (titleEl) titleEl.textContent = 'macOS Terminal (zsh + Homebrew)';
    lines.push('# 1. ติดตั้ง Node.js 20 LTS ผ่าน Homebrew (ไม่ติดปัญหาสิทธิ์ sudo)');
    lines.push('brew install node@20');
    lines.push('node -v && npm -v');
    lines.push('');
    lines.push('# 2. ติดตั้ง Node-RED แบบ Global');
    lines.push('npm install -g --unsafe-perm node-red');
    if (wantDash) {
      lines.push('');
      lines.push('# 3. ติดตั้ง Node-RED Dashboard 2.0 ในโฟลเดอร์ ~/.node-red');
      lines.push('mkdir -p ~/.node-red && cd ~/.node-red');
      lines.push('npm install @flowfuse/node-red-dashboard');
    }
    if (wantSec) {
      lines.push('');
      lines.push('# สร้างแฮชรหัสผ่านสำหรับ settings.js');
      lines.push('node-red admin hash-pw');
    }
    if (wantAuto) {
      lines.push('');
      lines.push('# รัน Node-RED เป็น Background Service ด้วย PM2');
      lines.push('npm install -g pm2');
      lines.push('pm2 start $(which node-red) -- -v');
      lines.push('pm2 save && pm2 startup');
    } else {
      lines.push('');
      lines.push('# เปิดใช้งาน Node-RED แล้วเข้าเบราว์เซอร์ที่ http://localhost:1880');
      lines.push('node-red');
    }
    if (tipEl) {
      tipEl.innerHTML = '<strong>เคล็ดลับ macOS:</strong> แนะนำติดตั้งผ่าน <strong>Homebrew</strong> เพื่อหลีกเลี่ยง Error <code>EACCES</code> ตอนติดตั้งโหนดเสริมใน Node-RED Palette Manager';
    }
  } else {
    if (titleEl) titleEl.textContent = 'Raspberry Pi OS Terminal / SSH (pi@raspberrypi)';
    lines.push('# 1. อัปเดตแพ็กเกจระบบปฏิบัติการ Raspberry Pi OS');
    lines.push('sudo apt update && sudo apt install -y build-essential git curl');
    lines.push('');
    lines.push('# 2. รันสคริปต์ติดตั้งทางการ (ติดตั้ง Node.js 20 LTS + Node-RED + Pi GPIO)');
    lines.push('bash <(curl -sL https://raw.githubusercontent.com/node-red/linux-installers/master/deb/update-nodejs-and-nodered) --node20');
    if (wantDash) {
      lines.push('');
      lines.push('# 3. ติดตั้ง Dashboard 2.0 ใน ~/.node-red');
      lines.push('cd ~/.node-red && npm install @flowfuse/node-red-dashboard');
    }
    if (wantSec) {
      lines.push('');
      lines.push('# สร้างรหัสผ่านเข้าหน้า Editor');
      lines.push('node-red admin hash-pw');
    }
    if (wantAuto) {
      lines.push('');
      lines.push('# 4. เปิดทำงานอัตโนมัติทุกครั้งที่บูต Raspberry Pi (systemd)');
      lines.push('sudo systemctl enable nodered.service');
      lines.push('sudo systemctl start nodered.service');
      lines.push('hostname -I  # นำ IP ไปเปิด http://<IP>:1880');
    } else {
      lines.push('');
      lines.push('# สตาร์ท Node-RED ด้วยคำสั่งของ Raspberry Pi');
      lines.push('node-red-start');
    }
    if (tipEl) {
      tipEl.innerHTML = '<strong>เคล็ดลับ Raspberry Pi:</strong> สคริปต์ทางการจะสร้างคำสั่งลัด <code>node-red-start</code>, <code>node-red-stop</code>, <code>node-red-log</code> และเซอร์วิส <code>nodered.service</code> ให้ครบอัตโนมัติ!';
    }
  }

  outEl.textContent = lines.join('\n');
}

function copyGeneratedCommands() {
  const txt = document.getElementById('gen-command-output')?.textContent || '';
  navigator.clipboard.writeText(txt).then(() => {
    playTone(920, 0.06);
    alert('คัดลอกคำสั่งติดตั้งเรียบร้อยแล้ว!');
  });
}

// --- 4. Tab 2: 60 FPS Runtime & Event Loop Analyzer (with 0 Reference Baselines) ---
const analyzerCanvas = document.getElementById('analyzerCanvas');
const aCtx = analyzerCanvas ? analyzerCanvas.getContext('2d') : null;

let analyzerPaused = false;
let analyzerMode = 'rolling';
let analyzerZoom = 'macro';
let analyzerSpeed = 1.0;
let analyzerTime = 0;

let injectPulseTimer = 0;
let deployPulseTimer = 0;
let mqttPulseTimer = 0;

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
  ['macro', 'loop', 'packet'].forEach(z => {
    const el = document.getElementById(`btn-zoom-${z}`);
    if (el) el.classList.toggle('active', z === zoom);
  });
  playTone(zoom === 'macro' ? 560 : zoom === 'loop' ? 760 : 960, 0.04);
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

function triggerFlowInject() {
  injectPulseTimer = 55;
  playTone(880, 0.06);
}

function triggerFlowDeploy() {
  deployPulseTimer = 70;
  playTone(640, 0.08, 'square');
}

function triggerMqttBridge() {
  mqttPulseTimer = 60;
  playTone(1040, 0.06);
}

function getEventLoopSignal(x, t) {
  const phase = t % 48;
  return (phase < 10 || (phase >= 22 && phase < 28)) ? 1 : 0;
}

function getHttpDeploySignal(x, t) {
  if (deployPulseTimer > 0) {
    const p = 70 - deployPulseTimer;
    if (p > 4 && p < 48) return 1;
  }
  const phase = t % 260;
  return (phase > 180 && phase < 194) ? 1 : 0;
}

function getMsgFlowSignal(x, t) {
  if (injectPulseTimer > 0) {
    const p = 55 - injectPulseTimer;
    if ((p > 2 && p < 14) || (p > 20 && p < 34) || (p > 40 && p < 50)) return 1;
  }
  const phase = t % 150;
  return (phase > 40 && phase < 56) ? 1 : 0;
}

function getMqttGpioSignal(x, t) {
  if (mqttPulseTimer > 0) {
    const p = 60 - mqttPulseTimer;
    if (p > 6 && p < 44) return 1;
  }
  const phase = t % 190;
  return (phase > 95 && phase < 112) ? 1 : 0;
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
  if (analyzerZoom === 'loop') {
    zoomFactor = 3.2;
    gridSpacingX = 50;
    timeLabel = 'Timebase: Event Loop (10ms/div)';
  } else if (analyzerZoom === 'packet') {
    zoomFactor = 8.0;
    gridSpacingX = 60;
    timeLabel = 'Timebase: Packet (1ms/div)';
  }

  // Grid
  aCtx.strokeStyle = 'rgba(56, 189, 248, 0.07)';
  aCtx.lineWidth = 1;
  for (let x = 0; x < w; x += gridSpacingX) {
    aCtx.beginPath(); aCtx.moveTo(x, 0); aCtx.lineTo(x, h); aCtx.stroke();
  }
  for (let y = 0; y < h; y += 45) {
    aCtx.beginPath(); aCtx.moveTo(0, y); aCtx.lineTo(w, y); aCtx.stroke();
  }

  // Status bar
  aCtx.fillStyle = '#38bdf8';
  aCtx.font = 'bold 11px JetBrains Mono';
  aCtx.textAlign = 'right';
  aCtx.fillText(`[ ${timeLabel} | Speed: ${analyzerSpeed}x | Mode: ${analyzerMode.toUpperCase()} ]`, w - 16, 18);
  aCtx.textAlign = 'left';

  const chHeight = h / 4;
  const channels = [
    { name: 'CH1: Node.js V8 Event Loop', color: '#34d399', signal: getEventLoopSignal },
    { name: 'CH2: HTTP Editor & Deploy (:1880)', color: '#f43f5e', signal: getHttpDeploySignal },
    { name: 'CH3: Node-RED msg.payload Flow', color: '#38bdf8', signal: getMsgFlowSignal },
    { name: 'CH4: RPi GPIO / MQTT (:1883)', color: '#c084fc', signal: getMqttGpioSignal }
  ];

  const startX = 250;
  const stepX = analyzerZoom === 'packet' ? 1 : 2;

  channels.forEach((ch, idx) => {
    const topY = idx * chHeight;
    const highY = topY + 20;
    const lowY = topY + chHeight - 16;

    // Channel divider
    aCtx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    aCtx.lineWidth = 1;
    aCtx.beginPath(); aCtx.moveTo(0, topY); aCtx.lineTo(w, topY); aCtx.stroke();

    // Reference Guide Lines: HIGH (1) & 0 (IDLE) Dashed Baseline
    aCtx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    aCtx.setLineDash([2, 4]);
    aCtx.beginPath(); aCtx.moveTo(startX, highY); aCtx.lineTo(w, highY); aCtx.stroke();

    aCtx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
    aCtx.lineWidth = 1.3;
    aCtx.setLineDash([5, 4]);
    aCtx.beginPath(); aCtx.moveTo(startX, lowY); aCtx.lineTo(w, lowY); aCtx.stroke();
    aCtx.setLineDash([]);

    // Axis labels (1 / 0)
    aCtx.font = 'bold 9.5px JetBrains Mono';
    aCtx.textAlign = 'right';
    aCtx.fillStyle = 'rgba(203, 213, 225, 0.75)';
    aCtx.fillText('1', startX - 6, highY + 3);
    aCtx.fillStyle = '#cbd5e1';
    aCtx.fillText('0', startX - 6, lowY + 3);

    // Channel label & live state
    const endSampleTime = ((w - 1 - startX) / zoomFactor) + analyzerTime * 2 * analyzerSpeed;
    const latestLevel = ch.signal(w - 1, endSampleTime);
    aCtx.textAlign = 'left';
    aCtx.fillStyle = ch.color;
    aCtx.font = 'bold 11px JetBrains Mono';
    aCtx.fillText(ch.name, 12, topY + 22);
    aCtx.font = 'bold 10px JetBrains Mono';
    aCtx.fillStyle = latestLevel ? ch.color : '#64748b';
    aCtx.fillText(latestLevel ? '● ACTIVE (1)' : '○ IDLE   (0)', 12, topY + 44);

    // Shaded area fill down to 0 reference baseline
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
    if (injectPulseTimer > 0) injectPulseTimer--;
    if (deployPulseTimer > 0) deployPulseTimer--;
    if (mqttPulseTimer > 0) mqttPulseTimer--;
  }
}

function masterLoop() {
  drawLogicAnalyzer();
  requestAnimationFrame(masterLoop);
}

// --- 5. Tab 3: Interactive CLI Installer Simulator & Flow Sandbox ---
let simOs = 'rpi';
let completedSteps = new Set();

function setSimOs(os) {
  simOs = os;
  completedSteps.clear();
  ['rpi', 'win', 'mac'].forEach(k => {
    const b = document.getElementById(`sim-os-${k}`);
    if (b) b.classList.toggle('active', k === os);
  });
  for (let i = 1; i <= 5; i++) updateStepPill(i, false);
  const titleEl = document.getElementById('sim-term-title');
  const bodyEl = document.getElementById('sim-terminal-body');
  const statusEl = document.getElementById('sim-nodered-status');
  if (statusEl) { statusEl.textContent = 'Status: Stopped'; statusEl.style.color = '#94a3b8'; }

  if (os === 'rpi') {
    if (titleEl) titleEl.textContent = 'pi@raspberrypi:~ $ (Raspberry Pi OS 64-bit Bookworm)';
    if (bodyEl) bodyEl.textContent = 'pi@raspberrypi:~ $ # พร้อมจำลองการติดตั้งบน Raspberry Pi 4 / 5';
  } else if (os === 'win') {
    if (titleEl) titleEl.textContent = 'PS C:\\Users\\Student> (Windows 11 PowerShell)';
    if (bodyEl) bodyEl.textContent = 'PS C:\\Users\\Student> # พร้อมจำลองการติดตั้งบน Windows 11';
  } else {
    if (titleEl) titleEl.textContent = 'student@MacBook-Pro ~ % (macOS zsh + Homebrew)';
    if (bodyEl) bodyEl.textContent = 'student@MacBook-Pro ~ % # พร้อมจำลองการติดตั้งบน macOS';
  }
  playTone(700, 0.05);
}

function updateStepPill(step, done) {
  const pill = document.getElementById(`step-pill-${step}`);
  if (!pill) return;
  if (done) {
    pill.style.background = 'rgba(16, 185, 129, 0.22)';
    pill.style.borderColor = '#10b981';
    pill.style.color = '#34d399';
  } else {
    pill.style.background = 'rgba(30, 41, 59, 0.7)';
    pill.style.borderColor = 'rgba(148, 163, 184, 0.2)';
    pill.style.color = '#94a3b8';
  }
}

function appendSimTerminal(text) {
  const bodyEl = document.getElementById('sim-terminal-body');
  if (!bodyEl) return;
  bodyEl.textContent += '\n' + text;
  bodyEl.scrollTop = bodyEl.scrollHeight;
}

function clearSimTerminal() {
  const bodyEl = document.getElementById('sim-terminal-body');
  if (bodyEl) bodyEl.textContent = '# ล้างหน้าจอเทอร์มินัลแล้ว — คลิกเลือกขั้นตอนที่ต้องการจำลอง';
  playTone(500, 0.04);
}

function runInstallStep(step) {
  completedSteps.add(step);
  updateStepPill(step, true);
  playTone(620 + step * 80, 0.06);

  const outputs = {
    rpi: {
      1: `\npi@raspberrypi:~ $ uname -a && hostname -I\nLinux raspberrypi 6.6.31+rpt-rpi-v8 #1 SMP aarch64 GNU/Linux\n192.168.1.105\n✓ ระบบ Raspberry Pi OS 64-bit พร้อมเชื่อมต่ออินเทอร์เน็ต`,
      2: `\npi@raspberrypi:~ $ sudo apt update && sudo apt install -y build-essential git curl\nReading package lists... Done\n✓ ติดตั้งเครื่องมือ build-essential, git และ curl สำเร็จ`,
      3: `\npi@raspberrypi:~ $ bash <(curl -sL https://raw.githubusercontent.com/node-red/linux-installers/master/deb/update-nodejs-and-nodered) --node20\nRunning Node-RED install for user pi at /home/pi on raspbian\n  ✔ Stop Node-RED\n  ✔ Install Node.js 20.18.0 LTS & npm 10.8.2\n  ✔ Install Node-RED core v4.0.5\n  ✔ Install Raspberry Pi GPIO nodes\n  ✔ Add shortcut commands (node-red-start, node-red-stop, node-red-log)\nAll done!`,
      4: `\npi@raspberrypi:~ $ sudo systemctl enable nodered.service\nCreated symlink /etc/systemd/system/multi-user.target.wants/nodered.service → /lib/systemd/system/nodered.service.\n✓ ตั้งค่าเปิด Node-RED อัตโนมัติทุกครั้งที่เปิดเครื่อง Raspberry Pi สำเร็จ`,
      5: `\npi@raspberrypi:~ $ node-red-start\n19 Dec 10:20:01 - [info] Node-RED version: v4.0.5\n19 Dec 10:20:01 - [info] Node.js  version: v20.18.0\n19 Dec 10:20:01 - [info] Server now running at http://192.168.1.105:1880/\n19 Dec 10:20:02 - [info] Started flows — พร้อมใช้งานผ่านเบราว์เซอร์!`
    },
    win: {
      1: `\nPS C:\\Users\\Student> Set-ExecutionPolicy RemoteSigned -Scope CurrentUser -Force\nPS C:\\Users\\Student> systeminfo | findstr /B /C:"OS Name"\nOS Name: Microsoft Windows 11 Pro\n✓ ปลดล็อก ExecutionPolicy สำหรับรันสคริปต์ npm/node-red เรียบร้อย`,
      2: `\nPS C:\\Users\\Student> winget install OpenJS.NodeJS.LTS\nFound Node.js LTS [OpenJS.NodeJS.LTS] Version 20.18.0\nSuccessfully installed\nPS C:\\Users\\Student> node -v && npm -v\nv20.18.0\n10.8.2`,
      3: `\nPS C:\\Users\\Student> npm install -g --unsafe-perm node-red\nadded 312 packages in 18s\n✓ ติดตั้ง Node-RED Global สำเร็จที่ C:\\Users\\Student\\AppData\\Roaming\\npm`,
      4: `\nPS C:\\Users\\Student> npm install -g pm2 pm2-windows-startup\nPS C:\\Users\\Student> pm2 start node-red && pm2 save\n[PM2] Process node-red (id: 0) online — autostart configured!`,
      5: `\nPS C:\\Users\\Student> node-red\n19 Dec 10:20:05 - [info] Node-RED version: v4.0.5\n19 Dec 10:20:05 - [info] Node.js  version: v20.18.0\n19 Dec 10:20:05 - [info] Server now running at http://127.0.0.1:1880/\n19 Dec 10:20:05 - [info] Started flows`
    },
    mac: {
      1: `\nstudent@MacBook-Pro ~ % sw_vers && brew --version\nProductName: macOS Sequoia 15.x\nHomebrew 4.4.0\n✓ พร้อมติดตั้งผ่าน Homebrew`,
      2: `\nstudent@MacBook-Pro ~ % brew install node@20\n==> Pouring node@20--20.18.0.arm64_sequoia.bottle.tar.gz\nstudent@MacBook-Pro ~ % node -v && npm -v\nv20.18.0\n10.8.2`,
      3: `\nstudent@MacBook-Pro ~ % npm install -g --unsafe-perm node-red\nadded 312 packages in 14s\n✓ ติดตั้ง Node-RED ที่ /opt/homebrew/bin/node-red เรียบร้อย`,
      4: `\nstudent@MacBook-Pro ~ % npm install -g pm2 && pm2 start node-red && pm2 save\n[PM2] App [node-red] launched (online, port 1880)`,
      5: `\nstudent@MacBook-Pro ~ % node-red\n19 Dec 10:20:08 - [info] Node-RED version: v4.0.5\n19 Dec 10:20:08 - [info] Node.js  version: v20.18.0\n19 Dec 10:20:08 - [info] Server now running at http://127.0.0.1:1880/`
    }
  };

  appendSimTerminal(outputs[simOs][step]);
  if (step === 5) {
    const statusEl = document.getElementById('sim-nodered-status');
    if (statusEl) { statusEl.textContent = 'Status: ● Running (:1880)'; statusEl.style.color = '#34d399'; }
    triggerFlowDeploy();
  }
}

// Mini Flow Sandbox
let sandboxTemp = 32.5;
let sandboxThresh = 30;

function updateSandboxTemp(val) {
  sandboxTemp = parseFloat(val);
  const el = document.getElementById('sandbox-temp-val');
  if (el) el.textContent = `${sandboxTemp.toFixed(1)} °C`;
}

function toggleFunctionFilter() {
  sandboxThresh = sandboxThresh === 30 ? 35 : sandboxThresh === 35 ? 25 : 30;
  const el = document.getElementById('fn-thresh-lbl');
  if (el) el.textContent = sandboxThresh;
  const badge = document.getElementById('sandbox-deploy-badge');
  if (badge) { badge.textContent = '● Modified (กด Deploy)'; badge.style.color = '#fbbf24'; }
  playTone(760, 0.04);
}

function deploySandboxFlow() {
  const badge = document.getElementById('sandbox-deploy-badge');
  if (badge) { badge.textContent = '● Deployed'; badge.style.color = '#34d399'; }
  triggerFlowDeploy();
  const log = document.getElementById('sandbox-debug-log');
  if (log) {
    const ts = new Date().toLocaleTimeString('th-TH');
    log.textContent = `[${ts}] [INFO] Successfully deployed flows.json (Threshold > ${sandboxThresh}°C)\n` + log.textContent;
  }
}

function injectSandboxMessage() {
  triggerFlowInject();
  const isOver = sandboxTemp > sandboxThresh;
  const payload = {
    topic: 'esp32/farm/temp',
    payload: {
      temp: sandboxTemp,
      threshold: sandboxThresh,
      alert: isOver ? 'OVERHEAT_FAN_ON' : 'NORMAL_OK'
    },
    _msgid: Math.random().toString(16).slice(2, 10)
  };
  const uiEl = document.getElementById('sandbox-ui-alert');
  if (uiEl) {
    uiEl.textContent = isOver
      ? `🔥 แจ้งเตือน! อุณหภูมิ ${sandboxTemp.toFixed(1)}°C > ${sandboxThresh}°C (สั่งเปิดพัดลม)`
      : `✅ ปกติ: อุณหภูมิ ${sandboxTemp.toFixed(1)}°C (<= ${sandboxThresh}°C)`;
    uiEl.style.color = isOver ? '#f87171' : '#34d399';
  }
  const log = document.getElementById('sandbox-debug-log');
  if (log) {
    const ts = new Date().toLocaleTimeString('th-TH');
    log.textContent = `[${ts}] msg = ${JSON.stringify(payload)}\n` + log.textContent;
  }
}

// --- 6. Tab 4: VS Code Integration & Template Code Viewer ---
const TEMPLATE_FILES = {
  rpi: {
    title: 'vscode-wokwi-template/install_rpi.sh',
    code: `#!/bin/bash
# Official Node.js 20 LTS & Node-RED Installer for Raspberry Pi OS
echo "=== 1. Updating Raspberry Pi OS packages ==="
sudo apt update && sudo apt install -y build-essential git curl

echo "=== 2. Installing Node.js 20 LTS & Node-RED ==="
bash <(curl -sL https://raw.githubusercontent.com/node-red/linux-installers/master/deb/update-nodejs-and-nodered) --confirm-install --confirm-pi --node20

echo "=== 3. Installing Node-RED Dashboard 2.0 ==="
mkdir -p ~/.node-red && cd ~/.node-red
npm install @flowfuse/node-red-dashboard

echo "=== 4. Enabling Autostart on Boot (systemd) ==="
sudo systemctl enable nodered.service
sudo systemctl start nodered.service

echo "=== Done! Open http://$(hostname -I | awk '{print $1}'):1880 ==="`
  },
  flows: {
    title: 'vscode-wokwi-template/flows.json',
    code: `[
  { "id": "tab_lab13", "type": "tab", "label": "LAB 13 IoT Gateway" },
  {
    "id": "n_inject", "type": "inject", "z": "tab_lab13",
    "name": "Test Sensor JSON", "props": [{"p":"payload"}],
    "payload": "{\\"temp\\":32.5,\\"hum\\":64}", "payloadType": "json",
    "x": 150, "y": 120, "wires": [["n_func"]]
  },
  {
    "id": "n_func", "type": "function", "z": "tab_lab13",
    "name": "Check Temp > 30C",
    "func": "const t = msg.payload.temp;\\nmsg.payload.alert = t > 30 ? 'FAN_ON' : 'NORMAL';\\nreturn msg;",
    "outputs": 1, "x": 380, "y": 120, "wires": [["n_debug"]]
  },
  {
    "id": "n_debug", "type": "debug", "z": "tab_lab13",
    "name": "Debug Output", "active": true, "tosidebar": true,
    "x": 600, "y": 120, "wires": []
  }
]`
  },
  pkg: {
    title: 'vscode-wokwi-template/package.json',
    code: `{
  "name": "lab13-nodejs-nodered-starter",
  "version": "1.0.0",
  "description": "Starter package for Node.js & Node-RED IoT Lab",
  "scripts": {
    "start": "node-red -u . -p 1880 flows.json"
  },
  "dependencies": {
    "node-red": "^4.0.0",
    "@flowfuse/node-red-dashboard": "^1.18.0"
  }
}`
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
  while (WiFi.status() != WL_CONNECTED) { delay(300); Serial.print("."); }
  Serial.println("\\nWiFi Connected! Connecting to MQTT Broker for Node-RED...");
  client.setServer(mqtt_server, 1883);
}

void loop() {
  if (!client.connected()) {
    client.connect("ESP32_LAB13_NodeRED");
  }
  client.loop();
  float temp = 28.0 + (random(0, 80) / 10.0);
  String payload = "{\\"temp\\":" + String(temp, 1) + ",\\"device\\":\\"ESP32\\"}";
  client.publish("mcu_lab13/sensor/temp", payload.c_str());
  Serial.println("Published to Node-RED: " + payload);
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

let currentTemplateKey = 'rpi';

function showTemplateFile(key) {
  currentTemplateKey = key;
  ['rpi', 'flows', 'pkg', 'cpp', 'toml'].forEach(k => {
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
  const workspacePath = '/Users/allarmmac/myjob_folder/MyLaB/MCU_WebApps/nodejs_nodered/vscode-wokwi-template';
  playTone(800, 0.05);
  window.location.href = `vscode://file${workspacePath}`;
  fetch('/api/open-vscode', { method: 'POST' }).catch(() => {});
}

// --- 7. Tab 5: 12-Question Quiz & Google Sheets (GAS) ---
const quizQuestions = [
  {
    q: '1. Node-RED ถูกพัฒนาขึ้นบนสภาพแวดล้อมรันไทม์ (Runtime) ใดเป็นหลัก?',
    options: ['Node.js (JavaScript Runtime บน V8 Engine)', 'Python 2.7', 'Java Virtual Machine (JVM)', 'PHP Apache Server'],
    ans: 0,
    exp: 'Node-RED ทำงานบน Node.js ซึ่งใช้ V8 Engine และ Event-Driven Non-Blocking I/O เหมาะกับงาน IoT ที่รับส่งข้อมูลจำนวนมาก'
  },
  {
    q: '2. เวอร์ชันของ Node.js ที่แนะนำให้ติดตั้งสำหรับใช้งานจริงกับ Node-RED คือเวอร์ชันใด?',
    options: ['LTS (Long-Term Support) เช่น Node.js 20 LTS', 'Nightly Build (รุ่นทดลองรายวัน)', 'Node.js v0.10 รุ่นแรกสุด', 'เวอร์ชันใดก็ได้ที่ไม่รองรับ npm'],
    ans: 0,
    exp: 'ควรเลือกเวอร์ชัน LTS (Long-Term Support) เสมอ เพราะมีความเสถียรและโหนดเสริมของ Node-RED รองรับครบถ้วน'
  },
  {
    q: '3. โดยค่าเริ่มต้น เมื่อเริ่มทำงาน Node-RED แล้ว เราสามารถเปิดหน้า Flow Editor ได้ที่พอร์ตหมายเลขใด?',
    options: ['Port 80', 'Port 1880', 'Port 1883', 'Port 8080'],
    ans: 1,
    exp: 'Node-RED เปิดเว็บเซิร์ฟเวอร์สำหรับ Flow Editor และ Dashboard ที่พอร์ตมาตรฐาน 1880 (http://localhost:1880)'
  },
  {
    q: '4. คำสั่งมาตรฐานสำหรับติดตั้ง Node-RED แบบ Global ผ่าน npm บนคอมพิวเตอร์คือคำสั่งใด?',
    options: ['npm install -g --unsafe-perm node-red', 'apt-get run node-red', 'node-red --download', 'pip install node-red'],
    ans: 0,
    exp: 'ใช้คำสั่ง npm install -g --unsafe-perm node-red เพื่อติดตั้งให้เรียกใช้งานคำสั่ง node-red ได้จากทุกโฟลเดอร์'
  },
  {
    q: '5. บน Windows หากพิมพ์คำสั่ง node-red ใน PowerShell แล้วขึ้น Error "running scripts is disabled" ควรแก้ด้วยคำสั่งใด?',
    options: ['format C:', 'Set-ExecutionPolicy RemoteSigned -Scope CurrentUser', 'sudo chmod 777 C:\\', 'ipconfig /flushdns'],
    ans: 1,
    exp: 'Windows PowerShell ปิดกั้นการรันสคริปต์ .ps1 เป็นค่าเริ่มต้น ต้องอนุญาตด้วย Set-ExecutionPolicy RemoteSigned -Scope CurrentUser'
  },
  {
    q: '6. บน Raspberry Pi OS วิธีติดตั้ง Node.js และ Node-RED ที่ทีมพัฒนา Node-RED แนะนำมากที่สุดคือข้อใด?',
    options: ['รันสคริปต์ Bash ทางการ (update-nodejs-and-nodered) ผ่าน curl', 'คัดลอกไฟล์ .exe จาก Windows มาวาง', 'ใช้ sudo apt install nodered รุ่นเก่าในคลัง Debian', 'คอมไพล์ V8 Engine จากภาษา Assembly เอง'],
    ans: 0,
    exp: 'สคริปต์ทางการ update-nodejs-and-nodered จะติดตั้ง Node.js LTS เวอร์ชันล่าสุด Node-RED โหนด Pi GPIO และสร้าง systemd service ให้อัตโนมัติ'
  },
  {
    q: '7. บน Raspberry Pi คำสั่งใดที่ใช้ตั้งค่าให้ Node-RED เริ่มทำงานอัตโนมัติทุกครั้งที่เปิดเครื่อง (Autostart on Boot)?',
    options: ['sudo systemctl enable nodered.service', 'node-red --reboot', 'sudo apt autoremove nodered', 'ping localhost:1880'],
    ans: 0,
    exp: 'systemd ใช้คำสั่ง sudo systemctl enable nodered.service เพื่อเปิดการทำงานอัตโนมัติเมื่อบูตระบบ'
  },
  {
    q: '8. คำสั่งลัดใดบน Raspberry Pi ที่ใช้ดูข้อความ Log การทำงานของ Node-RED แบบ Real-Time?',
    options: ['node-red-log', 'node-red-delete', 'node-red-format', 'node-red-ping'],
    ans: 0,
    exp: 'สคริปต์ติดตั้งบน Raspberry Pi จะสร้างคำสั่งลัด node-red-start, node-red-stop และ node-red-log ให้ใช้งานสะดวก'
  },
  {
    q: '9. ไฟล์หลักที่ Node-RED ใช้เก็บโครงสร้างโหนดและการเชื่อมต่อสาย (Flow) ทั้งหมดอยู่ในโฟลเดอร์ ~/.node-red/ ชื่อว่าอะไร?',
    options: ['flows.json', 'index.html', 'config.sys', 'main.cpp'],
    ans: 0,
    exp: 'Node-RED บันทึกโหนดและสายทั้งหมดในรูปแบบ JSON ไว้ในไฟล์ flows.json (หรือ flows_<hostname>.json)'
  },
  {
    q: '10. ในการสื่อสารระหว่างโหนดภายใน Node-RED ข้อมูลหลักที่ส่งต่อจากโหนดหนึ่งไปยังอีกโหนดหนึ่งเก็บอยู่ในพร็อพเพอร์ตี้ใด?',
    options: ['msg.payload', 'window.alert', 'document.body', 'pin.digitalWrite'],
    ans: 0,
    exp: 'โหนดใน Node-RED ส่งต่ออ็อบเจกต์ msg โดยข้อมูลหลักจะอยู่ใน msg.payload และหัวข้ออยู่ใน msg.topic'
  },
  {
    q: '11. หากต้องการตรวจสอบว่าคอมพิวเตอร์หรือ Raspberry Pi ติดตั้ง Node.js และ npm สำเร็จแล้ว ควรใช้คำสั่งใด?',
    options: ['node -v และ npm -v', 'ls -la', 'dir /w', 'whoami'],
    ans: 0,
    exp: 'คำสั่ง node -v และ npm -v จะแสดงหมายเลขเวอร์ชันที่ติดตั้งอยู่เพื่อยืนยันว่า PATH พร้อมใช้งาน'
  },
  {
    q: '12. หากต้องการเปิดหน้า Node-RED ของ Raspberry Pi (IP 192.168.1.105) จากเบราว์เซอร์บนคอมพิวเตอร์ในวง LAN เดียวกัน ต้องพิมพ์ URL ใด?',
    options: ['http://192.168.1.105:1880', 'http://192.168.1.105:22', 'http://localhost:80', 'ftp://192.168.1.105:1883'],
    ans: 0,
    exp: 'ใช้ IP ของ Raspberry Pi ตามด้วยพอร์ต :1880 คือ http://192.168.1.105:1880 เพื่อเปิด Flow Editor ผ่านวง LAN'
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
    let optsHtml = item.options.map((opt, oIdx) => `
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
  if (!url) {
    alert('กรุณากรอก Google Sheets Web App URL (GAS) ก่อนทดสอบ');
    return;
  }
  localStorage.setItem('mcu_gas_url', url);
  if (statusMsg) {
    statusMsg.style.display = 'block';
    statusMsg.style.background = 'rgba(56, 189, 248, 0.15)';
    statusMsg.style.color = '#38bdf8';
    statusMsg.textContent = '⏳ กำลังส่งสัญญาณ Ping ทดสอบการเชื่อมต่อ...';
  }
  fetch(url, {
    method: 'POST',
    mode: 'no-cors',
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

  if (statusMsg) {
    statusMsg.style.display = 'block';
    statusMsg.style.background = 'rgba(56, 189, 248, 0.15)';
    statusMsg.style.color = '#38bdf8';
    statusMsg.textContent = '⏳ กำลังส่งผลคะแนนขึ้น Google Sheets...';
  }

  const payload = {
    labId: 'nodejs_nodered',
    labName: 'LAB 13: Node.js & Node-RED Installation',
    testType: currentTestType,
    studentId,
    studentName,
    studentClass,
    score,
    total,
    answers: studentAnswers,
    userAgent: navigator.userAgent
  };

  fetch(sheetsUrl, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
    .then(() => {
      if (statusMsg) {
        statusMsg.style.background = 'rgba(16, 185, 129, 0.2)';
        statusMsg.style.color = '#34d399';
        statusMsg.textContent = `✓ บันทึกคะแนน (${score}/${total} • ${currentTestType.toUpperCase()}) เข้า Google Sheets สำเร็จ!`;
      }
      playTone(1100, 0.14);
    })
    .catch(err => {
      if (statusMsg) {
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
  renderInstallCommands();
  showTemplateFile('rpi');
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

  requestAnimationFrame(masterLoop);
});
