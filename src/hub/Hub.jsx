// ===== بوابة قسم العربي - المرحلة الثانوية بنين (صفحة ثابتة — المحتوى في src/content.js) =====
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ChevronLeft, ChevronRight, ExternalLink, FileText, Search, X, Images, Maximize2, Bell,
  BookOpen, ShieldCheck, CalendarDays, Newspaper, Library, Globe, Sparkles, MapPin, Settings2,
} from 'lucide-react'
import * as C from '../content'
import { todayISO, iso, parse, fmtDate, bd, norm } from '../utils'
import { Logo } from '../Logo'
import { useReveal, useScrolled, useScrollProgress, BackToTop } from '../motion'
import { Icon, docArt, sceneArt } from './art'
import { useHubData } from '../data/api'
import { EVENT_TYPES } from '../config'

const s = C.school
const orderSrc = (o, i) => o.image || docArt(['table', 'letter', 'poster'][i % 3], o.title, i + 1)
const albumSlides = (a, ai) => (a.slides.length ? a.slides.map((src) => ({ src, caption: a.title })) : Array.from({ length: a.sample || 3 }, (_, k) => ({ src: sceneArt(ai * 2 + k), caption: a.title })))
const until = (d) => { const n = Math.round((parse(d) - parse(todayISO())) / 864e5); return n === 0 ? 'اليوم' : n === 1 ? 'بكرة' : n === 2 ? 'بعد يومين' : n > 2 && n <= 10 ? `بعد ${n} أيام` : n > 10 ? `بعد ${n} يوم` : 'انتهى' }
const WD = ['سبت', 'أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة']

// زخرفة: نجمة ثمانية
const Star8 = ({ size = 18 }) => <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1l3 4.5 5.3-1.2-1.2 5.3L23 12l-4.5 3 1.2 5.3-5.3-1.2L12 23l-3-4.5-5.3 1.2 1.2-5.3L1 12l4.5-3-1.2-5.3 5.3 1.2z" fill="currentColor" /></svg>
const Title = ({ icon: I, children, sub, action }) => (
  <div className="p-title reveal">
    <span className="p-orn"><Star8 size={30} />{I && <I size={15} />}</span>
    <div><h2>{children}</h2>{sub && <p>{sub}</p>}</div>
    {action}
  </div>
)

// رابط خارجي (Google Sheets / Drive). لو لسه مفيش رابط: رسالة صغيرة
function TL({ t, className, children, soon }) {
  return t.url
    ? <a className={className} href={t.url} target="_blank" rel="noopener noreferrer">{children}</a>
    : <button className={className} onClick={() => soon(t)}>{children}</button>
}

