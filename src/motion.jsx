import { useEffect, useRef, useState } from 'react'

// ===== أنيميشن الظهور أثناء السكرول =====
// أي عنصر عليه class="reveal" بيظهر بنعومة لما يدخل الشاشة.
// تأخير متدرج: style={{ '--d': 2 }} (كل رقم = 80ms)
export function useReveal(deps = []) {
  useEffect(() => {
    const els = [...document.querySelectorAll('.reveal:not(.in)')]
    if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return }
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { const t = en.target; t.classList.add('in'); io.unobserve(t); setTimeout(() => t.classList.add('done'), 1400) }
    }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' })
    els.forEach((e) => io.observe(e))
    return () => io.disconnect()
  }, deps)
}

const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches } catch { return false } }

// ===== عدّاد الأرقام =====
// بيعدّ من 0 للرقم لما يظهر على الشاشة. يقبل: 48 أو "96%" أو "3 / 7" (بيعدّ أول رقم بس)
export function CountUp({ value, ms = 1100 }) {
  const s = String(value)
  const m = s.match(/^(\d+)(.*)$/)
  const [n, setN] = useState(m && !reduced() ? 0 : null)
  const ref = useRef(null)
  useEffect(() => {
    if (!m || reduced()) { setN(null); return }
    const target = Number(m[1]); let raf, t0
    const run = () => {
      const step = (t) => {
        t0 ??= t
        const p = Math.min(1, (t - t0) / ms)
        setN(Math.round(target * (1 - Math.pow(1 - p, 3))))
        if (p < 1) raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
    }
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) { run(); return () => cancelAnimationFrame(raf) }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { run(); io.disconnect() } })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [s])
  return <span ref={ref}>{m && n != null ? n + m[2] : s}</span>
}

// ===== ظل للهيدر بعد السكرول =====
export function useScrolled(px = 8) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const f = () => setOn(window.scrollY > px)
    f(); addEventListener('scroll', f, { passive: true })
    return () => removeEventListener('scroll', f)
  }, [px])
  return on
}

// ===== نسبة السكرول (0 → 1) =====
export function useScrollProgress() {
  const [p, setP] = useState(0)
  useEffect(() => {
    let raf = 0
    const f = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { const h = document.documentElement.scrollHeight - innerHeight; setP(h > 0 ? Math.min(1, scrollY / h) : 0) }) }
    f(); addEventListener('scroll', f, { passive: true }); addEventListener('resize', f)
    return () => { removeEventListener('scroll', f); removeEventListener('resize', f); cancelAnimationFrame(raf) }
  }, [])
  return p
}

// ===== زرار طافي للرجوع لأعلى (بحلقة بتوضح نسبة السكرول) =====
export function BackToTop({ after = 400 }) {
  const p = useScrollProgress()
  const [on, setOn] = useState(false)
  useEffect(() => { const f = () => setOn(scrollY > after); f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f) }, [after])
  const C = 2 * Math.PI * 23
  return (
    <button className={'totop' + (on ? ' on' : '')} onClick={() => scrollTo({ top: 0, behavior: 'smooth' })} aria-label="الرجوع لأعلى الصفحة" title="لأعلى">
      <svg className="ttring" viewBox="0 0 54 54" aria-hidden="true">
        <circle cx="27" cy="27" r="23" className="tttrack" />
        <circle cx="27" cy="27" r="23" className="ttbar" style={{ strokeDasharray: C, strokeDashoffset: C * (1 - p) }} />
      </svg>
      <svg className="ttarrow" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
    </button>
  )
}
