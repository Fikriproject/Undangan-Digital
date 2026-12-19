/**
 * Google Apps Script — Backend Google Sheets untuk Undangan Digital Salsabila & Nana
 *
 * Cara pasang:
 * 1. Buka Google Spreadsheet baru di Google Drive.
 * 2. Klik menu Extensions -> Apps Script.
 * 3. Hapus isi default, lalu tempel seluruh kode ini dan klik Save.
 * 4. (Opsional) Pilih fungsi `setupSheets` lalu klik Run untuk membuat tab otomatis.
 * 5. Klik Deploy -> New deployment -> pilih jenis "Web app":
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 6. Klik Deploy, izinkan akses, lalu salin URL Web App (.../exec)
 *    ke `sheets.scriptUrl` di dalam file `js/config.js`.
 */

var SHEET_RSVP = 'RSVP_Ucapan';
var SHEET_TRANSFER = 'Konfirmasi_Transfer';

var RSVP_HEADERS = [
  'Timestamp',
  'ID',
  'Nama',
  'Kehadiran',
  'Jumlah_Tamu',
  'Ucapan',
  'Tamu_URL'
];

var TRANSFER_HEADERS = [
  'Timestamp',
  'ID',
  'Nama_Pengirim',
  'Tujuan_Transfer',
  'Nominal',
  'Catatan'
];

/**
 * Mencegah formula injection (sel diawali =, +, -, @) dan membatasi panjang teks.
 */
function sanitizeCell(value, maxLen) {
  var str = value == null ? '' : String(value);
  str = str.trim();
  if (maxLen && str.length > maxLen) {
    str = str.slice(0, maxLen);
  }
  if (/^[=+\-@\t\r]/.test(str)) {
    str = "'" + str;
  }
  return str;
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function ensureSheet(ss, sheetName, headers, colWidths) {
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    var headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#EFE9DF');
    headerRange.setFontColor('#2A2520');
    sheet.setFrozenRows(1);
    if (colWidths && colWidths.length === headers.length) {
      for (var i = 0; i < colWidths.length; i++) {
        sheet.setColumnWidth(i + 1, colWidths[i]);
      }
    }
  }
  return sheet;
}

/**
 * Jalankan fungsi ini sekali secara manual jika ingin langsung melihat kedua tab rapi.
 */
function setupSheets() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  ensureSheet(ss, SHEET_RSVP, RSVP_HEADERS, [175, 130, 190, 120, 100, 340, 160]);
  ensureSheet(ss, SHEET_TRANSFER, TRANSFER_HEADERS, [175, 130, 200, 190, 150, 300]);
}

/**
 * GET endpoint:
 * Hanya mengembalikan daftar publik RSVP & Ucapan (Konfirmasi_Transfer TIDAK dibuka ke publik).
 */
function doGet(e) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ensureSheet(ss, SHEET_RSVP, RSVP_HEADERS, [175, 130, 190, 120, 100, 340, 160]);
    var lastRow = sheet.getLastRow();

    if (lastRow < 2) {
      return jsonResponse({ ok: true, wishes: [] });
    }

    var values = sheet.getRange(2, 1, lastRow - 1, RSVP_HEADERS.length).getValues();
    var wishes = [];

    for (var i = values.length - 1; i >= 0; i--) {
      var row = values[i];
      var name = String(row[2] || '').trim();
      var message = String(row[5] || '').trim();
      if (!name || !message) continue;

      var rawTime = row[0];
      var isoTime = rawTime instanceof Date ? rawTime.toISOString() : String(rawTime || '');
      var attendance = String(row[3] || 'Hadir').trim();
      var guestsNum = parseInt(row[4], 10);

      wishes.push({
        id: String(row[1] || ('w-' + (i + 2))),
        name: name,
        attendance: attendance,
        guests: isNaN(guestsNum) ? 0 : guestsNum,
        message: message,
        timestamp: isoTime
      });
    }

    return jsonResponse({ ok: true, wishes: wishes });
  } catch (err) {
    return jsonResponse({ ok: false, error: err && err.message ? err.message : 'Server error' });
  }
}

/**
 * POST endpoint:
 * Menerima payload JSON dengan Content-Type: text/plain;charset=utf-8 (tanpa CORS preflight).
 * - type === 'rsvp'     -> simpan ke tab RSVP_Ucapan
 * - type === 'transfer' -> simpan ke tab Konfirmasi_Transfer (privat)
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ ok: false, error: 'Payload kosong' });
    }

    var payload = JSON.parse(e.postData.contents);
    var type = String(payload.type || '').trim();
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var nowIso = payload.timestamp ? sanitizeCell(payload.timestamp, 40) : new Date().toISOString();
    var id = sanitizeCell(payload.id || ('id-' + Date.now()), 64);

    if (type === 'rsvp') {
      var name = sanitizeCell(payload.name, 80);
      var attendance = sanitizeCell(payload.attendance || 'Hadir', 30);
      var guests = attendance === 'Hadir' ? (parseInt(payload.guests, 10) || 1) : 0;
      var message = sanitizeCell(payload.message, 500);
      var guestParam = sanitizeCell(payload.guestParam || '', 80);

      if (!name || !message) {
        return jsonResponse({ ok: false, error: 'Nama dan ucapan wajib diisi' });
      }

      var rsvpSheet = ensureSheet(ss, SHEET_RSVP, RSVP_HEADERS, [175, 130, 190, 120, 100, 340, 160]);
      rsvpSheet.appendRow([nowIso, id, name, attendance, guests, message, guestParam]);

      return jsonResponse({ ok: true, type: 'rsvp', id: id, timestamp: nowIso });
    }

    if (type === 'transfer') {
      var sender = sanitizeCell(payload.name, 80);
      var method = sanitizeCell(payload.method, 80);
      var amount = sanitizeCell(payload.amount || '', 60);
      var note = sanitizeCell(payload.note || '', 300);

      if (!sender || !method) {
        return jsonResponse({ ok: false, error: 'Nama pengirim dan tujuan transfer wajib diisi' });
      }

      var transferSheet = ensureSheet(ss, SHEET_TRANSFER, TRANSFER_HEADERS, [175, 130, 200, 190, 150, 300]);
      transferSheet.appendRow([nowIso, id, sender, method, amount, note]);

      return jsonResponse({ ok: true, type: 'transfer', id: id, timestamp: nowIso });
    }

    return jsonResponse({ ok: false, error: 'Tipe data tidak dikenal' });
  } catch (err) {
    return jsonResponse({ ok: false, error: err && err.message ? err.message : 'Gagal menyimpan data' });
  } finally {
    lock.releaseLock();
  }
}
