/**
 * Google Apps Script Backend — LAB 17: InfluxDB & Grafana Time-Series Analytics
 */
function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    if (data.action === 'ping' || data.action === 'testConnection') {
      return ContentService.createTextOutput(JSON.stringify({ status: 'success', message: 'LAB 17 GAS Connected!' })).setMimeType(ContentService.MimeType.JSON);
    }
    if (data.action === 'submitLabSheet') {
      var ssLab = SpreadsheetApp.getActiveSpreadsheet();
      var tabName = data.sheetName || 'LAB17 Lab Sheet';
      var labSheet = ssLab.getSheetByName(tabName) || ssLab.insertSheet(tabName);
      if (labSheet.getLastRow() === 0) {
        labSheet.appendRow(['Timestamp', 'Unit', 'Student ID', 'Student Name', 'Class/Group', 'Part 1 (/2)', 'Part 2.1 (/6)', 'Part 2.2 (/6)', 'Part 3 (/6)', 'Total Score (/20)', 'Percentage (%)', 'Raw JSON', 'User Agent']);
        labSheet.getRange(1, 1, 1, 13).setFontWeight('bold').setBackground('#0f172a').setFontColor('#38bdf8');
      }
      labSheet.appendRow([new Date(), data.unitCode || 'LAB 17', data.studentId || '-', data.studentName || '-', data.studentClass || '-', data.scorePart1 || 0, data.scorePart21 || 0, data.scorePart22 || 0, data.scorePart3 || 0, data.totalScore || 0, (data.percentage || 0) + '%', JSON.stringify(data.answers || {}), data.userAgent || '']);
      return ContentService.createTextOutput(JSON.stringify({ status: 'success', action: 'submitLabSheet', sheet: tabName })).setMimeType(ContentService.MimeType.JSON);
    }
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('LAB17 Quiz') || ss.insertSheet('LAB17 Quiz');
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['Timestamp', 'Test Type', 'Student ID', 'Student Name', 'Class/Group', 'Score', 'Total', 'Percentage', 'Answers', 'User Agent']);
      sheet.getRange(1, 1, 1, 10).setFontWeight('bold').setBackground('#0f172a').setFontColor('#38bdf8');
    }
    sheet.appendRow([new Date(), data.testType || 'post', data.studentId || '-', data.studentName || '-', data.studentClass || '-', data.score || 0, data.total || 12, (data.percentage || 0) + '%', JSON.stringify(data.answers || []), data.userAgent || '']);
    return ContentService.createTextOutput(JSON.stringify({ status: 'success' })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: err.toString() })).setMimeType(ContentService.MimeType.JSON);
  }
}
