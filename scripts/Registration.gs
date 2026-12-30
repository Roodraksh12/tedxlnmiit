function setup() {
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty("sheet")) return;
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = book.insertSheet("Tickets");
  sheet.appendRow(["ID","Submitted UTC","Audience","Name","Email","Phone","Role","Institute ID","Payment reference","Screenshot"]);
  sheet.setFrozenRows(1);
  formatTickets(sheet);
  const folder = DriveApp.createFolder("TEDx payment screenshots");
  props.setProperties({sheet: book.getId(), folder: folder.getId(), secret: Utilities.getUuid()+Utilities.getUuid()});
}

function formatExistingTickets() {
  const id = PropertiesService.getScriptProperties().getProperty("sheet");
  formatTickets(SpreadsheetApp.openById(id).getSheetByName("Tickets"));
}

function formatTickets(sheet) {
  const widths = [330, 235, 120, 260, 320, 180, 120, 180, 240, 640];
  widths.forEach((width, index) => sheet.setColumnWidth(index + 1, width));
  sheet.getRange("A:J").setNumberFormat("@").setWrap(true);
  sheet.getRange("A1:J1").setFontWeight("bold");
  sheet.autoResizeRows(1, sheet.getLastRow());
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
    const values = [
      r.id, r.submittedAt, r.audience, r.name, r.email, r.phone,
      r.attendeeType || "", r.instituteId || "", r.paymentReference, file.getUrl()
    ];
    const cells = values.map(value =>
      SpreadsheetApp.newRichTextValue().setText(value).build()
    );
    cells[9] = SpreadsheetApp.newRichTextValue().setText(file.getUrl()).setLinkUrl(file.getUrl()).build();
    const nextRow = sheet.getLastRow() + 1;
    sheet.getRange(nextRow, 1, 1, cells.length).setRichTextValues([cells]);
    if (props.getProperty("ticketSecret")) sheet.getRange(nextRow, 12).setValue("Pending");
    SpreadsheetApp.flush();
    return ContentService.createTextOutput('{"saved":true}');
  } finally {
    lock.releaseLock();
  }
}
function onOpen() {
  SpreadsheetApp.getUi().createMenu("TEDx Tickets")
    .addItem("Verify and email selected ticket", "verifyAndSend")
    .addToUi();
}

function enableVerification() {
  const props = PropertiesService.getScriptProperties();
  const sheet = SpreadsheetApp.openById(props.getProperty("sheet")).getSheetByName("Tickets");
  const headers = ["Mentor transaction ID", "Ticket status", "Sent UTC", "Verified by"];
  const range = sheet.getRange("K1:N1");
  const current = range.getValues()[0];
  if (current.some((value, i) => value && value !== headers[i])) {
    throw new Error("Columns K–N already contain other data.");
  }
  if (!current.some(Boolean) && !sheet.getRange("K:N").isBlank()) {
    throw new Error("Move existing data out of columns K–N first.");
  }
  range.setValues([headers]).setFontWeight("bold");
  sheet.setColumnWidths(11, 4, 230);
  sheet.getRange("K:N").setNumberFormat("@").setWrap(true);
  if (!props.getProperty("ticketSecret")) {
    props.setProperty("ticketSecret", Utilities.getUuid() + Utilities.getUuid());
  }
  onOpen();
}

function verifyAndSend() {
  const ui = SpreadsheetApp.getUi();
  const props = PropertiesService.getScriptProperties();
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = book.getActiveSheet();
  const row = sheet.getActiveRange().getRow();
  if (book.getId() !== props.getProperty("sheet") || sheet.getName() !== "Tickets" ||
      row < 2 || sheet.getActiveRange().getNumRows() !== 1) {
    return ui.alert("Select one registration on the Tickets tab.");
  }
  const key = props.getProperty("ticketSecret");
  const values = sheet.getRange(row, 1, 1, 14).getDisplayValues()[0];
  const [id, , audience, name, email, , role, , reference, , transaction, status] = values;
  if (!key || !id || !reference || !transaction.trim() || !name || !email) {
    return ui.alert("Check the registration and enter the mentor's transaction ID in column K.");
  }
  if (status && status !== "Pending") return ui.alert("Current status: " + status);
  const prompt = "Confirm that the mentor's payment record matches this entry.\n\n" +
    name + "\n" + email + "\nUTR: " + reference + "\nTransaction: " + transaction +
    "\n\nSend the confirmed ticket now?";
  if (ui.alert("Verify payment", prompt, ui.ButtonSet.YES_NO) !== ui.Button.YES) return;

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const latest = sheet.getRange(row, 1, 1, 14).getDisplayValues()[0];
    if (JSON.stringify(latest) !== JSON.stringify(values)) {
      throw new Error("The row changed. Review it again.");
    }
    const matches = sheet.getRange("K2:K").createTextFinder(transaction).matchEntireCell(true).findAll();
    if (matches.length !== 1) throw new Error("Check for duplicate transaction IDs.");
    sheet.getRange(row, 12).setValue("Sending");
    sheet.getRange(row, 14).setValue(Session.getActiveUser().getEmail());
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }

  let outcome = "Check delivery";
  try {
    const response = UrlFetchApp.fetch("https://tedxlnmiit.in/api/send-ticket", {
      method: "post",
      contentType: "application/json",
      headers: { Authorization: "Bearer " + key },
      payload: JSON.stringify({ id, name, email, category: audience === "lnmiit" ? "LNMIIT " + role : "General audience" }),
      muteHttpExceptions: true,
      followRedirects: false
    });
    const code = response.getResponseCode();
    if (code === 200 && JSON.parse(response.getContentText()).sent === true) outcome = "Sent";
    if ([400, 401, 404, 422, 503].includes(code)) outcome = "Not sent";
  } catch (error) {
    // The mail server may have accepted the message before the connection failed.
  }
  const record = sheet.getRange("A2:A").createTextFinder(id).matchEntireCell(true).findNext();
  if (!record) return ui.alert("The row was removed. Check the mailbox before retrying.");
  sheet.getRange(record.getRow(), 12, 1, 2).setValues([[outcome, outcome === "Sent" ? new Date().toISOString() : ""]]);
  SpreadsheetApp.flush();
  ui.alert(outcome === "Sent" ? "Ticket accepted by Gmail." : outcome + ". Check the mailbox before retrying.");
}
