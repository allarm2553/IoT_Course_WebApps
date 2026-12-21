/**
 * LAB 17: InfluxDB v2 Time-Series & Grafana Analytics
 */
let soundOn = true;
let audioCtx = null;
const tempBuf = new Array(160).fill(29.5);
const humBuf = new Array(160).fill(65);
let pointsWritten = 0;

function playTone(freq = 640, dur = 0.05) {
  if (!soundOn) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.06, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    o.connect(g); g.connect(audioCtx.destination);
    o.start(); o.stop(audioCtx.currentTime + dur);
  } catch (_) {}
}

function toggleSound() {
  soundOn = !soundOn;
  document.getElementById('sound-lbl').textContent = soundOn ? 'เสียง: เปิด' : 'เสียง: ปิด';
}

function switchTab(tabIndex) {
  playTone(540 + tabIndex * 45, 0.04);
  document.querySelectorAll('.tab-btn').forEach((b, i) => b.classList.toggle('active', i === tabIndex - 1));
  document.querySelectorAll('.tab-pane').forEach((p, i) => p.classList.toggle('active', i === tabIndex - 1));
}

function updateLineProtocol() {
  const m = document.getElementById('lp-meas').value.trim() || 'environment';
  const t = document.getElementById('lp-tag').value.trim();
  const f = document.getElementById('lp-field').value.trim() || 'temp=29.4';
  const ts = Date.now() * 1000000;
  document.getElementById('lp-output').textContent = `${m}${t ? ',' + t : ''} ${f} ${ts}`;
}

