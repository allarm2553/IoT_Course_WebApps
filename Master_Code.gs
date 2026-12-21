/**
 * =========================================================================
 * 🛡️ Master_IoT_LAB: Centralized Google Apps Script Assessment Suite
 * ระบบจัดการคะแนน IoT, ตรวจสอบการส่งซ้ำ, T-Score Analysis & Gatekeeper
 * =========================================================================
 * Deploy as Web App -> Execute as: Me -> Who has access: Anyone
 */

// รหัสผ่านความปลอดภัยของครูผู้สอนสำหรับคำสั่งพิเศษ (เช่น ลบคะแนนเพื่อให้สอบใหม่)
const TEACHER_MASTER_PIN = 'teacher';

/**
 * เมนูพิเศษบนแถบเมนู Google Sheets
 */
function onOpen() {
  const ui = SpreadsheetApp.getUi();
  ui.createMenu('🛡️ ระบบจัดการคะแนน IoT')
    .addItem('🔄 คำนวณค่า T-Score ทุกหน่วยการเรียนรู้', 'calculateAllTScores')
    .addItem('📊 สรุปรายงานเปรียบเทียบ Pre vs Post Test', 'generateGainReport')
    .addItem('🧹 ตรวจสอบและล้างข้อมูลส่งซ้ำ (Clean Duplicates)', 'cleanDuplicateRows')
    .addSeparator()
    .addItem('➕ เพิ่มคอลัมน์หน่วยการเรียนรู้ใหม่ (Add New Lab)', 'promptAddNewLabColumn')
    .addItem('📋 เริ่มต้นโครงสร้างตารางใหม่ (Format Master Sheet)', 'setupMasterSheetStructure')
    .addToUi();
}

/**
 * Web App Endpoint: จัดการคำขอทั้งระบบ
 */
function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ status: 'error', message: 'No payload data provided' });
    }

    const data = JSON.parse(e.postData.contents);
    const action = data.action || 'submitQuiz';

    // 1. Connection Ping Test Handler
    if (action === 'ping' || action === 'testConnection') {
      return jsonResponse({
        status: 'success',
        message: 'เชื่อมต่อ Master_IoT_LAB Google Apps Script สำเร็จ! ระบบพร้อมรับผลคะแนน',
        timestamp: new Date().toISOString()
      });
    }

    // 2. Import Student Roster (จาก PDF / Excel)
    if (action === 'importRoster') {
      return handleImportRoster(data.students);
    }

    // 3. Verify Pre-Test Prerequisite Gate
    if (action === 'verifyPreTest') {
      return handleVerifyPreTest(data.studentId, data.labId);
    }

    // 4. Reset Student Score (ครูลบคะแนนให้นักศึกษาสอบใหม่ - ต้องมีรหัส PIN)
    if (action === 'resetStudentScore') {
      return handleResetStudentScore(data);
    }

    // 4.5 Submit Interactive Auto-Grade Lab Sheet (20 Points)
    if (action === 'submitLabSheet') {
      const ssLab = SpreadsheetApp.getActiveSpreadsheet();
      const tabName = data.sheetName || ((data.unitCode || data.unitId || 'Lab') + ' Lab Sheet');
      const labSheet = ssLab.getSheetByName(tabName) || ssLab.insertSheet(tabName);
      if (labSheet.getLastRow() === 0) {
        labSheet.appendRow(['Timestamp', 'Unit', 'Student ID', 'Student Name', 'Class/Group', 'Part 1 (/2)', 'Part 2.1 (/6)', 'Part 2.2 (/6)', 'Part 3 (/6)', 'Total Score (/20)', 'Percentage (%)', 'Raw JSON', 'User Agent']);
        labSheet.getRange(1, 1, 1, 13).setFontWeight('bold').setBackground('#0f172a').setFontColor('#38bdf8');
      }
      labSheet.appendRow([
        new Date(),
        data.unitCode || data.unitId || '-',
        data.studentId || '-',
        data.studentName || '-',
        data.studentClass || '-',
        data.scorePart1 || 0,
        data.scorePart21 || 0,
        data.scorePart22 || 0,
        data.scorePart3 || 0,
        data.totalScore || 0,
        (data.percentage || 0) + '%',
        JSON.stringify(data.answers || {}),
        data.userAgent || ''
      ]);
      return jsonResponse({ status: 'success', action: 'submitLabSheet', sheet: tabName, totalScore: data.totalScore || 0 });
    }

    // 5. Add New Lab Column (ขยายคอลัมน์รองรับหน่วยใหม่)
    if (action === 'addNewLabColumn') {
      return handleAddNewLabColumn(data.labId, data.labName);
    }

    // 6. Calculate T-Scores
    if (action === 'calcTScores') {
      const result = calculateAllTScores();
      return jsonResponse({ status: 'success', data: result });
    }

    // 7. Submit Quiz Handler (ก่อนเรียน / หลังเรียน / ควบคุมการส่งซ้ำ)
    if (action === 'submitQuiz') {
      return handleSubmitQuiz(data);
    }

    return jsonResponse({ status: 'error', message: 'Unknown action: ' + action });

  } catch (error) {
    return jsonResponse({
      status: 'error',
      message: 'Server Error: ' + error.toString()
    });
  }
}

