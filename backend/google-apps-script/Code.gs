/* Rip City registration receiver. Install in Ashton's Google account.
   The tracker stays private. This handler never collects or confirms payment. */
const REGISTRATION = Object.freeze({
  recipient: 'ashton@mavinrippers.com',
  event: 'Rip City Roller Tournament',
  eventDate: '2027-03-27',
  divisions: ['18U', 'Club/Bronze', 'Silver/Gold', 'Not sure — please contact me'],
  headers: ['Submission ID', 'Received at', 'Team name', 'Division', 'City / state',
    'Estimated players', 'Contact name', 'Email', 'Phone', 'Payment selection',
    'Selected amount (USD)', 'Listed team entry (USD)', 'Non-refundable fee acknowledged',
    'Payment status', 'Training interest', 'Notes', 'Email notification', 'Request fingerprint']
});
const TRAINING = Object.freeze({
  recipient: 'ashton@mavinrippers.com',
  event: 'Rip City Roller Tournament — March 28 training',
  eventDate: '2027-03-28',
  unitAmount: 50,
  headers: ['Submission ID', 'Received at', 'Primary attendee', 'Additional attendees',
    'Attendee count', 'Email', 'Phone', 'Selected amount (USD)', 'Payment status',
    'Notes', 'Email notification', 'Request fingerprint']
});

function configuration_() {
  const properties = PropertiesService.getScriptProperties();
  const sheetId = properties.getProperty('REGISTRATION_SHEET_ID');
  if (!sheetId) throw new Error('not_configured');
  return {properties: properties, sheetId: sheetId};
}

function initializeTracker() {
  // Run once from the bound script editor, where the active file is available.
  const properties = PropertiesService.getScriptProperties();
  if (!properties.getProperty('REGISTRATION_SHEET_ID')) {
    const parent = SpreadsheetApp.getActiveSpreadsheet();
    if (!parent) throw new Error('run_setup_from_the_bound_editor');
    properties.setProperty('REGISTRATION_SHEET_ID', parent.getId());
  }
  const config = configuration_();
  const book = SpreadsheetApp.openById(config.sheetId);
  let sheet = book.getSheetByName('Team registrations');
  if (!sheet) {
    const first = book.getSheets()[0];
    sheet = first.getLastRow() === 0 ? first.setName('Team registrations') : book.insertSheet('Team registrations');
  }
  if (sheet.getLastRow() > 0) {
    const existing = sheet.getRange(1, 1, 1, REGISTRATION.headers.length).getValues()[0];
    if (JSON.stringify(existing) !== JSON.stringify(REGISTRATION.headers)) throw new Error('tracker_headers_changed');
  } else {
    sheet.getRange(1, 1, 1, REGISTRATION.headers.length).setValues([REGISTRATION.headers])
      .setFontWeight('bold').setBackground('#0a0b10').setFontColor('#ffffff').setWrap(true);
    sheet.setFrozenRows(1);
    sheet.setFrozenColumns(3);
    sheet.setColumnWidths(1, REGISTRATION.headers.length, 160);
    sheet.setColumnWidth(3, 220);
    sheet.setColumnWidth(8, 240);
    sheet.setColumnWidth(16, 320);
    sheet.setRowHeight(1, 42);
    sheet.getRange('B2:B').setNumberFormat('mmm d, yyyy h:mm AM/PM');
    sheet.getRange('K2:L').setNumberFormat('$#,##0');
    sheet.hideColumns(18);
  }
  ensureTrainingTracker_(book);
  book.setSpreadsheetTimeZone('America/New_York');
  SpreadsheetApp.flush();
}

function enableRegistration() {
  initializeTracker();
  PropertiesService.getScriptProperties().setProperty('REGISTRATION_OPEN', 'true');
}

