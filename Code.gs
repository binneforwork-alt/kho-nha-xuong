// Kho thông tin nhà xưởng: web app đọc dữ liệu từ chính file Google Sheets này.
var STATUSES = ['Chưa cho thuê', 'Đang xây dựng', 'Đã cho thuê'];
// ID của file Google Sheets "Kho thông tin nhà xưởng Việt Hương" (đoạn giữa /d/ và /edit trong link).
// Script tạo riêng (không mở từ menu Tiện ích mở rộng của Sheets) sẽ dùng ID này.
var SPREADSHEET_ID = 'DAN_ID_GOOGLE_SHEETS_VAO_DAY';

function getSS() {
  var ss = null;
  try { ss = SpreadsheetApp.getActiveSpreadsheet(); } catch (e) {}
  if (ss) return ss;
  var id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID') || SPREADSHEET_ID;
  if (!id) throw new Error('Chưa đặt SPREADSHEET_ID trong Code.gs.');
  return SpreadsheetApp.openById(id);
}

// Thư mục Drive "Kho nhà xưởng - giao diện web (không xóa)". Giao diện lấy từ file giao-dien.html
// mới nhất trong thư mục này, nên cập nhật giao diện không cần dán lại code.
var WEB_FOLDER_ID = 'DAN_ID_THU_MUC_DRIVE_VAO_DAY';
var WEB_FILE_NAME = 'giao-dien.html';

function loadHtml() {
  try {
    var files = DriveApp.getFolderById(WEB_FOLDER_ID).getFilesByName(WEB_FILE_NAME);
    var newest = null;
    while (files.hasNext()) {
      var f = files.next();
      if (!newest || f.getDateCreated() > newest.getDateCreated()) newest = f;
    }
    if (newest) return HtmlService.createHtmlOutput(newest.getBlob().getDataAsString('UTF-8'));
  } catch (e) {
    console.warn('Không đọc được giao diện trên Drive, dùng file Index: ' + e);
  }
  return HtmlService.createHtmlOutputFromFile('Index');
}

function doGet(e) {
  // Trang công khai trên GitHub Pages gọi ?api=data để lấy dữ liệu dạng JSON.
  if (e && e.parameter && e.parameter.api === 'data') return json(publicData());
  return loadHtml()
    .setTitle('Kho thông tin nhà xưởng')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function getData() {
  var ss = getSS();
  function read(name) {
    var sh = ss.getSheetByName(name);
    if (!sh) return { h: [], rows: [], rowNums: [] };
    var v = sh.getDataRange().getDisplayValues();
    var h = v.shift() || [];
    var rows = [], rowNums = [];
    v.forEach(function (r, i) {
      if (String(r[0]).trim() !== '') { rows.push(r); rowNums.push(i + 2); }
    });
    return { h: h, rows: rows, rowNums: rowNums };
  }
  return {
    xuong: read('Nhà xưởng'),
    bai: read('Bài đăng quảng cáo'),
    chung: read('KB - Thông tin chung'),
    hoso: read('KB - Hồ sơ sản phẩm'),
    url: ss.getUrl()
  };
}

// Đổi trạng thái một nhà xưởng từ trang web, ghi thẳng vào tab Nhà xưởng.
function setStatus(rowNum, expectedName, status, who) {
  if (STATUSES.indexOf(status) < 0) throw new Error('Trạng thái không hợp lệ.');
  who = String(who || '').trim().slice(0, 60);
  if (who.length < 2) throw new Error('Bắt buộc nhập tên người đổi trạng thái.');
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = getSS().getSheetByName('Nhà xưởng');
    var h = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0].map(function (x) { return String(x).toLowerCase(); });
    function col(w) { for (var i = 0; i < h.length; i++) if (h[i].indexOf(w) >= 0) return i + 1; return 0; }
    rowNum = Number(rowNum);
    if (!(rowNum >= 2)) throw new Error('Dòng không hợp lệ.');
    var name = String(sh.getRange(rowNum, 1).getDisplayValue()).trim();
    if (name !== String(expectedName).trim()) throw new Error('Dữ liệu vừa thay đổi, hãy bấm Tải lại rồi thử lại.');
    var cStatus = col('trạng thái'), cDate = col('cập nhật lần cuối'), cWho = col('người cập nhật');
    if (!cStatus) throw new Error('Không tìm thấy cột Trạng thái.');
    var oldStatus = sh.getRange(rowNum, cStatus).getDisplayValue();
    sh.getRange(rowNum, cStatus).setValue(status);
    if (cDate) sh.getRange(rowNum, cDate).setValue(new Date());
    if (cWho) sh.getRange(rowNum, cWho).setValue(who).setBackground(null).clearNote();
    ghiLog_(getSS(), who + ' (trang web)', 'Nhà xưởng', sh.getRange(rowNum, cStatus).getA1Notation() + ' (' + name + ')', oldStatus, status);
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
  return getData();
}

