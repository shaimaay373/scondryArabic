// ===== صور تجريبية (SVG) + ضغط الصور المرفوعة =====
import {
  CalendarDays, Users, Award, FileText, ClipboardList, BarChart3, Pin, BookOpen, Camera, Table, GraduationCap,
  Star, Link2, ListChecks, Trophy, Settings2, TrendingUp, Library, School, Megaphone, Clock, HeartHandshake,
} from 'lucide-react'

export const ICONS = {
  calendar: CalendarDays, users: Users, award: Award, file: FileText, clipboard: ClipboardList, chart: BarChart3,
  pin: Pin, book: BookOpen, camera: Camera, table: Table, graduation: GraduationCap, star: Star, link: Link2,
  todo: ListChecks, trophy: Trophy, gear: Settings2, trend: TrendingUp, library: Library, school: School,
  megaphone: Megaphone, clock: Clock, care: HeartHandshake,
}
export const ICON_NAMES = {
  calendar: 'تقويم', users: 'أشخاص', award: 'وسام', file: 'ملف', clipboard: 'حافظة', chart: 'إحصائيات', pin: 'دبوس',
  book: 'كتاب', camera: 'كاميرا', table: 'جدول', graduation: 'تخرج', star: 'نجمة', link: 'رابط', todo: 'مهام',
  trophy: 'كأس', gear: 'إعدادات', trend: 'نمو', library: 'مكتبة', school: 'مدرسة', megaphone: 'إعلان', clock: 'ساعة', care: 'رعاية',
}
export const Icon = ({ name, size = 22 }) => { const I = ICONS[name] || FileText; return <I size={size} /> }

const enc = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
const esc = (s = '') => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

// ورقة رسمية تجريبية (جدول / خطاب / بوستر)
export function docArt(kind = 'table', title = '', seed = 1) {
  const lines = Array.from({ length: 9 }, (_, i) => `<rect x="${40 + ((i * seed) % 3) * 12}" y="${150 + i * 26}" width="${220 - ((i * 7 + seed) % 5) * 22}" height="7" rx="3" fill="#CBD5E6"/>`).join('')
  const grid = Array.from({ length: 7 }, (_, r) => Array.from({ length: 5 }, (_, c) =>
    `<rect x="${30 + c * 48}" y="${140 + r * 30}" width="46" height="28" fill="${r === 0 ? '#DCE6F8' : (r + c) % 2 ? '#F6F8FC' : '#fff'}" stroke="#C9D3E5"/>`).join('')).join('')
  const poster = `<rect x="20" y="70" width="260" height="300" rx="14" fill="#2B59C3"/><circle cx="150" cy="170" r="52" fill="#F2C45A"/><rect x="60" y="250" width="180" height="16" rx="8" fill="#fff" opacity=".9"/><rect x="85" y="280" width="130" height="12" rx="6" fill="#fff" opacity=".6"/><rect x="70" y="310" width="160" height="28" rx="14" fill="#F2C45A"/>`
  const body = kind === 'table' ? grid : kind === 'poster' ? poster : lines
  return enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400"><rect width="300" height="400" fill="#FBFCFE"/>
  <rect x="20" y="20" width="260" height="36" rx="6" fill="#EEF3FB"/><circle cx="258" cy="38" r="11" fill="#2B59C3" opacity=".8"/>
  <text x="240" y="43" font-family="Tahoma,Arial" font-size="12" font-weight="700" text-anchor="end" fill="#1D3F8F">${esc(title.length > 24 ? title.slice(0, 22) + '…' : title)}</text>
  <rect x="60" y="100" width="180" height="9" rx="4" fill="#9FB1D6"/>${body}
  ${kind !== 'poster' ? '<circle cx="70" cy="365" r="22" fill="none" stroke="#2B59C3" stroke-width="2" opacity=".5"/><path d="M200 365q20-18 40 0t40 0" stroke="#1D3F8F" fill="none" stroke-width="2"/>' : ''}
  </svg>`)
}

// صورة ألبوم تجريبية
const SCENES = [['#2B59C3', '#7FA6EC'], ['#C98A1E', '#F2C45A'], ['#1F7A8C', '#7CC7D3'], ['#6A4BB5', '#A996E3'], ['#B5523B', '#EFA58F']]
export function sceneArt(i = 0, caption = '') {
  const [a, b] = SCENES[i % SCENES.length]
  return enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
  <rect width="800" height="500" fill="url(#g)"/><circle cx="${620 - (i % 3) * 140}" cy="120" r="70" fill="#fff" opacity=".18"/>
  <path d="M0 380 Q200 ${300 + (i % 4) * 20} 400 360 T800 340 V500 H0Z" fill="#fff" opacity=".16"/>
  <g fill="#fff" opacity=".92"><rect x="300" y="200" width="200" height="150" rx="8"/><path d="M280 205 400 130 520 205Z"/></g>
  <g fill="${a}"><rect x="330" y="240" width="30" height="40" rx="4"/><rect x="385" y="240" width="30" height="40" rx="4"/><rect x="440" y="240" width="30" height="40" rx="4"/><rect x="380" y="300" width="40" height="50" rx="4"/></g></svg>`)
}

// ضغط صورة مرفوعة (حتى 1400px) لتوفير مساحة التخزين
export function compressImage(file, max = 1400, q = 0.78) {
  return new Promise((res, rej) => {
    if (!file.type.startsWith('image/')) return rej(new Error('not image'))
    const r = new FileReader()
    r.onload = () => {
      const img = new Image()
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height))
        const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k)
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
        res(c.toDataURL('image/jpeg', q))
      }
      img.onerror = rej; img.src = r.result
    }
    r.onerror = rej; r.readAsDataURL(file)
  })
}