function doGet(e) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const summarySheet = ss.getSheetByName('📊 สรุปคะแนนรวม');
  let totalStudents = 0;
  if (summarySheet && summarySheet.getLastRow() > 1) {
    totalStudents = summarySheet.getLastRow() - 1;
  }
  return jsonResponse({
    status: 'online',
    appName: 'Master_IoT_LAB Suite',
    totalStudents: totalStudents,
    sheets: ss.getSheets().map(s => s.getName())
  });
}

/**
 * =========================================================================
 * SUB-HANDLERS
 * =========================================================================
 */

/**
 * จัดการการส่งคะแนน (Pre-Test / Post-Test) พร้อมตรวจสอบเงื่อนไข
 */
function handleSubmitQuiz(data) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ensureMasterSheetExists(ss);

  const studentId = String(data.studentId || '').trim();
  const studentName = String(data.studentName || '').trim();
  const studentClass = String(data.studentClass || data.class || '-').trim();
  const labId = String(data.labId || 'lab0').toLowerCase().trim();
  const testType = String(data.testType || 'post').toLowerCase().trim(); // 'pre' or 'post'
  const score = Number(data.score) || 0;
  const total = Number(data.total) || 12;
  const answers = data.answers || [];
  const policy = String(data.policy || 'single').toLowerCase(); // 'single', 'best', 'latest', 'all'
  const isTimeout = Boolean(data.isTimeout);

  if (!studentId) {
    return jsonResponse({ status: 'error', message: 'กรุณากรอกรหัสนักศึกษา' });
  }

  // 1. ตรวจสอบ Prerequisite Gate: ถ้าส่ง Post-Test ต้องผ่าน Pre-Test ก่อน
  if (testType === 'post') {
    const preStatus = checkPreTestExists(ss, studentId, labId);
    if (!preStatus.hasPreTest && !data.bypassGate) {
      return jsonResponse({
        status: 'error',
        code: 'PRETEST_REQUIRED',
        message: 'ไม่สามารถส่งแบบทดสอบหลังเรียนได้! เนื่องจากยังไม่มีบันทึกคะแนนแบบทดสอบก่อนเรียน (Pre-Test) ในระบบ กรุณาทำแบบทดสอบก่อนเรียนก่อน'
      });
    }
  }

  // 2. บันทึกลงแท็บย่อยเฉพาะของแต่ละแล็บ (e.g. 'Lab 1 Submissions')
  const subSheetName = getSubSheetName(labId);
  const subSheet = ensureSubSheetExists(ss, subSheetName);
  
  // ตรวจสอบการส่งซ้ำในชีตย่อย
  const existingSubmissions = findStudentSubmissions(subSheet, studentId, testType);
  if (existingSubmissions.length > 0 && policy === 'single') {
    const prev = existingSubmissions[0];
    return jsonResponse({
      status: 'duplicate',
      code: 'DUPLICATE_REJECTED',
      message: `รหัส ${studentId} เคยส่งแบบทดสอบ (${testType === 'pre' ? 'ก่อนเรียน' : 'หลังเรียน'}) แล้วเมื่อ ${prev.timestamp} ได้คะแนน ${prev.score}/${prev.total} ไม่อนุญาตให้ส่งซ้ำ`
    });
  }

  const timestampStr = Utilities.formatDate(new Date(), 'Asia/Bangkok', 'dd/MM/yyyy HH:mm:ss');
  const attemptNo = existingSubmissions.length + 1;
  const statusFlag = isTimeout ? '[TIMEOUT_AUTO_SUBMIT]' : (attemptNo > 1 ? `[DUPLICATE: ครั้งที่ ${attemptNo}]` : 'NORMAL');

  subSheet.appendRow([
    timestampStr,
    studentId,
    studentName,
    studentClass,
    testType.toUpperCase(),
    score,
    total,
    ((score / total) * 100).toFixed(2) + '%',
    attemptNo,
    statusFlag,
    JSON.stringify(answers),
    data.userAgent || '-'
  ]);

  // 3. ซิงก์คะแนนเข้าตารางหลัก '📊 สรุปคะแนนรวม'
  const summaryResult = updateSummarySheet(ss, {
    studentId,
    studentName,
    studentClass,
    labId,
    testType,
    score,
    policy,
    attemptNo
  });

  return jsonResponse({
    status: 'success',
    message: `บันทึกคะแนน ${testType === 'pre' ? 'ก่อนเรียน' : 'หลังเรียน'} สำเร็จ!`,
    score: score,
    total: total,
    attempt: attemptNo,
    summaryUpdated: summaryResult
  });
}

