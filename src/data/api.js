// ===== طبقة البيانات =====
// على Vercel: البيانات في MongoDB عن طريق /api — مشتركة بين كل الأجهزة
// «وضع تجريبي» (بيتحفظ في المتصفح بس): صفحة العرض على Claude، أو npm run dev من غير API
import { useEffect, useState } from 'react'
import { demo } from './demo'

const BASE = import.meta.env.VITE_API_BASE || '/api'
export const DEMO = import.meta.env.MODE === 'artifact' || (import.meta.env.DEV && !import.meta.env.VITE_API_BASE)
export const COLS = ['activities', 'dates', 'alerts', 'news', 'orders']
const DEMO_KEY = 'arabic-hub-demo-v1'
const CACHE_KEY = 'arabic-hub-cache-v2'
const DEMO_PINS = { 1234: 'شيماء ياسر', 5678: 'وكيل المرحلة' }

const read = (k) => { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true } catch { return false } }
const empty = () => Object.fromEntries(COLS.map((c) => [c, []]))
const clean = (d) => ({ ...empty(), ...(d || {}) })
const newId = () => Math.random().toString(36).slice(2, 10)

async function call(path, { method = 'GET', token, json } = {}) {
  let r
  try {
    r = await fetch(BASE + path, {
      method,
      headers: { ...(json ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: 'Bearer ' + token } : {}) },
      body: json ? JSON.stringify(json) : undefined,
    })
  } catch { throw new Error('مفيش اتصال بالسيرفر — اتأكدي من النت') }
  let j = null
  try { j = await r.json() } catch { /* */ }
  if (!r.ok || !j?.ok) {
    const e = new Error(j?.error || `حصل خطأ (${r.status})`); e.status = r.status; throw e
  }
  return j
}

export async function loadAll() {
  if (DEMO) return clean(read(DEMO_KEY) || demo)
  const d = clean((await call('/data')).data)
  write(CACHE_KEY, d)
  return d
}

// للبوابة: يعرض آخر نسخة محفوظة فورًا، وبعدين يحدّث من السيرفر
export function useHubData() {
  const [data, setData] = useState(() => (DEMO ? clean(read(DEMO_KEY) || demo) : read(CACHE_KEY)))
  const [error, setError] = useState(null)
  useEffect(() => {
    let alive = true
    loadAll().then((d) => alive && setData(d)).catch((e) => { if (alive) { setError(e.message); setData((x) => x || empty()) } })
    return () => { alive = false }
  }, [])
  return { data: data ? clean(data) : null, loading: !data, error }
}

// الدخول: بيرجع { name, key } — key هو التوكن (أو الرقم السري في الوضع التجريبي)
export async function login(pin) {
  if (DEMO) { const name = DEMO_PINS[pin]; if (!name) throw new Error('الرقم السري غير صحيح'); return { name, key: String(pin) } }
  const j = await call('/login', { method: 'POST', json: { pin } })
  return { name: j.name, key: j.token }
}

export async function saveItem(key, col, item, who) {
  if (DEMO) {
    const d = clean(read(DEMO_KEY) || demo)
    const it = { ...item, id: item.id || newId(), addedBy: item.addedBy || who, updatedAt: new Date().toISOString() }
    const i = d[col].findIndex((x) => x.id === it.id)
    if (i >= 0) d[col][i] = it; else d[col].unshift(it)
    if (!write(DEMO_KEY, d)) throw new Error('مساحة المتصفح امتلأت — قلّلي عدد الصور (في النسخة الحقيقية الصور بتترفع على Cloudinary)')
    return it
  }
  return (await call('/items', { method: 'POST', token: key, json: { collection: col, item } })).item
}

export async function deleteItem(key, col, id) {
  if (DEMO) { const d = clean(read(DEMO_KEY) || demo); d[col] = d[col].filter((x) => x.id !== id); write(DEMO_KEY, d); return }
  await call(`/items?collection=${encodeURIComponent(col)}&id=${encodeURIComponent(id)}`, { method: 'DELETE', token: key })
}

// الصورة بتترفع على Cloudinary مباشرة من المتصفح (بتوقيع من السيرفر) وبيرجع رابطها
export async function uploadImage(key, dataUrl) {
  if (DEMO) return dataUrl
  const s = await call('/sign', { method: 'POST', token: key })
  const fd = new FormData()
  fd.append('file', dataUrl)
  fd.append('api_key', s.apiKey)
  fd.append('timestamp', s.timestamp)
  fd.append('folder', s.folder)
  fd.append('signature', s.signature)
  let j
  try {
    const r = await fetch(`https://api.cloudinary.com/v1_1/${s.cloud}/image/upload`, { method: 'POST', body: fd })
    j = await r.json()
  } catch { throw new Error('تعذّر رفع الصورة — جرّبي تاني') }
  if (!j.secure_url) throw new Error('تعذّر رفع الصورة: ' + (j.error?.message || ''))
  return j.secure_url.replace('/upload/', '/upload/f_auto,q_auto/')
}

export function resetDemo() { try { localStorage.removeItem(DEMO_KEY) } catch { /* */ } }
