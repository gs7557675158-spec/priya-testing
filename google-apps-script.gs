/**
 * Luxury Weddings by RedKnot - contact form receiver.
 * Saves every enquiry as a new row in this Google Sheet AND emails it to NOTIFY_EMAIL.
 * Columns expected in row 1: Date | Full Name | Email Address | Phone Number | Wedding Date | Location | Tell us about your description
 */
var NOTIFY_EMAIL = 'gs7557675158@gmail.com';   // TESTING. Later change to the client email, e.g. 'events@redknot.co.in'

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var p = (e && e.parameter) || {};
    if (p._honey) return out_({ ok: true });                 // spam bot: pretend success, store nothing
    if (!p.name || !p.email || !p.phone) return out_({ ok: false, error: 'missing fields' });

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sh = ss.getSheets()[0];                              // first tab of your sheet
    var when = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd MMM yyyy, hh:mm a');
    var row = sh.getLastRow() + 1;
    sh.getRange(row, 1, 1, 7).setValues([[when, p.name, p.email, p.phone, p.date || '', p.location || '', p.message || '']]);

    var status = 'Email sent to ' + NOTIFY_EMAIL;
    try {
      sendMail_(p, when, ss.getUrl());
    } catch (mailErr) {
      status = 'EMAIL FAILED: ' + mailErr;       // shown in column H so you can see the reason
    }
    sh.getRange(row, 8).setValue(status);
    return out_({ ok: true });
  } catch (err) {
    return out_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

function sendMail_(p, when, sheetUrl) {
  var body = [
    'New wedding enquiry from the website', '',
    'Name: ' + p.name,
    'Email: ' + p.email,
    'Phone: ' + p.phone,
    'Wedding date: ' + (p.date || '-'),
    'Location: ' + (p.location || '-'), '',
    'Message:', (p.message || '-'), '',
    'Received: ' + when + ' (IST)',
    'All enquiries: ' + sheetUrl
  ].join('\n');
  GmailApp.sendEmail(NOTIFY_EMAIL, 'New wedding enquiry - ' + p.name + ' (Luxury Weddings by RedKnot website)', body, {
    replyTo: p.email,
    name: 'RedKnot Website'
  });
}

/** Run this ONCE from the editor (select testEmail > Run) to grant email permission and send a test mail. */
function testEmail() {
  sendMail_({ name: 'Test', email: 'test@example.com', phone: '0000', message: 'Permission test' }, 'now', SpreadsheetApp.getActiveSpreadsheet().getUrl());
}

function doGet() { return out_({ ok: true, info: 'RedKnot enquiry endpoint is running' }); }

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