function ensureTrainingTracker_(book) {
  let sheet = book.getSheetByName('Training registrations');
  if (!sheet) sheet = book.insertSheet('Training registrations');
  if (sheet.getLastRow() > 0) {
    const existing = sheet.getRange(1, 1, 1, TRAINING.headers.length).getValues()[0];
    if (JSON.stringify(existing) !== JSON.stringify(TRAINING.headers)) throw new Error('training_tracker_headers_changed');
    return sheet;
  }
  sheet.getRange(1, 1, 1, TRAINING.headers.length).setValues([TRAINING.headers])
    .setFontWeight('bold').setBackground('#0a0b10').setFontColor('#ffffff').setWrap(true);
  sheet.setFrozenRows(1);
  sheet.setFrozenColumns(3);
  sheet.setColumnWidths(1, TRAINING.headers.length, 160);
  sheet.setColumnWidth(3, 220);
  sheet.setColumnWidth(4, 320);
  sheet.setColumnWidth(6, 240);
  sheet.setColumnWidth(10, 320);
  sheet.setRowHeight(1, 42);
  sheet.getRange('B2:B').setNumberFormat('mmm d, yyyy h:mm AM/PM');
  sheet.getRange('H2:H').setNumberFormat('$#,##0');
  sheet.hideColumns(12);
  return sheet;
}

function doGet() {
  const properties = PropertiesService.getScriptProperties();
  return json_({ok: true, service: 'rip-city-registration',
    acceptingEntries: properties.getProperty('REGISTRATION_OPEN') === 'true'});
}

function doPost(event) {
  let lock;
  try {
    const config = configuration_();
    if (config.properties.getProperty('REGISTRATION_OPEN') !== 'true') throw new Error('registration_closed');
    const body = event && event.postData && event.postData.contents;
    if (!body || body.length > 14000) throw new Error('invalid_request');
    const input = JSON.parse(body);
    if (input.registrationType === 'training') {
      const trainingEntry = validateTraining_(input);
      lock = LockService.getScriptLock();
      if (!lock.tryLock(15000)) throw new Error('busy');
      return saveTraining_(config, trainingEntry);
    }
    const entry = validate_(input);
    lock = LockService.getScriptLock();
    if (!lock.tryLock(15000)) throw new Error('busy');
    const sheet = SpreadsheetApp.openById(config.sheetId).getSheetByName('Team registrations');
    if (!sheet) throw new Error('not_configured');
    const fingerprint = Utilities.base64EncodeWebSafe(Utilities.computeDigest(
      Utilities.DigestAlgorithm.SHA_256, JSON.stringify(entry), Utilities.Charset.UTF_8));
    const lastRow = sheet.getLastRow();
    const found = lastRow > 1 ? sheet.getRange(2, 1, lastRow - 1, 1).createTextFinder(entry.submissionId)
      .matchEntireCell(true).findNext() : null;
    let row;
    if (found) {
      row = found.getRow();
      if (sheet.getRange(row, 18).getValue() !== fingerprint) throw new Error('entry_changed');
      if (sheet.getRange(row, 17).getValue() === 'Sent') return receipt_(entry, sheet.getRange(row, 1, 1, REGISTRATION.headers.length).getValues()[0]);
    } else {
      checkRate_(entry.email);
      row = lastRow + 1;
      const rate = Utilities.formatDate(new Date(), 'America/New_York', 'yyyy-MM-dd') <= '2027-02-01' ? 675 : 750;
      sheet.getRange(row, 1, 1, REGISTRATION.headers.length).setValues([[
        entry.submissionId, new Date(), text_(entry.teamName), entry.division,
        text_(entry.teamCity), entry.playerCount ? Number(entry.playerCount) : '',
        text_(entry.contactName), text_(entry.email), text_(entry.phone),
        entry.paymentOption === 'reserve' ? '$100 non-refundable reservation' : 'Pay in full',
        entry.paymentOption === 'reserve' ? 100 : rate, rate,
        entry.reservationAcknowledged ? 'Yes' : 'Not applicable', 'Not collected',
        entry.trainingInterest, text_(entry.notes), 'Pending', fingerprint
      ]]);
      SpreadsheetApp.flush();
    }
    // A retry reuses its row and only retries an unconfirmed notification.
    if (MailApp.getRemainingDailyQuota() < 1) throw new Error('notification_unavailable');
    const values = sheet.getRange(row, 1, 1, REGISTRATION.headers.length).getValues()[0];
    MailApp.sendEmail({to: REGISTRATION.recipient, replyTo: entry.email,
      name: 'Phantom Rippers registrations', subject: 'New Rip City team registration: ' + entry.teamName,
      body: emailBody_(entry, values[10], values[11])});
    sheet.getRange(row, 17).setValue('Sent');
    SpreadsheetApp.flush();
    return receipt_(entry, values);
  } catch (error) {
    // Never return names, contact information, spreadsheet IDs, or exception stacks.
    return json_({success: false});
  } finally {
    if (lock && lock.hasLock()) lock.releaseLock();
  }
}