/**
 * ตรวจสอบสถานะ Pre-Test ว่ามีหรือยัง
 */
function handleVerifyPreTest(studentId, labId) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const status = checkPreTestExists(ss, studentId, labId);
  return jsonResponse({
    status: status.hasPreTest ? 'verified' : 'not_found',
    hasPreTest: status.hasPreTest,
    preScore: status.preScore,
    studentName: status.studentName
  });
}

/**
 * ครูลบคะแนนเดิมของนักศึกษา เพื่ออนุญาตให้สอบใหม่ (ต้องมีรหัส PIN)
 */
function handleResetStudentScore(data) {
  if (String(data.teacherPin) !== TEACHER_MASTER_PIN) {
    return jsonResponse({
      status: 'error',
      code: 'INVALID_PIN',
      message: 'รหัสผ่านครูผู้สอนไม่ถูกต้อง ปฏิเสธการเข้าถึง!'
    });
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const studentId = String(data.studentId || '').trim();
  const labId = String(data.labId || 'all').toLowerCase().trim();
  const targetType = String(data.targetType || 'post').toLowerCase(); // 'post', 'pre', 'both'

  if (!studentId) {
    return jsonResponse({ status: 'error', message: 'กรุณาระบุรหัสนักศึกษาที่ต้องการรีเซ็ต' });
  }

  const summarySheet = ss.getSheetByName('📊 สรุปคะแนนรวม');
  if (!summarySheet) return jsonResponse({ status: 'error', message: 'ไม่พบชีตสรุปคะแนนรวม' });

  const dataRange = summarySheet.getDataRange().getValues();
  const headers = dataRange[0];
  let foundRow = -1;

  for (let i = 1; i < dataRange.length; i++) {
    if (String(dataRange[i][0]).trim() === studentId) {
      foundRow = i + 1;
      break;
    }
  }

  if (foundRow === -1) {
    return jsonResponse({ status: 'error', message: `ไม่พบรหัสนักศึกษา ${studentId} ในตารางสรุปคะแนน` });
  }

  // ล้างคะแนนในคอลัมน์ของชีตสรุป
  const clearedCols = [];
  headers.forEach((colName, colIdx) => {
    const colStr = String(colName).toLowerCase();
    const isTargetLab = labId === 'all' || colStr.includes(labId);
    if (isTargetLab) {
      if (targetType === 'both' || (targetType === 'pre' && colStr.includes('pre')) || (targetType === 'post' && !colStr.includes('pre'))) {
        if (colIdx >= 3) { // คอลัมน์ D เป็นต้นไป
          summarySheet.getRange(foundRow, colIdx + 1).setValue('-');
          clearedCols.push(colName);
        }
      }
    }
  });

  return jsonResponse({
    status: 'success',
    message: `รีเซ็ตคะแนนรหัส ${studentId} เรียบร้อยแล้ว (${clearedCols.join(', ')}) นักศึกษาสามารถเริ่มสอบใหม่ได้ทันที`,
    clearedCount: clearedCols.length
  });
}

/**
 * นำเข้ารายชื่อนักศึกษาลงชีต 📊 สรุปคะแนนรวม
 */
function handleImportRoster(students) {
  if (!students || !Array.isArray(students) || students.length === 0) {
    return jsonResponse({ status: 'error', message: 'ไม่มีข้อมูลนักศึกษาสำหรับนำเข้า' });
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ensureMasterSheetExists(ss);
  const sheet = ss.getSheetByName('📊 สรุปคะแนนรวม');

  const existingData = sheet.getDataRange().getValues();
  const existingMap = new Map();
  for (let i = 1; i < existingData.length; i++) {
    existingMap.set(String(existingData[i][0]).trim(), i + 1);
  }

  let addedCount = 0;
  let updatedCount = 0;

  students.forEach(st => {
    const sid = String(st.studentId || '').trim();
    const name = String(st.name || '').trim();
    const cls = String(st.classRoom || st.class || '-').trim();
    if (!sid) return;

    if (existingMap.has(sid)) {
      const rowIdx = existingMap.get(sid);
      sheet.getRange(rowIdx, 2).setValue(name);
      sheet.getRange(rowIdx, 3).setValue(cls);
      updatedCount++;
    } else {
      const newRow = [sid, name, cls];
      // เติม '-' ในช่องคะแนนแล็บต่างๆ
      const colCount = sheet.getLastColumn();
      for (let c = 4; c <= colCount; c++) {
        newRow.push('-');
      }
      sheet.appendRow(newRow);
      addedCount++;
    }
  });

  return jsonResponse({
    status: 'success',
    message: `นำเข้ารายชื่อสำเร็จ! เพิ่มใหม่ ${addedCount} คน, อัปเดต ${updatedCount} คน รวม ${students.length} คน`
  });
}

/**
 * =========================================================================
 * CORE HELPERS & T-SCORE ENGINE
 * =========================================================================
 */

function ensureMasterSheetExists(ss) {
  let sheet = ss.getSheetByName('📊 สรุปคะแนนรวม');
  if (!sheet) {
    sheet = ss.insertSheet('📊 สรุปคะแนนรวม', 0);
    setupMasterSheetHeaders(sheet);
  }
  return sheet;
}

function setupMasterSheetStructure() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ensureMasterSheetExists(ss);
}

function setupMasterSheetHeaders(sheet) {
  sheet.clear();
  const headers = [
    'รหัสนักศึกษา', 'ชื่อ-นามสกุล', 'กลุ่ม/ห้อง',
    'Lab 0', 'Lab 0 Pre',
    'Lab 1', 'Lab 1 Pre',
    'Lab 2', 'Lab 2 Pre',
    'Lab 3', 'Lab 3 Pre',
    'Lab 4', 'Lab 4 Pre',
    'Lab 5', 'Lab 5 Pre',
    'Lab 6', 'Lab 6 Pre',
    'Lab 7', 'Lab 7 Pre',
    'Lab 8', 'Lab 8 Pre',
    'Lab 9', 'Lab 9 Pre',
    'Lab 10', 'Lab 10 Pre',
    'Lab 11', 'Lab 11 Pre',
    'Lab 12', 'Lab 12 Pre',
    'Lab Extra', 'WebConfig'
  ];
  sheet.appendRow(headers);
  const headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange.setBackground('#070b13');
  headerRange.setFontColor('#38bdf8');
  headerRange.setFontWeight('bold');
  headerRange.setHorizontalAlignment('center');
  sheet.setFrozenRows(1);
  sheet.setFrozenColumns(3);
}

function updateSummarySheet(ss, info) {
  const sheet = ss.getSheetByName('📊 สรุปคะแนนรวม');
  if (!sheet) return false;

  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  let targetCol = -1;

  // ค้นหาคอลัมน์ของแล็บนั้นๆ (เช่น 'Lab 1' หรือ 'Lab 1 Pre')
  const searchKey = info.testType === 'pre' ? `${info.labId} pre` : info.labId;
  for (let c = 0; c < headers.length; c++) {
    const colName = String(headers[c]).toLowerCase().replace(/[^a-z0-9]/g, '');
    const cleanKey = searchKey.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (colName === cleanKey || colName.startsWith(cleanKey)) {
      targetCol = c + 1;
      break;
    }
  }

  // หากไม่พบคอลัมน์ ให้แทรกคอลัมน์ใหม่ก่อน WebConfig
  if (targetCol === -1) {
    targetCol = sheet.getLastColumn(); // ก่อนคอลัมน์สุดท้าย
    sheet.insertColumnBefore(targetCol);
    const colTitle = info.testType === 'pre' ? `${info.labId.toUpperCase()} Pre` : info.labId.toUpperCase();
    sheet.getRange(1, targetCol).setValue(colTitle).setFontWeight('bold').setBackground('#0f172a').setFontColor('#c084fc');
  }

  // ค้นหาแถวของนักศึกษา
  let targetRow = -1;
  for (let r = 1; r < data.length; r++) {
    if (String(data[r][0]).trim() === info.studentId) {
      targetRow = r + 1;
      break;
    }
  }

  // ถ้านักศึกษายังไม่มีในตาราง ให้เพิ่มแถวใหม่
  if (targetRow === -1) {
    const newRow = [info.studentId, info.studentName, info.studentClass];
    for (let c = 4; c <= sheet.getLastColumn(); c++) {
      newRow.push('-');
    }
    sheet.appendRow(newRow);
    targetRow = sheet.getLastRow();
  }

  // นโยบายการบันทึกคะแนน
  const currentVal = Number(sheet.getRange(targetRow, targetCol).getValue());
  if (info.policy === 'best' && !isNaN(currentVal)) {
    if (info.score > currentVal) {
      sheet.getRange(targetRow, targetCol).setValue(info.score);
    }
  } else {
    sheet.getRange(targetRow, targetCol).setValue(info.score);
  }

  return true;
}

function checkPreTestExists(ss, studentId, labId) {
  const sheet = ss.getSheetByName('📊 สรุปคะแนนรวม');
  if (!sheet) return { hasPreTest: false };

  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  let preCol = -1;

  const preKey = `${labId.toLowerCase()}pre`.replace(/[^a-z0-9]/g, '');
  for (let c = 0; c < headers.length; c++) {
    const colClean = String(headers[c]).toLowerCase().replace(/[^a-z0-9]/g, '');
    if (colClean.includes(preKey) || (colClean.includes(labId) && colClean.includes('pre'))) {
      preCol = c;
      break;
    }
  }

  if (preCol === -1) return { hasPreTest: false };

  for (let r = 1; r < data.length; r++) {
    if (String(data[r][0]).trim() === studentId) {
      const val = data[r][preCol];
      const has = val !== '' && val !== '-' && val !== null && !isNaN(Number(val));
      return {
        hasPreTest: has,
        preScore: has ? Number(val) : null,
        studentName: data[r][1]
      };
    }
  }

  return { hasPreTest: false };
}

function ensureSubSheetExists(ss, sheetName) {
  let sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
    const headers = [
      'Timestamp', 'Student ID', 'Student Name', 'Class/Room',
      'Test Type', 'Score', 'Total', 'Percentage',
      'Attempt', 'Status', 'Answer Summary', 'User Agent'
    ];
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setBackground('#0f172a').setFontColor('#38bdf8').setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function getSubSheetName(labId) {
  return `${labId.toUpperCase()} Submissions`;
}

function findStudentSubmissions(sheet, studentId, testType) {
  const data = sheet.getDataRange().getValues();
  const results = [];
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][1]).trim() === studentId && String(data[i][4]).toLowerCase() === testType.toLowerCase()) {
      results.push({
        timestamp: data[i][0],
        score: data[i][5],
        total: data[i][6]
      });
    }
  }
  return results;
}

