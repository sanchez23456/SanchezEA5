/**
 * Google Apps Script Web App backend for the Focus Check-In Study Kiosk.
 *
 * SETUP:
 * 1. Go to Google Sheets and create a spreadsheet named "Focus Check-In Records".
 *    In row 1, add headers: Timestamp, Name, Task, Minutes, Cycles, BreakType, Category
 * 2. Open Extensions > Apps Script.
 * 3. Delete the placeholder code (myFunction) and paste everything below.
 * 4. Click Deploy > New deployment > select type "Web app".
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Click Deploy, authorize the script when prompted, then copy the
 *    generated Web App URL.
 * 6. Paste that URL into WEB_APP_URL at the top of script.js.
 * 7. Every time you edit this file, create a new deployment (or update
 *    the existing one) for the changes to take effect.
 */

function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const data = JSON.parse(e.postData.contents);

  sheet.appendRow([
    new Date(),
    data.name,
    data.task,
    data.minutes,
    data.cycles,
    data.breakType,
    data.category
  ]);

  return ContentService
    .createTextOutput(JSON.stringify({ status: 'success' }))
    .setMimeType(ContentService.MimeType.JSON);
}
