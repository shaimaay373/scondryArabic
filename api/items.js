// POST   /api/items   { collection, item }  → إضافة أو تعديل (لو item.id موجود)
// DELETE /api/items?collection=…&id=…        → حذف
import { ObjectId } from 'mongodb'
import { COLS, body, cleanItem, db, httpError, requireAuth, send, wrap } from './_lib.js'

const oid = (id) => { try { return new ObjectId(String(id)) } catch { throw httpError(400, 'رقم العنصر غير صحيح') } }

export default wrap(async (req, res) => {
  const who = requireAuth(req)
  const d = await db()

  if (req.method === 'POST') {
    const { collection, item } = body(req)
    const clean = cleanItem(collection, item)
    const col = d.collection(collection)
    const now = new Date().toISOString()
    if (item.id) {
      const r = await col.findOneAndUpdate({ _id: oid(item.id) }, { $set: { ...clean, updatedAt: now, updatedBy: who } }, { returnDocument: 'after' })
      if (!r) throw httpError(404, 'العنصر ده مش موجود (يمكن اتحذف)')
      const { _id, ...rest } = r
      return send(res, 200, { ok: true, item: { id: String(_id), ...rest } })
    }
    const doc = { ...clean, addedBy: who, createdAt: now, updatedAt: now }
    const { insertedId } = await col.insertOne(doc)
    return send(res, 200, { ok: true, item: { id: String(insertedId), ...doc } })
  }

  if (req.method === 'DELETE') {
    const { collection, id } = req.query
    if (!COLS[collection]) throw httpError(400, 'قسم غير معروف')
    await d.collection(collection).deleteOne({ _id: oid(id) })
    return send(res, 200, { ok: true })
  }

  send(res, 405, { ok: false, error: 'POST أو DELETE بس' })
})
