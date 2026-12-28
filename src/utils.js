// ===== دوال التاريخ =====
export const pad = (n) => String(n).padStart(2, '0')
export const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12) }
export const todayISO = () => iso(new Date())
export const fmtDate = (s, o) => (s ? parse(s).toLocaleDateString('ar-EG', o || { weekday: 'long', day: 'numeric', month: 'long' }) : '')

// يثبّت اتجاه السنين الدراسية (2025-2026) وسط النص العربي
export const bd = (t = '') => t.replace(/(\d{4})\s*[-–]\s*(\d{4})/g, '\u2066$1-$2\u2069')

// يحوّل النص العربي لشكل موحّد للبحث (بدون تشكيل، أ/إ/آ = ا، ة = ه، ى = ي)
export const norm = (s = '') => s.replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase()
