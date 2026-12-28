/**
 * بوابة قسم العربي — "الباك إند" على Google Apps Script
 * البيانات بتتحفظ في Google Sheet، والصور في فولدر على Google Drive.
 *
 * الإعداد (مرة واحدة) — التفاصيل في README:
 * 1) Project Settings ← Script Properties ← أضيفي:
 *      PINS       =  شيماء ياسر:123456,وكيل المرحلة:654321      (الاسم:الرقم السري، مفصولين بفاصلة)
 *      FOLDER_ID  =  رقم فولدر Drive اللي هتتحفظ فيه الصور
 * 2) شغّلي الدالة setup مرة واحدة (بتعمل الشيتات والعناوين)
 * 3) Deploy ← New deployment ← Web app ← Execute as: Me ← Who has access: Anyone
 */

const COLS = {
  activities: ['id', 'title', 'date', 'type', 'place', 'desc', 'images', 'addedBy', 'updatedAt'],
  dates: ['id', 'date', 'type', 'title', 'details', 'addedBy', 'updatedAt'],
  alerts: ['id', 'date', 'text', 'addedBy', 'updatedAt'],
  news: ['id', 'text', 'addedBy', 'updatedAt'],
  orders: ['id', 'title', 'date', 'image', 'addedBy', 'updatedAt'],
}
const JSON_FIELDS = ['images']

function setup() {
  const ss = SpreadsheetApp.getActive()
  Object.keys(COLS).forEach(function (name) {
    const sh = ss.getSheetByName(name) || ss.insertSheet(name)
    const h = COLS[name]
    sh.getRange(1, 1, sh.getMaxRows(), h.length).setNumberFormat('@') // نص عادي عشان التواريخ ما تتغيرش
    sh.getRange(1, 1, 1, h.length).setValues([h]).setFontWeight('bold').setBackground('#E6EDFB')
    sh.setFrozenRows(1)
  })
}

// قراءة: البوابة بتطلب كل البيانات مرة واحدة
function doGet() {
  const out = {}
  Object.keys(COLS).forEach(function (n) { out[n] = readAll_(n) })
  return json_({ ok: true, data: out })
}

// كتابة: لازم الرقم السري
function doPost(e) {
  try {
    const b = JSON.parse(e.postData.contents)
    const who = auth_(b.pin)
    if (b.action === 'check') return json_({ ok: true, name: who })
    const lock = LockService.getScriptLock()
    lock.waitLock(15000)
    try {
      if (b.action === 'save') return json_({ ok: true, item: save_(b.collection, b.item, who) })
      if (b.action === 'delete') { del_(b.collection, b.id); return json_({ ok: true }) }
      if (b.action === 'upload') return json_({ ok: true, url: upload_(b.data, b.name) })
      throw new Error('طلب غير معروف')
    } finally { lock.releaseLock() }
  } catch (err) {
    return json_({ ok: false, error: String((err && err.message) || err) })
  }
}

function auth_(pin) {
  const list = (PropertiesService.getScriptProperties().getProperty('PINS') || '').split(',')
  for (var i = 0; i < list.length; i++) {
    const p = list[i].split(':')
    if (p.length === 2 && p[1].trim() && p[1].trim() === String(pin || '').trim()) return p[0].trim()
  }
  Utilities.sleep(1000) // يبطّأ أي حد بيجرّب أرقام
  throw new Error('الرقم السري غير صحيح')
}

function sheet_(name) {
  if (!COLS[name]) throw new Error('قسم غير معروف')
  const sh = SpreadsheetApp.getActive().getSheetByName(name)
  if (!sh) throw new Error('شغّلي الدالة setup الأول')
  return sh
}

function readAll_(name) {
  const v = sheet_(name).getDataRange().getValues()
  const h = v.shift() || []
  return v.filter(function (r) { return r[0] !== '' }).map(function (r) {
    const o = {}
    h.forEach(function (k, i) {
      var x = r[i]
      if (x instanceof Date) x = Utilities.formatDate(x, Session.getScriptTimeZone(), 'yyyy-MM-dd')
      if (JSON_FIELDS.indexOf(k) >= 0) { try { x = JSON.parse(x || '[]') } catch (_) { x = [] } }
      o[k] = x === undefined || x === null ? '' : x
    })
    return o
  })
}

function rowOf_(sh, id) {
  const ids = sh.getRange(1, 1, sh.getLastRow(), 1).getValues()
  for (var i = 1; i < ids.length; i++) if (String(ids[i][0]) === String(id)) return i + 1
  return -1
}

function save_(name, item, who) {
  const sh = sheet_(name)
  const h = COLS[name]
  const it = Object.assign({}, item)
  var row = it.id ? rowOf_(sh, it.id) : -1
  if (row < 0) { it.id = it.id || Utilities.getUuid().slice(0, 8); it.addedBy = who }
  else { it.addedBy = String(sh.getRange(row, h.indexOf('addedBy') + 1).getValue() || who) }
  it.updatedAt = new Date().toISOString()
  const values = h.map(function (k) {
    const x = it[k]
    if (JSON_FIELDS.indexOf(k) >= 0) return JSON.stringify(x || [])
    return x === undefined || x === null ? '' : String(x).slice(0, 5000)
  })
  if (row < 0) { sh.appendRow(values); row = sh.getLastRow() } else sh.getRange(row, 1, 1, h.length).setValues([values])
  sh.getRange(row, 1, 1, h.length).setNumberFormat('@')
  return it
}

function del_(name, id) {
  const sh = sheet_(name)
  const row = rowOf_(sh, id)
  if (row > 1) sh.deleteRow(row)
}

function upload_(dataUrl, name) {
  const folderId = PropertiesService.getScriptProperties().getProperty('FOLDER_ID')
  if (!folderId) throw new Error('حطّي FOLDER_ID في Script Properties')
  const parts = String(dataUrl).split(',')
  const mime = (parts[0].match(/data:(.*?);/) || [])[1] || 'image/jpeg'
  if (mime.indexOf('image/') !== 0) throw new Error('الملف لازم يكون صورة')
  const blob = Utilities.newBlob(Utilities.base64Decode(parts[1]), mime, name || ('img-' + Date.now() + '.jpg'))
  const file = DriveApp.getFolderById(folderId).createFile(blob)
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW)
  return 'https://drive.google.com/thumbnail?id=' + file.getId() + '&sz=w1600'
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON)
}
