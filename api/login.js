// POST /api/login  { pin } → { token, name }
import { body, makeToken, nameForPin, send, sleep, wrap } from './_lib.js'

export default wrap(async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { ok: false, error: 'POST بس' })
  const { pin } = body(req)
  const name = nameForPin(pin)
  if (!name) { await sleep(1000); return send(res, 401, { ok: false, error: 'الرقم السري غير صحيح' }) }
  send(res, 200, { ok: true, name, token: makeToken(name) })
})
