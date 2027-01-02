// ===== أدوات مشتركة للـ API (الملفات اللي بتبدأ بـ _ مش بتبقى روابط في Vercel) =====
import crypto from 'node:crypto'
import { MongoClient } from 'mongodb'

// الحقول المسموحة لكل قسم — أي حقل تاني بيتشال
export const COLS = {
  activities: ['title', 'date', 'type', 'place', 'desc', 'images'],
  dates: ['date', 'type', 'title', 'details'],
  alerts: ['date', 'text'],
  news: ['text'],
  orders: ['title', 'date', 'image'],
}

// ---- الاتصال بقاعدة البيانات (بيتعمل مرة واحدة ويتعاد استخدامه) ----
let clientPromise = globalThis.__mongo
// بيشيل المسافات والعلامات الخفية (اتجاه الكتابة/BOM) اللي بتدخل مع النسخ من Notepad
const cleanUri = (v = '') => v.replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '').trim()
export async function db() {
  if (!process.env.MONGODB_URI) throw httpError(500, 'MONGODB_URI مش متحط في إعدادات Vercel')
  if (!clientPromise) {
    const uri = cleanUri(process.env.MONGODB_URI)
    const bad = uriProblem(uri)
    if (bad) throw httpError(500, 'رابط MONGODB_URI مكتوب غلط: ' + bad)
    let client
    try { client = new MongoClient(uri, { maxPoolSize: 5, serverSelectionTimeoutMS: 8000 }) }
    catch (e) { console.error(e); throw httpError(500, 'رابط MONGODB_URI مكتوب غلط: راجعي إنك نسختيه كامل من Atlas من غير تعديل غير الباسورد') }
    clientPromise = globalThis.__mongo = client.connect()
  }
  try { return (await clientPromise).db(process.env.MONGODB_DB || 'arabic_hub') }
  catch (e) {
    clientPromise = globalThis.__mongo = null // عشان المحاولة الجاية تتصل من جديد
    console.error(e)
    throw httpError(500, mongoReason(e))
  }
}