function receipt_(entry, values) {
  return json_({success: true, submissionId: entry.submissionId,
    selectedPaymentAmount: Number(values[10]), listedEntryFee: Number(values[11]),
    currency: 'USD', paymentStatus: 'not_collected'});
}

function saveTraining_(config, entry) {
  const book = SpreadsheetApp.openById(config.sheetId);
  const sheet = ensureTrainingTracker_(book);
  const fingerprint = Utilities.base64EncodeWebSafe(Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256, JSON.stringify(entry), Utilities.Charset.UTF_8));
  const lastRow = sheet.getLastRow();
  const found = lastRow > 1 ? sheet.getRange(2, 1, lastRow - 1, 1).createTextFinder(entry.submissionId)
    .matchEntireCell(true).findNext() : null;
  let row;
  if (found) {
    row = found.getRow();
    if (sheet.getRange(row, 12).getValue() !== fingerprint) throw new Error('entry_changed');
    if (sheet.getRange(row, 11).getValue() === 'Sent') return trainingReceipt_(entry, sheet.getRange(row, 1, 1, TRAINING.headers.length).getValues()[0]);
  } else {
    checkRate_(entry.email);
    row = lastRow + 1;
    sheet.getRange(row, 1, 1, TRAINING.headers.length).setValues([[
      entry.submissionId, new Date(), text_(entry.attendeeName), text_(entry.attendeeNames),
      entry.quantity, text_(entry.email), text_(entry.phone), entry.quantity * TRAINING.unitAmount,
      'Not collected', text_(entry.notes), 'Pending', fingerprint
    ]]);
    SpreadsheetApp.flush();
  }
  if (MailApp.getRemainingDailyQuota() < 1) throw new Error('notification_unavailable');
  const values = sheet.getRange(row, 1, 1, TRAINING.headers.length).getValues()[0];
  MailApp.sendEmail({to: TRAINING.recipient, replyTo: entry.email,
    name: 'Phantom Rippers registrations', subject: 'New Rip City training signup: ' + entry.attendeeName,
    body: trainingEmailBody_(entry, values[7])});
  sheet.getRange(row, 11).setValue('Sent');
  SpreadsheetApp.flush();
  return trainingReceipt_(entry, values);
}

function trainingReceipt_(entry, values) {
  return json_({success: true, registrationType: 'training', submissionId: entry.submissionId,
    quantity: Number(values[4]), unitAmount: TRAINING.unitAmount,
    selectedPaymentAmount: Number(values[7]), currency: 'USD', paymentStatus: 'not_collected'});
}

function validateTraining_(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input) || input._gotcha) throw new Error('invalid_request');
  const lengths = {submissionId: 100, attendeeName: 120, attendeeNames: 1500, email: 254, phone: 40, notes: 1500};
  const entry = {};
  Object.keys(lengths).forEach(function (name) {
    if (input[name] != null && typeof input[name] !== 'string') throw new Error('invalid_field');
    const value = String(input[name] || '').trim();
    if (value.length > lengths[name] || (name !== 'notes' && name !== 'attendeeNames' && /[\r\n\x00-\x1f\x7f]/.test(value))) throw new Error('invalid_field');
    entry[name] = value;
  });
  if (input.registrationType !== 'training' || !/^[a-zA-Z0-9_-]{12,100}$/.test(entry.submissionId) || !entry.attendeeName) throw new Error('invalid_field');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(entry.email)) throw new Error('invalid_contact');
  if (entry.phone && entry.phone.replace(/\D/g, '').length < 7) throw new Error('invalid_contact');
  const quantity = Number(input.quantity);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) throw new Error('invalid_quantity');
  entry.quantity = quantity;
  return entry;
}

