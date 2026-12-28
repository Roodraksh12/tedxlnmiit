function setup() {
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty("sheet")) return;
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = book.insertSheet("Tickets");
  sheet.appendRow(["ID","Submitted UTC","Audience","Name","Email","Phone","Role","Institute ID","Payment reference","Screenshot"]);
  sheet.setFrozenRows(1);
  sheet.getRange("A:J").setNumberFormat("@");
  const folder = DriveApp.createFolder("TEDx payment screenshots");
  props.setProperties({sheet: book.getId(), folder: folder.getId(), secret: Utilities.getUuid()+Utilities.getUuid()});
}

function doPost(e) {
  const props = PropertiesService.getScriptProperties();
  const data = JSON.parse(e.postData.contents);
  if (!props.getProperty("secret") || data.secret !== props.getProperty("secret")) {
    return ContentService.createTextOutput('{"saved":false}');
  }
  const r = data.row;
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = SpreadsheetApp.openById(props.getProperty("sheet")).getSheetByName("Tickets");
    const existing = sheet.getRange("I:I").createTextFinder(r.paymentReference).matchEntireCell(true).findNext();
    if (existing) {
      const same = sheet.getRange(existing.getRow(), 5).getValue() === r.email;
      return ContentService.createTextOutput(JSON.stringify({saved: same, duplicate: !same}));
    }
    const [header, encoded] = data.paymentScreenshot.split(",");
    const type = header.slice(5).split(";")[0];
    const blob = Utilities.newBlob(Utilities.base64Decode(encoded), type, r.id+"."+type.split("/")[1]);
    const file = DriveApp.getFolderById(props.getProperty("folder")).createFile(blob);
    sheet.appendRow([r.id,r.submittedAt,r.audience,r.name,r.email,r.phone,r.attendeeType||"",r.instituteId||"",r.paymentReference,file.getUrl()]);
    SpreadsheetApp.flush();
    return ContentService.createTextOutput('{"saved":true}');
  } finally {
    lock.releaseLock();
  }
}
