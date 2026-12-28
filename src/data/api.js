// ===== طبقة البيانات =====
// لو API_URL موجود: البيانات في Google Sheet (عن طريق Apps Script) ومشتركة بين كل الأجهزة
// لو فاضي: «وضع تجريبي» — بيتحفظ في المتصفح ده بس
import { useEffect, useState } from 'react'
import { API_URL } from '../config'
import { demo } from './demo'

export const DEMO = !API_URL
export const COLS = ['activities', 'dates', 'alerts', 'news', 'orders']
const DEMO_KEY = 'arabic-hub-demo-v1'
const CACHE_KEY = 'arabic-hub-cache-v1'
const DEMO_PINS = { 1234: 'شيماء ياسر', 5678: 'وكيل المرحلة' }

const read = (k) => { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true } catch { return false } }
const empty = () => Object.fromEntries(COLS.map((c) => [c, []]))
const clean = (d) => ({ ...empty(), ...(d || {}) })
const newId = () => Math.random().toString(36).slice(2, 10)

async function post(body) {
  // text/plain عشان المتصفح ما يبعتش طلب CORS مسبق — Apps Script بيقبله كده
  const r = await fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) })
  const j = await r.json()
  if (!j.ok) throw new Error(j.error || 'حصل خطأ، جرّب تاني')
  return j
}

export async function loadAll() {
  if (DEMO) return clean(read(DEMO_KEY) || demo)
  const r = await fetch(API_URL + '?action=all')
  const j = await r.json()
  if (!j.ok) throw new Error(j.error || 'تعذّر تحميل البيانات')
  const d = clean(j.data)
  write(CACHE_KEY, d)
  return d
}

// للبوابة: يعرض آخر نسخة محفوظة فورًا، وبعدين يحدّث من السيرفر
export function useHubData() {
  const [data, setData] = useState(() => (DEMO ? clean(read(DEMO_KEY) || demo) : read(CACHE_KEY)))
  const [error, setError] = useState(null)
  useEffect(() => {
    let alive = true
    loadAll().then((d) => alive && setData(d)).catch((e) => alive && setError(e.message))
    return () => { alive = false }
  }, [])
  return { data: data ? clean(data) : null, loading: !data, error }
}

export async function checkPin(pin) {
  if (DEMO) { const n = DEMO_PINS[pin]; if (!n) throw new Error('الرقم السري غير صحيح'); return n }
  return (await post({ action: 'check', pin })).name
}

export async function saveItem(pin, col, item, who) {
  if (DEMO) {
    const d = clean(read(DEMO_KEY) || demo)
    const it = { ...item, id: item.id || newId(), addedBy: item.addedBy || who, updatedAt: new Date().toISOString() }
    const i = d[col].findIndex((x) => x.id === it.id)
    if (i >= 0) d[col][i] = it; else d[col].unshift(it)
    if (!write(DEMO_KEY, d)) throw new Error('مساحة المتصفح امتلأت — قلّل عدد الصور (في الوضع الحقيقي الصور بتتحفظ على Drive)')
    return it
  }
  return (await post({ action: 'save', pin, collection: col, item })).item
}

export async function deleteItem(pin, col, id) {
  if (DEMO) { const d = clean(read(DEMO_KEY) || demo); d[col] = d[col].filter((x) => x.id !== id); write(DEMO_KEY, d); return }
  await post({ action: 'delete', pin, collection: col, id })
}

// الصورة بتترفع على فولدر Drive وبيرجع رابطها
export async function uploadImage(pin, dataUrl, name) {
  if (DEMO) return dataUrl
  return (await post({ action: 'upload', pin, data: dataUrl, name })).url
}

export function resetDemo() { try { localStorage.removeItem(DEMO_KEY) } catch { /* */ } }