function validate_(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input) || input._gotcha) throw new Error('invalid_request');
  const lengths = {submissionId: 100, teamName: 120, division: 80, teamCity: 120,
    contactName: 120, email: 254, phone: 40, playerCount: 4, trainingInterest: 80, notes: 1500};
  const entry = {};
  Object.keys(lengths).forEach(function (name) {
    if (input[name] != null && typeof input[name] !== 'string') throw new Error('invalid_field');
    const value = String(input[name] || '').trim();
    if (value.length > lengths[name] || (name !== 'notes' && /[\r\n\x00-\x1f\x7f]/.test(value))) throw new Error('invalid_field');
    entry[name] = value;
  });
  if (!/^[a-zA-Z0-9_-]{12,100}$/.test(entry.submissionId) || !entry.teamName || !entry.contactName) throw new Error('invalid_field');
  if (REGISTRATION.divisions.indexOf(entry.division) < 0) throw new Error('invalid_division');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(entry.email) || entry.phone.replace(/\D/g, '').length < 7) throw new Error('invalid_contact');
  if (entry.playerCount && (!/^\d{1,4}$/.test(entry.playerCount) || Number(entry.playerCount) < 1)) throw new Error('invalid_players');
  if (['', 'Interested — send me details', 'No, tournament only'].indexOf(entry.trainingInterest) < 0) throw new Error('invalid_training');
  if (['full', 'reserve'].indexOf(input.paymentOption) < 0) throw new Error('invalid_payment');
  entry.paymentOption = input.paymentOption;
  entry.reservationAcknowledged = entry.paymentOption === 'reserve' && input.reservationAcknowledged === true;
  if (entry.paymentOption === 'reserve' && !entry.reservationAcknowledged) throw new Error('missing_acknowledgment');
  return entry;
}

function checkRate_(email) {
  const cache = CacheService.getScriptCache();
  const digest = Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, email.toLowerCase()));
  const key = 'entry:' + digest;
  const count = Number(cache.get(key) || 0);
  if (count >= 5) throw new Error('too_many_requests');
  cache.put(key, String(count + 1), 900);
}

function text_(value) {
  // Prevent user-supplied spreadsheet formulas; phone numbers remain text.
  return /^[=+\-@\t\r]/.test(value) ? "'" + value : value;
}

function emailBody_(entry, amount, rate) {
  return [REGISTRATION.event + ' — ' + REGISTRATION.eventDate,
    '', 'Team: ' + entry.teamName, 'Division: ' + entry.division,
    'City / state: ' + (entry.teamCity || 'Not provided'),
    'Estimated players: ' + (entry.playerCount || 'Not provided'),
    '', 'Contact: ' + entry.contactName, 'Email: ' + entry.email, 'Phone: ' + entry.phone,
    '', 'Payment selection: ' + (entry.paymentOption === 'reserve' ? '$100 non-refundable reservation' : 'Pay in full'),
    'Selected amount: $' + amount + ' USD', 'Listed team entry: $' + rate + ' USD',
    'Non-refundable fee acknowledged: ' + (entry.reservationAcknowledged ? 'Yes' : 'Not applicable'),
    'Reservation credit: ' + (entry.paymentOption === 'reserve' ? 'The $100 reservation payment is credited toward the total team entry fee. No payment has been collected by this form.' : 'Not applicable'),
    'Payment status: NOT COLLECTED. Organizer confirmation is required.',
    '', 'March 28 training: ' + (entry.trainingInterest || 'Not specified'),
    'Training interest is not a booking.', '', 'Notes: ' + (entry.notes || 'None'),
    '', 'Registration reference: ' + entry.submissionId,
    'Reply to this email to contact the team representative.'].join('\n');
}

function trainingEmailBody_(entry, amount) {
  return [TRAINING.event + ' — ' + TRAINING.eventDate,
    '', 'Primary attendee: ' + entry.attendeeName,
    'Additional attendees: ' + (entry.attendeeNames || 'Not provided'),
    'Training spots: ' + entry.quantity,
    'Email: ' + entry.email, 'Phone: ' + (entry.phone || 'Not provided'),
    '', 'Selected amount: $' + amount + ' USD',
    'Payment status: NOT COLLECTED. Organizer confirmation is required.',
    '', 'Notes: ' + (entry.notes || 'None'),
    '', 'Signup reference: ' + entry.submissionId,
    'Reply to this email to contact the training registrant.'].join('\n');
}

function json_(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}
