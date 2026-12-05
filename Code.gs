// تسجيل الموظفين: الكتابة فقط، ولا توجد أي دالة تقرأ البيانات للموظف.
// الرمز السري يتحفظ في: Project Settings ← Script properties ← PIN
const SHEET = 'تسجيلات';

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);
    const pin = PropertiesService.getScriptProperties().getProperty('PIN');
    if (!pin || String(d.pin) !== pin) return out({ ok: false, err: 'pin' });
    const amount = Number(d.amount);
    if (!(amount > 0) || !d.type) return out({ ok: false, err: 'bad' });
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sh = ss.getSheetByName(SHEET);
    if (!sh) {
      sh = ss.insertSheet(SHEET);
      sh.appendRow(['رقم', 'التاريخ', 'المجموعة', 'النوع', 'المبلغ', 'البيان', 'الموظف', 'وقت التسجيل']);
      sh.setFrozenRows(1);
    }
    if (d.id && sh.createTextFinder(String(d.id)).matchEntireCell(true).findNext()) return out({ ok: true, dup: true });
    sh.appendRow([String(d.id || ''), d.date, d.group, d.type, amount, d.note || '', d.who || '', new Date()]);
    return out({ ok: true });
  } catch (err) {
    return out({ ok: false, err: 'srv' });
  } finally {
    lock.releaseLock();
  }
}

function doGet() { return out({ ok: true }); }
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