function drawTsLoop() {
  const cv = document.getElementById('tsScopeCanvas');
  if (cv) {
    const ctx = cv.getContext('2d');
    const W = cv.width, H = cv.height;
    const tVal = parseFloat(document.getElementById('sl-temp')?.value || 29.5) + (Math.random() - 0.5) * 0.4;
    const hVal = parseFloat(document.getElementById('sl-hum')?.value || 65) + (Math.random() - 0.5) * 0.8;
    const alertTh = parseFloat(document.getElementById('sl-alert')?.value || 35);

    tempBuf.push(tVal); tempBuf.shift();
    humBuf.push(hVal); humBuf.shift();
    pointsWritten++;

    const meanT = tempBuf.reduce((a, b) => a + b, 0) / tempBuf.length;
    const maxT = Math.max(...tempBuf);
    const gm = document.getElementById('g-mean');
    const gx = document.getElementById('g-max');
    const gp = document.getElementById('g-pts');
    if (gm) gm.textContent = meanT.toFixed(1) + ' °C';
    if (gx) gx.textContent = maxT.toFixed(1) + ' °C';
    if (gp) gp.textContent = String(pointsWritten);

    const badge = document.getElementById('alert-badge');
    if (badge) {
      if (tVal >= alertTh) {
        badge.textContent = `ALERT: TEMP ${tVal.toFixed(1)}°C >= ${alertTh}°C`;
        badge.style.color = '#fda4af';
        badge.style.borderColor = '#fb7185';
        badge.style.background = 'rgba(244,63,94,0.22)';
      } else {
        badge.textContent = `STATUS: NORMAL (${tVal.toFixed(1)}°C)`;
        badge.style.color = '#34d399';
        badge.style.borderColor = '#34d399';
        badge.style.background = 'rgba(16,185,129,0.18)';
      }
    }

    ctx.fillStyle = '#030712';
    ctx.fillRect(0, 0, W, H);
    const leftPad = 95, rightPad = 24, topPad = 24, botPad = 32;
    const plotW = W - leftPad - rightPad;
    const plotH = H - topPad - botPad;
    const yZero = H - botPad;

    // Mandatory dashed 0 reference baseline
    ctx.save();
    ctx.setLineDash([6, 5]);
    ctx.strokeStyle = 'rgba(148,163,184,0.45)';
    ctx.beginPath();
    ctx.moveTo(leftPad, yZero);
    ctx.lineTo(W - rightPad, yZero);
    ctx.stroke();

    // Alert threshold line (for temp 0..50 -> scaled)
    const yAlert = yZero - (alertTh / 100) * plotH;
    ctx.strokeStyle = 'rgba(251,113,133,0.75)';
    ctx.beginPath();
    ctx.moveTo(leftPad, yAlert);
    ctx.lineTo(W - rightPad, yAlert);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px "JetBrains Mono", monospace';
    ctx.fillText('100', leftPad - 34, topPad + 6);
    ctx.fillText('50', leftPad - 26, topPad + plotH / 2 + 4);
    ctx.fillText('0 (BASE)', leftPad - 62, yZero + 4);
    ctx.fillStyle = '#fb7185';
    ctx.fillText(`ALERT ${alertTh}°C`, W - 115, yAlert - 6);

    function drawSeries(arr, color, fill) {
      const step = plotW / (arr.length - 1);
      ctx.beginPath();
      ctx.moveTo(leftPad, yZero);
      arr.forEach((v, i) => {
        const x = leftPad + i * step;
        const y = yZero - (Math.max(0, Math.min(100, v)) / 100) * plotH;
        ctx.lineTo(x, y);
      });
      ctx.lineTo(leftPad + plotW, yZero);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();

      ctx.beginPath();
      arr.forEach((v, i) => {
        const x = leftPad + i * step;
        const y = yZero - (Math.max(0, Math.min(100, v)) / 100) * plotH;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }

    drawSeries(humBuf, '#38bdf8', 'rgba(56,189,248,0.12)');
    drawSeries(tempBuf, '#fb923c', 'rgba(251,146,60,0.18)');
  }
  requestAnimationFrame(drawTsLoop);
}

function loadFluxPreset(kind) {
  playTone(720, 0.05);
  const ed = document.getElementById('flux-editor');
  if (kind === 'mean') {
    ed.value = `from(bucket: "smartfarm")\n  |> range(start: -1h)\n  |> filter(fn: (r) => r._measurement == "environment" and r._field == "temp")\n  |> aggregateWindow(every: 1m, fn: mean, createEmpty: false)`;
  } else {
    ed.value = `from(bucket: "smartfarm")\n  |> range(start: -24h)\n  |> filter(fn: (r) => r._measurement == "environment" and r._field == "temp")\n  |> max()`;
  }
}

function runFluxSim() {
  playTone(880, 0.06);
  const q = document.getElementById('flux-editor').value;
  const meanT = (tempBuf.reduce((a, b) => a + b, 0) / tempBuf.length).toFixed(2);
  const maxT = Math.max(...tempBuf).toFixed(2);
  const fn = q.includes('max()') ? `max = ${maxT} °C` : `mean = ${meanT} °C`;
  document.getElementById('flux-result').textContent = `[InfluxDB 200 OK] Bucket="smartfarm" | Points=${pointsWritten} | Result: ${fn} | Executed in 4.2 ms`;
}

function copyCompose() {
  playTone(800, 0.05);
  navigator.clipboard.writeText(document.getElementById('compose-code').textContent);
  alert('คัดลอกคำสั่งรัน Docker Compose เรียบร้อยแล้ว');
}

// ============================================================================
// TAB 5: 12-QUESTION QUIZ
// ============================================================================
const quizQuestions = [
  { q: 'InfluxDB เป็นฐานข้อมูลประเภทใดที่ออกแบบมาเพื่อข้อมูลเซนเซอร์ IoT โดยเฉพาะ?', options: ['Time-Series Database (TSDB)', 'Document NoSQL Database', 'Graph Database', 'Spreadsheet File'], ans: 0, exp: 'InfluxDB เป็น Time-Series Database ที่เน้นการเขียนและคิวรีข้อมูลที่มี Timestamp เป็นแกนหลัก' },
  { q: 'พอร์ต TCP มาตรฐานของ InfluxDB v2 API & Web UI คือหมายเลขใด?', options: ['Port 8086', 'Port 5432', 'Port 1883', 'Port 3306'], ans: 0, exp: 'InfluxDB ใช้พอร์ตมาตรฐาน 8086 สำหรับ HTTP Write/Query API และหน้า Web UI' },
  { q: 'พอร์ตภายในมาตรฐาน (Default Container Port) ของ Grafana คือหมายเลขใด?', options: ['Port 3000', 'Port 8086', 'Port 1880', 'Port 22'], ans: 0, exp: 'Grafana รันภายใน Container ที่พอร์ต 3000 (ใน LAB 17 แมปออก Host เป็น 3300:3000 เพื่อไม่ให้ชน Master Portal)' },
  { q: 'ในโครงสร้าง InfluxDB Line Protocol (`environment,zone=z1 temp=29.5`) ส่วนใดคือ Measurement?', options: ['environment', 'zone=z1', 'temp=29.5', '29.5'], ans: 0, exp: 'Measurement อยู่หน้าสุดก่อนเครื่องหมายจุลภาค คล้ายชื่อตารางในฐานข้อมูลทั่วไป' },
  { q: 'ข้อใดคือความแตกต่างระหว่าง Tag กับ Field ใน InfluxDB?', options: ['Tag ถูกทำ Index เพื่อค้นหา/กรองเร็ว (String) ส่วน Field เก็บค่าตัวเลขที่วัดได้และไม่ถูกทำ Index', 'Field ถูกทำ Index เสมอ ส่วน Tag เก็บได้เฉพาะตัวเลขทศนิยม', 'Tag และ Field เหมือนกันทุกประการ', 'Tag ใช้เก็บไฟล์วิดีโอเท่านั้น'], ans: 0, exp: 'Tag ควรใช้เก็บ Metadata เช่น zone, device_id เพื่อการ filter ที่รวดเร็ว ส่วน Field เก็บค่าตัวเลขเซนเซอร์' },
  { q: 'ใน InfluxDB v2 แนวคิด "Bucket" ทำหน้าที่คล้ายกับสิ่งใดในฐานข้อมูลรุ่นเก่า?', options: ['Database + Retention Policy รวมกัน', 'รหัสผ่านผู้ใช้', 'หมายเลข IP ของ ESP32', 'ปลั๊กอินของ Arduino IDE'], ans: 0, exp: 'Bucket ใน InfluxDB v2 คือพื้นที่เก็บข้อมูลที่กำหนดระยะเวลาเก็บข้อมูล (Retention Policy) ไว้ในตัว' },
  { q: 'Retention Policy ที่ตั้งค่าเป็น `30d` ใน InfluxDB มีความหมายว่าอย่างไร?', options: ['เก็บข้อมูลย้อนหลังไว้ 30 วัน แล้วลบข้อมูลที่เก่ากว่านั้นอัตโนมัติ', 'บันทึกข้อมูลเพียง 30 แถวต่อวัน', 'ปิดเซิร์ฟเวอร์อัตโนมัติหลังครบ 30 วัน', 'จำกัดจำนวนผู้ใช้ไม่เกิน 30 คน'], ans: 0, exp: 'Retention Policy ช่วยป้องกันดิสก์เต็มในระบบ IoT ที่เก็บข้อมูลต่อเนื่องตลอดเวลา' },
  { q: 'ภาษาคิวรีสมัยใหม่ที่ใช้ใน InfluxDB v2 ซึ่งใช้ตัวดำเนินการท่อส่ง `|>` (Pipe-Forward) คือภาษาใด?', options: ['Flux', 'HTML', 'CSS', 'C++'], ans: 0, exp: 'Flux คือภาษาสคริปต์และคิวรีของ InfluxDB v2 ที่ส่งผ่านข้อมูลเป็นลำดับด้วยเครื่องหมาย |>' },
  { q: 'ในการเชื่อมต่อ Grafana เข้ากับ InfluxDB v2 เพื่อความปลอดภัยต้องใช้ข้อมูลยืนยันตัวตนใด?', options: ['Organization, Bucket และ API Token', 'MAC Address ของเราเตอร์', 'ชื่อไฟล์ .ino', 'รหัส PIN ของซิมการ์ด'], ans: 0, exp: 'InfluxDB v2 ใช้ API Token ร่วมกับชื่อ Organization และ Bucket ในการอนุญาตเข้าถึงข้อมูล' },
  { q: 'ฟังก์ชัน `aggregateWindow(every: 1m, fn: mean)` ใน Flux ใช้ทำหน้าที่ใด?', options: ['จัดกลุ่มข้อมูลทุกๆ 1 นาทีแล้วคำนวณค่าเฉลี่ยเพื่อลดจำนวนจุดบนกราฟให้ลื่นไหล', 'ลบข้อมูลทั้งหมดออกจาก Bucket', 'รีสตาร์ทบอร์ด ESP32 ทุก 1 นาที', 'แปลงหน่วยองศาเซลเซียสเป็นเคลวิน'], ans: 0, exp: 'aggregateWindow ช่วยทำ Downsampling ให้ Grafana พล็อตกราฟย้อนหลังหลายวันได้รวดเร็ว' },
  { q: 'ข้อดีหลักของ Grafana Alerting ในระบบโรงงานและสมาร์ทฟาร์มคือข้อใด?', options: ['ตรวจจับค่าที่เกินเกณฑ์ (Threshold) และส่งแจ้งเตือนไปยัง LINE/Telegram/Email/Webhook อัตโนมัติ', 'ช่วยคอมไพล์โค้ด C++ แทน PlatformIO', 'เพิ่มความแรงสัญญาณ Wi-Fi RSSI', 'ใช้แทนตัวต้านทาน Pull-Up บนบัส I2C'], ans: 0, exp: 'Grafana สามารถตั้ง Alert Rule ตรวจสอบค่าจาก InfluxDB และส่งแจ้งเตือนเมื่อเกิดเหตุผิดปกติได้ทันที' },
  { q: 'หากต้องการบันทึกข้อมูลจาก Node-RED ลง InfluxDB v2 ต้องติดตั้งโหนดเสริมแพ็กเกจใด?', options: ['node-red-contrib-influxdb', 'node-red-contrib-servo', 'node-red-contrib-bluetooth', 'node-red-contrib-pdf'], ans: 0, exp: 'node-red-contrib-influxdb มีโหนด influxdb out รองรับการเขียนข้อมูลเข้า InfluxDB v2 ผ่าน API Token' }
];

const userAnswers = new Array(quizQuestions.length).fill(null);

function renderQuiz() {
  const c = document.getElementById('quiz-container');
  c.innerHTML = quizQuestions.map((q, i) => `
    <div class="quiz-item">
      <div style="font-weight:600;font-size:0.92rem;color:#f8fafc;">ข้อที่ ${i + 1}. ${q.q}</div>
      ${q.options.map((opt, j) => `
        <button class="quiz-opt ${userAnswers[i] === j ? 'selected' : ''}" id="q-${i}-opt-${j}" onclick="selectQuizOpt(${i},${j})">${['ก.', 'ข.', 'ค.', 'ง.'][j]} ${opt}</button>
      `).join('')}
      <div id="q-exp-${i}" style="display:none;margin-top:0.5rem;font-size:0.8rem;color:#34d399;"></div>
    </div>
  `).join('');
}

function selectQuizOpt(qIdx, optIdx) {
  playTone(680, 0.03);
  userAnswers[qIdx] = optIdx;
  for (let j = 0; j < 4; j++) {
    const b = document.getElementById(`q-${qIdx}-opt-${j}`);
    if (b) b.classList.toggle('selected', j === optIdx);
  }
}

async function testGasConnection() {
  const url = document.getElementById('sheets-url').value.trim();
  const msg = document.getElementById('sheets-status-msg');
  if (!url) { msg.textContent = '⚠️ กรุณากรอก Google Apps Script URL ก่อน'; return; }
  msg.textContent = '⏳ กำลังทดสอบเชื่อมต่อ...';
  try {
    await fetch(url, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'ping' }) });
    msg.textContent = '✅ ส่งสัญญาณ Ping ไปยัง Google Sheets สำเร็จ!';
  } catch (e) { msg.textContent = '❌ เชื่อมต่อไม่สำเร็จ: ' + e.message; }
}

