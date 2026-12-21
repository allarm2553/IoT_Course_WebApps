/**
 * Google Apps Script for ESP32 I2C Display Lab (OLED SSD1306 & LCD1602) Quiz Sync
 * Deploy as Web App -> Execute as: Me -> Who has access: Anyone
 */

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    if (data.action === "submitLabSheet") {
      var ssLab = SpreadsheetApp.getActiveSpreadsheet();
      var tabName = data.sheetName || "LAB07 Lab Sheet";
      var labSheet = ssLab.getSheetByName(tabName) || ssLab.insertSheet(tabName);
      if (labSheet.getLastRow() === 0) {
        labSheet.appendRow(["Timestamp", "Unit", "Student ID", "Student Name", "Class/Group", "Part 1 (/2)", "Part 2.1 (/6)", "Part 2.2 (/6)", "Part 3 (/6)", "Total Score (/20)", "Percentage (%)", "Raw JSON", "User Agent"]);
        labSheet.getRange(1, 1, 1, 13).setFontWeight("bold").setBackground("#0f172a").setFontColor("#38bdf8");
      }
      labSheet.appendRow([
        new Date(),
        data.unitCode || "display_i2c",
        data.studentId || "-",
        data.studentName || "-",
        data.studentClass || "-",
        data.scorePart1 || 0,
        data.scorePart21 || 0,
        data.scorePart22 || 0,
        data.scorePart3 || 0,
        data.totalScore || 0,
        (data.percentage || 0) + "%",
        JSON.stringify(data.answers || {}),
        data.userAgent || ""
      ]);
      return ContentService.createTextOutput(JSON.stringify({ status: "success", action: "submitLabSheet", sheet: tabName, totalScore: data.totalScore || 0 })).setMimeType(ContentService.MimeType.JSON);
    }

    // 1. Connection Ping Test Handler
    if (data.action === 'ping' || data.action === 'testConnection') {
      return ContentService.createTextOutput(JSON.stringify({
        status: 'success',
        message: 'เชื่อมต่อ ESP32 I2C Display Lab (OLED & LCD) GAS สำเร็จ! ระบบพร้อมรับผลคะแนน'
      })).setMimeType(ContentService.MimeType.JSON);
    }

    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

    // 2. Create Header Row if empty
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        'Timestamp (วัน-เวลา)',
        'Student ID (รหัสประจำตัว)',
        'Student Name (ชื่อ-นามสกุล)',
        'Class / Group (ระดับชั้น/กลุ่ม)',
        'Score (คะแนน)',
        'Total Questions (ข้อทั้งหมด)',
        'Percentage (%)',
        'Answer Summary (คำตอบ)',
        'User Agent (อุปกรณ์)'
      ]);
      const headerRange = sheet.getRange(1, 1, 1, 9);
      headerRange.setFontWeight('bold');
      headerRange.setBackground('#0f172a');
      headerRange.setFontColor('#38bdf8');
      headerRange.setHorizontalAlignment('center');
      sheet.setFrozenRows(1);
      for (let i = 1; i <= 9; i++) {
        sheet.autoResizeColumn(i);
      }
    }

    const timestamp = new Date();
    const studentId = data.studentId || '-';
    const studentName = data.studentName || '-';
    const studentClass = data.studentClass || data.class || '-';
    const score = Number(data.score) || 0;
    const total = Number(data.total) || 12;
    const percentage = ((score / total) * 100).toFixed(2);
    const answersJson = JSON.stringify(data.answers || {});
    const userAgent = data.userAgent || '-';

    sheet.appendRow([
      timestamp,
      studentId,
      studentName,
      studentClass,
      score,
      total,
      percentage + '%',
      answersJson,
      userAgent
    ]);

    const lastRow = sheet.getLastRow();
    sheet.getRange(lastRow, 1).setNumberFormat('dd/MM/yyyy HH:mm:ss');
    sheet.getRange(lastRow, 5, 1, 3).setHorizontalAlignment('center');

    return ContentService.createTextOutput(JSON.stringify({
      status: 'success',
      message: 'บันทึกคะแนนเรียบร้อยแล้ว',
      score: score,
      total: total,
      percentage: percentage
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      status: 'error',
      message: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  return ContentService.createTextOutput(JSON.stringify({
    status: 'online',
    service: 'ESP32 OLED SSD1306 & LCD1602 I2C Display Lab API',
    timestamp: new Date().toISOString(),
    version: '1.0'
  })).setMimeType(ContentService.MimeType.JSON);
}