/**
 * คำนวณค่าเฉลี่ย, S.D., Z-Score และ T-Score สำหรับทุกคอลัมน์ในชีตสรุป
 */
function calculateAllTScores() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const summarySheet = ss.getSheetByName('📊 สรุปคะแนนรวม');
  if (!summarySheet) return null;

  let tSheet = ss.getSheetByName('📈 T-Score Analysis');
  if (!tSheet) {
    tSheet = ss.insertSheet('📈 T-Score Analysis');
  }
  tSheet.clear();

  const data = summarySheet.getDataRange().getValues();
  if (data.length <= 1) return null;

  const headers = data[0];
  const rowCount = data.length - 1; // จำนวนนักศึกษา
  const tData = [];

  // หัวตาราง
  tData.push([...headers]);

  // คำนวณ Mean และ S.D. ของแต่ละคอลัมน์
  const stats = {};
  for (let c = 3; c < headers.length; c++) {
    const colName = headers[c];
    if (colName === 'WebConfig') continue;

    const scores = [];
    for (let r = 1; r < data.length; r++) {
      const v = Number(data[r][c]);
      if (!isNaN(v) && data[r][c] !== '' && data[r][c] !== '-') {
        scores.push(v);
      }
    }

    if (scores.length > 0) {
      const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
      const variance = scores.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / (scores.length > 1 ? scores.length - 1 : 1);
      const sd = Math.sqrt(variance);
      stats[c] = { mean, sd, count: scores.length };
    } else {
      stats[c] = { mean: 0, sd: 0, count: 0 };
    }
  }

  // สร้างแถวนักศึกษาพร้อมค่า T-Score = 50 + 10*(Z)
  for (let r = 1; r < data.length; r++) {
    const row = [data[r][0], data[r][1], data[r][2]];
    for (let c = 3; c < headers.length; c++) {
      if (headers[c] === 'WebConfig') {
        row.push('-');
        continue;
      }
      const rawScore = Number(data[r][c]);
      const colStat = stats[c];
      if (!isNaN(rawScore) && data[r][c] !== '' && data[r][c] !== '-' && colStat && colStat.sd > 0) {
        const z = (rawScore - colStat.mean) / colStat.sd;
        const t = (50 + 10 * z).toFixed(2);
        row.push(Number(t));
      } else if (!isNaN(rawScore) && data[r][c] !== '' && data[r][c] !== '-') {
        row.push(50.0); // ถ้า SD = 0 ให้ T-score = 50
      } else {
        row.push('-');
      }
    }
    tData.push(row);
  }

  // เขียนข้อมูลลงในแท็บ T-Score Analysis
  tSheet.getRange(1, 1, tData.length, headers.length).setValues(tData);
  tSheet.getRange(1, 1, 1, headers.length).setBackground('#1e1b4b').setFontColor('#a5b4fc').setFontWeight('bold');
  tSheet.setFrozenRows(1);
  tSheet.setFrozenColumns(3);

  // แถวสรุปค่าเฉลี่ยและ S.D. ด้านล่าง
  const statRows = [
    ['สถิติ: ค่าเฉลี่ย (Mean x̄)', '-', '-'],
    ['สถิติ: ส่วนเบี่ยงเบนมาตรฐาน (S.D.)', '-', '-']
  ];
  for (let c = 3; c < headers.length; c++) {
    if (headers[c] === 'WebConfig') {
      statRows[0].push('-');
      statRows[1].push('-');
    } else {
      statRows[0].push(stats[c] ? stats[c].mean.toFixed(2) : '-');
      statRows[1].push(stats[c] ? stats[c].sd.toFixed(2) : '-');
    }
  }

  const startRow = tData.length + 2;
  tSheet.getRange(startRow, 1, 2, headers.length).setValues(statRows);
  tSheet.getRange(startRow, 1, 2, headers.length).setBackground('#0f172a').setFontColor('#38bdf8').setFontWeight('bold');

  return stats;
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
