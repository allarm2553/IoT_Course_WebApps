/**
 * Google Apps Script (Code.gs) for ESP32 vs Arduino Uno PWM Lab
 * รับและบันทึกคะแนนแบบทดสอบการใช้งาน PWM ลง Google Sheets
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(10000);

  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var data = JSON.parse(e.postData.contents);
    if (data.action === "submitLabSheet") {
      var ssLab = SpreadsheetApp.getActiveSpreadsheet();
      var tabName = data.sheetName || "LAB05 Lab Sheet";
      var labSheet = ssLab.getSheetByName(tabName) || ssLab.insertSheet(tabName);
      if (labSheet.getLastRow() === 0) {
        labSheet.appendRow(["Timestamp", "Unit", "Student ID", "Student Name", "Class/Group", "Part 1 (/2)", "Part 2.1 (/6)", "Part 2.2 (/6)", "Part 3 (/6)", "Total Score (/20)", "Percentage (%)", "Raw JSON", "User Agent"]);
        labSheet.getRange(1, 1, 1, 13).setFontWeight("bold").setBackground("#0f172a").setFontColor("#38bdf8");
      }
      labSheet.appendRow([
        new Date(),
        data.unitCode || "basic_pwm",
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

    // Handle Ping test
    if (data.action === "ping" || data.action === "testConnection") {
      return ContentService.createTextOutput(JSON.stringify({
        status: "success",
        message: "PONG - ESP32/Uno PWM Lab GAS Connection OK"
      })).setMimeType(ContentService.MimeType.JSON);
    }

    // Initialize Header row if sheet is brand new
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        "Timestamp",
        "Student ID",
        "Full Name",
        "Class / Group",
        "Module Name",
        "Score",
        "Total",
        "Percentage",
        "Telemetry / Details"
      ]);
      sheet.getRange(1, 1, 1, 9).setFontWeight("bold").setBackground("#0284c7").setFontColor("#ffffff");
    }

    var timestamp = new Date();
    var pct = ((data.score / data.total) * 100).toFixed(1) + "%";

    sheet.appendRow([
      timestamp,
      "'" + (data.studentId || "N/A"),
      data.studentName || "Anonymous",
      data.studentClass || "N/A",
      data.module || "basic_pwm_lab",
      data.score || 0,
      data.total || 12,
      pct,
      data.details || ""
    ]);

    return ContentService.createTextOutput(JSON.stringify({
      status: "success",
      row: sheet.getLastRow(),
      percentage: pct
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      status: "error",
      message: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  return ContentService.createTextOutput("ESP32 vs Arduino Uno PWM Lab Web App Endpoint is ACTIVE.");
}