// بيحدد إيه الغلط في شكل الرابط (من غير ما يعرض الرابط أو الباسورد)
function uriProblem(raw = '') {
  const u = raw.trim()
  const p = ''
  if (/^MONGODB_URI\s*=/i.test(u)) return p + 'امسحي "MONGODB_URI=" من أول القيمة — القيمة تبدأ بـ mongodb:// على طول'
  if (/^["'`]|["'`]$/.test(u)) return p + 'امسحي علامات التنصيص " " اللي في أول وآخر الرابط'
  if (!/^mongodb(\+srv)?:\/\//.test(u)) return p + 'لازم يبدأ بـ mongodb:// أو mongodb+srv://'
  if (/[<>]/.test(u)) return p + 'لسه فيه علامات < > — امسحيها وحطي الباسورد مكان <db_password>'
  if (/\s/.test(u)) return p + 'فيه مسافة أو سطر جديد جوه الرابط — امسحيها'
  if (/[^\x21-\x7e]/.test(u)) return p + 'فيه حروف عربي أو حروف مش إنجليزي جوه الرابط (زي كلمة "الباسورد") — حطي الباسورد الحقيقي مكانها'
  const creds = u.replace(/^mongodb(\+srv)?:\/\//, '').split('/')[0]
  if ((creds.match(/@/g) || []).length !== 1) return p + 'الباسورد فيه علامة @ أو الرابط ناقص — اعملي باسورد Autogenerate (حروف وأرقام بس)'
  if (!creds.split('@')[0].includes(':')) return p + 'ناقص الباسورد — الشكل الصح: mongodb://arabichub:الباسورد@...'
  return null
}

// رسالة واضحة بسبب فشل الاتصال (من غير ما تكشف أي بيانات سرية)
function mongoReason(e) {
  const m = `${e?.message || ''} ${e?.codeName || ''}`
  if (e?.code === 18 || e?.code === 8000 || /auth/i.test(m)) return 'الداتابيز رفضت الدخول: اسم المستخدم أو الباسورد في MONGODB_URI غلط'
  if (/ENOTFOUND|querySrv|getaddrinfo/i.test(m)) return 'عنوان الكلاستر في MONGODB_URI غلط'
  if (/Server selection timed out|timed out|ECONNREFUSED|whitelist|IP/i.test(m)) return 'مش قادر يوصل للكلاستر: راجعي إن 0.0.0.0/0 موجود في IP Access List وإن الكلاستر مش Paused'
  return 'مش قادر يتصل بالداتابيز'
}

// ---- أخطاء ورد JSON ----
export function httpError(status, message) { const e = new Error(message); e.status = status; return e }
export function send(res, status, body) { res.status(status).setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(body)) }
export function wrap(fn) {
  return async (req, res) => {
    try { await fn(req, res) } catch (e) { send(res, e.status || 500, { ok: false, error: e.status ? e.message : 'حصل خطأ في السيرفر' }); if (!e.status) console.error(e) }
  }
}
export function body(req) {
  if (req.body && typeof req.body === 'object') return req.body
  try { return JSON.parse(req.body || '{}') } catch { throw httpError(400, 'بيانات غير صالحة') }
}

// ---- الأرقام السرية (من متغير ADMIN_PINS) ----
// الشكل:  شيماء ياسر:482913,وكيل المرحلة:735160
export function nameForPin(pin) {
  const list = (process.env.ADMIN_PINS || '').split(',')
  for (const p of list) {
    const i = p.lastIndexOf(':')
    if (i < 1) continue
    const name = p.slice(0, i).trim(), code = p.slice(i + 1).trim()
    if (code && safeEqual(code, String(pin || '').trim())) return name
  }
  return null
}
function safeEqual(a, b) {
  const x = Buffer.from(a), y = Buffer.from(b)
  return x.length === y.length && crypto.timingSafeEqual(x, y)
}

// ---- توكن الدخول (بيتوقّع بمفتاح TOKEN_SECRET) ----
const b64 = (s) => Buffer.from(s).toString('base64url')
function secret() {
  const s = process.env.TOKEN_SECRET
  if (!s || s.length < 16) throw httpError(500, 'TOKEN_SECRET لازم يكون 16 حرف على الأقل في إعدادات Vercel')
  return s
}
export function makeToken(name, days = 7) {
  const payload = b64(JSON.stringify({ name, exp: Date.now() + days * 864e5 }))
  const sig = crypto.createHmac('sha256', secret()).update(payload).digest('base64url')
  return payload + '.' + sig
}
export function requireAuth(req) {
  const t = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '')
  const [payload, sig] = t.split('.')
  if (!payload || !sig) throw httpError(401, 'سجّلي الدخول الأول')
  const good = crypto.createHmac('sha256', secret()).update(payload).digest('base64url')
  if (!safeEqual(good, sig)) throw httpError(401, 'سجّلي الدخول الأول')
  const data = JSON.parse(Buffer.from(payload, 'base64url').toString())
  if (!data.exp || data.exp < Date.now()) throw httpError(401, 'انتهت الجلسة — ادخلي تاني')
  return data.name
}

// ---- تنظيف العنصر قبل الحفظ ----
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s)
const isUrl = (s) => /^https:\/\/[^\s"'<>]+$/.test(s)
export function cleanItem(col, item) {
  const fields = COLS[col]
  if (!fields) throw httpError(400, 'قسم غير معروف')
  if (!item || typeof item !== 'object') throw httpError(400, 'بيانات غير صالحة')
  const out = {}
  for (const k of fields) {
    let v = item[k]
    if (k === 'images') { out.images = (Array.isArray(v) ? v : []).filter((u) => typeof u === 'string' && isUrl(u)).slice(0, 30); continue }
    if (v === undefined || v === null) v = ''
    v = String(v).trim().slice(0, k === 'desc' || k === 'details' || k === 'text' ? 3000 : 300)
    if (k === 'date' && v && !isDate(v)) throw httpError(400, 'التاريخ غير صحيح')
    if (k === 'image' && v && !isUrl(v)) throw httpError(400, 'رابط الصورة غير صحيح')
    out[k] = v
  }
  const required = { activities: ['title', 'date'], dates: ['title', 'date'], alerts: ['text', 'date'], news: ['text'], orders: ['title', 'date'] }[col]
  for (const k of required) if (!out[k]) throw httpError(400, 'فيه بيانات ناقصة')
  return out
}

// ---- تأخير بسيط عند الرقم السري الغلط (ضد التخمين) ----
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