async function submitQuizAndSave() {
  let score = 0;
  quizQuestions.forEach((q, i) => {
    const exp = document.getElementById(`q-exp-${i}`);
    if (userAnswers[i] === q.ans) score++;
    for (let j = 0; j < 4; j++) {
      const b = document.getElementById(`q-${i}-opt-${j}`);
      if (!b) continue;
      if (j === q.ans) b.classList.add('correct');
      else if (userAnswers[i] === j) b.classList.add('wrong');
    }
    if (exp) { exp.style.display = 'block'; exp.textContent = '💡 เฉลย: ' + q.exp; }
  });
  const pct = Math.round((score / quizQuestions.length) * 100);
  const msg = document.getElementById('sheets-status-msg');
  msg.textContent = `🏆 ได้คะแนน ${score} / ${quizQuestions.length} (${pct}%)`;
  const url = document.getElementById('sheets-url').value.trim();
  if (url && url.startsWith('http')) {
    await fetch(url, {
      method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'submitQuiz', unitId: 'influxdb_grafana_iot',
        testType: document.getElementById('test-type-select').value,
        studentId: document.getElementById('student-id').value.trim(),
        studentName: document.getElementById('student-name').value.trim(),
        studentClass: document.getElementById('student-class').value.trim(),
        score, total: quizQuestions.length, percentage: pct, answers: userAnswers, userAgent: navigator.userAgent
      })
    }).catch(() => {});
    msg.textContent += ' • บันทึกเข้า Google Sheets แล้ว!';
  }
}

function resetQuiz() {
  userAnswers.fill(null);
  renderQuiz();
  document.getElementById('sheets-status-msg').textContent = '';
}

document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  if (params.get('gas')) document.getElementById('sheets-url').value = params.get('gas');
  if (params.get('testType')) document.getElementById('test-type-select').value = params.get('testType');
  updateLineProtocol();
  renderQuiz();
  requestAnimationFrame(drawTsLoop);
});
