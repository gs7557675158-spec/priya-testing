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
    sh.appendRow([when, p.name, p.email, p.phone, p.date || '', p.location || '', p.message || '']);

    var body =
      'New wedding enquiry from the website\n\n' +
      'Name: ' + p.name + '\n' +
      'Email: ' + p.email + '\n' +
      'Phone: ' + p.phone + '\n' +
      'Wedding date: ' + (p.date || '-') + '\n' +
      'Location: ' + (p.location || '-') + '\n\n' +
      'Message:\n' + (p.message || '-') + '\n\n' +
      'Received: ' + when + ' (IST)\n' +
      'All enquiries: ' + ss.getUrl();
    MailApp.sendEmail({
      to: NOTIFY_EMAIL,
      replyTo: p.email,
      subject: 'New wedding enquiry - ' + p.name + ' (Luxury Weddings by RedKnot website)',
      body: body,
      name: 'RedKnot Website'
    });
    return out_({ ok: true });
  } catch (err) {
    return out_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

function doGet() { return out_({ ok: true, info: 'RedKnot enquiry endpoint is running' }); }

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
