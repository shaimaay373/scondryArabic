// ===== لوحة التحكم (#admin) — إضافة الأنشطة والمواعيد والتنبيهات والأخبار والأوامر الإدارية =====
import { useEffect, useMemo, useState } from 'react'
import {
  LogIn, LogOut, Eye, Plus, Pencil, Trash2, Search, Upload, X, KeyRound, CalendarDays, Sparkles, Bell, Newspaper,
  FileText, Loader2, Images, MapPin, User, RotateCcw,
} from 'lucide-react'
import { Logo } from '../Logo'
import { school } from '../content'
import { ACTIVITY_TYPES, EVENT_TYPES } from '../config'
import { DEMO, loadAll, login, saveItem, deleteItem, uploadImage, resetDemo } from '../data/api'
import { compressImage } from '../hub/art'
import { fmtDate, todayISO, bd, norm } from '../utils'
import { Modal, Confirm, Field } from './ui'

const TABS = [
  { id: 'activities', label: 'الأنشطة', one: 'نشاط', icon: Sparkles },
  { id: 'dates', label: 'المواعيد والأحداث', one: 'موعد', icon: CalendarDays },
  { id: 'alerts', label: 'التنبيهات', one: 'تنبيه', icon: Bell },
  { id: 'news', label: 'شريط الأخبار', one: 'خبر', icon: Newspaper },
  { id: 'orders', label: 'الأوامر الإدارية', one: 'أمر إداري', icon: FileText },
]
const FIELDS = {
  activities: [['title', 'اسم النشاط', 'text'], ['date', 'التاريخ', 'date'], ['type', 'نوع النشاط', 'select', ACTIVITY_TYPES.map((t) => [t, t])], ['place', 'المكان (اختياري)', 'text'], ['desc', 'وصف النشاط', 'textarea'], ['images', 'صور النشاط', 'images']],
  dates: [['date', 'التاريخ', 'date'], ['type', 'النوع', 'select', Object.entries(EVENT_TYPES)], ['title', 'الحدث', 'text'], ['details', 'تفاصيل (اختياري)', 'textarea']],
  alerts: [['date', 'التاريخ', 'date'], ['text', 'نص التنبيه', 'textarea']],
  news: [['text', 'نص الخبر', 'textarea']],
  orders: [['title', 'عنوان الأمر الإداري', 'text'], ['date', 'التاريخ', 'date'], ['image', 'صورة الورقة', 'image']],
}
const blank = (col) => Object.fromEntries(FIELDS[col].map(([k, , t, opts]) => [k, t === 'date' ? todayISO() : t === 'images' ? [] : t === 'select' ? opts[0][0] : '']))
const SKEY = 'arabic-hub-admin'
const ADMIN_TITLE = 'لوحة التحكم - قسم العربي لثانوي بنين'

export default function Admin() {
  useEffect(() => { const old = document.title; document.title = ADMIN_TITLE; return () => { document.title = old } }, [])
  const [auth, setAuth] = useState(() => { try { return JSON.parse(sessionStorage.getItem(SKEY)) } catch { return null } })
  const login = (a) => { setAuth(a); try { sessionStorage.setItem(SKEY, JSON.stringify(a)) } catch { /* */ } }
  const logout = () => { setAuth(null); try { sessionStorage.removeItem(SKEY) } catch { /* */ } }
  return auth ? <Panel auth={auth} onLogout={logout} /> : <Login onOk={login} />
}

// ===== الدخول بالرقم السري =====
function Login({ onOk }) {
  const [pin, setPin] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault(); if (!pin) return setErr('اكتبي الرقم السري')
    setBusy(true); setErr('')
    try { const { name, key } = await login(pin); onOk({ pin: key, name }) } catch (x) { setErr(x.message) }
    setBusy(false)
  }
  return (
    <div className="login">
      <a className="btn link loginback" href="#"><Eye size={18} />الرجوع للبوابة</a>
      <div className="loginbox">
        <div className="loginhead"><Logo size={64} /><h1>{ADMIN_TITLE}</h1><p>للوكيل ومسؤولة البوابة بس — ادخلي بالرقم السري</p></div>
        <form className="loginform" onSubmit={submit} noValidate>
          <Field label="الرقم السري" error={err}>
            <div className="inico"><KeyRound size={18} /><input type="password" inputMode="numeric" autoComplete="current-password" dir="ltr" value={pin} onChange={(e) => { setPin(e.target.value); setErr('') }} /></div>
          </Field>
          <button className="btn primary lg block" type="submit" disabled={busy}>{busy ? <Loader2 size={18} className="spin" /> : <LogIn size={18} />}دخول</button>
          {DEMO && <div className="demo"><b>وضع تجريبي</b><small>الرقم السري للتجربة: 1234 (شيماء) أو 5678 (الوكيل). الإضافات بتتحفظ على الجهاز ده بس — النسخة اللي على Vercel بتحفظ في قاعدة البيانات.</small></div>}
        </form>
      </div>
    </div>
  )
}