export default function Hub() {
  const { data, loading } = useHubData()
  const D = data || { activities: [], dates: [], alerts: [], news: [], orders: [] }
  const scrolled = useScrolled()
  const progress = useScrollProgress()
  const navRef = useRef(null)
  const searchRef = useRef(null)
  const [viewer, setViewer] = useState(null)
  const [q, setQ] = useState('')
  const [active, setActive] = useState('today')
  const [toast, setToast] = useState(null)
  const tRef = useRef(0)
  useReveal([data])

  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-45% 0px -50% 0px' })
    document.querySelectorAll('.p-sec[id]').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
  // على الموبايل: الزرار النشط في شريط الأقسام يفضل ظاهر
  useEffect(() => { const n = navRef.current; const b = n?.querySelector('.on'); if (b && n.scrollWidth > n.clientWidth) n.scrollTo({ left: b.offsetLeft - n.clientWidth / 2 + b.clientWidth / 2, behavior: 'smooth' }) }, [active])

  const to = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  const soon = (t) => { setToast(`«${t.title}» — الرابط هيتضاف قريبًا`); clearTimeout(tRef.current); tRef.current = setTimeout(() => setToast(null), 3000) }
  const orders = [...D.orders].sort((a, b) => b.date.localeCompare(a.date))
  const openOrders = (i) => setViewer({ items: orders.map((x, j) => ({ src: orderSrc(x, j), caption: x.title })), start: i })
  const today = todayISO()
  const upcoming = [...D.dates].filter((d) => d.date >= today).sort((a, b) => a.date.localeCompare(b.date))
  const sections = [['today', 'اليوم'], ['orders', 'الأوامر الإدارية'], ['calendar', 'تقويم القسم'], ['activities', 'الأنشطة'], ['boards', 'لوحات العمل'], ['about', 'عن المرحلة'], ['library', 'مكتبة القسم'], ['albums', 'الألبومات']]

  const index = useMemo(() => [
    ...orders.map((o, i) => ({ t: o.title, k: 'أمر إداري', go: () => openOrders(i) })),
    ...D.dates.map((d) => ({ t: d.title, sub: fmtDate(d.date), k: 'موعد', go: () => to('calendar') })),
    ...D.activities.map((a) => ({ t: a.title, sub: fmtDate(a.date), k: 'نشاط', go: () => to('activities') })),
    ...C.links.map((l) => ({ t: l.title, k: 'اختصار', item: l })),
    ...C.years.flatMap((y) => y.groups.flatMap((g) => g.tiles.map((x) => ({ t: x.title, sub: `${g.title} · ${y.label}`, k: 'شيت', item: x })))),
    ...C.trainings.map((x) => ({ t: x.title, k: 'تدريب', item: x })),
    ...C.sites.map((x) => ({ t: x.name, k: 'موقع', item: { url: x.url, title: x.name } })),
    ...C.albums.map((x, i) => ({ t: x.title, k: 'ألبوم', go: () => setViewer({ items: albumSlides(x, i), start: 0 }) })),
  ], [data])
  const nq = norm(q.trim())
  const results = nq.length >= 2 ? index.filter((r) => norm(r.t + ' ' + (r.sub || '')).includes(nq)).slice(0, 10) : []

  return (
    <div className="portal">
      <header className={'p-head' + (scrolled ? ' scrolled' : '')}>
        <div className="wrap p-headin">
          <button className="brand linkish" onClick={() => scrollTo({ top: 0, behavior: 'smooth' })}><Logo size={42} /><div><b>{s.division}</b><small>{s.stage} · {s.name}</small></div></button>
          <nav className="p-nav" ref={navRef} aria-label="أقسام الصفحة">
            {sections.map(([id, l]) => <button key={id} className={active === id ? 'on' : ''} onClick={() => to(id)}>{l}</button>)}
          </nav>
          <div className="p-hbtns">
            <button className="btn primary" onClick={() => { scrollTo({ top: 0, behavior: 'smooth' }); setTimeout(() => searchRef.current?.focus({ preventScroll: true }), 450) }} aria-label="بحث في البوابة"><Search size={18} /><span className="hide-s">بحث</span></button>
            <a className="btn ghost" href="#admin" aria-label="لوحة التحكم" title="لوحة التحكم"><Settings2 size={18} /><span className="hide-s">لوحة التحكم</span></a>
          </div>
        </div>
        <i className="p-progress" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
      </header>

      {/* ===== الواجهة: عنوان + بحث + اختصارات | لوحة اليوم ===== */}
      <section id="today" className="p-sec p-hero">
        <div className="wrap p-heroin">
          <div className="p-intro">
            <p className="p-kicker"><Star8 size={14} />{s.name} · {s.stage}</p>
            <h1>بوابة <span>{s.division}</span></h1>
            <p className="p-lead">كل ما يحتاجه معلمو القسم في مكان واحد: الأوامر الإدارية، المواعيد، الجداول والشيتات، التدريبات والألبومات — بإشراف وكيل المرحلة {s.agentName}.</p>
            <div className="p-search">
              <Search size={20} />
              <input ref={searchRef} type="search" aria-label="بحث" placeholder="ابحث في البوابة: شيت، جدول، أمر إداري، موعد…" value={q} onChange={(e) => setQ(e.target.value)} />
              {q && <button className="icon-btn" aria-label="مسح" onClick={() => setQ('')}><X size={18} /></button>}
              {nq.length >= 2 && (
                <div className="p-results">
                  {!results.length ? <p className="muted">لا توجد نتائج لـ «{q}»</p> : results.map((r, i) => {
                    const body = <><span className="rk">{r.k}</span><span className="rt"><b>{bd(r.t)}</b>{r.sub && <small>{bd(r.sub)}</small>}</span><ChevronLeft size={16} /></>
                    return r.item ? <TL key={i} soon={soon} t={r.item} className="sres">{body}</TL> : <button key={i} className="sres" onClick={() => { setQ(''); r.go() }}>{body}</button>
                  })}
                </div>
              )}
            </div>
            <div className="p-dock" aria-label="اختصارات">
              {C.links.map((l) => <TL key={l.title} soon={soon} t={l} className="p-dockb"><span><Icon name={l.icon} size={20} /></span><b>{l.title}</b></TL>)}
            </div>
          </div>

          <aside className="p-today" aria-label="اليوم في القسم">
            <div className="p-thead">
              <div><small>اليوم في القسم</small><b>{fmtDate(today, { weekday: 'long', day: 'numeric', month: 'long' })}</b></div>
              <span className="p-tico"><CalendarDays size={22} /></span>
            </div>
            {D.alerts.length > 0 && (
              <div className="p-alerts">
                {D.alerts.map((a, i) => <div key={i} className="p-alert"><Bell size={18} /><p><small>{fmtDate(a.date, { day: 'numeric', month: 'long' })}</small>{a.text}</p></div>)}
              </div>
            )}
            <div className="p-next">
              <small className="p-lbl">القادم</small>
              {loading ? <p className="muted">جارٍ التحميل…</p> : !upcoming.length ? <p className="muted">لا توجد مواعيد قادمة</p> : upcoming.slice(0, 3).map((d, i) => (
                <div key={i} className="p-nrow"><span className={'p-when ev-' + d.type + (d.date === today ? ' now' : '')}>{until(d.date)}</span><div><b>{bd(d.title)}</b>{d.details && <small>{d.details}</small>}</div></div>
              ))}
              <button className="btn link p-more" onClick={() => to('calendar')}>افتح تقويم القسم <ChevronLeft size={16} /></button>
            </div>
            {D.news.length > 0 && <NewsRotator news={D.news.map((n) => n.text)} />}
          </aside>
        </div>
      </section>

      <div className="wrap">
        <section id="orders" className="p-sec">
          <Title icon={FileText} sub={`${orders.length} أمر وتعليمات — اختار من القائمة لمعاينته`}>الأوامر الإدارية والتعليمات</Title>
          <OrdersPanel orders={orders} onOpen={openOrders} />
        </section>

        <section id="calendar" className="p-sec">
          <Title icon={CalendarDays} sub="الأيام المعلّمة فيها مواعيد — اضغط على أي يوم">تقويم القسم</Title>
          <CalendarPanel key={loading ? 'l' : 'r'} dates={D.dates} />
        </section>

        <section id="activities" className="p-sec">
          <Title icon={Sparkles} sub="الأنشطة والفعاليات اللي اتعملت في القسم — اضغط على أي نشاط لعرض صوره">أنشطة القسم</Title>
          <ActivitiesPanel items={D.activities} loading={loading} onOpen={(items) => setViewer({ items, start: 0 })} />
        </section>

        <section id="boards" className="p-sec">
          <BoardsPanel years={C.years} soon={soon} />
        </section>

        <section id="about" className="p-sec">
          <Title icon={ShieldCheck} sub={s.about}>عن المرحلة</Title>
          <div className="p-about">
            <div className="p-leaders">
              <small className="p-lbl">إدارة المرحلة</small>
              {C.leaders.map((p, i) => (
                <div key={i} className="p-leader reveal" style={{ '--d': i }}>
                  <span className="p-lph">{p.photo ? <img src={p.photo} alt={p.name} /> : p.name.split(' ').slice(0, 2).map((w) => w[0]).join(' ')}</span>
                  <div><small>{p.prefix}</small><b>{p.name}</b><em>{p.role}</em></div>
                </div>
              ))}
            </div>
            <div className="p-journey">
              <small className="p-lbl">مسيرة المرحلة</small>
              <ol>
                {C.timeline.map((t, i) => (
                  <li key={i} className={'reveal' + (i === C.timeline.length - 1 ? ' last' : '')} style={{ '--d': i }}>
                    <span className="p-jdot"><Icon name={t.icon} size={16} /></span>
                    <div><b>{bd(t.year)}</b><p>{bd(t.text)}</p></div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section id="library" className="p-sec">
          <LibraryPanel trainings={C.trainings} sites={C.sites} soon={soon} />
        </section>

        <section id="albums" className="p-sec">
          <Title icon={Images} sub="اضغط على الألبوم لعرض الصور، وتنقّل بالأسهم أو بالسحب">ألبومات القسم</Title>
          <div className="p-mosaic">
            {C.albums.map((a, i) => { const sl = albumSlides(a, i); return (
              <button key={i} className={'p-alb reveal' + (i === 0 ? ' big' : '')} style={{ '--d': i }} onClick={() => setViewer({ items: sl, start: 0 })}>
                <img src={sl[0].src} alt="" />
                <span className="p-albcap"><b>{bd(a.title)}</b><small>{bd(a.desc)}</small><em><Images size={14} />{sl.length} صورة</em></span>
              </button>
            ) })}
          </div>
        </section>
      </div>

      <footer className="p-foot">
        <div className="wrap footin">
          <div className="brand"><Logo size={36} /><div><b>{s.division} · {s.stage}</b><small>{s.name}</small></div></div>
          <p>الملفات الأصلية في أماكنها — البوابة بتفتحها بس.</p>
          <p className="dev">تصميم وتطوير: Eng. Shaimaa Yasser · <a className="admlink" href="#admin"><Settings2 size={13} />لوحة التحكم</a></p>
        </div>
      </footer>

      <BackToTop />
      {viewer && <Viewer {...viewer} onClose={() => setViewer(null)} />}
      <div className="toasts" aria-live="polite">{toast && <div className="toast warn">{bd(toast)}</div>}</div>
    </div>
  )
}

// ===== أخبار القسم: خبر واحد بيتبدّل =====
function NewsRotator({ news }) {
  const [i, setI] = useState(0)
  const [pause, setPause] = useState(false)
  useEffect(() => { if (pause) return; const t = setInterval(() => setI((x) => (x + 1) % news.length), 4500); return () => clearInterval(t) }, [pause, news.length])
  return (
    <div className="p-news" onMouseEnter={() => setPause(true)} onMouseLeave={() => setPause(false)} aria-live="polite">
      <small className="p-lbl"><Newspaper size={14} />أخبار القسم</small>
      <p key={i} className="p-newst">{bd(news[i])}</p>
      <div className="p-newsdots">{news.map((_, k) => <button key={k} aria-label={'خبر ' + (k + 1)} className={k === i ? 'on' : ''} onClick={() => setI(k)} />)}</div>
    </div>
  )
}

// ===== الأوامر الإدارية: قائمة + معاينة =====
function OrdersPanel({ orders, onOpen }) {
  const [sel, setSel] = useState(0)
  const [f, setF] = useState('')
  const list = orders.map((o, i) => ({ o, i })).filter(({ o }) => !f || norm(o.title).includes(norm(f)))
  const cur = orders[sel]
  if (!orders.length) return <p className="muted reveal">لا توجد أوامر إدارية حاليًا</p>
  return (
    <div className="p-orders reveal">
      <div className="p-olist">
        <div className="p-ofilter"><Search size={16} /><input placeholder="فلترة الأوامر…" value={f} onChange={(e) => setF(e.target.value)} aria-label="فلترة الأوامر" /></div>
        <div className="p-orows">
          {!list.length && <p className="muted pad">لا توجد نتائج</p>}
          {list.map(({ o, i }) => (
            <button key={i} className={'p-orow' + (i === sel ? ' on' : '')} style={{ '--d': Math.min(i, 8) }} onClick={() => { setSel(i); if (matchMedia('(max-width: 820px)').matches) onOpen(i) }}>
              <span className="p-odate"><b>{parse(o.date).getDate()}</b><small>{parse(o.date).toLocaleDateString('ar-EG', { month: 'short' })}</small></span>
              <span className="p-otitle">{bd(o.title)}</span>
              <ChevronLeft size={16} />
            </button>
          ))}
        </div>
      </div>
      {cur && (
        <div className="p-oprev">
          <button className="p-opaper" onClick={() => onOpen(sel)} aria-label="عرض بالحجم الكامل"><img key={sel} src={orderSrc(cur, sel)} alt={cur.title} /><span><Maximize2 size={16} />عرض بالحجم الكامل</span></button>
          <div className="p-ometa"><b>{bd(cur.title)}</b><small>{fmtDate(cur.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</small></div>
        </div>
      )}
    </div>
  )
}

// ===== أنشطة القسم =====
const actSlides = (a, i) => (a.images?.length ? a.images.map((src) => ({ src, caption: a.title })) : [{ src: sceneArt(i + 1), caption: a.title }])
function ActivitiesPanel({ items, loading, onOpen }) {
  const [type, setType] = useState('الكل')
  const [more, setMore] = useState(false)
  const sorted = [...items].sort((a, b) => b.date.localeCompare(a.date))
  const types = ['الكل', ...new Set(sorted.map((a) => a.type).filter(Boolean))]
  const list = sorted.filter((a) => type === 'الكل' || a.type === type)
  const shown = more ? list : list.slice(0, 6)
  if (loading) return <p className="muted">جارٍ التحميل…</p>
  if (!items.length) return <p className="muted">لسه مفيش أنشطة — بتتضاف من لوحة التحكم</p>
  return (
    <>
      {types.length > 2 && <div className="p-filter" role="tablist">{types.map((t) => <button key={t} role="tab" aria-selected={type === t} className={type === t ? 'on' : ''} onClick={() => { setType(t); setMore(false) }}>{t}{t !== 'الكل' && <i>{sorted.filter((a) => a.type === t).length}</i>}</button>)}</div>}
      <div className="p-acts" key={type}>
        {shown.map((a, i) => { const sl = actSlides(a, i); const [dd, mm] = [parse(a.date).getDate(), parse(a.date).toLocaleDateString('ar-EG', { month: 'short' })]; return (
          <button key={a.id || i} className="p-act" style={{ '--d': i % 6 }} onClick={() => onOpen(sl)}>
            <span className="p-acover"><img src={sl[0].src} alt="" loading="lazy" /><span className="p-adate"><b>{dd}</b><small>{mm}</small></span>{a.images?.length > 1 && <span className="acount"><Images size={13} />{a.images.length}</span>}</span>
            <span className="p-abody">
              {a.type && <span className="badge info">{a.type}</span>}
              <b>{bd(a.title)}</b>
              {a.place && <small className="p-aplace"><MapPin size={13} />{a.place}</small>}
              {a.desc && <small className="p-adesc">{bd(a.desc)}</small>}
            </span>
          </button>
        ) })}
      </div>
      {list.length > 6 && <button className="btn outline-pri block mt" onClick={() => setMore(!more)}>{more ? 'عرض أقل' : `عرض كل الأنشطة (${list.length})`}</button>}
    </>
  )
}

// ===== تقويم شهري للمواعيد =====
function CalendarPanel({ dates }) {
  const today = todayISO()
  const first = [...dates].filter((d) => d.date >= today).sort((a, b) => a.date.localeCompare(b.date))[0]
  const [sel, setSel] = useState(first?.date || today)
  const [m, setM] = useState(() => { const d = parse(sel); return new Date(d.getFullYear(), d.getMonth(), 1, 12) })
  const [all, setAll] = useState(false)
  const byDay = useMemo(() => dates.reduce((o, d) => ((o[d.date] = o[d.date] || []).push(d), o), {}), [dates])
  const lead = (m.getDay() + 1) % 7
  const days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate()
  const cells = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, k) => iso(new Date(m.getFullYear(), m.getMonth(), k + 1, 12)))]
  const shift = (n) => setM(new Date(m.getFullYear(), m.getMonth() + n, 1, 12))
  const dayList = byDay[sel] || []
  const sorted = [...dates].sort((a, b) => a.date.localeCompare(b.date))
  return (
    <div className="p-cal reveal">
      <div className="p-month">
        <div className="p-mhead">
          <button className="icon-btn" onClick={() => shift(-1)} aria-label="الشهر السابق"><ChevronRight size={20} /></button>
          <b>{m.toLocaleDateString('ar-EG', { month: 'long', year: 'numeric' })}</b>
          <button className="icon-btn" onClick={() => shift(1)} aria-label="الشهر التالي"><ChevronLeft size={20} /></button>
        </div>
        <div className="p-grid">
          {WD.map((w) => <span key={w} className="p-wd">{w}</span>)}
          {cells.map((d, k) => d ? (
            <button key={d} className={'p-day' + (d === sel ? ' sel' : '') + (d === today ? ' today' : '') + (byDay[d] ? ' has' : '')} onClick={() => setSel(d)} aria-label={fmtDate(d) + (byDay[d] ? ` — ${byDay[d].length} موعد` : '')}>
              {parse(d).getDate()}{byDay[d] && <i className={'ev-' + byDay[d][0].type} />}
            </button>
          ) : <span key={'e' + k} />)}
        </div>
      </div>
      <div className="p-dayl">
        <div className="p-dayhead"><small>{until(sel) === 'انتهى' ? 'يوم سابق' : until(sel)}</small><b>{fmtDate(sel, { weekday: 'long', day: 'numeric', month: 'long' })}</b></div>
        {!dayList.length ? <p className="muted">لا توجد مواعيد في اليوم ده</p> : dayList.map((d, i) => <div key={i} className={'p-ev ev-' + d.type}>{EVENT_TYPES[d.type] && <span className={'badge ev-' + d.type}>{EVENT_TYPES[d.type]}</span>}<b>{bd(d.title)}</b>{d.details && <small>{d.details}</small>}</div>)}
        <button className="btn outline-pri block mt" onClick={() => setAll(!all)}>{all ? 'إخفاء القائمة' : `عرض كل المواعيد (${dates.length})`}</button>
        {all && <ul className="p-alldates">{sorted.map((d, i) => <li key={i} className={d.date < today ? 'past' : ''}><button onClick={() => { setSel(d.date); setM(new Date(parse(d.date).getFullYear(), parse(d.date).getMonth(), 1, 12)) }}><span>{fmtDate(d.date, { day: 'numeric', month: 'short' })}</span>{bd(d.title)}</button></li>)}</ul>}
      </div>
    </div>
  )
}

// ===== لوحات العمل: تبويب لكل سنة =====
function BoardsPanel({ years, soon }) {
  const cur = years.find((y) => y.current) || years[0]
  const [label, setLabel] = useState(cur.label)
  const y = years.find((x) => x.label === label) || cur
  return (
    <>
      <Title icon={Library} sub="الجداول والشيتات ومتابعات القسم — كل سنة دراسية لوحدها" action={
        <div className="p-years" role="tablist">{years.map((x) => <button key={x.label} role="tab" aria-selected={x.label === y.label} className={x.label === y.label ? 'on' : ''} onClick={() => setLabel(x.label)}>{x.label}{x.current && <i>الحالية</i>}</button>)}</div>
      }>لوحات العمل</Title>
      <div className="p-boards" key={y.label}>
        {y.groups.map((g, gi) => (
          <div key={gi} className="p-board" style={{ '--d': gi }}>
            <div className="p-bhead"><span><Icon name={g.icon} size={20} /></span><b>{bd(g.title)}</b><small>{g.tiles.length}</small></div>
            <div className="p-blinks">
              {g.tiles.map((t, ti) => <TL key={ti} soon={soon} t={t} className="p-blink"><Icon name={t.icon} size={17} /><span>{bd(t.title)}</span>{t.url ? <ExternalLink size={14} /> : <ChevronLeft size={15} />}</TL>)}
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

// ===== مكتبة القسم =====
function LibraryPanel({ trainings, sites, soon }) {
  const [tab, setTab] = useState('tr')
  return (
    <>
      <Title icon={BookOpen} sub="ملفات التدريب ومواقع مفيدة للمعلمين" action={
        <div className="p-years" role="tablist">
          <button role="tab" aria-selected={tab === 'tr'} className={tab === 'tr' ? 'on' : ''} onClick={() => setTab('tr')}><FileText size={15} />تدريبات القسم</button>
          <button role="tab" aria-selected={tab === 'si'} className={tab === 'si' ? 'on' : ''} onClick={() => setTab('si')}><Globe size={15} />مواقع تهمك</button>
        </div>
      }>مكتبة القسم</Title>
      {tab === 'tr' ? (
        <div className="p-books" key="tr">
          {trainings.map((t, i) => (
            <TL key={i} soon={soon} t={t} className="p-book">
              <span className="p-spine"><FileText size={22} /><i>PDF</i></span>
              <span className="p-binfo"><b>{bd(t.title)}</b><small>{t.url ? 'افتح الملف' : 'الملف هيتضاف قريبًا'}</small></span>
            </TL>
          ))}
        </div>
      ) : (
        <div className="p-sites" key="si">
          {sites.map((x, i) => <a key={i} className="p-site" href={x.url} target="_blank" rel="noopener noreferrer"><span>{x.mark}</span><b>{x.name}</b><small dir="ltr">{x.url.replace(/^https?:\/\/(www\.)?/, '')}</small></a>)}
        </div>
      )}
    </>
  )
}

// ===== عارض الصور (أوامر إدارية / ألبومات) =====
function Viewer({ items, start = 0, onClose }) {
  const ref = useRef(null)
  const [i, setI] = useState(start)
  const iRef = useRef(start); iRef.current = i
  const goTo = (n) => { const k = (n + items.length) % items.length; ref.current?.children[k]?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }) }
  useEffect(() => {
    ref.current?.children[start]?.scrollIntoView({ behavior: 'instant', inline: 'center', block: 'nearest' })
    const k = (e) => { if (e.key === 'Escape') onClose(); if (e.key === 'ArrowLeft') goTo(iRef.current + 1); if (e.key === 'ArrowRight') goTo(iRef.current - 1) }
    addEventListener('keydown', k); document.body.style.overflow = 'hidden'
    return () => { removeEventListener('keydown', k); document.body.style.overflow = '' }
  }, [])
  const onScroll = () => { const el = ref.current; setI(Math.round(Math.abs(el.scrollLeft) / el.clientWidth)) }
  return (
    <div className="viewer" role="dialog" aria-modal="true" aria-label="عرض الصور">
      <div className="vtop"><span>{i + 1} من {items.length}</span><b>{bd(items[i]?.caption)}</b><button className="icon-btn light" onClick={onClose} aria-label="إغلاق"><X size={24} /></button></div>
      <div className="vtrack" ref={ref} onScroll={onScroll}>
        {items.map((it, k) => <div className="vslide" key={k}><img src={it.src} alt={it.caption} /></div>)}
      </div>
      {items.length > 1 && <>
        <button className="vnav r" onClick={() => goTo(i - 1)} aria-label="السابق"><ChevronRight size={28} /></button>
        <button className="vnav l" onClick={() => goTo(i + 1)} aria-label="التالي"><ChevronLeft size={28} /></button>
        <div className="vdots">{items.map((_, k) => <button key={k} className={k === i ? 'on' : ''} onClick={() => goTo(k)} aria-label={'صورة ' + (k + 1)} />)}</div>
      </>}
    </div>
  )
}