// ===== API cho trang công khai (GitHub Pages) =====
// Không trả link Google Sheets ra ngoài.
function publicData() {
  var d = getData();
  delete d.url;
  return d;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Trang công khai gửi POST (text/plain, nội dung JSON) để đổi trạng thái.
function doPost(e) {
  try {
    var b = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (b.api !== 'status') throw new Error('Yêu cầu không hợp lệ.');
    setStatus(b.row, b.name, b.status, b.who);
    return json({ ok: true, data: publicData() });
  } catch (err) {
    return json({ ok: false, error: String(err && err.message || err) });
  }
}

// ===== Nhật ký chỉnh sửa và bắt buộc ghi tên người sửa =====
// Chạy hàm caiDatNhatKy() MỘT LẦN trong trình chỉnh sửa Apps Script để bật.
// Sau đó, mỗi lần ai sửa một ô dữ liệu trong các tab dưới đây:
//  - ghi một dòng vào tab "Nhật ký chỉnh sửa" (thời gian, người sửa, ô, giá trị cũ, giá trị mới);
//  - cột "Cập nhật lần cuối" của dòng đó tự ghi thời gian;
//  - ô "Người cập nhật" bị xoá và tô đỏ cho tới khi người sửa gõ tên mình vào.
var LOG_SHEET = 'Nhật ký chỉnh sửa';
var TRACKED = ['Nhà xưởng', 'Bài đăng quảng cáo', 'KB - Thông tin chung', 'KB - Hồ sơ sản phẩm'];

function caiDatNhatKy() {
  var ss = getSS();
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'khiSuaSheet') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('khiSuaSheet').forSpreadsheet(ss).onEdit().create();
  logSheet_(ss);
  return 'Đã bật nhật ký chỉnh sửa.';
}

function logSheet_(ss) {
  var sh = ss.getSheetByName(LOG_SHEET);
  if (!sh) {
    sh = ss.insertSheet(LOG_SHEET);
    sh.getRange(1, 1, 1, 7).setValues([['Thời gian', 'Người sửa (tên đã ghi)', 'Tài khoản Google (nếu có)', 'Tab', 'Ô', 'Giá trị cũ', 'Giá trị mới']])
      .setFontWeight('bold').setBackground('#004aad').setFontColor('#ffffff');
    sh.setFrozenRows(1);
    sh.setColumnWidths(1, 7, 170);
    var pr = sh.protect().setDescription('Nhật ký chỉnh sửa: chỉ script ghi, không sửa tay');
    pr.removeEditors(pr.getEditors());
    if (pr.canDomainEdit()) pr.setDomainEdit(false);
  }
  return sh;
}

function ghiLog_(ss, who, tab, cell, oldV, newV, email) {
  try {
    logSheet_(ss).appendRow([new Date(), who || '', email || '', tab, cell, oldV == null ? '' : String(oldV), newV == null ? '' : String(newV)]);
  } catch (err) { console.warn('Không ghi được nhật ký: ' + err); }
}

function khiSuaSheet(e) {
  if (!e || !e.range) return;
  var sh = e.range.getSheet(), tab = sh.getName();
  if (TRACKED.indexOf(tab) < 0) return;
  var ss = sh.getParent();
  var r = e.range, row = r.getRow(), lastCol = sh.getLastColumn();
  var email = '';
  try { email = (e.user && e.user.getEmail && e.user.getEmail()) || Session.getActiveUser().getEmail() || ''; } catch (err) {}
  var h = sh.getRange(1, 1, 1, lastCol).getDisplayValues()[0].map(function (x) { return String(x).toLowerCase(); });
  function col(w) { for (var i = 0; i < h.length; i++) if (h[i].indexOf(w) >= 0) return i + 1; return 0; }
  var cWho = col('người cập nhật'), cDate = col('cập nhật lần cuối') || col('ngày cập nhật');
  var single = r.getNumRows() === 1 && r.getNumColumns() === 1;
  var editedWho = cWho && single && r.getColumn() === cWho;
  ghiLog_(ss, editedWho ? String(e.value || '') : '', tab, r.getA1Notation(), single ? e.oldValue : '(nhiều ô)', single ? e.value : '(nhiều ô)', email);
  if (row < 2) return;
  if (editedWho) {
    var cell = sh.getRange(row, cWho);
    if (String(e.value || '').trim()) cell.setBackground(null).clearNote();
    return;
  }
  if (cDate && r.getColumn() === cDate && single) return;
  if (cDate) sh.getRange(row, cDate, r.getNumRows(), 1).setValue(new Date());
  if (cWho) {
    sh.getRange(row, cWho, r.getNumRows(), 1).clearContent().setBackground('#f4cccc')
      .setNote('Bắt buộc: gõ tên người vừa sửa dòng này.');
  }
}
