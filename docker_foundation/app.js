/**
 * ==============================================================================
 * LAB 15.1: Docker Container Foundation & All-in-One Installer Studio (app.js)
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

// --- 3. Tab 1: Detailed Beginner OS Guide ---
function selectGuideOs(os) {
  ['linux', 'win', 'mac'].forEach(k => {
    const b = document.getElementById(`guide-os-${k}`);
    if (b) b.classList.toggle('active', k === os);
  });
  const container = document.getElementById('os-guide-container');
  if (!container) return;

  if (os === 'linux') {
    container.innerHTML = `
      <div style="background:rgba(16,185,129,0.12);border:1px solid rgba(52,211,153,0.4);border-radius:10px;padding:0.9rem;margin-bottom:0.9rem;font-size:0.84rem;color:#a7f3d0;">
        <strong>✨ วิธีที่ง่ายที่สุดสำหรับมือใหม่ (Ubuntu / Debian / Raspberry Pi OS):</strong> ดาวน์โหลดไฟล์ <code>install_docker_all_in_one.sh</code> แล้วรันแค่ 2 บรรทัด:<br>
        <code>chmod +x install_docker_all_in_one.sh && ./install_docker_all_in_one.sh</code>
      </div>
      <div class="step-row"><div class="step-num">1</div><div><strong>ลบแพ็กเกจเก่าที่อาจขัดแย้งกัน</strong><br><span style="font-size:0.8rem;color:#94a3b8;">สคริปต์จะถอนการติดตั้ง <code>docker.io</code>, <code>podman-docker</code>, <code>runc</code> เวอร์ชันเก่าในระบบออกก่อนเพื่อไม่ให้ชนกับ Docker Official</span></div></div>
      <div class="step-row"><div class="step-num">2</div><div><strong>ติดตั้งเครื่องมือดึง Repository ผ่าน HTTPS</strong><br><span style="font-size:0.8rem;color:#94a3b8;">ติดตั้ง <code>ca-certificates</code>, <code>curl</code> และ <code>gnupg</code> เพื่อดาวน์โหลดไฟล์และตรวจสอบลายเซ็นความปลอดภัย</span></div></div>
      <div class="step-row"><div class="step-num">3</div><div><strong>ดาวน์โหลดและเพิ่ม Official Docker GPG Key</strong><br><span style="font-size:0.8rem;color:#94a3b8;">เก็บกุญแจไว้ที่ <code>/etc/apt/keyrings/docker.asc</code> เพื่อยืนยันว่าแพ็กเกจมาจากเซิร์ฟเวอร์แท้ของ Docker</span></div></div>
      <div class="step-row"><div class="step-num">4</div><div><strong>Add Official Docker Repository อัตโนมัติ</strong><br><span style="font-size:0.8rem;color:#94a3b8;">ตรวจหา OS (Ubuntu/Debian/Raspberry Pi) และสถาปัตยกรรม CPU (<code>amd64</code>/<code>arm64</code>) แล้วเขียนลง <code>/etc/apt/sources.list.d/docker.list</code></span></div></div>
      <div class="step-row"><div class="step-num">5</div><div><strong>ติดตั้ง Docker CE + Docker Compose Plugin</strong><br><span style="font-size:0.8rem;color:#94a3b8;">ติดตั้ง <code>docker-ce</code>, <code>docker-ce-cli</code>, <code>containerd.io</code>, <code>docker-buildx-plugin</code> และ <code>docker-compose-plugin</code> ครบชุด</span></div></div>
      <div class="step-row"><div class="step-num">6</div><div><strong>เปิด Service อัตโนมัติและเพิ่มสิทธิ์ผู้ใช้ (ไม่ต้องพิมพ์ sudo)</strong><br><span style="font-size:0.8rem;color:#94a3b8;">รัน <code>sudo systemctl enable --now docker</code> และ <code>sudo usermod -aG docker $USER</code> จากนั้นพิมพ์ <code>newgrp docker</code> หรือ Login ใหม่</span></div></div>
      <div class="step-row"><div class="step-num">7</div><div><strong>ทดสอบรัน Container แรกในชีวิต (hello-world)</strong><br><span style="font-size:0.8rem;color:#94a3b8;">สคริปต์จะรัน <code>docker run --rm hello-world</code> หากขึ้นคำว่า <em>"Hello from Docker!"</em> แปลว่าติดตั้งสมบูรณ์ 100%</span></div></div>
    `;
  } else if (os === 'win') {
    container.innerHTML = `
      <div class="step-row"><div class="step-num">1</div><div><strong>เปิดใช้งาน WSL 2 (Windows Subsystem for Linux)</strong><br><span style="font-size:0.8rem;color:#94a3b8;">คลิกขวาเปิด PowerShell แบบ <strong>Run as Administrator</strong> แล้วรันสคริปต์ <code>install_docker_windows.ps1</code> หรือพิมพ์ <code>wsl --install --no-distribution</code></span></div></div>
      <div class="step-row"><div class="step-num">2</div><div><strong>ติดตั้ง Docker Desktop ผ่าน winget หรือเว็บไซต์</strong><br><span style="font-size:0.8rem;color:#94a3b8;">รัน <code>winget install -e --id Docker.DockerDesktop</code> หรือโหลดจาก docker.com (ติ๊กเลือก Use WSL 2 instead of Hyper-V)</span></div></div>
      <div class="step-row"><div class="step-num">3</div><div><strong>รีสตาร์ทเครื่องและเปิดโปรแกรม Docker Desktop</strong><br><span style="font-size:0.8rem;color:#94a3b8;">รอจนไอคอนรูปปลาวาฬมุมขวาล่างขึ้นสถานะ <strong>Engine running</strong> (สีเขียว)</span></div></div>
      <div class="step-row"><div class="step-num">4</div><div><strong>ทดสอบใน PowerShell</strong><br><span style="font-size:0.8rem;color:#94a3b8;">พิมพ์ <code>docker --version</code> และ <code>docker run --rm hello-world</code> เพื่อยืนยันความพร้อมก่อนทำ LAB 15</span></div></div>
    `;
  } else {
    container.innerHTML = `
      <div class="step-row"><div class="step-num">1</div><div><strong>ตรวจสอบรุ่นชิป Mac (Apple Silicon M1/M2/M3/M4 หรือ Intel)</strong><br><span style="font-size:0.8rem;color:#94a3b8;">คลิกเมนูรูปแอปเปิลมุมซ้ายบน → About This Mac</span></div></div>
      <div class="step-row"><div class="step-num">2</div><div><strong>ติดตั้ง Docker Desktop ผ่าน Homebrew หรือไฟล์ .dmg</strong><br><span style="font-size:0.8rem;color:#94a3b8;">พิมพ์ใน Terminal: <code>brew install --cask docker</code> (หรือใช้ <code>brew install --cask orbstack</code> ซึ่งเบากว่ามาก)</span></div></div>
      <div class="step-row"><div class="step-num">3</div><div><strong>เปิดแอป Docker จาก Applications แล้วกด Accept</strong><br><span style="font-size:0.8rem;color:#94a3b8;">รอจนไอคอนรูปปลาวาฬบน Menu Bar ด้านบนนิ่งและแสดงสถานะ Running</span></div></div>
      <div class="step-row"><div class="step-num">4</div><div><strong>ทดสอบใน Terminal (zsh)</strong><br><span style="font-size:0.8rem;color:#94a3b8;">พิมพ์ <code>docker --version</code> และ <code>docker compose version</code> และ <code>docker run --rm hello-world</code></span></div></div>
    `;
  }
  playTone(720, 0.04);
}

// --- 4. Tab 2: 60 FPS Docker Engine & Lifecycle Analyzer (with 0 Baselines) ---
const analyzerCanvas = document.getElementById('analyzerCanvas');
const aCtx = analyzerCanvas ? analyzerCanvas.getContext('2d') : null;

let analyzerPaused = false;
let analyzerMode = 'rolling';
let analyzerZoom = 'macro';
let analyzerSpeed = 1.0;
let analyzerTime = 0;

let pullTimer = 0;
let runTimer = 0;
let volIoTimer = 0;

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
  ['macro', 'life', 'io'].forEach(z => {
    const el = document.getElementById(`btn-zoom-${z}`);
    if (el) el.classList.toggle('active', z === zoom);
  });
  playTone(zoom === 'macro' ? 560 : zoom === 'life' ? 760 : 960, 0.04);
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

function triggerDockerPull() { pullTimer = 60; playTone(760, 0.06); }
function triggerDockerRun() { runTimer = 65; playTone(920, 0.06); }
function triggerVolumeIo() { volIoTimer = 55; playTone(1040, 0.06); }

function getDaemonSig(x, t) { return (t % 60) < 12 ? 1 : 0; }
function getPullSig(x, t) {
  if (pullTimer > 8) return 1;
  return (t % 240) > 190 && (t % 240) < 215 ? 1 : 0;
}
function getRuntimeSig(x, t) {
  if (runTimer > 6) return 1;
  return (t % 120) < 42 ? 1 : 0;
}
function getVolumeSig(x, t) {
  if (volIoTimer > 8) return 1;
  return (t % 160) > 70 && (t % 160) < 88 ? 1 : 0;
}

function drawLogicAnalyzer() {
  if (!aCtx || !analyzerCanvas) return;
  const w = analyzerCanvas.width;
  const h = analyzerCanvas.height;

  aCtx.fillStyle = '#030712';
  aCtx.fillRect(0, 0, w, h);

  let zoomFactor = analyzerZoom === 'macro' ? 1.0 : analyzerZoom === 'life' ? 3.0 : 7.0;
  let gridSpacingX = analyzerZoom === 'macro' ? 40 : 55;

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
  aCtx.fillText(`[ Zoom: ${analyzerZoom.toUpperCase()} | Speed: ${analyzerSpeed}x | Mode: ${analyzerMode.toUpperCase()} ]`, w - 16, 18);
  aCtx.textAlign = 'left';

  const chHeight = h / 4;
  const channels = [
    { name: 'CH1: Docker Daemon (dockerd)', color: '#38bdf8', signal: getDaemonSig },
    { name: 'CH2: Image Pull (Docker Hub)', color: '#fde047', signal: getPullSig },
    { name: 'CH3: Container Runtime (PID)', color: '#34d399', signal: getRuntimeSig },
    { name: 'CH4: Port & Volume Disk I/O', color: '#c084fc', signal: getVolumeSig }
  ];

  const startX = 250;
  const stepX = analyzerZoom === 'io' ? 1 : 2;

  channels.forEach((ch, idx) => {
    const topY = idx * chHeight;
    const highY = topY + 20;
    const lowY = topY + chHeight - 16;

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

    aCtx.font = 'bold 9.5px JetBrains Mono';
    aCtx.textAlign = 'right';
    aCtx.fillStyle = 'rgba(203, 213, 225, 0.75)';
    aCtx.fillText('1', startX - 6, highY + 3);
    aCtx.fillStyle = '#cbd5e1';
    aCtx.fillText('0', startX - 6, lowY + 3);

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
      if (cy !== fillPrevY) { aCtx.lineTo(x, fillPrevY); aCtx.lineTo(x, cy); }
      else { aCtx.lineTo(x, cy); }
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
      if (cy !== prevY) { aCtx.lineTo(x, prevY); aCtx.lineTo(x, cy); }
      else { aCtx.lineTo(x, cy); }
      prevY = cy;
    }
    aCtx.stroke();
    aCtx.shadowBlur = 0;
  });

  if (!analyzerPaused) {
    analyzerTime += 1;
    if (pullTimer > 0) pullTimer--;
    if (runTimer > 0) runTimer--;
    if (volIoTimer > 0) volIoTimer--;
  }
}

function masterLoop() {
  drawLogicAnalyzer();
  requestAnimationFrame(masterLoop);
}

// --- 5. Tab 3: Beginner Interactive CLI & Visual Container Inspector ---
const labState = {
  installed: false,
  images: [],
  containers: []
};

function appendLabTerm(text) {
  const el = document.getElementById('beginner-term');
  if (!el) return;
  el.textContent += '\n' + text;
  el.scrollTop = el.scrollHeight;
}

function resetDockerLab() {
  labState.installed = false;
  labState.images = [];
  labState.containers = [];
  const el = document.getElementById('beginner-term');
  if (el) el.textContent = 'student@ubuntu-rpi:~ $ # รีเซ็ตห้องทดลองแล้ว — กดปุ่มที่ 1 เพื่อเริ่มติดตั้ง Docker';
  const st = document.getElementById('lab-docker-status');
  if (st) { st.textContent = 'Docker: ยังไม่ติดตั้ง'; st.style.color = '#94a3b8'; }
  renderVisualInspector();
  playTone(480, 0.05);
}

function runBeginnerCmd(cmd) {
  if (cmd === 'install') {
    labState.installed = true;
    const st = document.getElementById('lab-docker-status');
    if (st) { st.textContent = '● Docker v27.3 + Compose พร้อมใช้'; st.style.color = '#34d399'; }
    appendLabTerm(
      `\n$ chmod +x install_docker_all_in_one.sh && ./install_docker_all_in_one.sh\n` +
      `▶ ตรวจพบระบบ: OS=debian (Repo=debian), Codename=bookworm, Arch=arm64\n` +
      `[1/7] ลบแพ็กเกจเก่าเรียบร้อย\n` +
      `[2/7] ติดตั้ง ca-certificates, curl, gnupg สำเร็จ\n` +
      `[3/7] เพิ่ม Official Docker GPG Key (/etc/apt/keyrings/docker.asc)\n` +
      `[4/7] เพิ่ม Official Repo (/etc/apt/sources.list.d/docker.list)\n` +
      `[5/7] ติดตั้ง docker-ce, docker-compose-plugin สำเร็จ\n` +
      `[6/7] เปิด Service และเพิ่มสิทธิ์ usermod -aG docker $USER\n` +
      `[7/7] Docker version 27.3.1 | Docker Compose v2.29.7\n✅ ติดตั้ง Docker สมบูรณ์ 100%!`
    );
    playTone(880, 0.08);
    renderVisualInspector();
    return;
  }

  if (!labState.installed) {
    appendLabTerm(`\n$ docker ...\nbash: docker: command not found — กรุณากด "1. รัน install_docker_all_in_one.sh" ก่อนครับ!`);
    playTone(300, 0.08);
    return;
  }

  if (cmd === 'hello') {
    triggerDockerPull();
    if (!labState.images.includes('hello-world:latest (13KB)')) labState.images.push('hello-world:latest (13KB)');
    appendLabTerm(
      `\n$ docker run --rm hello-world\n` +
      `Unable to find image 'hello-world:latest' locally\n` +
      `latest: Pulling from library/hello-world ... Pull complete!\n` +
      `Hello from Docker!\n` +
      `This message shows that your installation appears to be working correctly.`
    );
    playTone(940, 0.07);
  } else if (cmd === 'nginx') {
    triggerDockerPull();
    triggerDockerRun();
    if (!labState.images.includes('nginx:alpine (42MB)')) labState.images.push('nginx:alpine (42MB)');
    const existing = labState.containers.find(c => c.name === 'my_web');
    if (!existing) {
      labState.containers.push({ id: 'a9f3c1e8', name: 'my_web', image: 'nginx:alpine', port: '8080→80', status: 'Up' });
      appendLabTerm(
        `\n$ docker run -d --name my_web -p 8080:80 nginx:alpine\n` +
        `a9f3c1e8b4d0921f...\n` +
        `✓ Container 'my_web' กำลังทำงาน! ลองเข้าเว็บที่ http://localhost:8080`
      );
    } else {
      existing.status = 'Up';
      appendLabTerm(`\n$ docker start my_web\nmy_web (กลับมาทำงานที่พอร์ต 8080→80 แล้ว)`);
    }
    playTone(860, 0.07);
  } else if (cmd === 'ps') {
    let table = `\n$ docker ps -a\nCONTAINER ID   IMAGE          STATUS    PORTS       NAMES`;
    if (labState.containers.length === 0) {
      table += `\n(ยังไม่มี Container ในเครื่อง)`;
    } else {
      labState.containers.forEach(c => {
        table += `\n${c.id}       ${c.image}   ${c.status}        ${c.port}     ${c.name}`;
      });
    }
    appendLabTerm(table);
    playTone(720, 0.05);
  } else if (cmd === 'logs') {
    const c = labState.containers.find(x => x.name === 'my_web');
    if (!c) {
      appendLabTerm(`\n$ docker logs my_web\nError: No such container: my_web (ลองรันขั้นตอนที่ 3 ก่อน)`);
    } else {
      appendLabTerm(
        `\n$ docker logs my_web\n` +
        `172.17.0.1 - - "GET / HTTP/1.1" 200 615 "Welcome to nginx!"\n` +
        `[notice] start worker processes — Ready on port 80 (mapped to host :8080)`
      );
    }
    playTone(760, 0.05);
  } else if (cmd === 'stop') {
    const idx = labState.containers.findIndex(x => x.name === 'my_web');
    if (idx === -1) {
      appendLabTerm(`\n$ docker stop my_web\nไม่พบ Container 'my_web'`);
    } else if (labState.containers[idx].status === 'Up') {
      labState.containers[idx].status = 'Exited (0)';
      appendLabTerm(`\n$ docker stop my_web\nmy_web (หยุดทำงานแล้ว — กดอีกครั้งเพื่อสั่ง docker rm ลบกล่อง)`);
    } else {
      labState.containers.splice(idx, 1);
      appendLabTerm(`\n$ docker rm my_web\nmy_web (ลบ Container ออกจากระบบเรียบร้อย — แต่ Image ยังอยู่!)`);
    }
    playTone(500, 0.06);
  }

  renderVisualInspector();
}

function renderVisualInspector() {
  const imgBox = document.getElementById('visual-images-list');
  const cntBox = document.getElementById('visual-containers-list');
  const badge = document.getElementById('visual-count-badge');

  if (badge) badge.textContent = `${labState.containers.length} Container(s)`;

  if (imgBox) {
    if (labState.images.length === 0) {
      imgBox.innerHTML = `<span style="color:#64748b;">ยังไม่มี Image ในเครื่อง</span>`;
    } else {
      imgBox.innerHTML = labState.images.map(im =>
        `<div style="padding:4px 0;color:#67e8f9;font-family:var(--font-code);">📦 ${im}</div>`
      ).join('');
    }
  }

  if (cntBox) {
    if (labState.containers.length === 0) {
      cntBox.innerHTML = `<div style="background:rgba(2,6,23,0.7);border:1px solid rgba(148,163,184,0.2);border-radius:8px;padding:0.75rem;font-size:0.76rem;color:#64748b;text-align:center;">ยังไม่มี Container</div>`;
    } else {
      cntBox.innerHTML = labState.containers.map(c => {
        const isUp = c.status === 'Up';
        return `
          <div style="background:rgba(2,6,23,0.8);border:1px solid ${isUp ? '#10b981' : '#475569'};border-radius:9px;padding:0.75rem;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
              <strong style="color:#f8fafc;font-family:var(--font-code);">${c.name}</strong>
              <span style="font-size:0.72rem;padding:2px 8px;border-radius:999px;background:${isUp ? 'rgba(16,185,129,0.2)' : 'rgba(148,163,184,0.15)'};color:${isUp ? '#34d399' : '#94a3b8'};">
                ${isUp ? '● Up' : '○ Exited'}
              </span>
            </div>
            <div style="font-size:0.74rem;color:#94a3b8;font-family:var(--font-code);">Image: ${c.image} &bull; Port: ${c.port}</div>
          </div>
        `;
      }).join('');
    }
  }
}

// --- 6. Tab 4: Script Viewer & VS Code Launch ---
const TEMPLATE_FILES = {
  sh: { title: 'install_docker_all_in_one.sh (Ubuntu / Debian / Raspberry Pi OS)', url: './install_docker_all_in_one.sh', code: '' },
  ps1: { title: 'install_docker_windows.ps1 (Windows 10/11 PowerShell)', url: './install_docker_windows.ps1', code: '' },
  yml: {
    title: 'vscode-wokwi-template/docker-compose.yml (ตัวอย่างเริ่มต้น)',
    code: `# ตัวอย่างไฟล์ docker-compose.yml สำหรับฝึกเริ่มต้น
services:
  web_test:
    image: nginx:alpine
    container_name: my_first_web
    ports:
      - "8080:80"
    restart: unless-stopped`
  }
};

let currentTemplateKey = 'sh';

async function showTemplateFile(key) {
  currentTemplateKey = key;
  ['sh', 'ps1', 'yml'].forEach(k => {
    const b = document.getElementById(`code-tab-${k}`);
    if (b) b.classList.toggle('active', k === key);
  });
  const t = TEMPLATE_FILES[key];
  const titleEl = document.getElementById('template-file-title');
  const viewEl = document.getElementById('template-code-view');
  if (titleEl) titleEl.textContent = t.title;
  if (t.url && !t.code) {
    try {
      const res = await fetch(t.url);
      t.code = await res.text();
    } catch (e) {
      t.code = '# ไม่สามารถโหลดไฟล์ตัวอย่างได้ กรุณากดปุ่มดาวน์โหลดด้านบน';
    }
  }
  if (viewEl) viewEl.textContent = t.code;
  playTone(680, 0.04);
}

function copyCurrentTemplateCode() {
  const txt = TEMPLATE_FILES[currentTemplateKey]?.code || '';
  navigator.clipboard.writeText(txt).then(() => {
    playTone(900, 0.05);
    alert('คัดลอกสคริปต์เรียบร้อยแล้ว!');
  });
}

function openProjectInVsCode() {
  const workspacePath = '/Users/allarmmac/myjob_folder/MyLaB/MCU_WebApps/docker_foundation/vscode-wokwi-template';
  playTone(800, 0.05);
  window.location.href = `vscode://file${workspacePath}`;
  fetch('/api/open-vscode', { method: 'POST' }).catch(() => {});
}

// --- 7. Tab 5: 12-Question Quiz & Google Sheets (GAS) ---
const quizQuestions = [
  {
    q: '1. ความแตกต่างสำคัญระหว่าง Docker Container กับ Virtual Machine (VM) คือข้อใด?',
    options: ['Container แชร์ OS Kernel ของเครื่องหลักจึงเบาและบูตเร็ว ส่วน VM ต้องจำลอง Guest OS เต็มตัว', 'Container ต้องใช้ RAM อย่างน้อย 32GB เสมอ', 'VM ไม่สามารถรันบน Windows ได้', 'Container รันได้เฉพาะภาษา C เท่านั้น'],
    ans: 0,
    exp: 'Docker Container แชร์ Kernel ร่วมกับ Host OS ทำให้กินทรัพยากรน้อยมากและเริ่มทำงานได้ภายในไม่กี่วินาที'
  },
  {
    q: '2. ข้อใดเปรียบเทียบความหมายของ "Docker Image" และ "Docker Container" ได้ถูกต้องที่สุด?',
    options: ['Image คือแม่พิมพ์/ต้นแบบ (Read-Only) ส่วน Container คือกล่องโปรแกรมที่สร้างจาก Image และกำลังรันจริง', 'Image คือไฟล์รูปภาพ .jpg ส่วน Container คือโฟลเดอร์เก็บเพลง', 'Image ใช้ได้ครั้งเดียวแล้วหายไป ส่วน Container ห้ามลบ', 'ทั้งสองอย่างมีความหมายเหมือนกันทุกประการ'],
    ans: 0,
    exp: 'Image เป็นแม่พิมพ์ที่ไม่เปลี่ยนแปลง เราสามารถสร้าง Container กี่กล่องก็ได้จาก Image เดียวกัน'
  },
  {
    q: '3. ในสคริปต์ติดตั้ง Docker บน Ubuntu/Debian เหตุใดจึงต้องเพิ่ม Official Docker GPG Key และ Official Repository?',
    options: ['เพื่อยืนยันความปลอดภัยของแพ็กเกจและได้ Docker CE + Compose Plugin เวอร์ชันล่าสุดจากแหล่งทางการ', 'เพื่อปิดการเชื่อมต่ออินเทอร์เน็ตของเครื่อง', 'เพื่อเปลี่ยนระบบปฏิบัติการเป็น Windows', 'เพื่อลบไฟล์ทั้งหมดในเครื่อง'],
    ans: 0,
    exp: 'GPG Key ใช้ตรวจสอบความถูกต้องของแพ็กเกจ ส่วน Official Repo ทำให้ติดตั้ง docker-ce และ docker-compose-plugin เวอร์ชันล่าสุดได้'
  },
  {
    q: '4. บน Linux/Raspberry Pi คำสั่ง sudo usermod -aG docker $USER มีวัตถุประสงค์เพื่ออะไร?',
    options: ['เพิ่มสิทธิ์ให้ผู้ใช้ปัจจุบันรันคำสั่ง docker ได้โดยไม่ต้องพิมพ์ sudo ทุกครั้ง', 'ลบผู้ใช้ปัจจุบันออกจากระบบ', 'เปลี่ยนรหัสผ่าน Wi-Fi', 'ปิดการทำงานของ Docker'],
    ans: 0,
    exp: 'การเพิ่มผู้ใช้เข้ากลุ่ม docker ทำให้พิมพ์คำสั่ง docker ps หรือ docker compose up -d ได้ทันทีโดยไม่ต้องใช้ sudo'
  },
  {
    q: '5. แฟล็ก -d ในคำสั่ง docker run -d nginx หมายความว่าอย่างไร?',
    options: ['Detached Mode — ให้ Container ทำงานอยู่เบื้องหลังโดยไม่ยึดหน้าจอ Terminal', 'Delete Mode — ลบ Container ทันที', 'Debug Mode — ปิดพอร์ตทั้งหมด', 'Download Only — ดาวน์โหลดแต่ไม่รัน'],
    ans: 0,
    exp: '-d ย่อมาจาก Detached Mode ใช้รันเซิร์ฟเวอร์หรือฐานข้อมูลค้างไว้เบื้องหลัง'
  },
  {
    q: '6. ในพารามิเตอร์ -p 8080:80 ของคำสั่ง docker run ตัวเลข 8080 และ 80 หมายถึงอะไร?',
    options: ['8080 คือพอร์ตบนเครื่อง Host (เครื่องเรา) เชื่อมไปยังพอร์ต 80 ภายใน Container', '8080 คือขนาด RAM และ 80 คือจำนวน CPU', '8080 คือพอร์ตใน Container และ 80 คือพอร์ตเครื่องเรา', 'ทั้งสองตัวเลขคือรหัสผ่าน'],
    ans: 0,
    exp: 'รูปแบบ Port Mapping คือ -p <HostPort>:<ContainerPort> เสมอ (ซ้าย=เครื่องเรา, ขวา=ในกล่อง)'
  },
  {
    q: '7. หากเราต้องการเก็บข้อมูลฐานข้อมูลใน Container ไม่ให้สูญหายเมื่อ Container ถูกลบหรือสร้างใหม่ ต้องใช้ฟีเจอร์ใดของ Docker?',
    options: ['Docker Volume (-v)', 'Docker Ping', 'Docker Screenshot', 'Docker Rename'],
    ans: 0,
    exp: 'Docker Volume เก็บไฟล์ข้อมูลแยกไว้บนเครื่อง Host อย่างถาวร แม้จะลบและสร้าง Container ใหม่ข้อมูลก็ยังอยู่ครบ'
  },
  {
    q: '8. คำสั่งใดใช้ดูรายชื่อ Container ทั้งหมด รวมถึง Container ที่หยุดทำงาน (Exited) ไปแล้วด้วย?',
    options: ['docker ps -a', 'docker stop', 'docker pull', 'docker version'],
    ans: 0,
    exp: 'docker ps แสดงเฉพาะตัวที่กำลังทำงาน (Up) ส่วน docker ps -a แสดงทั้งหมดรวมที่หยุดทำงานแล้ว'
  },
  {
    q: '9. คำสั่งใดที่ใช้ตรวจสอบว่าเครื่องของเราติดตั้ง Docker สำเร็จและพร้อมใช้งานแล้วด้วยการรันกล่องทดสอบขนาดเล็ก?',
    options: ['docker run --rm hello-world', 'docker delete all', 'apt-get remove docker', 'reboot now'],
    ans: 0,
    exp: 'hello-world เป็น Image ทดสอบทางการของ Docker และแฟล็ก --rm จะลบกล่องทิ้งอัตโนมัติหลังแสดงข้อความเสร็จ'
  },
  {
    q: '10. หากต้องการดูข้อความ Log การทำงานหรือหาสาเหตุ Error ภายใน Container ชื่อ pg_iot_logger ควรใช้คำสั่งใด?',
    options: ['docker logs pg_iot_logger', 'docker rmi pg_iot_logger', 'docker build pg_iot_logger', 'docker login pg_iot_logger'],
    ans: 0,
    exp: 'docker logs <ชื่อ> ใช้ดูข้อความ stdout/stderr จากโปรแกรมที่รันอยู่ใน Container'
  },
  {
    q: '11. ก่อนจะรันไฟล์สคริปต์ install_docker_all_in_one.sh บน Linux/Raspberry Pi ต้องให้สิทธิ์การรันไฟล์ด้วยคำสั่งใด?',
    options: ['chmod +x install_docker_all_in_one.sh', 'rm -rf install_docker_all_in_one.sh', 'cat /dev/null', 'mkdir install_docker_all_in_one.sh'],
    ans: 0,
    exp: 'chmod +x เป็นการเพิ่มสิทธิ์ Execute เพื่อให้สามารถรันสคริปต์ด้วย ./install_docker_all_in_one.sh ได้'
  },
  {
    q: '12. ไฟล์ docker-compose.yml มีประโยชน์อย่างไรเมื่อเทียบกับการพิมพ์ docker run ทีละกล่อง?',
    options: ['นิยามหลาย Container, พอร์ต, รหัสผ่าน และ Volume ไว้ในไฟล์เดียว แล้วสั่งเปิดทั้งหมดด้วย docker compose up -d', 'ใช้แทนระบบปฏิบัติการ Windows', 'ใช้เขียนโค้ดภาษา C++ สำหรับ ESP32', 'ใช้ลบไฟล์ออกจากฮาร์ดดิสก์อัตโนมัติ'],
    ans: 0,
    exp: 'Docker Compose ช่วยจัดการระบบที่มีหลาย Container (เช่น PostgreSQL + pgAdmin ใน LAB 15) ได้ง่ายและทำซ้ำได้แม่นยำ'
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

function selectAnswer(qIdx, oIdx) { studentAnswers[qIdx] = oIdx; playTone(660, 0.03); }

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
    if (expEl) { expEl.style.display = 'block'; expEl.innerHTML = `<strong>เฉลย:</strong> ${item.exp}`; }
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
  fetch(url, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'ping' }) })
    .then(() => {
      if (statusMsg) { statusMsg.style.background = 'rgba(16, 185, 129, 0.2)'; statusMsg.style.color = '#34d399'; statusMsg.textContent = '✓ ส่งคำขอ Ping ไปยัง GAS Web App สำเร็จ!'; }
      playTone(960, 0.08);
    })
    .catch(err => {
      if (statusMsg) { statusMsg.style.background = 'rgba(244, 63, 94, 0.2)'; statusMsg.style.color = '#fb7185'; statusMsg.textContent = '❌ เชื่อมต่อไม่สำเร็จ: ' + err.message; }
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
  navigator.clipboard.writeText(url).then(() => { playTone(920, 0.05); alert('คัดลอกลิงก์สำหรับนักศึกษาเรียบร้อยแล้ว!\n' + url); });
}

function openQrCodeModal() {
  document.getElementById('qr-modal')?.classList.add('show');
  selectQrTestType(currentTestType);
  playTone(820, 0.05);
}

function closeQrCodeModal() {
  document.getElementById('qr-modal')?.classList.remove('show');
  playTone(540, 0.04);
}

function selectQrTestType(type) {
  currentQrTestType = type;
  const btnPre = document.getElementById('qr-btn-pretest');
  const btnPost = document.getElementById('qr-btn-posttest');
  if (btnPre && btnPost) {
    if (type === 'pre') {
      btnPre.style.border = '1px solid #eab308'; btnPre.style.background = 'rgba(234,179,8,0.25)'; btnPre.style.color = '#fde047';
      btnPost.style.border = '1px solid rgba(255,255,255,0.1)'; btnPost.style.background = 'transparent'; btnPost.style.color = '#94a3b8';
    } else {
      btnPost.style.border = '1px solid #a855f7'; btnPost.style.background = 'rgba(168,85,247,0.25)'; btnPost.style.color = '#d8b4fe';
      btnPre.style.border = '1px solid rgba(255,255,255,0.1)'; btnPre.style.background = 'transparent'; btnPre.style.color = '#94a3b8';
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
    qrImg.onload = () => { if (qrLoading) qrLoading.style.display = 'none'; qrImg.style.display = 'block'; };
    qrImg.onerror = () => { qrImg.src = `https://quickchart.io/qr?size=260&text=${encodeURIComponent(shareUrl)}`; };
    qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=10&data=${encodeURIComponent(shareUrl)}`;
  }
}

function submitQuizToSheets() {
  const studentId = document.getElementById('student-id')?.value.trim();
  const studentName = document.getElementById('student-name')?.value.trim();
  const studentClass = document.getElementById('student-class')?.value.trim() || '-';
  const sheetsUrl = document.getElementById('sheets-url')?.value.trim();
  const statusMsg = document.getElementById('sheets-status-msg');
  if (!studentId || !studentName) { alert('กรุณากรอกรหัสประจำตัวและชื่อ-นามสกุลนักศึกษา'); return; }
  const score = evaluateQuiz();
  const total = quizQuestions.length;

  localStorage.setItem('mcu_student_id', studentId);
  localStorage.setItem('mcu_student_name', studentName);
  localStorage.setItem('mcu_student_class', studentClass);
  if (sheetsUrl) localStorage.setItem('mcu_gas_url', sheetsUrl);

  addScoreToHistory(studentId, studentName, score, total);
  if (!sheetsUrl) {
    if (statusMsg) { statusMsg.style.display = 'block'; statusMsg.style.background = 'rgba(234,179,8,0.18)'; statusMsg.style.color = '#fde047'; statusMsg.textContent = `บันทึกในตารางเซสชันแล้ว (${score}/${total})`; }
    return;
  }
  const payload = { labId: 'docker_foundation', labName: 'LAB 15.1: Docker Foundation', testType: currentTestType, studentId, studentName, studentClass, score, total, answers: studentAnswers, userAgent: navigator.userAgent };
  fetch(sheetsUrl, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
    .then(() => {
      if (statusMsg) { statusMsg.style.display = 'block'; statusMsg.style.background = 'rgba(16,185,129,0.2)'; statusMsg.style.color = '#34d399'; statusMsg.textContent = `✓ บันทึกคะแนน (${score}/${total} • ${currentTestType.toUpperCase()}) เข้า Google Sheets สำเร็จ!`; }
      playTone(1100, 0.14);
    })
    .catch(err => {
      if (statusMsg) { statusMsg.style.display = 'block'; statusMsg.style.background = 'rgba(244,63,94,0.2)'; statusMsg.style.color = '#fb7185'; statusMsg.textContent = '❌ ส่งคะแนนล้มเหลว: ' + err.message; }
      playTone(340, 0.1);
    });
}

function addScoreToHistory(id, name, score, total) {
  const tbody = document.getElementById('history-tbody');
  if (!tbody) return;
  if (tbody.innerHTML.includes('ยังไม่มีประวัติ')) tbody.innerHTML = '';
  const tr = document.createElement('tr');
  tr.style.borderBottom = '1px solid rgba(255,255,255,0.06)';
  tr.innerHTML = `<td style="padding:5px 6px;color:#94a3b8;">${new Date().toLocaleTimeString('th-TH')}</td><td style="padding:5px 6px;color:#38bdf8;font-family:var(--font-code);">${id}</td><td style="padding:5px 6px;color:#f8fafc;">${name}</td><td style="padding:5px 6px;color:#34d399;font-weight:700;">${score}/${total}</td>`;
  tbody.prepend(tr);
}

function copyCodeGsContent() {
  fetch('./Code.gs').then(r => r.text()).then(code => navigator.clipboard.writeText(code)).then(() => { playTone(880, 0.05); alert('คัดลอกซอร์สโค้ด Code.gs เรียบร้อยแล้ว!'); }).catch(() => window.open('./Code.gs', '_blank'));
}

// --- 9. Initialization ---
window.addEventListener('DOMContentLoaded', () => {
  selectGuideOs('linux');
  showTemplateFile('sh');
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
