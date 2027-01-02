// POST /api/sign → توقيع لرفع صورة واحدة على Cloudinary مباشرة من المتصفح
// (الصورة مش بتعدّي على السيرفر، فمفيش حد لحجم الطلب)
import crypto from 'node:crypto'
import { httpError, requireAuth, send, wrap } from './_lib.js'

export default wrap(async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { ok: false, error: 'POST بس' })
  requireAuth(req)
  // بيشيل المسافات والعلامات الخفية اللي بتدخل مع النسخ
  const clean = (v) => (v || '').replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff"'\s]/g, '')
  const cloud = clean(process.env.CLOUDINARY_CLOUD_NAME), key = clean(process.env.CLOUDINARY_API_KEY), sec = clean(process.env.CLOUDINARY_API_SECRET)
  if (!cloud || !key || !sec) throw httpError(500, 'بيانات Cloudinary مش متحطة في إعدادات Vercel')
  const timestamp = Math.floor(Date.now() / 1000)
  const folder = 'arabic-hub'
  // Cloudinary: الباراميترات مرتبة أبجديًا + الـ secret ← sha1
  const signature = crypto.createHash('sha1').update(`folder=${folder}&timestamp=${timestamp}${sec}`).digest('hex')
  send(res, 200, { ok: true, cloud, apiKey: key, timestamp, folder, signature })
})