// ===== اللوحة =====
function Panel({ auth, onLogout }) {
  const [data, setData] = useState(null)
  const [err, setErr] = useState('')
  const [tab, setTab] = useState('activities')
  const [q, setQ] = useState('')
  const [edit, setEdit] = useState(null)
  const [del, setDel] = useState(null)
  const [toast, setToast] = useState(null)
  const [askReset, setAskReset] = useState(false)
  const say = (msg, kind = 'ok') => { setToast({ msg, kind }); setTimeout(() => setToast(null), 3200) }
  const reload = () => loadAll().then(setData).catch((e) => setErr(e.message))
  const guard = (e) => { if (e.status === 401) { say(e.message, 'bad'); setTimeout(onLogout, 1500) } throw e }
  useEffect(() => { reload() }, [])

  const today = todayISO()
  const t = TABS.find((x) => x.id === tab)
  const list = useMemo(() => {
    if (!data) return []
    const l = [...data[tab]]
    if (tab !== 'news') l.sort((a, b) => (tab === 'dates' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)))
    const nq = norm(q.trim())
    return nq ? l.filter((x) => norm([x.title, x.text, x.desc, x.details, x.place].join(' ')).includes(nq)) : l
  }, [data, tab, q])

  const save = async (item) => {
    const saved = await saveItem(auth.pin, tab, item, auth.name).catch(guard)
    setData((d) => { const l = d[tab].filter((x) => x.id !== saved.id); return { ...d, [tab]: item.id ? d[tab].map((x) => (x.id === saved.id ? saved : x)) : [saved, ...l] } })
    say(item.id ? 'تم حفظ التعديل — ظاهر في البوابة' : `تمت إضافة ${t.one} — ظاهر في البوابة`)
  }
  const remove = async (x) => {
    try { await deleteItem(auth.pin, tab, x.id).catch(guard); setData((d) => ({ ...d, [tab]: d[tab].filter((y) => y.id !== x.id) })); say('تم الحذف') } catch (e) { say(e.message, 'bad') }
  }

  const stats = data && [
    [Sparkles, 'نشاط', data.activities.length],
    [CalendarDays, 'موعد قادم', data.dates.filter((d) => d.date >= today).length],
    [Bell, 'تنبيه', data.alerts.length],
    [FileText, 'أمر إداري', data.orders.length],
  ]

  return (
    <div className="admin">
      <header className="ad-head">
        <div className="wrap ad-headin">
          <div className="brand"><Logo size={40} /><div><b>{ADMIN_TITLE}</b><small>أهلاً {auth.name}</small></div></div>
          <div className="btns">
            <a className="btn ghost" href="#"><Eye size={18} /><span className="hide-s">عرض البوابة</span></a>
            <button className="btn ghost danger-t" onClick={onLogout}><LogOut size={18} /><span className="hide-s">خروج</span></button>
          </div>
        </div>
      </header>
      <main className="wrap ad-main">
        {DEMO && <div className="ad-demo"><b>وضع تجريبي:</b> الإضافات بتتحفظ على الجهاز ده بس. على Vercel (بعد إعداد قاعدة البيانات — الخطوات في README) أي حاجة تضيفيها إنتي أو الوكيل هتظهر للكل.<button className="btn sm ghost" onClick={() => setAskReset(true)}><RotateCcw size={14} />رجّع البيانات التجريبية</button></div>}
        {err && <div className="ad-err">{err} <button className="btn sm ghost" onClick={() => { setErr(''); reload() }}>إعادة المحاولة</button></div>}

        <div className="stats ad-stats">
          {stats ? stats.map(([I, l, n]) => <div className="stat" key={l}><span className="sico"><I size={20} /></span><div><div className="sval">{n}</div><div className="slab">{l}</div></div></div>)
            : <p className="muted"><Loader2 size={16} className="spin" /> جارٍ التحميل…</p>}
        </div>

        <div className="ad-quick">
          {TABS.map((x) => <button key={x.id} onClick={() => { setTab(x.id); setEdit(blank(x.id)) }}><x.icon size={18} />إضافة {x.one}</button>)}
        </div>

        <div className="tabs" role="tablist">
          {TABS.map((x) => <button key={x.id} role="tab" aria-selected={tab === x.id} className={'tab' + (tab === x.id ? ' on' : '')} onClick={() => { setTab(x.id); setQ('') }}><x.icon size={16} />{x.label}{data && <span className="tcount">{data[x.id].length}</span>}</button>)}
        </div>

        <section className="card">
          <div className="chead">
            <div className="search"><Search size={18} /><input placeholder={`بحث في ${t.label}…`} value={q} onChange={(e) => setQ(e.target.value)} /></div>
            <button className="btn primary" onClick={() => setEdit(blank(tab))}><Plus size={18} />إضافة {t.one}</button>
          </div>
          {!data ? <p className="muted pad">جارٍ التحميل…</p> : !list.length ? <div className="empty"><t.icon size={28} /><p>مفيش {t.label} لسه — ابدئي بإضافة {t.one}</p></div> : (
            <div className="list">
              {list.map((x) => (
                <div className={'row ad-row' + ((tab === 'dates' && x.date < today) ? ' past' : '')} key={x.id}>
                  <Thumb tab={tab} x={x} />
                  <div className="grow">
                    <b className="clamp">{bd(x.title || x.text)}</b>
                    <small className="ad-meta">
                      {x.date && <span><CalendarDays size={13} />{fmtDate(x.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</span>}
                      {x.type && <span className={'badge ' + (tab === 'dates' ? 'ev-' + x.type : 'info')}>{tab === 'dates' ? EVENT_TYPES[x.type] || x.type : x.type}</span>}
                      {x.place && <span><MapPin size={13} />{x.place}</span>}
                      {x.images?.length > 0 && <span><Images size={13} />{x.images.length} صورة</span>}
                      {x.addedBy && <span><User size={13} />{x.addedBy}</span>}
                    </small>
                    {(x.desc || x.details) && <small className="clamp muted">{x.desc || x.details}</small>}
                  </div>
                  <div className="btns nowrap">
                    <button className="icon-btn" aria-label="تعديل" onClick={() => setEdit(x)}><Pencil size={17} /></button>
                    <button className="icon-btn danger-t" aria-label="حذف" onClick={() => setDel(x)}><Trash2 size={17} /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {edit && <ItemForm col={edit._col || tab} one={t.one} value={edit} pin={auth.pin} onSave={save} onClose={() => setEdit(null)} />}
      {del && <Confirm yes="حذف" text={`حذف «${del.title || del.text}» من البوابة؟`} onClose={() => setDel(null)} onYes={() => remove(del)} />}
      {askReset && <Confirm yes="رجّع" text="هيتمسح كل اللي ضفتيه في الوضع التجريبي على الجهاز ده." onClose={() => setAskReset(false)} onYes={() => { resetDemo(); reload(); say('رجعت البيانات التجريبية') }} />}
      <div className="toasts" aria-live="polite">{toast && <div className={'toast ' + toast.kind}>{toast.msg}</div>}</div>
    </div>
  )
}

function Thumb({ tab, x }) {
  const src = tab === 'activities' ? x.images?.[0] : tab === 'orders' ? x.image : ''
  if (src) return <img className="athumb" src={src} alt="" />
  if (tab === 'dates') { const d = new Date(x.date + 'T12:00'); return <span className={'ad-date ev-' + x.type}><b>{d.getDate()}</b><small>{d.toLocaleDateString('ar-EG', { month: 'short' })}</small></span> }
  const I = TABS.find((t) => t.id === tab).icon
  return <span className="fico"><I size={18} /></span>
}

// ===== نموذج الإضافة / التعديل =====
function ItemForm({ col, one, value, pin, onSave, onClose }) {
  const fields = FIELDS[col]
  const [v, setV] = useState(() => ({ ...value }))
  const [busy, setBusy] = useState('')
  const [err, setErr] = useState('')
  const set = (k, x) => setV((o) => ({ ...o, [k]: x }))
  const upload = async (k, files, many) => {
    setErr('')
    try {
      const urls = []
      for (let i = 0; i < files.length; i++) {
        setBusy(`جارٍ رفع الصورة ${i + 1} من ${files.length}…`)
        const small = await compressImage(files[i], DEMO ? 900 : 1600, DEMO ? 0.7 : 0.82)
        urls.push(await uploadImage(pin, small))
      }
      set(k, many ? [...(v[k] || []), ...urls] : urls[0])
    } catch (e) { setErr(e.message === 'not image' ? 'الملف لازم يكون صورة (JPG أو PNG)' : e.message) }
    setBusy('')
  }
  const save = async () => {
    const miss = fields.find(([k, label, t]) => ['text', 'textarea', 'date'].includes(t) && !/اختياري/.test(label) && !String(v[k] || '').trim())
    if (miss) return setErr(`اكتبي ${miss[1]}`)
    setBusy('جارٍ الحفظ…'); setErr('')
    try { const { _col, ...item } = v; await onSave(item); onClose() } catch (e) { setErr(e.message); setBusy('') }
  }
  return (
    <Modal title={(value.id ? 'تعديل ' : 'إضافة ') + one} onClose={busy ? () => {} : onClose} footer={<>
      <span className="err grow">{err}</span>
      <button className="btn ghost" onClick={onClose} disabled={!!busy}>إلغاء</button>
      <button className="btn primary" onClick={save} disabled={!!busy}>{busy ? <><Loader2 size={16} className="spin" />{busy}</> : 'حفظ ونشر'}</button>
    </>}>
      {fields.map(([k, label, t, opts]) => {
        if (t === 'textarea') return <Field key={k} label={label}><textarea rows={k === 'desc' ? 4 : 3} value={v[k] || ''} onChange={(e) => set(k, e.target.value)} /></Field>
        if (t === 'date') return <Field key={k} label={label}><input type="date" value={v[k] || ''} onChange={(e) => set(k, e.target.value)} /></Field>
        if (t === 'select') return (
          <div className="field" key={k}><span>{label}</span>
            <div className="checks">{opts.map(([val, l]) => <label key={val} className={'check' + (v[k] === val ? ' on' : '')}><input type="radio" name={k} checked={v[k] === val} onChange={() => set(k, val)} />{l}</label>)}</div>
          </div>
        )
        if (t === 'image') return (
          <div className="field" key={k}><span>{label}</span>
            {v[k] ? <div className="imgprev"><img src={v[k]} alt="" /><button type="button" className="btn sm ghost danger-t" onClick={() => set(k, '')}><X size={14} />إزالة</button></div>
              : <label className="drop"><input type="file" accept="image/*" onChange={(e) => e.target.files[0] && upload(k, [e.target.files[0]])} /><Upload size={22} /><b>صوّري الورقة أو اختاري صورة</b><small>بتتصغّر تلقائيًا قبل الرفع</small></label>}
          </div>
        )
        if (t === 'images') return (
          <div className="field" key={k}><span>{label}</span>
            <div className="imggrid">
              {(v[k] || []).map((src, i) => <div key={i}><img src={src} alt="" /><button type="button" aria-label="إزالة الصورة" onClick={() => set(k, v[k].filter((_, j) => j !== i))}><X size={14} /></button></div>)}
              <label className="drop sm"><input type="file" accept="image/*" multiple onChange={(e) => e.target.files.length && upload(k, [...e.target.files], true)} /><Upload size={20} /><small>إضافة صور</small></label>
            </div>
            <small>تقدري تختاري كذا صورة مرة واحدة</small>
          </div>
        )
        return <Field key={k} label={label}><input value={v[k] || ''} onChange={(e) => set(k, e.target.value)} /></Field>
      })}
    </Modal>
  )
}
