// GET /api/data — كل محتوى البوابة (للكل، من غير دخول)
import { COLS, db, send, wrap } from './_lib.js'

export default wrap(async (req, res) => {
  if (req.method !== 'GET') return send(res, 405, { ok: false, error: 'GET بس' })
  const d = await db()
  const out = {}
  await Promise.all(Object.keys(COLS).map(async (c) => {
    const rows = await d.collection(c).find({}, { sort: { date: -1, createdAt: -1 }, limit: 500 }).toArray()
    out[c] = rows.map(({ _id, ...r }) => ({ id: String(_id), ...r }))
  }))
  res.setHeader('Cache-Control', 'no-store')
  send(res, 200, { ok: true, data: out })
})
