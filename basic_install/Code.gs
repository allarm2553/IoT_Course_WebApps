/**
 * MCU IDE & Board Installation Interactive Lab
 * (Arduino IDE 2.x, VS Code + PlatformIO / Arduino Extension, Board Cores for Uno R3, ESP32, ESP8266, STM32, Raspberry Pi Pico)
 * Google Apps Script Server Code (Code.gs)
 */

function doGet(e) {
  return HtmlService.createHtmlOutputFromFile('index')
      .setTitle('ห้องปฏิบัติการติดตั้ง IDE และบอร์ดไมโครคอนโทรลเลอร์ — MCU IDE & Board Setup Lab')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
      .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    if (data.action === 'ping' || data.action === 'testConnection') {
      return ContentService.createTextOutput(JSON.stringify({
        success: true,
        message: 'เชื่อมต่อ MCU IDE & Board Setup Lab สำเร็จ!'
      })).setMimeType(ContentService.MimeType.JSON);
    }
    if (data.action === 'submitLabSheet') {
      var labRes = saveLabSheetToSheet(data);
      return ContentService.createTextOutput(JSON.stringify(labRes))
          .setMimeType(ContentService.MimeType.JSON);
    }
    var result = saveInstallLabToSheet(data);
    return ContentService.createTextOutput(JSON.stringify(result))
        .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: err.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function saveLabSheetToSheet(data) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheetName = 'MCU IDE Lab Sheet';
    var sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
      sheet.appendRow([
        'Timestamp (วัน-เวลา)',
        'Student ID (รหัสประจำตัว)',
        'Student Name (ชื่อ-นามสกุล)',
        'Class (กลุ่มเรียน)',
        'Completion (%)',
        'Part 1 (/2)',
        'Part 2.1 (/6)',
        'Part 2.2 (/6)',
        'Part 3 (/6)',
        'Total Score (/20)',
        'Percentage (%)',
        'Exp A / B / C',
        'Q1 / Q2 / Q3 Summary',
        'Raw JSON'
      ]);
      var hdr = sheet.getRange(1, 1, 1, 14);
      hdr.setFontWeight('bold');
      hdr.setBackground('#0f172a');
      hdr.setFontColor('#34d399');
      sheet.setFrozenRows(1);
    }
    var sd = data.sheetData || {};
    var expSummary = 'A:' + (sd['ls-exp-a-val'] || '-') + ' | B:' + (sd['ls-exp-b-val'] || '-') + ' | C:' + (sd['ls-exp-c-val'] || '-');
    var qSummary = 'Q1:' + (sd['ls-q1'] || '-') + ' | Q2:' + (sd['ls-q2'] || '-') + ' | Q3:' + (sd['ls-q3'] || '-');
    var tot = Number(data.totalScore || 0);
    sheet.appendRow([
      new Date(),
      data.studentId || '-',
      data.studentName || data.student || '-',
      data.studentClass || data.class || '-',
      (data.completionPct || 0) + '%',
      Number(data.p1Score) || 0,
      Number(data.p21Score) || 0,
      Number(data.p22Score) || 0,
      Number(data.p3Score) || 0,
      tot,
      Math.round((tot / 20) * 100) + '%',
      expSummary,
      qSummary,
      JSON.stringify(sd)
    ]);
    sheet.getRange(sheet.getLastRow(), 1).setNumberFormat('dd/MM/yyyy HH:mm:ss');
    return { success: true, message: 'บันทึกใบงานปฏิบัติการ LAB 02 ลง Google Sheets สำเร็จ!' };
  } catch (e) {
    return { success: false, message: 'เกิดข้อผิดพลาด: ' + e.toString() };
  }
}

function getOrCreateInstallSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheetName = 'MCU IDE Setup Log';
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
    sheet.appendRow([
      'Timestamp (วัน-เวลา)',
      'Student ID (รหัสประจำตัว)',
      'Student Name (ชื่อ-นามสกุล)',
      'Class (ระดับชั้น/กลุ่ม)',
      'Activity (กิจกรรม)',
      'Score (คะแนน)',
      'Note (หมายเหตุ)'
    ]);
    var range = sheet.getRange(1, 1, 1, 7);
    range.setFontWeight('bold');
    range.setBackground('#070b13');
    range.setFontColor('#f8fafc');
    range.setHorizontalAlignment('center');
    sheet.setFrozenRows(1);
    for (var i = 1; i <= 7; i++) {
      sheet.autoResizeColumn(i);
    }
  }
  return sheet;
}

function saveInstallLabToSheet(data) {
  try {
    var sheet = getOrCreateInstallSheet();
    var timestamp = new Date();
    sheet.appendRow([
      timestamp,
      data.studentId || '-',
      data.student || 'นักศึกษา',
      data.class || '-',
      data.activity || 'MCU IDE & Board Setup Quiz',
      data.result || '',
      data.note || ''
    ]);
    var lastRow = sheet.getLastRow();
    var range = sheet.getRange(lastRow, 1, 1, 7);
    range.setVerticalAlignment('middle');
    sheet.getRange(lastRow, 1, 1, 1).setNumberFormat('dd/MM/yyyy HH:mm:ss');
    return {
      success: true,
      message: 'บันทึกผลคะแนน MCU IDE Setup ลง Google Sheets สำเร็จ!'
    };
  } catch (e) {
    return {
      success: false,
      message: 'เกิดข้อผิดพลาด: ' + e.toString()
    };
  }
}
